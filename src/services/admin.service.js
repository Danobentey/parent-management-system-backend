const BaseService = require('./base.service');
const db = require('../models');
const { AppError } = require('../utils/error.utils');
const parentService = require('./parent.service');
const teacherService = require('./teacher.service');
const childService = require('./child.service');

class AdminService extends BaseService {
  constructor() {
    super(db.Admin);
    this.User = db.User;
    this.Teacher = db.Teacher;
    this.Parent = db.Parent;
    this.Child = db.Child;
    this.Class = db.Class;
    this.Subject = db.Subject;
  }
  
  // Create a new admin with user account
  async create(adminData) {
    const { firstName, lastName, email, password } = adminData;
    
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
      
      // Transaction to ensure both user and admin records are created
      const result = await db.sequelize.transaction(async (t) => {
        // Create user first
        const user = await this.User.create({
          firstName,
          lastName,
          email,
          password,
          role: 'admin'
        }, { transaction: t });
        
        // Create admin record
        const admin = await this.model.create({
          userId: user.id
        }, { transaction: t });
        
        return { user, admin };
      });
      
      // Return admin data with user info but without password
      const { user, admin } = result;
      const { password: userPassword, ...userWithoutPassword } = user.toJSON();
      
      return {
        ...admin.toJSON(),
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
  
  // Get admin by ID with user info
  async getById(id) {
    const admin = await this.model.findByPk(id, {
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return admin;
  }
  
  // Override update method to handle admin updates properly
  async update(id, data) {
    // First, fetch the admin record using the model method
    const admin = await this.model.findByPk(id);
    
    if (!admin) {
      return null;
    }
    
    // Extract user-related fields and admin-related fields
    const { 
      firstName, 
      lastName, 
      email,
      password,
      role,
      isActive,
      ...otherFields
    } = data;
    
    // Start a transaction
    const transaction = await db.sequelize.transaction();
    
    try {
      // Update user information if provided
      if (firstName || lastName || email || password || role !== undefined || isActive !== undefined) {
        const user = await this.User.findByPk(admin.userId);
        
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
      
      // Update admin information if there are any admin-specific fields
      if (Object.keys(otherFields).length > 0) {
        await admin.update(otherFields, { transaction });
      }
      
      // Commit the transaction
      await transaction.commit();
      
      // Return the updated admin using our getById method
      return this.getById(id);
    } catch (error) {
      // If anything fails, roll back the transaction
      await transaction.rollback();
      throw error;
    }
  }
  
  // Override delete method to handle admin deletion properly
  async delete(id) {
    // First, fetch the admin record using the model method
    const admin = await this.model.findByPk(id);
    
    if (!admin) {
      return null;
    }
    
    // Check if this is the last admin account
    const adminCount = await this.model.count();
    if (adminCount <= 1) {
      throw new AppError(
        "Cannot delete the last admin account",
        400,
        {
          code: 'LAST_ADMIN',
          message: 'At least one admin must exist in the system'
        }
      );
    }
    
    // Get the user ID before deleting the admin
    const userId = admin.userId;
    
    // Start a transaction to ensure both deletions succeed or fail together
    const transaction = await db.sequelize.transaction();
    
    try {
      // Delete the admin record first
      await admin.destroy({ transaction });
      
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
  
  // Get all admins
  async getAll(filter = {}) {
    const admins = await this.model.findAll({
      where: filter,
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return admins;
  }
  
  // Create a new teacher
  async createTeacher(teacherData) {
    return await teacherService.create(teacherData);
  }
  
  // Create a new parent
  async createParent(parentData) {
    return await parentService.create(parentData);
  }
  
  // Create a new child
  async createChild(childData) {
    return await childService.create(childData);
  }
  
  // Assign a child to a parent
  async assignChildToParent(parentId, childId) {
    return await parentService.addChild(parentId, childId);
  }
  
  // Create a new class
  async createClass(classData) {
    const { name, teacherId } = classData;
    
    // Check if teacher exists if provided
    if (teacherId) {
      const teacher = await this.Teacher.findByPk(teacherId);
      if (!teacher) {
        throw new AppError('Teacher not found', 404);
      }
    }
    
    const newClass = await this.Class.create({
      name,
      teacherID: teacherId
    });
    
    return newClass;
  }
  
  // Create a new subject
  async createSubject(subjectData) {
    const { name, description } = subjectData;
    
    const newSubject = await this.Subject.create({
      name,
      description
    });
    
    return newSubject;
  }
  
  // Assign a teacher to a class
  async assignTeacherToClass(teacherId, classId) {
    const teacher = await this.Teacher.findByPk(teacherId);
    if (!teacher) {
      throw new AppError('Teacher not found', 404);
    }
    
    const classRecord = await this.Class.findByPk(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    // Add association
    await teacher.addClass(classRecord);
    
    // Update class with primary teacher if not already set
    if (!classRecord.teacherID) {
      classRecord.teacherID = teacherId;
      await classRecord.save();
    }
    
    // Update teacher student count
    const studentCount = await this.Child.count({
      where: { classID: classId }
    });
    
    teacher.totalStudent = (teacher.totalStudent || 0) + studentCount;
    await teacher.save();
    
    return { message: 'Teacher assigned to class successfully' };
  }
  
  // Get system statistics
  async getSystemStats() {
    const totalStudents = await this.Child.count();
    const totalTeachers = await this.Teacher.count();
    const totalParents = await this.Parent.count();
    const totalClasses = await this.Class.count();
    const totalSubjects = await this.Subject.count();
    
    // Calculate average attendance across all students
    const attendanceRecords = await db.AttendanceRecord.findAll({
      attributes: [
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'totalCount'],
        [db.sequelize.fn('SUM', 
          db.sequelize.literal(`CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END`)), 
          'presentCount']
      ]
    });
    
    // Calculate average performance across all students
    const performances = await db.Performance.findAll({
      attributes: [
        [db.sequelize.fn('AVG', 
          db.sequelize.literal('(CAST("Performance"."score" AS DECIMAL) / CAST("Performance"."maxScore" AS DECIMAL)) * 100')), 
          'averagePerformance']
      ],
      where: {
        score: { [db.Sequelize.Op.not]: null },
        maxScore: { 
          [db.Sequelize.Op.not]: null,
          [db.Sequelize.Op.gt]: 0 
        }
      }
    });
    
    // Get average attendance percentage
    const totalCount = parseInt(attendanceRecords[0]?.dataValues?.totalCount || 0);
    const presentCount = parseInt(attendanceRecords[0]?.dataValues?.presentCount || 0);
    const averageAttendance = totalCount > 0
      ? (presentCount / totalCount) * 100
      : 0;
      
    // Get average performance percentage
    const averagePerformance = performances[0]?.dataValues?.averagePerformance 
      ? parseFloat(performances[0].dataValues.averagePerformance)
      : 0;
      
    return {
      totalStudents,
      totalTeachers,
      totalParents,
      totalClasses,
      totalSubjects,
      averageAttendance: parseFloat(averageAttendance.toFixed(1)),
      averagePerformance: parseFloat(averagePerformance.toFixed(1))
    };
  }
  
  // Get performance statistics for all classes
  async getClassPerformance() {
    // Get all classes
    const classes = await this.Class.findAll({
      include: [{
        model: this.Child,
        as: 'childList', // Use the correct alias defined in the Class model
        attributes: ['id'],
        include: [{
          model: db.User,
          attributes: ['firstName', 'lastName']
        }]
      }]
    });
    
    // Process class performance data
    const classPerformance = await Promise.all(classes.map(async (classItem) => {
      const classId = classItem.id;
      const className = classItem.name;
      const studentCount = classItem.childList ? classItem.childList.length : 0;
      
      // Use the sequelize model approach with correct model references
      const performances = await db.Performance.findAll({
        attributes: [
          [db.sequelize.fn('AVG', 
            db.sequelize.literal('(CAST("Performance"."score" AS DECIMAL) / CAST("Performance"."maxScore" AS DECIMAL)) * 100')), 
            'averageGrade']
        ],
        include: [{
          model: this.Child,
          required: true,
          attributes: [],
          where: { 
            classID: classId 
          }
        }],
        raw: true
      });
      
      // Use the sequelize model approach with aggregation
      const attendance = await db.AttendanceRecord.findAll({
        attributes: [
          [db.sequelize.fn('COUNT', db.sequelize.col('AttendanceRecord.id')), 'totalCount'],
          [db.sequelize.fn('SUM', 
            db.sequelize.literal(`CASE WHEN "AttendanceRecord"."status" IN ('present', 'late') THEN 1 ELSE 0 END`)), 
            'presentCount']
        ],
        include: [{
          model: db.Attendance,
          required: true,
          attributes: [],
          include: [{
            model: this.Child,
            required: true,
            attributes: [],
            where: { 
              classID: classId 
            }
          }]
        }],
        raw: true
      });
      
      // Calculate average grade
      const averageGrade = performances[0]?.averageGrade
        ? parseFloat(performances[0].averageGrade)
        : 0;
        
      // Calculate attendance rate
      const totalCount = parseInt(attendance[0]?.totalCount || 0);
      const presentCount = parseInt(attendance[0]?.presentCount || 0);
      const attendanceRate = totalCount > 0
        ? (presentCount / totalCount) * 100
        : 0;
        
      return {
        id: classId,
        name: className,
        studentCount,
        grade: parseFloat(averageGrade.toFixed(1)),
        attendance: parseFloat(attendanceRate.toFixed(1))
      };
    }));
    
    return classPerformance;
  }
  
  // Get performance statistics for all subjects
  async getSubjectPerformance() {
    // Get all subjects
    const subjects = await this.Subject.findAll();
    
    // Process subject performance data
    const subjectPerformance = await Promise.all(subjects.map(async (subject) => {
      const subjectId = subject.id;
      const subjectName = subject.name;
      
      // Get average grade for this subject
      const performances = await db.Performance.findAll({
        attributes: [
          [db.sequelize.fn('AVG', 
            db.sequelize.literal('(CAST("Performance"."score" AS DECIMAL) / CAST("Performance"."maxScore" AS DECIMAL)) * 100')), 
            'averageGrade']
        ],
        where: {
          subjectId,
          score: { [db.Sequelize.Op.not]: null },
          maxScore: { 
            [db.Sequelize.Op.not]: null,
            [db.Sequelize.Op.gt]: 0 
          }
        }
      });
      
      // Calculate trend based on recent performances (last 2 terms)
      const recentPerformances = await db.Performance.findAll({
        attributes: [
          'term',
          [db.sequelize.fn('AVG', 
            db.sequelize.literal('(CAST("Performance"."score" AS DECIMAL) / CAST("Performance"."maxScore" AS DECIMAL)) * 100')), 
            'termAverage']
        ],
        where: {
          subjectId,
          score: { [db.Sequelize.Op.not]: null },
          maxScore: { 
            [db.Sequelize.Op.not]: null,
            [db.Sequelize.Op.gt]: 0 
          }
        },
        group: ['term'],
        order: [['term', 'DESC']],
        limit: 2
      });
      
      // Calculate average grade
      const averageGrade = performances[0]?.dataValues?.averageGrade
        ? parseFloat(performances[0].dataValues.averageGrade)
        : 0;
        
      // Determine trend (up, down, or stable)
      let trend = 'stable';
      if (recentPerformances.length >= 2) {
        const currentTerm = parseFloat(recentPerformances[0].dataValues.termAverage);
        const previousTerm = parseFloat(recentPerformances[1].dataValues.termAverage);
        
        if (currentTerm > previousTerm + 2) {
          trend = 'up';
        } else if (currentTerm < previousTerm - 2) {
          trend = 'down';
        }
      }
        
      return {
        id: subjectId,
        name: subjectName,
        averageGrade: parseFloat(averageGrade.toFixed(1)),
        trend
      };
    }));
    
    return subjectPerformance;
  }
  
  // Get list of top performing students
  async getTopPerformers(limit = 4) {
    // Get all students with their performance data
    const students = await this.Child.findAll({
      include: [
        {
          model: this.User,
          attributes: ['firstName', 'lastName']
        },
        {
          model: this.Class,
          attributes: ['name']
        },
        {
          model: db.Performance,
          attributes: ['score', 'maxScore']
        }
      ]
    });
    
    // Calculate average performance for each student
    const studentsWithPerformance = students.map(student => {
      const performances = student.Performances || [];
      
      let totalPercentage = 0;
      let validPerformances = 0;
      
      performances.forEach(perf => {
        if (perf.score !== null && perf.maxScore !== null && perf.maxScore > 0) {
          totalPercentage += (perf.score / perf.maxScore) * 100;
          validPerformances++;
        }
      });
      
      const averagePerformance = validPerformances > 0
        ? totalPercentage / validPerformances
        : 0;
        
      return {
        id: student.id,
        firstName: student.User?.firstName || '',
        lastName: student.User?.lastName || '',
        grade: student.Class?.name || '',
        performance: parseFloat(averagePerformance.toFixed(1))
      };
    });
    
    // Sort by performance (highest first) and take the top performers
    const topPerformers = studentsWithPerformance
      .sort((a, b) => b.performance - a.performance)
      .slice(0, limit);
      
    return topPerformers;
  }
}

module.exports = new AdminService();
