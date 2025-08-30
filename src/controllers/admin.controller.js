const BaseController = require('./base.controller');
const adminService = require('../services/admin.service');
const authService = require('../services/auth.service');
const { catchAsync, AppError } = require('../utils/error.utils');

class AdminController extends BaseController {
  constructor() {
    super(adminService);
    
    // Additional methods specific to administrators
    this.createTeacher = this.createTeacher.bind(this);
    this.createParent = this.createParent.bind(this);
    this.createChild = this.createChild.bind(this);
    this.assignChildToParent = this.assignChildToParent.bind(this);
    this.assignTeacherToClass = this.assignTeacherToClass.bind(this);
    this.createClass = this.createClass.bind(this);
    this.createSubject = this.createSubject.bind(this);
    this.getSystemStats = this.getSystemStats.bind(this);
    this.getClassPerformance = this.getClassPerformance.bind(this);
    this.getSubjectPerformance = this.getSubjectPerformance.bind(this);
    this.getTopPerformers = this.getTopPerformers.bind(this);
    this.linkParentChildren = this.linkParentChildren.bind(this);
    this.assignTeacherClasses = this.assignTeacherClasses.bind(this);
  }
  
  // Create a new teacher account
  createTeacher = catchAsync(async (req, res) => {
    const result = await this.service.createTeacher(req.body);
    
    res.status(201).json({
      status: 'success',
      data: result
    });
  });
  
  // Create a new parent account
  createParent = catchAsync(async (req, res) => {
    const result = await this.service.createParent(req.body);
    
    res.status(201).json({
      status: 'success',
      data: result
    });
  });
  
  // Create a new child account
  createChild = catchAsync(async (req, res) => {
    const result = await this.service.createChild(req.body);
    
    res.status(201).json({
      status: 'success',
      data: result
    });
  });
  
  // Assign a child to a parent
  assignChildToParent = catchAsync(async (req, res) => {
    const { parentId, childId } = req.body;
    
    const result = await this.service.assignChildToParent(parentId, childId);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });
  
  // Assign a teacher to a class
  assignTeacherToClass = catchAsync(async (req, res) => {
    const { teacherId, classId } = req.body;
    
    const result = await this.service.assignTeacherToClass(teacherId, classId);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });
  
  // Create a new class
  createClass = catchAsync(async (req, res) => {
    const result = await this.service.createClass(req.body);
    
    res.status(201).json({
      status: 'success',
      data: result
    });
  });
  
  // Create a new subject
  createSubject = catchAsync(async (req, res) => {
    const result = await this.service.createSubject(req.body);
    
    res.status(201).json({
      status: 'success',
      data: result
    });
  });
  
  // Get system statistics and reports
  getSystemStats = catchAsync(async (req, res) => {
    const stats = await this.service.getSystemStats();
    
    res.status(200).json({
      status: 'success',
      data: stats
    });
  });
  
  // Get performance statistics for all classes
  getClassPerformance = catchAsync(async (req, res) => {
    const classPerformance = await this.service.getClassPerformance();
    
    res.status(200).json({
      status: 'success',
      data: classPerformance
    });
  });
  
  // Get performance statistics for all subjects
  getSubjectPerformance = catchAsync(async (req, res) => {
    const subjectPerformance = await this.service.getSubjectPerformance();
    
    res.status(200).json({
      status: 'success',
      data: subjectPerformance
    });
  });
  
  // Get list of top performing students
  getTopPerformers = catchAsync(async (req, res) => {
    const { limit } = req.query;
    const topPerformers = await this.service.getTopPerformers(limit ? parseInt(limit) : 4);
    
    res.status(200).json({
      status: 'success',
      data: topPerformers
    });
  });
  
  /**
   * Link Parents with Children in bulk
   * Creates associations between parents and children in bulk
   */
  linkParentChildren = catchAsync(async (req, res, next) => {
    // Validate request body
    if (!Array.isArray(req.body.links) || req.body.links.length === 0) {
      return next(new AppError('Please provide an array of parent-child links', 400, {
        code: 'INVALID_REQUEST_BODY',
        field: 'links'
      }));
    }
    
    // Each link should have parentId and childId
    for (const link of req.body.links) {
      if (!link.parentId || !link.childId) {
        return next(new AppError('Each link must have parentId and childId', 400, {
          code: 'MISSING_REQUIRED_FIELDS',
          fields: ['parentId', 'childId'].filter(field => !link[field])
        }));
      }
    }
    
    // Pass links to the service
    const result = await authService.linkParentChildren(req.body.links);
    
    res.status(200).json({
      status: 'success',
      message: `Successfully linked ${result.successCount} parent-child relationships`,
      data: {
        successful: result.successful,
        failed: result.failed,
        totalProcessed: result.totalProcessed,
        successCount: result.successCount,
        failureCount: result.failureCount
      }
    });
  });

  /**
   * Assign Teachers to Classes in bulk
   * Creates associations between teachers and classes in bulk
   */
  assignTeacherClasses = catchAsync(async (req, res, next) => {
    // Validate request body
    if (!Array.isArray(req.body.assignments) || req.body.assignments.length === 0) {
      return next(new AppError('Please provide an array of teacher-class assignments', 400, {
        code: 'INVALID_REQUEST_BODY',
        field: 'assignments'
      }));
    }
    
    // Each assignment should have teacherId and classId
    for (const assignment of req.body.assignments) {
      if (!assignment.teacherId || !assignment.classId) {
        return next(new AppError('Each assignment must have teacherId and classId', 400, {
          code: 'MISSING_REQUIRED_FIELDS',
          fields: ['teacherId', 'classId'].filter(field => !assignment[field])
        }));
      }
    }
    
    // Pass assignments to the service
    const result = await authService.assignTeacherClasses(req.body.assignments);
    
    res.status(200).json({
      status: 'success',
      message: `Successfully assigned ${result.successCount} teacher-class relationships`,
      data: {
        successful: result.successful,
        failed: result.failed,
        totalProcessed: result.totalProcessed,
        successCount: result.successCount,
        failureCount: result.failureCount
      }
    });
  });
}

module.exports = new AdminController();
