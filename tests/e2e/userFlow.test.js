const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/index');
const TestDataFactory = require('../helpers/testDataFactory');
const TestHelpers = require('../helpers/testHelpers');

describe('User Authentication Flow - E2E Tests', function() {
  let testData;
  
  before(async function() {
    this.timeout(15000);
    await TestHelpers.cleanupDatabase();
    testData = await TestDataFactory.createFullTestSetup();
  });
  
  after(async function() {
    await TestHelpers.cleanupDatabase();
  });
  
  describe('Complete Login -> Access -> Logout Flow', function() {
    it('should complete full authentication lifecycle', async function() {
      const userEmail = 'e2e-test@example.com';
      const userPassword = 'password123';
      
      // 1. Create a new user
      const { user } = await TestDataFactory.createParent({
        email: userEmail,
        password: await require('bcrypt').hash(userPassword, 10)
      });
      
      // 2. Login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: userEmail,
          password: userPassword
        });
      
      TestHelpers.expectSuccessResponse(loginResponse, 200);
      expect(loginResponse.body).to.have.property('token');
      expect(loginResponse.body).to.have.property('user');
      expect(loginResponse.body.user).to.not.have.property('password');
      
      const token = loginResponse.body.token;
      
      // 3. Access protected resource
      const profileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectSuccessResponse(profileResponse, 200);
      expect(profileResponse.body.data.id).to.equal(user.id);
      
      // 4. Access parent-specific resource
      const dashboardResponse = await request(app)
        .get(`/api/parents/${user.Parent.id}/dashboard`)
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectSuccessResponse(dashboardResponse, 200);
      
      // 5. Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectSuccessResponse(logoutResponse, 200);
      
      // 6. Verify token is invalidated
      const postLogoutResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectUnauthorized(postLogoutResponse);
    });
  });
  
  describe('Parent Dashboard Access Flow', function() {
    it('should allow parent to view child information', async function() {
      // Link parent and child
      await testData.entities.parent1.addChild(testData.entities.child1);
      
      const token = TestDataFactory.generateJWT(testData.users.parent1);
      
      // 1. Access dashboard
      const dashboardResponse = await request(app)
        .get(`/api/parents/${testData.entities.parent1.id}/dashboard`)
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectSuccessResponse(dashboardResponse);
      
      // 2. View child overview
      const childOverviewResponse = await request(app)
        .get(`/api/parents/${testData.entities.parent1.id}/children/${testData.entities.child1.id}/overview`)
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectSuccessResponse(childOverviewResponse);
      
      // 3. View child attendance
      const attendanceResponse = await request(app)
        .get(`/api/parents/${testData.entities.parent1.id}/children/${testData.entities.child1.id}/attendance`)
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectSuccessResponse(attendanceResponse);
      
      // 4. View child subjects
      const subjectsResponse = await request(app)
        .get(`/api/parents/${testData.entities.parent1.id}/children/${testData.entities.child1.id}/subjects`)
        .set('Authorization', `Bearer ${token}`);
      
      TestHelpers.expectSuccessResponse(subjectsResponse);
    });
  });
  
  describe('Admin User Management Flow', function() {
    it('should allow admin to create and manage users', async function() {
      const adminToken = TestDataFactory.generateJWT(testData.users.admin);
      
      // 1. Create a new parent
      const newParentData = {
        firstName: 'New',
        lastName: 'Parent',
        email: 'newparent@example.com',
        password: 'password123',
        role: 'parent',
        phone: '1234567890',
        address: '123 Test Street'
      };
      
      const createParentResponse = await request(app)
        .post('/api/auth/register')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newParentData);
      
      TestHelpers.expectSuccessResponse(createParentResponse, 201);
      const newParent = createParentResponse.body.user;
      
      // 2. Create a new child
      const newChildData = {
        firstName: 'New',
        lastName: 'Child',
        email: 'newchild@example.com',
        password: 'password123',
        role: 'child',
        classID: testData.classes.class1.id,
        age: 10,
        gender: 'male',
        dateOfBirth: '2013-01-01',
        admissionDate: '2023-09-01',
        rollNumber: 'E2E-001'
      };
      
      const createChildResponse = await request(app)
        .post('/api/auth/register')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newChildData);
      
      TestHelpers.expectSuccessResponse(createChildResponse, 201);
      const newChild = createChildResponse.body.user;
      
      // 3. Link parent and child
      const linkData = {
        links: [{
          parentId: newParent.Parent.id,
          childId: newChild.Child.id
        }]
      };
      
      const linkResponse = await request(app)
        .post('/api/admin/link-parent-children')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(linkData);
      
      TestHelpers.expectSuccessResponse(linkResponse, 200);
      
      // 4. Verify parent can access child data
      const parentToken = TestDataFactory.generateJWT(newParent);
      
      const parentDashboardResponse = await request(app)
        .get(`/api/parents/${newParent.Parent.id}/dashboard`)
        .set('Authorization', `Bearer ${parentToken}`);
      
      TestHelpers.expectSuccessResponse(parentDashboardResponse);
      expect(parentDashboardResponse.body.data.children).to.have.length.greaterThan(0);
    });
  });
  
  describe('Error Handling Flow', function() {
    it('should handle authentication errors gracefully', async function() {
      // 1. Try to login with invalid credentials
      const invalidLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'invalid@example.com',
          password: 'wrongpassword'
        });
      
      TestHelpers.expectUnauthorized(invalidLoginResponse);
      
      // 2. Try to access protected resource without token
      const noTokenResponse = await request(app)
        .get('/api/auth/profile');
      
      TestHelpers.expectUnauthorized(noTokenResponse);
      
      // 3. Try to access admin resource as non-admin
      const parentToken = TestDataFactory.generateJWT(testData.users.parent1);
      
      const adminResourceResponse = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${parentToken}`);
      
      TestHelpers.expectForbidden(adminResourceResponse);
      
      // 4. Try to access other user's data
      const otherUserDataResponse = await request(app)
        .get(`/api/parents/${testData.entities.parent2.id}/dashboard`)
        .set('Authorization', `Bearer ${parentToken}`);
      
      TestHelpers.expectForbidden(otherUserDataResponse);
    });
  });
});
