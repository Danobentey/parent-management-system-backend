const { expect } = require('chai');
const sinon = require('sinon');
const authController = require('../../src/controllers/auth.controller');
const authService = require('../../src/services/auth.service');
const catchAsync = require('../../src/utils/catchAsync');

describe('Auth Controller - Unit Tests', function() {
  let req, res, next, sandbox;
  
  beforeEach(function() {
    sandbox = sinon.createSandbox();
    
    req = {
      body: {},
      user: {},
      params: {},
      query: {}
    };
    
    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
      cookie: sandbox.stub().returnsThis()
    };
    
    next = sandbox.stub();
  });
  
  afterEach(function() {
    sandbox.restore();
  });
  
  describe('login', function() {
    it('should login user successfully', async function() {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };
      
      const authResult = {
        success: true,
        user: { id: '1', email: 'test@example.com', role: 'parent' },
        token: 'jwt-token'
      };
      
      req.body = loginData;
      sandbox.stub(authService, 'authenticateUser').resolves(authResult);
      
      await authController.login(req, res, next);
      
      expect(authService.authenticateUser).to.have.been.calledWith(
        loginData.email,
        loginData.password
      );
      expect(res.status).to.have.been.calledWith(200);
      expect(res.json).to.have.been.calledWith({
        success: true,
        message: 'Login successful',
        token: authResult.token,
        user: authResult.user
      });
    });
    
    it('should handle authentication failure', async function() {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };
      
      const authResult = {
        success: false,
        message: 'Invalid email or password'
      };
      
      req.body = loginData;
      sandbox.stub(authService, 'authenticateUser').resolves(authResult);
      
      await authController.login(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: authResult.message
      });
    });
    
    it('should handle missing credentials', async function() {
      req.body = {}; // No email or password
      
      await authController.login(req, res, next);
      
      expect(res.status).to.have.been.calledWith(400);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Email and password are required'
      });
    });
  });
  
  describe('register', function() {
    it('should register new user successfully', async function() {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'parent'
      };
      
      const createdUser = {
        id: '1',
        ...userData,
        password: undefined // Password should be excluded
      };
      
      req.body = userData;
      sandbox.stub(authService, 'registerUser').resolves({
        success: true,
        user: createdUser,
        token: 'jwt-token'
      });
      
      await authController.register(req, res, next);
      
      expect(authService.registerUser).to.have.been.calledWith(userData);
      expect(res.status).to.have.been.calledWith(201);
      expect(res.json).to.have.been.calledWith({
        success: true,
        message: 'User registered successfully',
        user: createdUser,
        token: 'jwt-token'
      });
    });
    
    it('should handle validation errors', async function() {
      const invalidUserData = {
        firstName: '',
        lastName: 'Doe',
        email: 'invalid-email',
        password: '123' // Too short
      };
      
      req.body = invalidUserData;
      sandbox.stub(authService, 'registerUser').rejects(
        new Error('Validation failed: Email must be valid')
      );
      
      await authController.register(req, res, next);
      
      expect(next).to.have.been.calledWith(
        sinon.match.instanceOf(Error)
      );
    });
  });
  
  describe('getProfile', function() {
    it('should return user profile', async function() {
      const user = {
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'parent'
      };
      
      req.user = user;
      
      await authController.getProfile(req, res, next);
      
      expect(res.status).to.have.been.calledWith(200);
      expect(res.json).to.have.been.calledWith({
        success: true,
        message: 'Profile retrieved successfully',
        data: user
      });
    });
  });
  
  describe('logout', function() {
    it('should logout user successfully', async function() {
      req.token = 'jwt-token';
      sandbox.stub(authService, 'blacklistToken').resolves();
      
      await authController.logout(req, res, next);
      
      expect(authService.blacklistToken).to.have.been.calledWith('jwt-token');
      expect(res.status).to.have.been.calledWith(200);
      expect(res.json).to.have.been.calledWith({
        status: 'success',
        message: 'Logged out successfully'
      });
    });
    
    it('should handle blacklist service errors', async function() {
      req.token = 'jwt-token';
      const error = new Error('Blacklist service unavailable');
      sandbox.stub(authService, 'blacklistToken').rejects(error);
      
      await authController.logout(req, res, next);
      
      expect(next).to.have.been.calledWith(error);
    });
  });
});
