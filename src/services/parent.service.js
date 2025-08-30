const BaseService = require('./base.service');
const db = require('../models');
const { AppError } = require('../utils/error.utils');
const childService = require('./child.service');

class ParentService extends BaseService {
  constructor() {
    super(db.Parent);
    this.User = db.User;
    this.Child = db.Child;
    
    // Add getWeek method to Date prototype if it doesn't exist
    if (!Date.prototype.getWeek) {
      Date.prototype.getWeek = function() {
        const date = new Date(this.getTime());
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
        const week1 = new Date(date.getFullYear(), 0, 4);
        return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
      };
    }
  }
  
  // Create a new parent with user account
  async create(parentData) {
    const { firstName, lastName, email, password, phone, address } = parentData;
    
    try {
      // Check if email already exists
      const existingUser = await this.User.findOne({ where: { email } });
      if (existingUser) {
        throw new AppError(`A user with the email '${email}' already exists`, 400, {
          code: 'UNIQUE_CONSTRAINT_ERROR',
          field: 'email',
          value: email
        });
      }
      
      // Transaction to ensure both user and parent records are created
      const result = await db.sequelize.transaction(async (t) => {
        // Create user first
        const user = await this.User.create({
          firstName,
          lastName,
          email,
          password,
          role: 'parent'
        }, { transaction: t });
        
        // Create parent record
        const parent = await this.model.create({
          userId: user.id,
          phone,
          address
        }, { transaction: t });
        
        return { user, parent };
      });
      
      // Return parent data with user info but without password
      const { user, parent } = result;
      const { password: userPassword, ...userWithoutPassword } = user.toJSON();
      
      return {
        ...parent.toJSON(),
        user: userWithoutPassword
      };
    } catch (error) {
      // If it's already an AppError, just throw it forward
      if (error instanceof AppError) {
        throw error;
      }
      
      // Handle Sequelize unique constraint errors
      if (error.name === 'SequelizeUniqueConstraintError') {
        const field = error.errors && error.errors[0] ? error.errors[0].path : 'field';
        const value = error.errors && error.errors[0] ? error.errors[0].value : '';
        let errorMessage = `A user with this ${field} already exists`;
        
        // If it's email field, provide more specific message
        if (field === 'email') {
          errorMessage = `A user with the email '${value}' already exists`;
        }
        
        throw new AppError(errorMessage, 400, {
          code: 'UNIQUE_CONSTRAINT_ERROR',
          field,
          value
        });
      }
      
      // For other errors, rethrow
      throw error;
    }
  }
  
  // Get parent by ID with user info
  async getById(id) {
    const parent = await this.model.findByPk(id, {
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return parent;
  }
  
  // Override update method to handle parent updates properly
  async update(id, data) {
    // First, fetch the parent record using the model method
    const parent = await this.model.findByPk(id);
    
    if (!parent) {
      return null;
    }
    
    // Extract user-related fields and parent-related fields
    const { 
      firstName, 
      lastName, 
      email,
      password,
      role,
      isActive,
      // Parent specific fields
      phone,
      address,
      ...otherFields
    } = data;
    
    // Start a transaction
    const transaction = await db.sequelize.transaction();
    
    try {
      // Update user information if provided
      if (firstName || lastName || email || password || role !== undefined || isActive !== undefined) {
        const user = await this.User.findByPk(parent.userId);
        
        if (user) {
          const userUpdateData = {};
          if (firstName !== undefined) userUpdateData.firstName = firstName;
          if (lastName !== undefined) userUpdateData.lastName = lastName;
          if (email !== undefined) userUpdateData.email = email;
          if (password !== undefined) userUpdateData.password = password;
          if (role !== undefined) userUpdateData.role = role;
          if (isActive !== undefined) userUpdateData.isActive = isActive;
          
          await user.update(userUpdateData, { transaction });
        }
      }
      
      // Update parent information
      const parentUpdateData = {};
      if (phone !== undefined) parentUpdateData.phone = phone;
      if (address !== undefined) parentUpdateData.address = address;
      
      // Add any other fields that might be part of the parent model
      Object.assign(parentUpdateData, otherFields);
      
      // Only update if there are fields to update
      if (Object.keys(parentUpdateData).length > 0) {
        await parent.update(parentUpdateData, { transaction });
      }
      
      // Commit the transaction
      await transaction.commit();
      
      // Return the updated parent using our getById method
      return this.getById(id);
    } catch (error) {
      // If anything fails, roll back the transaction
      await transaction.rollback();
      throw error;
    }
  }
  
  // Override delete method to handle parent deletion properly
  async delete(id) {
    // First, fetch the parent record using the model method
    const parent = await this.model.findByPk(id);
    
    if (!parent) {
      return null;
    }
    
    // Check if parent has children associated
    const children = await parent.getChildren();
    
    if (children.length > 0) {
      throw new AppError(
        `Cannot delete parent: This parent is linked to ${children.length} child(ren).`,
        400,
        {
          code: 'PARENT_HAS_CHILDREN',
          childCount: children.length,
          children: children.map(c => ({ id: c.id, name: `${c.User?.firstName || ''} ${c.User?.lastName || ''}`.trim() }))
        }
      );
    }
    
    // Get the user ID before deleting the parent
    const userId = parent.userId;
    
    // Start a transaction to ensure both deletions succeed or fail together
    const transaction = await db.sequelize.transaction();
    
    try {
      // Delete the parent record first
      await parent.destroy({ transaction });
      
      // Then delete the associated user record
      const user = await this.User.findByPk(userId);
      if (user) {
        await user.destroy({ transaction });
      }
      
      // Commit the transaction
      await transaction.commit();
      return true;
    } catch (error) {
      // If anything fails, roll back the transaction
      await transaction.rollback();
      throw error;
    }
  }
  
  // Get parent by user ID
  async getParentByUserId(userId) {
    const parent = await this.model.findOne({
      where: { userId },
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return parent;
  }
  
  // Get all parents
  async getAll(filter = {}) {
    const parents = await this.model.findAll({
      where: filter,
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return parents;
  }
  
  // Get all children for a parent
  async getChildren(parentId) {
    const parent = await this.getById(parentId);
    if (!parent) {
      throw new AppError('Parent not found', 404);
    }
    
    const children = await parent.getChildren({
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        },
        {
          model: db.Class
        }
      ]
    });
    
    return children;
  }
  
  // Add a child to parent's account
  async addChild(parentId, childId) {
    const parent = await this.getById(parentId);
    if (!parent) {
      throw new AppError('Parent not found', 404);
    }
    
    const child = await this.Child.findByPk(childId);
    if (!child) {
      throw new AppError('Child not found', 404);
    }
    
    // Add association
    await parent.addChild(child);
    
    return { message: 'Child added to parent successfully' };
  }
  
  // Remove a child from parent's account
  async removeChild(parentId, childId) {
    const parent = await this.getById(parentId);
    if (!parent) {
      throw new AppError('Parent not found', 404);
    }
    
    const child = await this.Child.findByPk(childId);
    if (!child) {
      throw new AppError('Child not found', 404);
    }
    
    // Remove association
    await parent.removeChild(child);
    
    return { message: 'Child removed from parent successfully' };
  }
  
  // Verify parent has access to child
  async verifyChildAccess(parentId, childId) {
    const parent = await this.getById(parentId);
    if (!parent) {
      return false;
    }
    
    const children = await parent.getChildren({
      where: { id: childId }
    });
    
    return children.length > 0;
  }
  
  // Get child's performance (read-only for parents)
  async getChildPerformance(childId, subjectId, term, academicYear) {
    // Get base performance data
    const performances = await childService.getPerformance(childId, subjectId, term, academicYear);
    
    // Get all subjects for this child
    const subjects = await db.Subject.findAll();
    
    // Calculate overall metrics
    let totalScore = 0;
    let totalTests = 0;
    let subjectPerformance = [];
    
    // Get performance by subject
    for (const subject of subjects) {
      const subjectPerfs = await db.Performance.findAll({
        where: { 
          childId,
          subjectId: subject.id,
          ...(term && { term }),
          ...(academicYear && { academicYear })
        },
        order: [['date', 'DESC']]
      });
      
      if (subjectPerfs.length > 0) {
        // Calculate current average
        const currentScore = subjectPerfs.reduce((sum, p) => sum + p.score, 0) / subjectPerfs.length;
        totalScore += currentScore;
        totalTests++;
        
        // Get previous term performance for comparison if available
        let previousScore = null;
        let trend = 'stable';
        
        if (term) {
          const previousTerm = this.getPreviousTerm(term);
          const previousPerfs = await db.Performance.findAll({
            where: { 
              childId,
              subjectId: subject.id,
              term: previousTerm,
              ...(academicYear && { academicYear })
            }
          });
          
          if (previousPerfs.length > 0) {
            previousScore = previousPerfs.reduce((sum, p) => sum + p.score, 0) / previousPerfs.length;
            if (currentScore > previousScore + 2) trend = 'up';
            else if (currentScore < previousScore - 2) trend = 'down';
          }
        }
        
        subjectPerformance.push({
          subjectId: subject.id,
          name: subject.name,
          score: Math.round(currentScore),
          lastUpdated: subjectPerfs[0].date,
          trend
        });
      }
    }
    
    // Calculate class rank (mocked for now)
    // In a real implementation, this would involve querying all students' performances
    const classSize = 32; // Mock value
    const rank = 8; // Mock value
    
    // Calculate overall performance
    const overallScore = totalTests > 0 ? Math.round(totalScore / totalTests) : null;
    
    // Get historical performance for trend
    const performanceTrend = await db.Performance.findAll({
      where: { childId },
      attributes: [
        [db.sequelize.fn('AVG', db.sequelize.col('score')), 'averageScore'],
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('date')), 'month']
      ],
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('date'))],
      order: [[db.sequelize.literal('month'), 'ASC']],
      raw: true
    });
    
    // Format and return the data
    return {
      overallGrade: overallScore,
      rank,
      classSize,
      subjects: {
        count: subjects.length,
        list: subjectPerformance
      },
      performanceTrend: performanceTrend.map(p => ({
        month: p.month,
        score: Math.round(p.averageScore)
      })),
      rawPerformance: performances // Return the original performance data too
    };
  }
  
  // Helper method to get the previous term
  getPreviousTerm(currentTerm) {
    if (currentTerm === 'First Term') return 'Third Term';
    if (currentTerm === 'Second Term') return 'First Term';
    if (currentTerm === 'Third Term') return 'Second Term';
    return currentTerm;
  }
  
  // Get child's attendance (read-only for parents)
  async getChildAttendance(childId, startDate, endDate) {
    // Default to current month if no dates provided
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    const effectiveStartDate = startDate ? new Date(startDate) : firstDayOfMonth;
    const effectiveEndDate = endDate ? new Date(endDate) : lastDayOfMonth;
    
    // Create query object for filtering
    const query = { 
      childId,
      date: {
        [db.Sequelize.Op.between]: [effectiveStartDate, effectiveEndDate]
      }
    };
    
    // Get attendance records
    const attendanceRecords = await db.AttendanceRecord.findAll({
      where: query,
      order: [['date', 'DESC']]
    });
    
    // Calculate attendance statistics
    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(record => record.status === 'present').length;
    const absentDays = attendanceRecords.filter(record => record.status === 'absent').length;
    const lateDays = attendanceRecords.filter(record => record.status === 'late').length;
    
    const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;
    
    // Get monthly attendance breakdown
    const monthlyBreakdown = await this.getMonthlyAttendanceBreakdown(childId);
    
    // Format the response
    return {
      summary: {
        period: {
          start: effectiveStartDate,
          end: effectiveEndDate
        },
        rate: Math.round(attendanceRate),
        total: totalDays,
        present: presentDays,
        absent: absentDays,
        late: lateDays
      },
      monthly: monthlyBreakdown,
      recent: attendanceRecords.slice(0, 10).map(record => ({
        date: record.date,
        status: record.status,
        timeIn: record.timeIn,
        timeOut: record.timeOut,
        note: record.note
      })),
      records: attendanceRecords // Include all records for detailed view
    };
  }
  
  // Helper method to get monthly attendance breakdown
  async getMonthlyAttendanceBreakdown(childId) {
    // Get data for last 3 months
    const today = new Date();
    const threeMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 3, 1);
    
    const records = await db.AttendanceRecord.findAll({
      where: {
        childId,
        date: {
          [db.Sequelize.Op.gte]: threeMonthsAgo
        }
      },
      order: [['date', 'ASC']]
    });
    
    // Group by month
    const monthlyData = {};
    
    records.forEach(record => {
      const monthYear = `${record.date.getMonth() + 1}/${record.date.getFullYear()}`;
      
      if (!monthlyData[monthYear]) {
        monthlyData[monthYear] = {
          month: this.getMonthName(record.date.getMonth()),
          year: record.date.getFullYear(),
          present: 0,
          absent: 0,
          late: 0,
          total: 0
        };
      }
      
      monthlyData[monthYear][record.status]++;
      monthlyData[monthYear].total++;
    });
    
    // Convert to array and calculate rates
    return Object.values(monthlyData)
      .map(month => ({
        ...month,
        rate: month.total > 0 ? Math.round((month.present / month.total) * 100) : 0
      }))
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return this.getMonthIndex(b.month) - this.getMonthIndex(a.month);
      });
  }
  
  // Helper method to get month name
  getMonthName(monthIndex) {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[monthIndex];
  }
  
  // Helper method to get month index from name
  getMonthIndex(monthName) {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months.indexOf(monthName);
  }
  
  // Process payment for tuition
  async processPayment(childId, paymentRecordId, amount, paymentMethod, paymentDetails) {
    // Find the payment record
    const paymentRecord = await db.PaymentRecord.findByPk(paymentRecordId);
    
    if (!paymentRecord) {
      throw new AppError('Payment record not found', 404, {
        code: 'PAYMENT_RECORD_NOT_FOUND',
        field: 'paymentRecordId',
        value: paymentRecordId
      });
    }
    
    // Verify the payment record belongs to this child
    if (paymentRecord.childId !== childId) {
      throw new AppError('Payment record does not belong to this child', 403, {
        code: 'PAYMENT_ACCESS_DENIED',
        field: 'childId',
        value: childId
      });
    }
    
    // Verify the payment amount matches or handle partial payments
    if (amount > paymentRecord.amount) {
      throw new AppError('Payment amount exceeds the required amount', 400, {
        code: 'PAYMENT_AMOUNT_EXCEEDED',
        field: 'amount',
        value: amount,
        details: {
          requestedAmount: amount,
          requiredAmount: paymentRecord.amount
        }
      });
    }
    
    // In a real application, you would integrate with a payment gateway here
    // For this example, we'll mock a successful payment
    
    // For partial payments
    if (amount < paymentRecord.amount) {
      // Update the payment record to reflect partial payment
      await paymentRecord.update({
        paidAmount: (paymentRecord.paidAmount || 0) + amount,
        partiallyPaid: true,
        status: 'partially-paid',
        lastPaymentDate: new Date(),
        lastPaymentMethod: paymentMethod
      });
      
      // Create payment transaction record
      const transaction = await db.PaymentTransaction.create({
        paymentRecordId: paymentRecord.id,
        amount,
        paymentMethod,
        paymentDetails: JSON.stringify(paymentDetails),
        status: 'completed',
        transactionDate: new Date(),
        transactionReference: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      });
      
      return {
        paymentRecord,
        transaction,
        remainingAmount: paymentRecord.amount - (paymentRecord.paidAmount || 0)
      };
    } else {
      // Full payment
      // Update the payment record to mark as paid
      await paymentRecord.update({
        status: 'paid',
        paidAmount: paymentRecord.amount,
        paidDate: new Date(),
        paymentMethod
      });
      
      // Create payment transaction record
      const transaction = await db.PaymentTransaction.create({
        paymentRecordId: paymentRecord.id,
        amount,
        paymentMethod,
        paymentDetails: JSON.stringify(paymentDetails),
        status: 'completed',
        transactionDate: new Date(),
        transactionReference: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      });
      
      return {
        paymentRecord,
        transaction,
        remainingAmount: 0
      };
    }
  }
  
  // Update parent profile
  async updateProfile(parentId, updateData) {
    const parent = await this.getById(parentId);
    
    if (!parent) {
      throw new AppError('Parent not found', 404, {
        code: 'PARENT_NOT_FOUND',
        field: 'id',
        value: parentId
      });
    }
    
    // Update parent details
    const { firstName, lastName, phone, address, ...userData } = updateData;
    
    // Transaction to ensure both user and parent records are updated
    const result = await db.sequelize.transaction(async (t) => {
      // Update user data if provided
      if (firstName || lastName) {
        await this.User.update(
          { 
            ...(firstName && { firstName }), 
            ...(lastName && { lastName })
          },
          { 
            where: { id: parent.userId },
            transaction: t 
          }
        );
      }
      
      // Update parent data
      await parent.update(
        { 
          ...(phone && { phone }), 
          ...(address && { address }),
          ...userData 
        },
        { transaction: t }
      );
      
      // Get updated parent with user info
      return await this.getById(parentId);
    });
    
    return result;
  }
  
  // Generate performance report for a child
  async generatePerformanceReport(childId, term, academicYear, format = 'pdf') {
    // In a real application, this would use a library like PDFKit or Excel.js
    // to generate a report and return the binary data
    
    // For this example, we'll fetch the performance data
    const performance = await this.getChildPerformance(childId, null, term, academicYear);
    
    // Get child details
    const child = await db.Child.findByPk(childId, {
      include: [
        { 
          model: this.User, 
          attributes: { exclude: ['password'] } 
        },
        { 
          model: db.Class 
        }
      ]
    });
    
    if (!child) {
      throw new AppError('Child not found', 404);
    }
    
    // In a real application, you would generate PDF/Excel here
    // For now, we'll just return a mock success message
    return Buffer.from(JSON.stringify({
      message: `Report generated successfully in ${format} format`,
      childName: `${child.User.firstName} ${child.User.lastName}`,
      class: child.Class?.name || 'Not assigned',
      term,
      academicYear,
      performanceData: performance
    }));
  }
  
  // Get child's performance trend over time
  async getChildPerformanceTrend(childId, period = 'term') {
    let groupBy, timeFormat, dateFilter;
    const today = new Date();
    
    // Set up grouping based on requested period
    switch (period) {
      case 'term':
        // Last 3 months
        dateFilter = {
          [db.Sequelize.Op.gte]: new Date(today.getFullYear(), today.getMonth() - 3, 1)
        };
        groupBy = db.sequelize.fn('DATE_TRUNC', 'week', db.sequelize.col('date'));
        timeFormat = 'Week %V';
        break;
      
      case 'year':
        // Last 12 months
        dateFilter = {
          [db.Sequelize.Op.gte]: new Date(today.getFullYear() - 1, today.getMonth(), 1)
        };
        groupBy = db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('date'));
        timeFormat = '%B';
        break;
      
      case 'all':
      default:
        // All time, group by term/academic year
        dateFilter = {};
        groupBy = [db.sequelize.col('term'), db.sequelize.col('academicYear')];
        timeFormat = null;
        break;
    }
    
    // Get performance data grouped by time period
    let performanceTrend;
    
    if (period === 'all') {
      // Special handling for term/academic year grouping
      performanceTrend = await db.Performance.findAll({
        where: { 
          childId,
          ...dateFilter
        },
        attributes: [
          'term', 
          'academicYear',
          [db.sequelize.fn('AVG', db.sequelize.col('score')), 'averageScore'],
          [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']
        ],
        group: ['term', 'academicYear'],
        order: [['academicYear', 'ASC'], ['term', 'ASC']],
        raw: true
      });
      
      // Format results
      return {
        type: 'all',
        data: performanceTrend.map(p => ({
          period: `${p.term} ${p.academicYear}`,
          score: Math.round(p.averageScore),
          count: parseInt(p.count)
        }))
      };
      
    } else {
      // Time-based grouping
      performanceTrend = await db.Performance.findAll({
        where: { 
          childId,
          date: dateFilter
        },
        attributes: [
          [groupBy, 'timePeriod'],
          [db.sequelize.fn('AVG', db.sequelize.col('score')), 'averageScore'],
          [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']
        ],
        group: [groupBy],
        order: [[db.sequelize.col('timePeriod'), 'ASC']],
        raw: true
      });
      
      // Format results with proper date formatting
      return {
        type: period,
        data: performanceTrend.map(p => {
          const date = new Date(p.timePeriod);
          let periodLabel;
          
          if (period === 'term') {
            // Calculate week number
            const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
            const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
            const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
            periodLabel = `Week ${weekNumber}`;
          } else {
            periodLabel = this.getMonthName(date.getMonth());
          }
          
          return {
            period: periodLabel,
            date: p.timePeriod,
            score: Math.round(p.averageScore),
            count: parseInt(p.count)
          };
        })
      };
    }
  }
  
  // Get child's tuition (read-only for parents)
  async getChildTuition(childId, term, academicYear, status) {
    // Get tuition records for this child
    const query = { childId };
    
    // Add optional filters
    if (term) query.term = term;
    if (academicYear) query.academicYear = academicYear;
    
    const tuitionRecords = await db.PaymentRecord.findAll({
      where: query,
      order: [['dueDate', 'DESC']]
    });
    
    // Calculate tuition summary
    const totalFees = tuitionRecords.reduce((sum, record) => sum + record.amount, 0);
    
    const paidRecords = tuitionRecords.filter(record => record.status === 'paid');
    const paidAmount = paidRecords.reduce((sum, record) => sum + record.amount, 0);
    
    const pendingRecords = tuitionRecords.filter(record => record.status === 'pending');
    const pendingAmount = pendingRecords.reduce((sum, record) => sum + record.amount, 0);
    
    const paymentProgress = totalFees > 0 ? (paidAmount / totalFees) * 100 : 0;
    
    // Format payment records for history display
    const paymentHistory = tuitionRecords.map(record => ({
      id: record.id,
      term: record.term,
      academicYear: record.academicYear,
      amount: record.amount,
      dueDate: record.dueDate,
      paidDate: record.paidDate,
      status: record.status,
      paymentMethod: record.paymentMethod || null
    }));
    
    // Return formatted data
    return {
      summary: {
        totalFees,
        paidAmount,
        pendingAmount,
        paymentProgress: Math.round(paymentProgress * 10) / 10
      },
      paymentHistory,
      // If status filter was provided, include filtered records
      ...(status && { 
        filteredRecords: tuitionRecords.filter(record => record.status === status)
      })
    };
  }

  // Get parent dashboard overview with children summary
  async getDashboard(parentId) {
    const parent = await this.getById(parentId);
    if (!parent) {
      throw new AppError('Parent not found', 404);
    }

    // Get all children for this parent
    const children = await parent.getChildren({
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        },
        {
          model: db.Class
        }
      ]
    });

    // Get summary data for each child
    const childrenOverview = await Promise.all(children.map(async (child) => {
      const childId = child.id;
      
      // Get latest performance summary
      const performance = await db.Performance.findAll({
        where: { childId },
        limit: 5,
        order: [['date', 'DESC']],
        include: [{ model: db.Subject }]
      });
      
      // Get recent attendance
      const attendance = await db.AttendanceRecord.findAll({
        where: { childId },
        limit: 5,
        order: [['date', 'DESC']]
      });
      
      // Get tuition with pending payments
      const tuition = await db.Tuition.findAll({
        where: { childId },
        include: [{
          model: db.PaymentRecord,
          as: 'records',
          where: { status: 'pending' },
          required: true
        }],
        limit: 1
      });

      // Calculate performance metrics
      const averageScore = performance.length > 0 
        ? performance.reduce((sum, p) => sum + p.score, 0) / performance.length
        : null;
      
      // Calculate attendance metrics
      const presentDays = attendance.filter(a => a.status === 'present').length;
      const attendanceRate = attendance.length > 0 
        ? (presentDays / attendance.length) * 100
        : null;

      return {
        childId,
        name: `${child.User.firstName} ${child.User.lastName}`,
        class: child.Class ? child.Class.name : 'Not assigned',
        averageScore,
        attendanceRate,
        nextTuitionDue: tuition.length > 0 ? tuition[0] : null
      };
    }));

    return {
      parent: {
        id: parent.id,
        name: `${parent.User.firstName} ${parent.User.lastName}`,
        email: parent.User.email,
        phone: parent.phone
      },
      childrenCount: children.length,
      childrenOverview
    };
  }

  // Get detailed overview of a specific child
  async getChildOverview(parentId, childId) {
    // Verify parent has access to this child
    const hasAccess = await this.verifyChildAccess(parentId, childId);
    if (!hasAccess) {
      throw new AppError('You do not have permission to access this child\'s information', 403, {
        code: 'ACCESS_DENIED',
        field: 'childId',
        value: childId
      });
    }

    // Get child details
    const child = await db.Child.findByPk(childId, {
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        },
        {
          model: db.Class,
          include: [{ model: db.Teacher }]
        }
      ]
    });

    if (!child) {
      throw new AppError('Child not found', 404);
    }

    // Get performance summary by subject
    const performances = await db.Performance.findAll({
      where: { childId },
      include: [{ model: db.Subject }],
      order: [['date', 'DESC']]
    });

    // Group performances by subject
    const subjectPerformances = {};
    performances.forEach(perf => {
      const subjectName = perf.Subject.name;
      if (!subjectPerformances[subjectName]) {
        subjectPerformances[subjectName] = [];
      }
      subjectPerformances[subjectName].push({
        date: perf.date,
        score: perf.score,
        type: perf.type,
        comment: perf.comment
      });
    });

    // Calculate subject averages
    const subjectAverages = Object.keys(subjectPerformances).map(subject => {
      const scores = subjectPerformances[subject];
      const average = scores.reduce((sum, p) => sum + p.score, 0) / scores.length;
      return { subject, average };
    }).sort((a, b) => b.average - a.average);

    // Get recent attendance records
    const attendance = await db.AttendanceRecord.findAll({
      where: { childId },
      limit: 30,
      order: [['date', 'DESC']]
    });

    // Calculate attendance statistics
    const attendanceStats = {
      total: attendance.length,
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length
    };
    attendanceStats.presentRate = attendanceStats.total > 0 
      ? (attendanceStats.present / attendanceStats.total) * 100 
      : 0;

    return {
      child: {
        id: child.id,
        name: `${child.User.firstName} ${child.User.lastName}`,
        age: child.age,
        class: child.Class ? child.Class.name : 'Not assigned',
        enrollmentDate: child.createdAt
      },
      class: child.Class ? {
        id: child.Class.id,
        name: child.Class.name,
        grade: child.Class.grade,
        teacher: child.Class.Teacher ? `${child.Class.Teacher.User.firstName} ${child.Class.Teacher.User.lastName}` : 'Not assigned'
      } : null,
      performance: {
        subjectAverages,
        recentTests: performances.slice(0, 5)
      },
      attendance: {
        stats: attendanceStats,
        recent: attendance.slice(0, 10)
      }
    };
  }

  // Get child's subjects breakdown with detailed performance
  async getChildSubjects(parentId, childId) {
    // Verify parent has access to this child
    const hasAccess = await this.verifyChildAccess(parentId, childId);
    if (!hasAccess) {
      throw new AppError('You do not have permission to access this child\'s information', 403);
    }

    // Get child's class
    const child = await db.Child.findByPk(childId, {
      include: [{ model: db.Class }]
    });

    if (!child) {
      throw new AppError('Child not found', 404);
    }

    if (!child.Class) {
      return { subjects: [] };
    }

    // Get subjects directly
    const subjects = await db.Subject.findAll();
    
    // Get performance for each subject
    const subjectsWithPerformance = await Promise.all(subjects.map(async (subject) => {
      // Get performance records for this subject
      const performances = await db.Performance.findAll({
        where: { 
          childId,
          subjectId: subject.id
        },
        order: [['date', 'DESC']]
      });

      // Calculate performance metrics
      const totalScore = performances.reduce((sum, p) => sum + p.score, 0);
      const averageScore = performances.length > 0 ? totalScore / performances.length : null;
      
      // Get highest and lowest scores
      const scores = performances.map(p => p.score);
      const highestScore = scores.length > 0 ? Math.max(...scores) : null;
      const lowestScore = scores.length > 0 ? Math.min(...scores) : null;

      return {
        subjectId: subject.id,
        name: subject.name,
        description: subject.description,
        teacher: 'Not assigned', // We don't have ClassSubject table, so we can't get teacher info
        performanceCount: performances.length,
        averageScore,
        highestScore,
        lowestScore,
        recentPerformances: performances.slice(0, 5)
      };
    }));

    return {
      subjects: subjectsWithPerformance
    };
  }
}

module.exports = new ParentService();
