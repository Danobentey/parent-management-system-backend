const request = require('supertest');
const app = require('../../src/index');

class TestHelpers {
  static async authenticatedRequest(method, url, user, data = {}) {
    const TestDataFactory = require('./testDataFactory');
    const token = TestDataFactory.generateJWT(user);
    
    let req = request(app)[method.toLowerCase()](url)
      .set('Authorization', `Bearer ${token}`);
    
    if (method.toLowerCase() !== 'get' && Object.keys(data).length > 0) {
      req = req.send(data);
    }
    
    return req;
  }
  
  static async loginUser(email, password = 'password123') {
    return request(app)
      .post('/api/auth/login')
      .send({ email, password });
  }
  
  static expectSuccessResponse(response, statusCode = 200) {
    expect(response.status).to.equal(statusCode);
    expect(response.body).to.have.property('status', 'success');
  }
  
  static expectErrorResponse(response, statusCode = 400) {
    expect(response.status).to.equal(statusCode);
    expect(response.body).to.have.property('success', false);
    expect(response.body).to.have.property('message');
  }
  
  static expectValidationError(response, field) {
    this.expectErrorResponse(response, 400);
    expect(response.body.message).to.include(field);
  }
  
  static expectUnauthorized(response) {
    this.expectErrorResponse(response, 401);
  }
  
  static expectForbidden(response) {
    this.expectErrorResponse(response, 403);
  }
  
  static expectNotFound(response) {
    this.expectErrorResponse(response, 404);
  }
  
  static async cleanupDatabase() {
    const db = require('../../src/models');
    
    // Clean up in reverse order of dependencies
    await db.PaymentTransaction.destroy({ where: {}, force: true });
    await db.PaymentRecord.destroy({ where: {}, force: true });
    await db.Tuition.destroy({ where: {}, force: true });
    await db.Performance.destroy({ where: {}, force: true });
    await db.AttendanceRecord.destroy({ where: {}, force: true });
    await db.Attendance.destroy({ where: {}, force: true });
    await db.MonthStat.destroy({ where: {}, force: true });
    await db.ClassSubject.destroy({ where: {}, force: true });
    await db.Child.destroy({ where: {}, force: true });
    await db.Parent.destroy({ where: {}, force: true });
    await db.Teacher.destroy({ where: {}, force: true });
    await db.Admin.destroy({ where: {}, force: true });
    await db.Subject.destroy({ where: {}, force: true });
    await db.Class.destroy({ where: {}, force: true });
    await db.User.destroy({ where: {}, force: true });
  }
  
  static mockAuthMiddleware() {
    const authMiddleware = require('../../src/middlewares/auth.middleware');
    
    return {
      protect: (req, res, next) => {
        req.user = req.testUser || { id: 'test-user-id', role: 'admin' };
        next();
      },
      restrictTo: (...roles) => (req, res, next) => {
        if (roles.includes(req.user.role)) {
          next();
        } else {
          res.status(403).json({ success: false, message: 'Forbidden' });
        }
      },
      allowSelfOrRole: (selfRole, adminRole) => (req, res, next) => {
        const userRole = req.user.role;
        if (userRole === adminRole || (userRole === selfRole && req.params.id === req.user.id)) {
          next();
        } else {
          res.status(403).json({ success: false, message: 'Forbidden' });
        }
      }
    };
  }
  
  static async waitForDatabaseOperation(operation, maxRetries = 5) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
  }
}

module.exports = TestHelpers;
