const BaseController = require('./base.controller');
const childService = require('../services/child.service');
const { catchAsync } = require('../utils/error.utils');

class ChildController extends BaseController {
  constructor() {
    super(childService);
    
    // Additional methods specific to children
    this.getPerformance = this.getPerformance.bind(this);
    this.getAttendance = this.getAttendance.bind(this);
    this.getTuition = this.getTuition.bind(this);
  }
  
  // Get child's academic performance
  getPerformance = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { subjectId, term, academicYear } = req.query;
    
    const performance = await this.service.getPerformance(id, subjectId, term, academicYear);
    
    res.status(200).json({
      status: 'success',
      data: performance
    });
  });
  
  // Get child's attendance records
  getAttendance = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { startDate, endDate } = req.query;
    
    const attendance = await this.service.getAttendance(id, startDate, endDate);
    
    res.status(200).json({
      status: 'success',
      data: attendance
    });
  });
  
  // Get child's tuition records
  getTuition = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { term, academicYear, status } = req.query;
    
    const tuition = await this.service.getTuition(id, term, academicYear, status);
    
    res.status(200).json({
      status: 'success',
      data: tuition
    });
  });
  
  // Add child to class
  addToClass = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { classId } = req.body;
    
    const result = await this.service.addToClass(id, classId);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });
}

module.exports = new ChildController();
