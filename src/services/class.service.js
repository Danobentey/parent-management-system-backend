const BaseService = require('./base.service');
const db = require('../models');
const { AppError } = require('../utils/error.utils');
const { Op } = require('sequelize');

class ClassService extends BaseService {
  constructor() {
    super(db.Class);
    this.Child = db.Child;
    this.Teacher = db.Teacher;
    this.User = db.User;
    this.Attendance = db.Attendance;
  }
  
  // Override the create method for classes with improved error handling
  async create(data) {
    try {
      // Check if a class with this name already exists
      const existingClass = await this.model.findOne({
        where: {
          name: data.name
        }
      });
      
      if (existingClass) {
        throw new AppError(`A class with the name '${data.name}' already exists`, 400, {
          code: 'UNIQUE_CONSTRAINT_ERROR',
          field: 'name',
          value: data.name
        });
      }
      
      // Check if teacher exists if teacherID is provided
      if (data.teacherID) {
        const teacher = await this.Teacher.findByPk(data.teacherID);
        if (!teacher) {
          throw new AppError(`The specified teacher does not exist`, 400, {
            code: 'INVALID_TEACHER',
            field: 'teacherID',
            value: data.teacherID
          });
        }
      }
      
      return await this.model.create(data);
    } catch (error) {
      // If it's already an AppError, just throw it forward
      if (error instanceof AppError) {
        throw error;
      }
      
      // Handle Sequelize unique constraint errors
      if (error.name === 'SequelizeUniqueConstraintError') {
        const field = error.errors && error.errors[0] ? error.errors[0].path : 'field';
        const value = error.errors && error.errors[0] ? error.errors[0].value : '';
        
        throw new AppError(`A class with this ${field} already exists`, 400, {
          code: 'UNIQUE_CONSTRAINT_ERROR',
          field,
          value
        });
      }
      
      // For other errors, rethrow
      throw error;
    }
  }
  
  // Get class by ID
  async getById(id) {
    const classRecord = await this.model.findByPk(id, {
      include: [
        {
          model: this.Teacher,
          include: [
            {
              model: this.User,
              attributes: { exclude: ['password'] }
            }
          ]
        }
      ]
    });
    
    return classRecord;
  }
  
  // Override update method for classes with improved error handling
  async update(id, data) {
    try {
      // Get class instance
      const classRecord = await this.model.findByPk(id);
      
      if (!classRecord) {
        return null;
      }
      
      // Check for unique name constraint if name is being changed
      if (data.name && data.name !== classRecord.name) {
        const existingClass = await this.model.findOne({
          where: {
            name: data.name,
            id: { [Op.ne]: id } // Exclude current class
          }
        });
        
        if (existingClass) {
          throw new AppError(`A class with the name '${data.name}' already exists`, 400, {
            code: 'UNIQUE_CONSTRAINT_ERROR',
            field: 'name',
            value: data.name
          });
        }
      }
      
      // Check if teacher exists if teacherID is being updated
      if (data.teacherID) {
        const teacher = await this.Teacher.findByPk(data.teacherID);
        if (!teacher) {
          throw new AppError(`The specified teacher does not exist`, 400, {
            code: 'INVALID_TEACHER',
            field: 'teacherID',
            value: data.teacherID
          });
        }
      }
      
      // Update the class
      await classRecord.update(data);
      
      // Return updated class with associations
      return this.getById(id);
      
    } catch (error) {
      // If it's already an AppError, just throw it forward
      if (error instanceof AppError) {
        throw error;
      }
      
      // Handle Sequelize unique constraint errors
      if (error.name === 'SequelizeUniqueConstraintError') {
        const field = error.errors && error.errors[0] ? error.errors[0].path : 'field';
        const value = error.errors && error.errors[0] ? error.errors[0].value : '';
        
        throw new AppError(`A class with this ${field} already exists`, 400, {
          code: 'UNIQUE_CONSTRAINT_ERROR',
          field,
          value
        });
      }
      
      // For other errors, rethrow
      throw error;
    }
  }
  
  // Get all classes
  async getAll(filter = {}) {
    const classes = await this.model.findAll({
      where: filter,
      include: [
        {
          model: this.Teacher,
          include: [
            {
              model: this.User,
              attributes: { exclude: ['password'] }
            }
          ]
        }
      ]
    });
    
    return classes;
  }
  
  // Get students in a class
  async getStudents(classId) {
    const classRecord = await this.getById(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    const students = await this.Child.findAll({
      where: { classID: classId },
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return students;
  }
  
  // Get teachers assigned to a class
  async getTeachers(classId) {
    const classRecord = await this.getById(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    const teachers = await classRecord.getTeachers({
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return teachers;
  }
  
  // Get attendance records for a class
  async getAttendance(classId, date) {
    const classRecord = await this.getById(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    let whereClause = { classId };
    
    // Filter by date if provided
    if (date) {
      const attendanceDate = new Date(date);
      whereClause.date = {
        [Op.gte]: new Date(attendanceDate.setHours(0, 0, 0, 0)),
        [Op.lt]: new Date(attendanceDate.setHours(23, 59, 59, 999))
      };
    }
    
    const attendanceRecords = await this.Attendance.findAll({
      where: whereClause,
      include: [
        {
          model: this.Child,
          include: [
            {
              model: this.User,
              attributes: { exclude: ['password'] }
            }
          ]
        }
      ],
      order: [['date', 'DESC']]
    });
    
    return attendanceRecords;
  }
  
  // Add student to class
  async addStudent(classId, childId) {
    const classRecord = await this.getById(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    const child = await this.Child.findByPk(childId);
    if (!child) {
      throw new AppError('Child not found', 404);
    }
    
    child.classID = classId;
    await child.save();
    
    return child;
  }
  
  // Remove student from class
  async removeStudent(classId, childId) {
    const classRecord = await this.getById(classId);
    if (!classRecord) {
      throw new AppError('Class not found', 404);
    }
    
    const child = await this.Child.findOne({
      where: {
        id: childId,
        classID: classId
      }
    });
    
    if (!child) {
      throw new AppError('Child not found in this class', 404);
    }
    
    child.classID = null;
    await child.save();
    
    return { message: 'Child removed from class successfully' };
  }
  
  // Method to remove all students from a class
  async removeAllStudents(classId) {
    // Update all children in this class to have no class (set classID to null)
    const result = await this.Child.update(
      { classID: null },
      { where: { classID: classId } }
    );
    
    return result[0]; // Return the number of updated records
  }
  
  // Override delete method to handle foreign key constraints gracefully
  async delete(id, options = {}) {
    try {
      // Check if class exists
      const classRecord = await this.getById(id);
      if (!classRecord) {
        return null;
      }
      
      // Check for children in this class
      const studentsCount = await this.Child.count({
        where: { classID: id }
      });
      
      // If there are students and forceRemoveStudents is not set to true
      if (studentsCount > 0 && !options.forceRemoveStudents) {
        throw new AppError(
          `Cannot delete class: There are ${studentsCount} students currently assigned to this class. Please reassign or remove these students before deleting the class.`,
          400,
          {
            code: 'FOREIGN_KEY_CONSTRAINT',
            childrenCount: studentsCount,
            details: 'Students must be reassigned or removed before deleting a class'
          }
        );
      } else if (studentsCount > 0 && options.forceRemoveStudents) {
        // Remove all students from the class if forced
        await this.removeAllStudents(id);
      }
      
      // Check for teacher assignments
      const TeacherClasses = db.sequelize.models.TeacherClasses;
      const teacherAssignments = await TeacherClasses.count({
        where: { classId: id }
      });
      
      // First remove teacher assignments
      if (teacherAssignments > 0) {
        await TeacherClasses.destroy({
          where: { classId: id }
        });
      }
      
      // Delete the class
      await classRecord.destroy();
      return true;
    } catch (error) {
      // If it's already an AppError, just throw it forward
      if (error instanceof AppError) {
        throw error;
      }
      
      // Handle foreign key constraint errors
      if (error.name === 'SequelizeForeignKeyConstraintError') {
        throw new AppError(
          'Cannot delete class: There are still students assigned to this class. Please reassign or remove these students first.',
          400,
          {
            code: 'FOREIGN_KEY_CONSTRAINT',
            details: 'Students must be reassigned or removed before deleting a class'
          }
        );
      }
      
      // For other errors, rethrow
      throw error;
    }
  }
}

module.exports = new ClassService();
