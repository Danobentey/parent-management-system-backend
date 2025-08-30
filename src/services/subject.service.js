const BaseService = require('./base.service');
const db = require('../models');
const { AppError } = require('../utils/error.utils');
const { Op } = require('sequelize');

class SubjectService extends BaseService {
  constructor() {
    super(db.Subject);
    this.Child = db.Child;
    this.Teacher = db.Teacher;
    this.User = db.User;
    this.Performance = db.Performance;
    this.Class = db.Class;
  }
  
  // Get subject by ID
  async getById(id) {
    const subject = await this.model.findByPk(id);
    
    return subject;
  }
  
  // Get all subjects
  async getAll(filter = {}) {
    const subjects = await this.model.findAll({
      where: filter
    });
    
    return subjects;
  }
  
  // Get students taking a subject
  async getStudents(subjectId) {
    const subject = await this.getById(subjectId);
    if (!subject) {
      throw new AppError('Subject not found', 404);
    }
    
    const students = await subject.getChildren({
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
  
  // Get teachers teaching a subject
  async getTeachers(subjectId) {
    const subject = await this.getById(subjectId);
    if (!subject) {
      throw new AppError('Subject not found', 404);
    }
    
    const teachers = await subject.getTeachers({
      include: [
        {
          model: this.User,
          attributes: { exclude: ['password'] }
        }
      ]
    });
    
    return teachers;
  }
  
  // Get performance stats for a subject
  async getPerformance(subjectId, classId, term, academicYear) {
    const subject = await this.getById(subjectId);
    if (!subject) {
      throw new AppError('Subject not found', 404);
    }
    
    let whereClause = { subjectId };
    
    // Add class filter if provided
    if (classId) {
      // Get all children in the class
      const classStudents = await db.Child.findAll({
        where: { classID: classId },
        attributes: ['id']
      });
      
      const studentIds = classStudents.map(student => student.id);
      if (studentIds.length > 0) {
        whereClause.childId = { [Op.in]: studentIds };
      } else {
        // No students in this class
        return [];
      }
    }
    
    // Term and academic year would be part of a future feature
    
    const performances = await this.Performance.findAll({
      where: whereClause,
      include: [
        {
          model: this.Child,
          include: [
            {
              model: this.User,
              attributes: { exclude: ['password'] }
            },
            {
              model: this.Class
            }
          ]
        }
      ]
    });
    
    // Calculate statistics
    let totalScores = 0;
    let maxPossibleScore = 0;
    
    performances.forEach(perf => {
      totalScores += parseFloat(perf.score);
      maxPossibleScore += parseFloat(perf.maxScore);
    });
    
    const averageScore = performances.length > 0 ? totalScores / performances.length : 0;
    const averagePercentage = maxPossibleScore > 0 ? (totalScores / maxPossibleScore) * 100 : 0;
    
    return {
      performances,
      stats: {
        totalAssessments: performances.length,
        averageScore,
        averagePercentage
      }
    };
  }
  
  // Assign subject to teacher
  async assignToTeacher(subjectId, teacherId) {
    const subject = await this.getById(subjectId);
    if (!subject) {
      throw new AppError('Subject not found', 404);
    }
    
    const teacher = await this.Teacher.findByPk(teacherId);
    if (!teacher) {
      throw new AppError('Teacher not found', 404);
    }
    
    await teacher.addSubject(subject);
    
    return { message: 'Subject assigned to teacher successfully' };
  }
  
  // Add student to subject
  async addStudent(subjectId, childId) {
    const subject = await this.getById(subjectId);
    if (!subject) {
      throw new AppError('Subject not found', 404);
    }
    
    const child = await this.Child.findByPk(childId);
    if (!child) {
      throw new AppError('Child not found', 404);
    }
    
    await subject.addChild(child);
    
    return { message: 'Child added to subject successfully' };
  }
}

module.exports = new SubjectService();
