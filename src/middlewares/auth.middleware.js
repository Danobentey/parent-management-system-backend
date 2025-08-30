const { AppError } = require('../utils/error.utils');
const { verifyToken, extractToken } = require('../utils/jwt.utils');
const tokenBlacklistService = require('../services/tokenBlacklist.service');
const db = require('../models');
const User = db.User;
const Parent = db.Parent;
const Teacher = db.Teacher;

/**
 * Authentication middleware
 * Verifies the JWT token and sets the user on the request object
 */
exports.protect = async (req, res, next) => {
  try {
    // 1) Get token from header
    const token = extractToken(req);
    
    if (!token) {
      return next(new AppError('You are not logged in. Please log in to get access', 401));
    }
    
    // 2) Check if token is blacklisted
    const isBlacklisted = await tokenBlacklistService.isTokenBlacklisted(token);
    if (isBlacklisted) {
      return next(new AppError('Token has been invalidated. Please log in again', 401));
    }
    
    // 3) Verify token
    const decoded = verifyToken(token);
    
    // 4) Check if user still exists
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists', 401));
    }
    
    // 5) Check if user is active
    if (!user.isActive) {
      return next(new AppError('This user account has been deactivated', 401));
    }
    
    // GRANT ACCESS TO PROTECTED ROUTE
    req.user = user;
    next();
  } catch (error) {
    next(new AppError('Authentication failed', 401));
  }
};

/**
 * Role-based authorization middleware
 * Restricts access to specified roles
 * @param  {...string} roles - Allowed roles
 */
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    // Check if req.user exists (protect middleware should run first)
    if (!req.user) {
      return next(new AppError('User not authenticated', 401));
    }
    
    // Check if user role is allowed
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    
    next();
  };
};

/**
 * Resource ownership or role-based authorization middleware
 * Allows access if the user is the resource owner or has one of the specified roles
 * @param {string} role - The user's role (parent, teacher, etc.)
 * @param {...string} allowedRoles - Other roles that have access regardless of ownership
 */
exports.allowSelfOrRole = (role, ...allowedRoles) => {
  return async (req, res, next) => {
    // Check if req.user exists (protect middleware should run first)
    if (!req.user) {
      return next(new AppError('User not authenticated', 401));
    }
    
    // If user has one of the allowed roles, grant access
    if (allowedRoles.includes(req.user.role)) {
      return next();
    }
    
    // If user's role doesn't match the required role for self-access
    if (req.user.role !== role) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    
    // For parent: check if parent is accessing their own data
    if (role === 'parent' && req.params.id) {
      const parentRecord = await Parent.findOne({
        where: { userId: req.user.id }
      });
      
      if (!parentRecord || parentRecord.id !== req.params.id) {
        return next(new AppError('You do not have permission to access this resource', 403));
      }
    }
    
    // For teacher: check if teacher is accessing their own data
    if (role === 'teacher' && req.params.id) {
      const teacherRecord = await Teacher.findOne({
        where: { userId: req.user.id }
      });
      
      if (!teacherRecord || teacherRecord.id !== req.params.id) {
        return next(new AppError('You do not have permission to access this resource', 403));
      }
    }
    
    next();
  };
};
