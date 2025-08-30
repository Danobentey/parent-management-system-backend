const authService = require('../services/auth.service');
const { catchAsync, AppError } = require('../utils/error.utils');
const { extractToken } = require('../utils/jwt.utils');

/**
 * Authentication Controller
 * Handles HTTP requests for authentication routes
 */
exports.register = catchAsync(async (req, res, next) => {
  // Extract user data from request body
  // Pass all request body to service to handle role-specific fields
  const result = await authService.register(req.body);
  
  res.status(201).json({
    status: 'success',
    message: 'User created successfully',
    data: result
  });
});

/**
 * Bulk Register Users
 * Registers multiple users in a single request
 */
exports.bulkRegister = catchAsync(async (req, res, next) => {
  // Validate request body
  if (!Array.isArray(req.body.users) || req.body.users.length === 0) {
    return next(new AppError('Please provide an array of users to register', 400, {
      code: 'INVALID_REQUEST_BODY',
      field: 'users'
    }));
  }
  
  // Pass array of users to the service
  const result = await authService.bulkRegister(req.body.users);
  
  res.status(201).json({
    status: 'success',
    message: `Successfully registered ${result.successCount} users`,
    data: {
      successful: result.successful,
      failed: result.failed,
      totalProcessed: result.totalProcessed,
      successCount: result.successCount,
      failureCount: result.failureCount
    }
  });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password, role } = req.body;
  
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400, {
      code: 'MISSING_CREDENTIALS',
      fields: ['email', 'password'].filter(field => !req.body[field])
    }));
  }
  
  // For security, we'll restrict the generic /login endpoint to require a role
  if (!role) {
    return next(new AppError('Please specify your role to login', 400, {
      code: 'MISSING_ROLE',
      fields: ['role']
    }));
  }
  
  // Prevent child logins - only allow admin, teacher, parent roles
  if (role === 'child') {
    return next(new AppError('Student accounts cannot access this application', 403, {
      code: 'UNAUTHORIZED_ROLE',
      role: role
    }));
  }
  
  const result = await authService.login(email, password, role);
  
  res.status(200).json({
    status: 'success',
    data: result
  });
});

exports.getProfile = catchAsync(async (req, res, next) => {
  // req.user comes from the auth middleware
  const user = await authService.getProfile(req.user.id);
  
  res.status(200).json({
    status: 'success',
    data: user
  });
});

exports.changePassword = catchAsync(async (req, res, next) => {
  const { email, newPassword } = req.body;
  
  if (!email || !newPassword) {
    return next(new AppError('Please provide email and new password', 400, {
      code: 'MISSING_FIELDS',
      fields: ['email', 'newPassword'].filter(field => !req.body[field])
    }));
  }
  
  // Admin-only password change (no current password required)
  const result = await authService.adminChangePasswordByEmail(email, newPassword);
  
  res.status(200).json({
    status: 'success',
    message: 'Password changed successfully',
    data: {
      user: result.user
    }
  });
});

exports.logout = catchAsync(async (req, res, next) => {
  // Extract token from request
  const token = extractToken(req);
  
  if (!token) {
    return next(new AppError('No token provided', 400, {
      code: 'NO_TOKEN'
    }));
  }
  
  // Blacklist the token
  await authService.logout(token);
  
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
});
