const BaseController = require('./base.controller');
const parentService = require('../services/parent.service');
const { catchAsync } = require('../utils/error.utils');

class ParentController extends BaseController {
  constructor() {
    super(parentService);
    
    // Additional methods specific to parents
    this.getChildren = this.getChildren.bind(this);
    this.addChild = this.addChild.bind(this);
    this.removeChild = this.removeChild.bind(this);
    this.viewChildPerformance = this.viewChildPerformance.bind(this);
    this.getDashboard = this.getDashboard.bind(this);
    this.getChildOverview = this.getChildOverview.bind(this);
    this.getChildAttendance = this.getChildAttendance.bind(this);
    this.getChildTuition = this.getChildTuition.bind(this);
    this.getChildSubjects = this.getChildSubjects.bind(this);
    this.getChildPerformanceTrend = this.getChildPerformanceTrend.bind(this);
    this.makePayment = this.makePayment.bind(this);
    this.updateProfile = this.updateProfile.bind(this);
    this.downloadPerformanceReport = this.downloadPerformanceReport.bind(this);
  }
  
  // Get all children for a parent
  getChildren = catchAsync(async (req, res) => {
    const { id } = req.params;
    
    const children = await this.service.getChildren(id);
    
    res.status(200).json({
      status: 'success',
      results: children.length,
      data: children
    });
  });
  
  // Add a child to parent's account
  addChild = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { childId } = req.body;
    
    const result = await this.service.addChild(id, childId);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });
  
  // Remove a child from parent's account
  removeChild = catchAsync(async (req, res) => {
    const { id, childId } = req.params;
    
    await this.service.removeChild(id, childId);
    
    res.status(200).json({
      status: 'success',
      message: 'Child removed successfully'
    });
  });
  
  // View child's performance (read-only for parents)
  viewChildPerformance = catchAsync(async (req, res) => {
    const { id, childId } = req.params;
    const { subjectId, term, academicYear } = req.query;
    
    // First verify that this child belongs to the parent
    const hasAccess = await this.service.verifyChildAccess(id, childId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to access this child\'s information'
      });
    }
    
    const performance = await this.service.getChildPerformance(childId, subjectId, term, academicYear);
    
    res.status(200).json({
      status: 'success',
      data: performance
    });
  });

  // Get parent dashboard overview with children summary
  getDashboard = catchAsync(async (req, res) => {
    let parentId;
    
    // Check if we're getting dashboard without parent ID (from /dashboard route)
    // or with parent ID (from /:id/dashboard route)
    if (!req.params.id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = req.params.id;
    }
    
    const dashboardData = await this.service.getDashboard(parentId);
    
    res.status(200).json({
      status: 'success',
      data: dashboardData
    });
  });

  // Get detailed child overview for parent
  getChildOverview = catchAsync(async (req, res) => {
    let parentId;
    const { id, childId } = req.params;
    
    // Check if we're getting child overview without parent ID (from /children/:childId/overview route)
    // or with parent ID (from /:id/children/:childId/overview route)
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
    }
    
    const childOverview = await this.service.getChildOverview(parentId, childId);
    
    res.status(200).json({
      status: 'success',
      data: childOverview
    });
  });

  // Get child attendance records for parent
  getChildAttendance = catchAsync(async (req, res) => {
    let parentId;
    const { id, childId } = req.params;
    const { startDate, endDate } = req.query;
    
    // Check if we're getting attendance without parent ID
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
    }
    
    // Verify that this child belongs to the parent
    const hasAccess = await this.service.verifyChildAccess(parentId, childId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to access this child\'s information'
      });
    }
    
    const attendance = await this.service.getChildAttendance(childId, startDate, endDate);
    
    res.status(200).json({
      status: 'success',
      results: attendance.length,
      data: attendance
    });
  });

  // Get child tuition records for parent
  getChildTuition = catchAsync(async (req, res) => {
    let parentId;
    const { id, childId } = req.params;
    const { term, academicYear, status } = req.query;
    
    // Check if we're getting tuition without parent ID
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
    }
    
    // Verify that this child belongs to the parent
    const hasAccess = await this.service.verifyChildAccess(parentId, childId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to access this child\'s information'
      });
    }
    
    const tuition = await this.service.getChildTuition(childId, term, academicYear, status);
    
    res.status(200).json({
      status: 'success',
      results: tuition.length,
      data: tuition
    });
  });

  // Get child subjects breakdown
  getChildSubjects = catchAsync(async (req, res) => {
    let parentId;
    const { id, childId } = req.params;
    
    // Check if we're getting subjects without parent ID
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
    }
    
    const subjects = await this.service.getChildSubjects(parentId, childId);
    
    res.status(200).json({
      status: 'success',
      data: subjects
    });
  });
  
  // Get child performance trend over time
  getChildPerformanceTrend = catchAsync(async (req, res) => {
    let parentId;
    const { id, childId } = req.params;
    const { period = 'term' } = req.query;
    
    // Check if we're getting performance trend without parent ID
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
    }
    
    // Verify that this child belongs to the parent
    const hasAccess = await this.service.verifyChildAccess(parentId, childId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to access this child\'s information'
      });
    }
    
    const trendData = await this.service.getChildPerformanceTrend(childId, period);
    
    res.status(200).json({
      status: 'success',
      data: trendData
    });
  });

  // Process payment for child's tuition
  makePayment = catchAsync(async (req, res) => {
    let parentId;
    const { id, childId } = req.params;
    const { paymentRecordId, amount, paymentMethod, paymentDetails } = req.body;
    
    // Check if we're making payment without parent ID
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
    }
    
    // Verify that this child belongs to the parent
    const hasAccess = await this.service.verifyChildAccess(parentId, childId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to access this child\'s information'
      });
    }
    
    if (!paymentRecordId) {
      return res.status(400).json({
        status: 'fail',
        message: 'Payment record ID is required'
      });
    }
    
    // Process the payment
    const paymentResult = await this.service.processPayment(
      childId,
      paymentRecordId,
      amount,
      paymentMethod,
      paymentDetails
    );
    
    res.status(200).json({
      status: 'success',
      message: 'Payment processed successfully',
      data: paymentResult
    });
  });
  
  // Update parent profile
  updateProfile = catchAsync(async (req, res) => {
    let parentId;
    const { id } = req.params;
    
    // Check if we're updating profile without parent ID
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
      
      // Only allow users to update their own profile unless they're admin
      if (req.user.role !== 'admin' && parentId !== req.user.id) {
        return res.status(403).json({
          status: 'fail',
          message: 'You do not have permission to update this profile'
        });
      }
    }
    
    // Filter out fields that shouldn't be directly updated
    const { password, role, email, ...updateData } = req.body;
    
    // Update profile
    const updatedProfile = await this.service.updateProfile(parentId, updateData);
    
    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: updatedProfile
    });
  });

  // Generate and download performance report for a child
  downloadPerformanceReport = catchAsync(async (req, res) => {
    let parentId;
    const { id, childId } = req.params;
    const { term, academicYear, format = 'pdf' } = req.query;
    
    // Check if we're generating report without parent ID
    if (!id) {
      // Get the parent record for the authenticated user
      const parent = await this.service.getParentByUserId(req.user.id);
      if (!parent) {
        return res.status(404).json({
          status: 'fail',
          message: 'Parent profile not found for authenticated user'
        });
      }
      parentId = parent.id;
    } else {
      parentId = id;
    }
    
    // Verify that this child belongs to the parent
    const hasAccess = await this.service.verifyChildAccess(parentId, childId);
    
    if (!hasAccess) {
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to access this child\'s information'
      });
    }
    
    // Generate the report
    const reportData = await this.service.generatePerformanceReport(childId, term, academicYear, format);
    
    // Set appropriate headers for download
    res.setHeader('Content-Type', format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=performance-report-${childId}.${format}`);
    
    // Send the report data
    res.status(200).send(reportData);
  });
}

module.exports = new ParentController();
