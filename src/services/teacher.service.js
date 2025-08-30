const BaseService = require('./base.service');
const db = require('../models');
const { AppError } = require('../utils/error.utils');
const { Op } = require('sequelize');

class TeacherService extends BaseService {
  constructor() {
    super(db.Teacher);
    this.User = db.User;
    this.Class = db.Class;
    this.Child = db.Child;
    this.Subject = db.Subject;
    this.Performance = db.Performance;
    this.Attendance = db.Attendance;
  }
  
  // Create a new teacher with user account
  async create(teacherData) {
    const { firstName, lastName, email, password, department, qualification, specialization, joinDate } = teacherData;
    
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
      
      // Transaction to ensure both user and teacher records are created
      const result = await db.sequelize.transaction(async (t) => {
        // Create user first
        const user = await this.User.create({
          firstName,
          lastName,
          email,
          password,
          role: 'teacher'
        }, { transaction: t });
        
        // Create teacher record with additional fields if provided
        const teacher = await this.model.create({
          userId: user.id,
          totalStudent: 0,
          department,
          qualification,
          specialization,
          joinDate
        }, { transaction: t });
        
        return { user, teacher };
      });
      
      // Return teacher data with user info but without password
      const { user, teacher } = result;
      const { password: userPassword, ...userWithoutPassword } = user.toJSON();
      
      return {
        ...teacher.toJSON(),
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
  
  // Get teacher by ID with user info
    async getById(id) {
      const teacher = await this.model.findByPk(id, {
        include: [
          {
            model: this.User,
            attributes: { exclude: ['password'] }
          }
        ]
      });
      if (!teacher) return null;

      // Fetch extra profile info from the user table and teacher table
      const user = teacher.User ? teacher.User.toJSON() : {};
      // Merge teacher and user info, prioritizing teacher fields
      return {
        id: teacher.id,
        userId: teacher.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        department: teacher.department || user.department,
        qualification: teacher.qualification || user.qualification,
        specialization: teacher.specialization || user.specialization,
        joinDate: teacher.joinDate || user.joinDate,
        totalStudent: teacher.totalStudent,
        isActive: user.isActive,
        createdAt: teacher.createdAt,
        updatedAt: teacher.updatedAt,
        user: user
      };
    }
  
  // Get all teachers
  async getAll(filter = {}) {
    const teachers = await this.model.findAll({
      where: filter,
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    // Transform teachers data to include more information
    const enhancedTeachers = teachers.map(teacher => {
      const user = teacher.User ? teacher.User.toJSON() : {};
      
      // Merge teacher and user info, prioritizing teacher fields
      return {
        id: teacher.id,
        userId: teacher.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        department: teacher.department || user.department,
        qualification: teacher.qualification || user.qualification,
        specialization: teacher.specialization || user.specialization,
        joinDate: teacher.joinDate || user.joinDate,
        totalStudent: teacher.totalStudent,
        isActive: user.isActive,
        createdAt: teacher.createdAt,
        updatedAt: teacher.updatedAt,
        user: user
      };
    });
    
    return enhancedTeachers;
  }
  
  // Get classes taught by teacher
  async getClasses(teacherId) {
    // Get the raw teacher model instance (not the enhanced object from getById)
    const teacherInstance = await this.model.findByPk(teacherId);
    if (!teacherInstance) {
      throw new AppError('Teacher not found', 404);
    }
    
    // Get classes where teacher teaches (many-to-many relationship)
    const classesAsTeacher = await teacherInstance.getClasses();
    
    // Get classes where teacher is the class teacher
    const classesAsClassTeacher = await this.Class.findAll({
      where: { teacherID: teacherId }
    });
    
    // Combine and deduplicate classes (in case a teacher both teaches in a class and is its class teacher)
    const classIds = new Set();
    const allClasses = [];
    
    // Process classes from many-to-many relationship
    for (const cls of classesAsTeacher) {
      if (!classIds.has(cls.id)) {
        classIds.add(cls.id);
        allClasses.push(cls);
      }
    }
    
    // Process classes where teacher is class teacher
    for (const cls of classesAsClassTeacher) {
      if (!classIds.has(cls.id)) {
        classIds.add(cls.id);
        allClasses.push(cls);
      }
    }
    
    return allClasses;
  }
  
  // Get students taught by teacher
  async getStudents(teacherId, classId) {
    // First check if the teacher exists
    const teacherExists = await this.model.findByPk(teacherId);
    if (!teacherExists) {
      throw new AppError('Teacher not found', 404);
    }
    
    let whereClause = {};
    if (classId) {
      whereClause.classID = classId;
    } else {
      // Get all classes taught by this teacher using our fixed getClasses method
      const classes = await this.getClasses(teacherId);
      const classIds = classes.map(cls => cls.id);
      
      if (classIds.length > 0) {
        whereClause.classID = { [Op.in]: classIds };
      }
    }
    
    const students = await this.Child.findAll({
      where: whereClause,
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        },
        {
          model: this.Class
        }
      ]
    });
    
    return students;
  }
  
  // Verify teacher is assigned to a class
  async verifyClassAccess(teacherId, classId) {
    // Get the raw teacher model instance
    const teacherInstance = await this.model.findByPk(teacherId);
    if (!teacherInstance) {
      return false;
    }
    
    // Check if teacher teaches in this class (many-to-many relationship)
    const classesAsTeacher = await teacherInstance.getClasses({
      where: { id: classId }
    });
    
    // Check if teacher is the class teacher for this class
    const classesAsClassTeacher = await this.Class.findAll({
      where: { 
        id: classId,
        teacherID: teacherId 
      }
    });
    
    // Return true if teacher has any relationship with the class
    return classesAsTeacher.length > 0 || classesAsClassTeacher.length > 0;
  }
  
  // Verify teacher can update a student's performance
  async verifyStudentAccess(teacherId, childId, subjectId) {
    // Get the raw teacher model instance
    const teacherInstance = await this.model.findByPk(teacherId);
    if (!teacherInstance) {
      return false;
    }
    
    // Get student
    const child = await this.Child.findByPk(childId);
    if (!child) {
      return false;
    }
    
    // Check if teacher teaches this class
    const hasClassAccess = await this.verifyClassAccess(teacherId, child.classID);
    
    if (!hasClassAccess) {
      return false;
    }
    
    // Check if teacher teaches this subject
    const teacherSubjects = await teacherInstance.getSubjects();
    const subjectIds = teacherSubjects.map(subj => subj.id);
    
    return subjectIds.includes(parseInt(subjectId));
  }
  
  // Update attendance for a class
  async updateAttendance(classId, date, attendanceRecords) {
    const classRecord = await this.Class.findByPk(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    // Format date if it's a string
    const attendanceDate = date ? new Date(date) : new Date();
    
    // Check if attendanceRecords is an array
    if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
      throw new AppError('Attendance records must be an array', 400);
    }
    
    // Transaction to update attendance records
    const result = await db.sequelize.transaction(async (t) => {
      // Process each attendance record
      const createdRecords = [];
      
      for (const record of attendanceRecords) {
        const { childId, status, notes, timeIn, timeOut } = record;
        
        // Check if child exists and belongs to the class
        const child = await this.Child.findOne({
          where: {
            id: childId,
            classID: classId
          }
        });
        
        if (!child) {
          throw new AppError(`Child with ID ${childId} not found or not in this class`, 404);
        }
        
        // First find or create the main attendance record for this child and class
        let [attendance, created] = await this.Attendance.findOrCreate({
          where: {
            childId,
            classId
          },
          defaults: {
            childId,
            classId,
            totalDays: 0,
            presentDays: 0,
            absentDays: 0,
            lateDays: 0
          },
          transaction: t
        });
        
        // Check if the attendance record for this date already exists in AttendanceRecord
        let attendanceRecord = await db.AttendanceRecord.findOne({
          where: {
            childId,
            attendanceId: attendance.id,
            date: attendanceDate
          },
          transaction: t
        });
        
        // Calculate status counts for updating the main attendance record
        // Use safe Number conversions to ensure we don't have type issues
        let totalDays = Number(attendance.totalDays) || 0;
        let presentDays = Number(attendance.presentDays) || 0;
        let absentDays = Number(attendance.absentDays) || 0;
        let lateDays = Number(attendance.lateDays) || 0;
        
        // Track if it's a new record or status change
        let isNewRecord = false;
        let oldStatus = '';
        
        if (attendanceRecord) {
          oldStatus = attendanceRecord.status;
          
          // Update the existing record
          attendanceRecord = await attendanceRecord.update({
            status,
            notes,
            timeIn,
            timeOut
          }, { transaction: t });
        } else {
          // Create new record
          attendanceRecord = await db.AttendanceRecord.create({
            childId,
            attendanceId: attendance.id,
            date: attendanceDate,
            status,
            notes,
            timeIn,
            timeOut
          }, { transaction: t });
          
          // It's a new record, so increment totalDays
          totalDays += 1;
          isNewRecord = true;
        }
        
        // If not a new record, we need to adjust counts based on the status change
        if (!isNewRecord) {
          // Decrement old status count
          if (oldStatus === 'present') presentDays = Math.max(0, presentDays - 1);
          else if (oldStatus === 'absent') absentDays = Math.max(0, absentDays - 1);
          else if (oldStatus === 'late') lateDays = Math.max(0, lateDays - 1);
        }
        
        // Increment the appropriate status count
        if (status === 'present') presentDays += 1;
        else if (status === 'absent') absentDays += 1;
        else if (status === 'late') lateDays += 1;
        
        // Calculate attendance rate
        const attendanceRate = totalDays > 0 
          ? ((presentDays + lateDays) / totalDays) * 100
          : 0;
        
        // Update the main attendance record with all values together to avoid partial updates
        await attendance.update({
          totalDays,
          presentDays,
          absentDays, 
          lateDays,
          attendanceRate
        }, { transaction: t });
        
        createdRecords.push(attendanceRecord);
      }
      
      return createdRecords;
    });
    
    return result;
  }
  
  // Record student performance
  async recordPerformance(childId, subjectId, performanceData) {
    const child = await this.Child.findByPk(childId);
    if (!child) {
      throw new AppError('Child not found', 404);
    }
    
    const subject = await this.Subject.findByPk(subjectId);
    if (!subject) {
      throw new AppError('Subject not found', 404);
    }
    
    const { assessmentType, score, maxScore, comments } = performanceData;
    
    const performance = await this.Performance.create({
      childId,
      subjectId,
      assessmentType,
      score,
      maxScore,
      comments,
      date: new Date()
    });
    
    return performance;
  }

  // Override update method to handle teacher updates properly
  async update(id, data) {
    // First, fetch the teacher record using the original model method (not our custom getById)
    const teacher = await this.model.findByPk(id);
    
    if (!teacher) {
      return null;
    }
    
    // Extract user-related fields and teacher-related fields
    const { 
      firstName, 
      lastName, 
      email,
      password,
      role,
      isActive,
      // Teacher specific fields
      department,
      qualification,
      specialization,
      joinDate,
      totalStudent,
      ...otherFields
    } = data;
    
    // Start a transaction
    const transaction = await db.sequelize.transaction();
    
    try {
      // Update user information if provided
      if (firstName || lastName || email || password || role !== undefined || isActive !== undefined) {
        const user = await this.User.findByPk(teacher.userId);
        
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
      
      // Update teacher information
      const teacherUpdateData = {};
      if (department !== undefined) teacherUpdateData.department = department;
      if (qualification !== undefined) teacherUpdateData.qualification = qualification;
      if (specialization !== undefined) teacherUpdateData.specialization = specialization;
      if (joinDate !== undefined) teacherUpdateData.joinDate = joinDate;
      if (totalStudent !== undefined) teacherUpdateData.totalStudent = totalStudent;
      
      // Add any other fields that might be part of the teacher model
      Object.assign(teacherUpdateData, otherFields);
      
      // Only update if there are fields to update
      if (Object.keys(teacherUpdateData).length > 0) {
        await teacher.update(teacherUpdateData, { transaction });
      }
      
      // Commit the transaction
      await transaction.commit();
      
      // Return the updated teacher using our enhanced getById method
      return this.getById(id);
    } catch (error) {
      // If anything fails, roll back the transaction
      await transaction.rollback();
      throw error;
    }
  }

  // Override delete method to handle teacher deletion properly
  async delete(id) {
    // First, fetch the teacher record using the original model method (not our custom getById)
    const teacher = await this.model.findByPk(id);
    
    if (!teacher) {
      return null;
    }
    
    // Check if teacher is assigned to any class as a class teacher
    const classesAsClassTeacher = await this.Class.findAll({
      where: { teacherID: id }
    });
    
    // Check if teacher is assigned to any class through the many-to-many relationship
    const classesAsTeacher = await teacher.getClasses();
    
    const allTeacherClasses = [...classesAsClassTeacher, ...classesAsTeacher];
    
    if (allTeacherClasses.length > 0) {
      throw new AppError(
        `Cannot delete teacher: This teacher is assigned to ${allTeacherClasses.length} class(es).`,
        400,
        {
          code: 'TEACHER_HAS_CLASSES',
          classCount: allTeacherClasses.length,
          classes: allTeacherClasses.map(c => ({ id: c.id, name: c.name }))
        }
      );
    }
    
    // Get the user ID before deleting the teacher
    const userId = teacher.userId;
    
    // Start a transaction to ensure both deletions succeed or fail together
    const transaction = await db.sequelize.transaction();
    
    try {
      // Delete the teacher record first
      await teacher.destroy({ transaction });
      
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
}

module.exports = new TeacherService();
