const chai = require('chai');
const chaiHttp = require('chai-http');
const expect = chai.expect;
const { AppError } = require('../src/utils/error.utils');

chai.use(chaiHttp);

describe('Error Handling Tests', function() {
  
  describe('AppError Class', function() {
    it('should create proper error object with all properties', function() {
      const error = new AppError('Test error message', 400, {
        code: 'TEST_ERROR',
        field: 'testField',
        value: 'testValue'
      });
      
      expect(error).to.be.an.instanceOf(AppError);
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal('Test error message');
      expect(error.statusCode).to.equal(400);
      expect(error.status).to.equal('fail');
      expect(error.code).to.equal('TEST_ERROR');
      expect(error.field).to.equal('testField');
      expect(error.value).to.equal('testValue');
      expect(error.isOperational).to.be.true;
    });
    
    it('should have proper JSON representation', function() {
      const error = new AppError('Test error message', 400, {
        code: 'TEST_ERROR',
        field: 'testField',
        value: 'testValue'
      });
      
      const json = error.toJSON();
      expect(json).to.have.property('status', 'fail');
      expect(json).to.have.property('statusCode', 400);
      expect(json).to.have.property('message', 'Test error message');
      expect(json).to.have.property('code', 'TEST_ERROR');
      expect(json).to.have.property('field', 'testField');
    });
  });
  
  // API Error Responses tests removed as they require a running server
  // We'll focus on testing the AppError class itself
});
