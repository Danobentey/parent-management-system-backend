const { expect } = require('chai');
const sinon = require('sinon');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../../src/middlewares/auth.middleware');
const db = require('../../src/models');
const tokenBlacklistService = require('../../src/services/tokenBlacklist.service');

describe('Auth Middleware - Unit Tests', function() {
  let req, res, next, sandbox;
  
  beforeEach(function() {
    sandbox = sinon.createSandbox();
    
    req = {
      headers: {},
      user: null,
      token: null
    };
    
    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis()
    };
    
    next = sandbox.stub();
  });
  
  afterEach(function() {
    sandbox.restore();
  });
  
  describe('protect', function() {
    it('should authenticate valid token', async function() {
      const token = 'valid-jwt-token';
      const decodedUser = { id: '1', email: 'test@example.com', role: 'parent' };
      const user = { ...decodedUser, isActive: true };
      
      req.headers.authorization = `Bearer ${token}`;
      
      sandbox.stub(jwt, 'verify').returns(decodedUser);
      sandbox.stub(tokenBlacklistService, 'isTokenBlacklisted').resolves(false);
      sandbox.stub(db.User, 'findByPk').resolves(user);
      
      await authMiddleware.protect(req, res, next);
      
      expect(req.user).to.equal(user);
      expect(req.token).to.equal(token);
      expect(next).to.have.been.calledOnce;
      expect(next).to.have.been.calledWith();
    });
    
    it('should reject missing authorization header', async function() {
      await authMiddleware.protect(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Access denied. No token provided.'
      });
      expect(next).to.not.have.been.called;
    });
    
    it('should reject malformed authorization header', async function() {
      req.headers.authorization = 'InvalidFormat token';
      
      await authMiddleware.protect(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Access denied. No token provided.'
      });
    });
    
    it('should reject invalid token', async function() {
      req.headers.authorization = 'Bearer invalid-token';
      
      sandbox.stub(jwt, 'verify').throws(new jwt.JsonWebTokenError('Invalid token'));
      
      await authMiddleware.protect(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Invalid token.'
      });
    });
    
    it('should reject expired token', async function() {
      req.headers.authorization = 'Bearer expired-token';
      
      sandbox.stub(jwt, 'verify').throws(new jwt.TokenExpiredError('Token expired', new Date()));
      
      await authMiddleware.protect(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Token expired.'
      });
    });
    
    it('should reject blacklisted token', async function() {
      const token = 'blacklisted-token';
      const decodedUser = { id: '1', email: 'test@example.com', role: 'parent' };
      
      req.headers.authorization = `Bearer ${token}`;
      
      sandbox.stub(jwt, 'verify').returns(decodedUser);
      sandbox.stub(tokenBlacklistService, 'isTokenBlacklisted').resolves(true);
      
      await authMiddleware.protect(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Token has been invalidated. Please login again.'
      });
    });
    
    it('should reject token for non-existent user', async function() {
      const token = 'valid-token';
      const decodedUser = { id: '999', email: 'nonexistent@example.com', role: 'parent' };
      
      req.headers.authorization = `Bearer ${token}`;
      
      sandbox.stub(jwt, 'verify').returns(decodedUser);
      sandbox.stub(tokenBlacklistService, 'isTokenBlacklisted').resolves(false);
      sandbox.stub(db.User, 'findByPk').resolves(null);
      
      await authMiddleware.protect(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'User not found.'
      });
    });
    
    it('should reject token for inactive user', async function() {
      const token = 'valid-token';
      const decodedUser = { id: '1', email: 'test@example.com', role: 'parent' };
      const user = { ...decodedUser, isActive: false };
      
      req.headers.authorization = `Bearer ${token}`;
      
      sandbox.stub(jwt, 'verify').returns(decodedUser);
      sandbox.stub(tokenBlacklistService, 'isTokenBlacklisted').resolves(false);
      sandbox.stub(db.User, 'findByPk').resolves(user);
      
      await authMiddleware.protect(req, res, next);
      
      expect(res.status).to.have.been.calledWith(401);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'User account is deactivated.'
      });
    });
  });
  
  describe('restrictTo', function() {
    it('should allow access for authorized role', function() {
      req.user = { role: 'admin' };
      
      const middleware = authMiddleware.restrictTo('admin', 'teacher');
      middleware(req, res, next);
      
      expect(next).to.have.been.calledOnce;
      expect(next).to.have.been.calledWith();
    });
    
    it('should deny access for unauthorized role', function() {
      req.user = { role: 'parent' };
      
      const middleware = authMiddleware.restrictTo('admin', 'teacher');
      middleware(req, res, next);
      
      expect(res.status).to.have.been.calledWith(403);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
      expect(next).to.not.have.been.called;
    });
    
    it('should handle missing user', function() {
      req.user = null;
      
      const middleware = authMiddleware.restrictTo('admin');
      middleware(req, res, next);
      
      expect(res.status).to.have.been.calledWith(403);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    });
  });
  
  describe('allowSelfOrRole', function() {
    it('should allow admin access regardless of ID', function() {
      req.user = { id: 'admin-id', role: 'admin' };
      req.params = { id: 'other-user-id' };
      
      const middleware = authMiddleware.allowSelfOrRole('parent', 'admin');
      middleware(req, res, next);
      
      expect(next).to.have.been.calledOnce;
      expect(next).to.have.been.calledWith();
    });
    
    it('should allow user to access their own data', function() {
      req.user = { id: 'user-id', role: 'parent' };
      req.params = { id: 'user-id' };
      
      const middleware = authMiddleware.allowSelfOrRole('parent', 'admin');
      middleware(req, res, next);
      
      expect(next).to.have.been.calledOnce;
      expect(next).to.have.been.calledWith();
    });
    
    it('should deny user access to other user data', function() {
      req.user = { id: 'user-id', role: 'parent' };
      req.params = { id: 'other-user-id' };
      
      const middleware = authMiddleware.allowSelfOrRole('parent', 'admin');
      middleware(req, res, next);
      
      expect(res.status).to.have.been.calledWith(403);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Access denied. You can only access your own data.'
      });
    });
    
    it('should deny wrong role even with matching ID', function() {
      req.user = { id: 'user-id', role: 'teacher' };
      req.params = { id: 'user-id' };
      
      const middleware = authMiddleware.allowSelfOrRole('parent', 'admin');
      middleware(req, res, next);
      
      expect(res.status).to.have.been.calledWith(403);
      expect(res.json).to.have.been.calledWith({
        success: false,
        message: 'Access denied. You can only access your own data.'
      });
    });
  });
});
