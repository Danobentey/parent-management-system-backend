const request = require('supertest');
const { expect } = require('chai');
const app = require('../../../src/index');
const TestDataFactory = require('../../helpers/testDataFactory');
const TestHelpers = require('../../helpers/testHelpers');

describe('Auth Logout - Integration Tests', function() {
  let testUser, authToken;
  
  beforeEach(async function() {
    await TestHelpers.cleanupDatabase();
    
    // Create test user
    const { user } = await TestDataFactory.createParent({
      email: 'logout-test@example.com'
    });
    testUser = user;
    authToken = TestDataFactory.generateJWT(user);
  });
  
  describe('POST /api/auth/logout', function() {
    it('should logout user successfully', async function() {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);
      
      TestHelpers.expectSuccessResponse(response, 200);
      expect(response.body).to.have.property('message', 'Logged out successfully');
    });
    
    it('should fail without authentication token', async function() {
      const response = await request(app)
        .post('/api/auth/logout');
      
      TestHelpers.expectUnauthorized(response);
    });
    
    it('should fail with invalid token', async function() {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', 'Bearer invalid-token');
      
      TestHelpers.expectUnauthorized(response);
    });
    
    it('should invalidate token after logout', async function() {
      // First logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);
      
      TestHelpers.expectSuccessResponse(logoutResponse, 200);
      
      // Try to use the same token for another request
      const profileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`);
      
      TestHelpers.expectUnauthorized(profileResponse);
      expect(profileResponse.body.message).to.include('Token has been invalidated');
    });
    
    it('should handle double logout gracefully', async function() {
      // First logout
      await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);
      
      // Second logout with same token
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);
      
      TestHelpers.expectUnauthorized(response);
    });
  });
  
  describe('Token Blacklist Functionality', function() {
    it('should reject blacklisted tokens for all protected routes', async function() {
      // Logout to blacklist the token
      await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);
      
      // Test various protected endpoints
      const endpoints = [
        '/api/auth/profile',
        '/api/auth/change-password',
        '/api/parents/',
        '/api/teachers/',
        '/api/classes/'
      ];
      
      for (const endpoint of endpoints) {
        const response = await request(app)
          .get(endpoint)
          .set('Authorization', `Bearer ${authToken}`);
        
        expect(response.status).to.equal(401);
        expect(response.body.message).to.include('Token has been invalidated');
      }
    });
    
    it('should allow new tokens after logout', async function() {
      // Logout old token
      await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);
      
      // Login again to get new token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'password123'
        });
      
      TestHelpers.expectSuccessResponse(loginResponse, 200);
      const newToken = loginResponse.body.token;
      
      // Use new token
      const profileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${newToken}`);
      
      TestHelpers.expectSuccessResponse(profileResponse, 200);
    });
  });
});