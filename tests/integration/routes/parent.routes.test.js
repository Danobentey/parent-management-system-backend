const request = require('supertest');
const { expect } = require('chai');
const app = require('../../../src/index');
const TestDataFactory = require('../../helpers/testDataFactory');
const TestHelpers = require('../../helpers/testHelpers');

describe('Parent Routes - Integration Tests', function() {
  let testData;
  
  before(async function() {
    this.timeout(10000);
    await TestHelpers.cleanupDatabase();
    testData = await TestDataFactory.createFullTestSetup();
  });
  
  after(async function() {
    await TestHelpers.cleanupDatabase();
  });
  
  describe('GET /api/parents/:id/dashboard', function() {
    it('should return parent dashboard for authenticated parent', async function() {
      const response = await TestHelpers.authenticatedRequest(
        'GET',
        `/api/parents/${testData.entities.parent1.id}/dashboard`,
        testData.users.parent1
      );
      
      TestHelpers.expectSuccessResponse(response);
      expect(response.body.data).to.have.property('parent');
      expect(response.body.data).to.have.property('children');
      expect(response.body.data).to.have.property('summary');
    });
    
    it('should allow admin to access any parent dashboard', async function() {
      const response = await TestHelpers.authenticatedRequest(
        'GET',
        `/api/parents/${testData.entities.parent1.id}/dashboard`,
        testData.users.admin
      );
      
      TestHelpers.expectSuccessResponse(response);
    });
    
    it('should prevent parent from accessing other parent dashboard', async function() {
      const response = await TestHelpers.authenticatedRequest(
        'GET',
        `/api/parents/${testData.entities.parent2.id}/dashboard`,
        testData.users.parent1
      );
      
      TestHelpers.expectForbidden(response);
    });
    
    it('should require authentication', async function() {
      const response = await request(app)
        .get(`/api/parents/${testData.entities.parent1.id}/dashboard`);
      
      TestHelpers.expectUnauthorized(response);
    });
  });
  
  describe('GET /api/parents/:id/children', function() {
    it('should return children for authenticated parent', async function() {
      const response = await TestHelpers.authenticatedRequest(
        'GET',
        `/api/parents/${testData.entities.parent1.id}/children`,
        testData.users.parent1
      );
      
      TestHelpers.expectSuccessResponse(response);
      expect(response.body.data).to.be.an('array');
    });
    
    it('should return 404 for non-existent parent', async function() {
      const response = await TestHelpers.authenticatedRequest(
        'GET',
        '/api/parents/999999/children',
        testData.users.admin
      );
      
      TestHelpers.expectNotFound(response);
    });
  });
  
  describe('PATCH /api/parents/:id/profile', function() {
    it('should update parent profile', async function() {
      const updateData = {
        phone: '1234567890',
        address: '123 New Street'
      };
      
      const response = await TestHelpers.authenticatedRequest(
        'PATCH',
        `/api/parents/${testData.entities.parent1.id}/profile`,
        testData.users.parent1,
        updateData
      );
      
      TestHelpers.expectSuccessResponse(response);
      expect(response.body.data.phone).to.equal(updateData.phone);
      expect(response.body.data.address).to.equal(updateData.address);
    });
    
    it('should validate required fields', async function() {
      const invalidData = {
        phone: '', // Invalid empty phone
        address: updateData.address
      };
      
      const response = await TestHelpers.authenticatedRequest(
        'PATCH',
        `/api/parents/${testData.entities.parent1.id}/profile`,
        testData.users.parent1,
        invalidData
      );
      
      TestHelpers.expectValidationError(response, 'phone');
    });
  });
});
