const BaseController = require('./base.controller');
const subjectService = require('../services/subject.service');
const { catchAsync } = require('../utils/error.utils');

class SubjectController extends BaseController {
  constructor() {
    super(subjectService);
    
    // Additional methods specific to subjects
    this.getStudents = this.getStudents.bind(this);
    this.getTeachers = this.getTeachers.bind(this);
    this.getPerformance = this.getPerformance.bind(this);
  }
  
  // Get students taking a subject
  getStudents = catchAsync(async (req, res) => {
    const { id } = req.params;
    
    const students = await this.service.getStudents(id);
    
    res.status(200).json({
      status: 'success',
      results: students.length,
      data: students
    });
  });
  
  // Get teachers teaching a subject
  getTeachers = catchAsync(async (req, res) => {
    const { id } = req.params;
    
    const teachers = await this.service.getTeachers(id);
    
    res.status(200).json({
      status: 'success',
      results: teachers.length,
      data: teachers
    });
  });
  
  // Get performance stats for a subject
  getPerformance = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { classId, term, academicYear } = req.query;
    
    const performance = await this.service.getPerformance(id, classId, term, academicYear);
    
    res.status(200).json({
      status: 'success',
      data: performance
    });
  });
}

module.exports = new SubjectController();
