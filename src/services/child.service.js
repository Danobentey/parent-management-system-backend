const BaseService = require('./base.service');
const db = require('../models');
const { AppError } = require('../utils/error.utils');
const { Op } = require('sequelize');

class ChildService extends BaseService {
  constructor() {
    super(db.Child);
    this.User = db.User;
    this.Performance = db.Performance;
    this.Attendance = db.Attendance;
    this.Tuition = db.Tuition;
    this.Subject = db.Subject;
    this.Class = db.Class;
  }
  
  // Create a new child (student) with user account
  async create(childData) {
    const { firstName, lastName, email, password, age, classID, ...otherData } = childData;
    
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
      
      // Check if class exists if classID is provided
      if (classID) {
        const classExists = await db.Class.findByPk(classID);
        if (!classExists) {
          throw new AppError(`The specified class does not exist`, 400, {
            code: 'INVALID_CLASS',
            field: 'classID',
            value: classID
          });
        }
      }
      
      // Transaction to ensure both user and child records are created
      const result = await db.sequelize.transaction(async (t) => {
        // Create user first
        const user = await this.User.create({
          firstName,
          lastName,
          email,
          password,
          role: 'child'
        }, { transaction: t });
        
        // Create child record
        const child = await this.model.create({
          userId: user.id,
          age,
          classID,
          ...otherData
        }, { transaction: t });
        
        return { user, child };
      });
      
      // Return child data with user info but without password
      const { user, child } = result;
      const { password: userPassword, ...userWithoutPassword } = user.toJSON();
      
      return {
        ...child.toJSON(),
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
  
  // Get child by ID with user info
  async getById(id) {
    const child = await this.model.findByPk(id, {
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
    
    return child;
  }
  
  // Override update method to handle child updates properly
  async update(id, data) {
    // First, fetch the child record using the model method
    const child = await this.model.findByPk(id);
    
    if (!child) {
      return null;
    }
    
    // Extract user-related fields and child-related fields
    const { 
      firstName, 
      lastName, 
      email,
      password,
      role,
      isActive,
      // Child specific fields
      age,
      classID,
      ...otherFields
    } = data;
    
    // Start a transaction
    const transaction = await db.sequelize.transaction();
    
    try {
      // Update user information if provided
      if (firstName || lastName || email || password || role !== undefined || isActive !== undefined) {
        const user = await this.User.findByPk(child.userId);
        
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
      
      // Update child information
      const childUpdateData = {};
      if (age !== undefined) childUpdateData.age = age;
      if (classID !== undefined) childUpdateData.classID = classID;
      
      // Add any other fields that might be part of the child model
      Object.assign(childUpdateData, otherFields);
      
      // Only update if there are fields to update
      if (Object.keys(childUpdateData).length > 0) {
        await child.update(childUpdateData, { transaction });
      }
      
      // Commit the transaction
      await transaction.commit();
      
      // Return the updated child using our getById method
      return this.getById(id);
    } catch (error) {
      // If anything fails, roll back the transaction
      await transaction.rollback();
      throw error;
    }
  }
  
  // Override delete method to handle child deletion properly
  async delete(id) {
    // First, fetch the child record using the model method
    const child = await this.model.findByPk(id);
    
    if (!child) {
      return null;
    }
    
    // Check if child has performance records
    const performanceCount = await this.Performance.count({
      where: { childId: id }
    });
    
    // Check if child has attendance records
    const attendanceCount = await this.Attendance.count({
      where: { childId: id }
    });
    
    // Check if child has tuition records
    const tuitionCount = await this.Tuition.count({
      where: { childId: id }
    });
    
    if (performanceCount > 0 || attendanceCount > 0 || tuitionCount > 0) {
      const records = {
        performance: performanceCount,
        attendance: attendanceCount,
        tuition: tuitionCount
      };
      
      throw new AppError(
        `Cannot delete child: This child has associated records.`,
        400,
        {
          code: 'CHILD_HAS_RECORDS',
          records
        }
      );
    }
    
    // Get the user ID before deleting the child
    const userId = child.userId;
    
    // Start a transaction to ensure both deletions succeed or fail together
    const transaction = await db.sequelize.transaction();
    
    try {
      // Remove the child from any parents
      const ParentChild = db.sequelize.models.ParentChild;
      if (ParentChild) {
        await ParentChild.destroy({
          where: { childId: id },
          transaction
        });
      }
      
      // Delete the child record
      await child.destroy({ transaction });
      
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
  
  // Get all children, optionally filtered by class
  async getAll(filter = {}) {
    const { classID, ...otherFilters } = filter;
    
    const whereClause = { ...otherFilters };
    if (classID) {
      whereClause.classID = classID;
    }
    
    const children = await this.model.findAll({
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
    
    return children;
  }
  
  // Get child's academic performance
  async getPerformance(childId, subjectId, term, academicYear) {
    const whereClause = { childId };
    
    if (subjectId) {
      whereClause.subjectId = subjectId;
    }
    
    // Term and academic year would be part of a future feature
    // when we add those fields to the Performance model
    
    const performances = await this.Performance.findAll({
      where: whereClause,
      include: [
        {
          model: this.Subject
        }
      ],
      order: [['date', 'DESC']]
    });
    
    return performances;
  }
  
  // Get child's attendance records
  async getAttendance(childId, startDate, endDate) {
    const whereClause = { childId };
    
    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.date = {
        [Op.gte]: new Date(startDate)
      };
    } else if (endDate) {
      whereClause.date = {
        [Op.lte]: new Date(endDate)
      };
    }
    
    const attendance = await this.Attendance.findAll({
      where: whereClause,
      include: [
        {
          model: this.Class
        }
      ],
      order: [['date', 'DESC']]
    });
    
    return attendance;
  }
  
  // Get child's tuition records
  async getTuition(childId, term, academicYear, status) {
    const whereClause = { childId };
    
    if (term) {
      whereClause.term = term;
    }
    
    if (academicYear) {
      whereClause.academicYear = academicYear;
    }
    
    if (status) {
      whereClause.status = status;
    }
    
    const tuition = await this.Tuition.findAll({
      where: whereClause,
      order: [['dueDate', 'DESC']]
    });
    
    return tuition;
  }
  
  // Add child to class
  async addToClass(childId, classId) {
    const child = await this.getById(childId);
    if (!child) {
      throw new AppError('Child not found', 404);
    }
    
    const classRecord = await this.Class.findByPk(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    child.classID = classId;
    await child.save();
    
    return child;
  }
}

module.exports = new ChildService();
