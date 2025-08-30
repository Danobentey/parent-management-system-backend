const { expect } = require('chai');
const sinon = require('sinon');
const authService = require('../../src/services/auth.service');
const userModel = require('../../src/models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

describe('Auth Service - Unit Tests', function() {
  let sandbox;
  
  beforeEach(function() {
    sandbox = sinon.createSandbox();
  });
  
  afterEach(function() {
    sandbox.restore();
  });
  
  describe('hashPassword', function() {
    it('should hash password correctly', async function() {
      const password = 'testpassword123';
      const hashedPassword = await authService.hashPassword(password);
      
      expect(hashedPassword).to.be.a('string');
      expect(hashedPassword).to.not.equal(password);
      expect(hashedPassword.length).to.be.greaterThan(50);
    });
    
    it('should create different hashes for same password', async function() {
      const password = 'testpassword123';
      const hash1 = await authService.hashPassword(password);
      const hash2 = await authService.hashPassword(password);
      
      expect(hash1).to.not.equal(hash2);
    });
  });
  
  describe('comparePassword', function() {
    it('should return true for correct password', async function() {
      const password = 'testpassword123';
      const hashedPassword = await authService.hashPassword(password);
      
      const isValid = await authService.comparePassword(password, hashedPassword);
      expect(isValid).to.be.true;
    });
    
    it('should return false for incorrect password', async function() {
      const password = 'testpassword123';
      const wrongPassword = 'wrongpassword';
      const hashedPassword = await authService.hashPassword(password);
      
      const isValid = await authService.comparePassword(wrongPassword, hashedPassword);
      expect(isValid).to.be.false;
    });
  });
  
  describe('generateToken', function() {
    it('should generate valid JWT token', function() {
      const user = {
        id: 'test-user-id',
        email: 'test@example.com',
        role: 'parent'
      };
      
      const token = authService.generateToken(user);
      
      expect(token).to.be.a('string');
      expect(token.split('.')).to.have.length(3); // JWT has 3 parts
      
      // Verify token can be decoded
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
      expect(decoded).to.have.property('id', user.id);
      expect(decoded).to.have.property('email', user.email);
      expect(decoded).to.have.property('role', user.role);
    });
  });
  
  describe('findUserByEmail', function() {
    it('should call database with correct email', async function() {
      const email = 'test@example.com';
      const mockUser = { id: '1', email, role: 'parent' };
      
      // Stub the database call
      const findOneStub = sandbox.stub().resolves(mockUser);
      sandbox.stub(require('../../src/models'), 'User').value({
        findOne: findOneStub
      });
      
      const result = await authService.findUserByEmail(email);
      
      expect(findOneStub).to.have.been.calledOnce;
      expect(findOneStub).to.have.been.calledWith({
        where: { email },
        include: sinon.match.array
      });
      expect(result).to.equal(mockUser);
    });
    
    it('should return null for non-existent user', async function() {
      const email = 'nonexistent@example.com';
      
      const findOneStub = sandbox.stub().resolves(null);
      sandbox.stub(require('../../src/models'), 'User').value({
        findOne: findOneStub
      });
      
      const result = await authService.findUserByEmail(email);
      
      expect(result).to.be.null;
    });
  });
  
  describe('authenticateUser', function() {
    let findUserByEmailStub, comparePasswordStub;
    
    beforeEach(function() {
      findUserByEmailStub = sandbox.stub(authService, 'findUserByEmail');
      comparePasswordStub = sandbox.stub(authService, 'comparePassword');
    });
    
    it('should authenticate user with correct credentials', async function() {
      const email = 'test@example.com';
      const password = 'password123';
      const user = {
        id: '1',
        email,
        password: 'hashedpassword',
        role: 'parent',
        isActive: true
      };
      
      findUserByEmailStub.resolves(user);
      comparePasswordStub.resolves(true);
      
      const result = await authService.authenticateUser(email, password);
      
      expect(result).to.have.property('success', true);
      expect(result).to.have.property('user');
      expect(result).to.have.property('token');
      expect(result.user).to.not.have.property('password');
    });
    
    it('should fail authentication for non-existent user', async function() {
      const email = 'nonexistent@example.com';
      const password = 'password123';
      
      findUserByEmailStub.resolves(null);
      
      const result = await authService.authenticateUser(email, password);
      
      expect(result).to.have.property('success', false);
      expect(result).to.have.property('message', 'Invalid email or password');
    });
    
    it('should fail authentication for incorrect password', async function() {
      const email = 'test@example.com';
      const password = 'wrongpassword';
      const user = {
        id: '1',
        email,
        password: 'hashedpassword',
        role: 'parent',
        isActive: true
      };
      
      findUserByEmailStub.resolves(user);
      comparePasswordStub.resolves(false);
      
      const result = await authService.authenticateUser(email, password);
      
      expect(result).to.have.property('success', false);
      expect(result).to.have.property('message', 'Invalid email or password');
    });
    
    it('should fail authentication for inactive user', async function() {
      const email = 'test@example.com';
      const password = 'password123';
      const user = {
        id: '1',
        email,
        password: 'hashedpassword',
        role: 'parent',
        isActive: false
      };
      
      findUserByEmailStub.resolves(user);
      
      const result = await authService.authenticateUser(email, password);
      
      expect(result).to.have.property('success', false);
      expect(result).to.have.property('message', 'Account is deactivated');
    });
  });
});
