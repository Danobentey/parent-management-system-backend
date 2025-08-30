const BaseController = require('./base.controller');
const classService = require('../services/class.service');
const { catchAsync } = require('../utils/error.utils');

class ClassController extends BaseController {
  constructor() {
    super(classService);
    
    // Additional methods specific to classes
    this.getStudents = this.getStudents.bind(this);
    this.getTeachers = this.getTeachers.bind(this);
    this.getAttendance = this.getAttendance.bind(this);
    
    // Override methods for better error handling
    this.create = this.create.bind(this);
    this.delete = this.delete.bind(this);
  }
  
  // Override create method with better validation
  create = catchAsync(async (req, res) => {
    // Basic validation
    if (!req.body.name) {
      return res.status(400).json({
        status: 'fail',
        message: 'Class name is required',
        error: {
          code: 'MISSING_REQUIRED_FIELD',
          field: 'name'
        }
      });
    }
    
    const result = await this.service.create(req.body);
    
    res.status(201).json({
      status: 'success',
      message: 'Class created successfully',
      data: result
    });
  });
  
  // Override delete method with better error handling
  delete = catchAsync(async (req, res) => {
    const { id } = req.params;
    const forceRemoveStudents = req.query.force === 'true';
    
    try {
      const result = await this.service.delete(id, { forceRemoveStudents });
      
      if (!result) {
        return res.status(404).json({
          status: 'fail',
          message: `Class with ID ${id} not found`
        });
      }
      
      let message = 'Class deleted successfully';
      if (forceRemoveStudents) {
        message += '. All students have been unassigned from this class.';
      }
      
      res.status(200).json({
        status: 'success',
        message
      });
    } catch (error) {
      if (error.statusCode === 400 && error.code === 'FOREIGN_KEY_CONSTRAINT') {
        return res.status(400).json({
          status: 'fail',
          message: error.message,
          error: {
            code: error.code,
            childrenCount: error.childrenCount,
            details: error.details,
            solution: "Add '?force=true' to the URL to automatically unassign all students"
          }
        });
      }
      
      throw error;
    }
  });
  
  // Get students in a class
  getStudents = catchAsync(async (req, res) => {
    const { id } = req.params;
    
    const students = await this.service.getStudents(id);
    
    res.status(200).json({
      status: 'success',
      results: students.length,
      data: students
    });
  });
  
  // Get teachers assigned to a class
  getTeachers = catchAsync(async (req, res) => {
    const { id } = req.params;
    
    const teachers = await this.service.getTeachers(id);
    
    res.status(200).json({
      status: 'success',
      results: teachers.length,
      data: teachers
    });
  });
  
  // Get attendance records for a class
  getAttendance = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { date } = req.query;
    
    const attendance = await this.service.getAttendance(id, date);
    
    res.status(200).json({
      status: 'success',
      data: attendance
    });
  });
}

module.exports = new ClassController();
