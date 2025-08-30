const BaseController = require('./base.controller');
const teacherService = require('../services/teacher.service');
const { catchAsync } = require('../utils/error.utils');

class TeacherController extends BaseController {
  constructor() {
    super(teacherService);
    
    // Additional methods specific to teachers
    this.getClasses = this.getClasses.bind(this);
    this.getStudents = this.getStudents.bind(this);
    this.updateAttendance = this.updateAttendance.bind(this);
    this.recordPerformance = this.recordPerformance.bind(this);
  }
  
  // Get classes taught by teacher
  getClasses = catchAsync(async (req, res) => {
    const { id } = req.params;
    
    const classes = await this.service.getClasses(id);
    
    res.status(200).json({
      status: 'success',
      results: classes.length,
      data: classes
    });
  });
  
  // Get students taught by teacher
  getStudents = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { classId } = req.query;
    
    const students = await this.service.getStudents(id, classId);
    
    res.status(200).json({
      status: 'success',
      results: students.length,
      data: students
    });
  });
  
  // Update attendance for a class
  updateAttendance = catchAsync(async (req, res) => {
    const { classId, date, attendanceRecords } = req.body;
    
    // Validate required fields
    if (!classId) {
      return res.status(400).json({
        status: 'fail',
        message: 'Class ID is required'
      });
    }
    
    if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Attendance records must be provided as an array'
      });
    }
    
    // Get the teacher ID from the user ID
    const db = require('../models');
    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id }
    });
    
    if (!teacher) {
      return res.status(403).json({
        status: 'fail',
        message: 'You must be a teacher to perform this action'
      });
    }
    
    // Verify teacher is assigned to this class
    const hasAccess = await this.service.verifyClassAccess(teacher.id, classId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You are not assigned to this class'
      });
    }
    
    const result = await this.service.updateAttendance(classId, date, attendanceRecords);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });
  
  // Record student performance
  recordPerformance = catchAsync(async (req, res) => {
    const { childId } = req.params;
    const { subjectId, assessmentType, score, maxScore, comments } = req.body;
    
    // Get the teacher ID from the user ID (since req.user.id is the User model ID, not Teacher model ID)
    const db = require('../models');
    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id }
    });
    
    if (!teacher) {
      return res.status(403).json({
        status: 'fail',
        message: 'You must be a teacher to perform this action'
      });
    }
    
    // Verify teacher is authorized to update this child's performance
    const hasAccess = await this.service.verifyStudentAccess(teacher.id, childId, subjectId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You are not authorized to record performance for this student/subject'
      });
    }
    
    const result = await this.service.recordPerformance(childId, subjectId, {
      assessmentType,
      score,
      maxScore,
      comments
    });
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });
}

module.exports = new TeacherController();
