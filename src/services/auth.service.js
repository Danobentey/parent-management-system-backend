const { AppError } = require('../utils/error.utils');
const { generateToken, verifyToken } = require('../utils/jwt.utils');
const { generateInitialPassword } = require('../utils/password.utils');
const tokenBlacklistService = require('./tokenBlacklist.service');
const db = require('../models');
const logger = require('../utils/logger');
const { Sequelize } = require('sequelize');
const sequelize = db.sequelize;
const User = db.User;
const Parent = db.Parent;
const Teacher = db.Teacher;
const Child = db.Child;
const Admin = db.Admin;

/**
 * Authentication Service
 * Handles user registration, login, and password management
 */
class AuthService {
  /**
   * Register a new user
   * @param {Object} userData - User data for registration
   * @param {String} userData.firstName - First name of the user
   * @param {String} userData.lastName - Last name of the user
   * @param {String} userData.email - Email of the user
   * @param {String} [userData.password] - Password (optional - will be auto-generated if not provided)
   * @param {String} [userData.role] - User role (defaults to 'parent')
   * @returns {Object} User object with generated password (if auto-generated)
   */
  async register(userData) {
    // Check if user already exists (case-insensitive email comparison)
    const existingUser = await User.findOne({
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('email')),
        sequelize.fn('LOWER', userData.email)
      )
    });
    
    if (existingUser) {
      throw new AppError('Email already in use', 400, {
        code: 'EMAIL_IN_USE',
        field: 'email',
        value: userData.email
      });
    }
    
    try {
      // Generate a password if none is provided
      let generatedPassword = null;
      if (!userData.password) {
        generatedPassword = generateInitialPassword(userData);
        userData.password = generatedPassword;
      }
      
      // Use transaction to ensure both user and role-specific profile are created or none
      const result = await db.sequelize.transaction(async (t) => {
        // Create new user
        const newUser = await User.create({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          password: userData.password,
          role: userData.role || 'parent' // Default role is parent
        }, { transaction: t });
        
        // Create corresponding profile based on role
        switch (newUser.role) {
          case 'parent':
            await Parent.create({
              id: newUser.id,
              userId: newUser.id,
              occupation: userData.occupation || null,
              phoneNumber: userData.phoneNumber || null,
              address: userData.address || null
            }, { transaction: t });
            break;
            
          case 'teacher':
            await Teacher.create({
              id: newUser.id,
              userId: newUser.id,
              department: userData.department || null,
              qualification: userData.qualification || null,
              specialization: userData.specialization || null,
              joinDate: userData.joinDate || new Date()
            }, { transaction: t });
            break;
            
          case 'child':
            if (!userData.classID) {
              throw new AppError('Class ID is required for child registration', 400, {
                code: 'MISSING_REQUIRED_FIELD',
                field: 'classID'
              });
            }
            
            // Check if the class exists before trying to create the child
            const classExists = await db.Class.findByPk(userData.classID, { transaction: t });
            if (!classExists) {
              throw new AppError('The specified Class ID does not exist', 400, {
                code: 'INVALID_CLASS_ID',
                field: 'classID',
                value: userData.classID
              });
            }
            
            await Child.create({
              id: newUser.id,
              userId: newUser.id,
              classID: userData.classID,
              age: userData.age || 0,
              gender: userData.gender || null,
              dateOfBirth: userData.dateOfBirth || null,
              admissionDate: userData.admissionDate || new Date(),
              rollNumber: userData.rollNumber || null
            }, { transaction: t });
            break;
            
          case 'admin':
            await Admin.create({
              id: newUser.id,
              userId: newUser.id,
              department: userData.department || 'Administration'
            }, { transaction: t });
            break;
            
          default:
            throw new AppError(`Invalid role: ${newUser.role}`, 400, {
              code: 'INVALID_ROLE',
              field: 'role',
              value: newUser.role
            });
        }
        
        // Return user data
        const { password, ...userWithoutPassword } = newUser.toJSON();
        
        // Include the generated password in the response (only once during creation)
        const response = {
          user: userWithoutPassword
        };
        
        // Add the generated password to the response if one was created
        if (generatedPassword) {
          response.generatedPassword = generatedPassword;
        }
        
        return response;
      });
      
      return result;
    } catch (error) {
      // If it's already an AppError, just throw it forward
      if (error instanceof AppError) {
        throw error;
      }
      
      // Otherwise wrap it in an AppError
      throw new AppError(`Registration failed: ${error.message}`, 500, {
        code: 'REGISTRATION_FAILED',
        details: error.message
      });
    }
  }
  
  /**
   * Login user
   * @param {String} email - User email
   * @param {String} password - User password
   * @param {String} [expectedRole] - Expected user role (optional)
   * @returns {Object} User and token
   */
  async login(email, password, expectedRole = null) {
    // Check if user exists with case-insensitive email comparison
    const user = await User.findOne({
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('email')),
        sequelize.fn('LOWER', email)
      )
    });
    
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Incorrect email or password', 401, {
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    // Check if user account is active
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated', 401, {
        code: 'ACCOUNT_DEACTIVATED'
      });
    }
    
    // Disallow child login - the application is only for parents, teachers, and admins
    if (user.role === 'child') {
      throw new AppError('Student accounts cannot access this application', 403, {
        code: 'UNAUTHORIZED_ROLE',
        actualRole: user.role
      });
    }

    // Validate user's role - either must match expected role or expected role must be null
    // AND the role must be one of the valid system roles (excluding 'child')
    if (
      (expectedRole && user.role !== expectedRole) || 
      !['admin', 'teacher', 'parent'].includes(user.role)
    ) {
      throw new AppError(`Access denied. This login page is for ${expectedRole || 'authorized'} users only.`, 403, {
        code: 'INVALID_ROLE_FOR_LOGIN',
        expectedRole: expectedRole || 'valid role',
        actualRole: user.role
      });
    }
    
    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();
    
    // Generate JWT token
    const token = generateToken(user);
    
    // Return user data (exclude password) and token
    const { password: userPassword, ...userWithoutPassword } = user.toJSON();
    
    return {
      user: userWithoutPassword,
      token
    };
  }
  
  /**
   * Get user profile
   * @param {String} userId - User ID
   * @returns {Object} User profile
   */
  async getProfile(userId) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new AppError('User not found', 404, {
        code: 'USER_NOT_FOUND',
        field: 'userId',
        value: userId
      });
    }
    
    // Return user data without password
    const { password, ...userWithoutPassword } = user.toJSON();
    
    return userWithoutPassword;
  }

  /**
   * Change user password
   * @param {String} userId - User ID
   * @param {String} currentPassword - Current password
   * @param {String} newPassword - New password
   * @returns {Boolean} Success status
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new AppError('User not found', 404, {
        code: 'USER_NOT_FOUND',
        field: 'userId',
        value: userId
      });
    }
    
    // Verify current password
    if (!(await user.comparePassword(currentPassword))) {
      throw new AppError('Current password is incorrect', 401, {
        code: 'INVALID_CURRENT_PASSWORD',
        field: 'currentPassword'
      });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    return true;
  }

  /**
   * Admin change user password (no current password verification)
   * @param {String} userId - User ID to change password for
   * @param {String} newPassword - New password
   * @returns {Boolean} Success status
   */
  async adminChangePassword(userId, newPassword) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new AppError('User not found', 404, {
        code: 'USER_NOT_FOUND',
        field: 'userId',
        value: userId
      });
    }
    
    // Update password - no current password verification needed for admin
    user.password = newPassword;
    await user.save();
    
    return true;
  }
  
  /**
   * Admin change user password by email (no current password verification)
   * @param {String} email - Email of the user to change password for
   * @param {String} newPassword - New password
   * @returns {Object} User object and success status
   */
  async adminChangePasswordByEmail(email, newPassword) {
    // Case-insensitive email search
    const user = await User.findOne({
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('email')),
        sequelize.fn('LOWER', email)
      )
    });
    
    if (!user) {
      throw new AppError('User not found', 404, {
        code: 'USER_NOT_FOUND',
        field: 'email',
        value: email
      });
    }
    
    // Update password - no current password verification needed for admin
    user.password = newPassword;
    await user.save();
    
    // Return user data without password
    const { password, ...userWithoutPassword } = user.toJSON();
    
    return {
      user: userWithoutPassword,
      success: true
    };
  }

  /**
   * Logout user by blacklisting their token
   * @param {String} token - JWT token to blacklist
   * @returns {Boolean} Success status
   */
  async logout(token) {
    try {
      // Verify and decode the token to get expiration time
      const decoded = verifyToken(token);
      
      // Blacklist the token with its expiration time
      await tokenBlacklistService.blacklistToken(token, decoded.exp);
      
      logger.info(`User ${decoded.id} logged out successfully`);
      return true;
    } catch (error) {
      logger.error('Logout error:', error);
      throw new AppError('Logout failed', 500, {
        code: 'LOGOUT_FAILED',
        details: error.message
      });
    }
  }

  /**
   * Register multiple users in bulk
   * 
   * This method handles the bulk registration of multiple users with different roles.
   * It validates each user's data, checks for duplicate emails both within the batch
   * and in the database, and creates users with their role-specific profiles.
   * The method returns detailed results of successful and failed registrations.
   * 
   * Each user is processed in its own transaction to ensure that failures don't
   * affect other users in the batch.
   *
   * @param {Array} usersData - Array of user data objects
   * @param {string} usersData[].firstName - First name of each user
   * @param {string} usersData[].lastName - Last name of each user
   * @param {string} usersData[].email - Email address of each user
   * @param {string} [usersData[].password] - Password for each user (optional - will be auto-generated if not provided)
   * @param {string} [usersData[].phoneNumber] - Phone number (used for password generation if password not provided)
   * @param {string} usersData[].role - Role of each user (admin, teacher, parent, child)
   * 
   * @returns {Object} Results of bulk registration containing:
   * @returns {Array} successful - Array of successfully registered users (includes generatedPassword if auto-generated)
   * @returns {Array} failed - Array of failed registrations with error details
   * @returns {number} totalProcessed - Total number of users processed
   * @returns {number} successCount - Count of successful registrations
   * @returns {number} failureCount - Count of failed registrations
   * 
   * @throws {AppError} If there's a system-level error during processing
   */
  async bulkRegister(usersData) {
    // Prepare result tracking
    const result = {
      successful: [],
      failed: [],
      totalProcessed: usersData.length,
      successCount: 0,
      failureCount: 0
    };

    // Pre-validate emails to avoid duplicate email errors within the batch (case-insensitive)
    const emailSet = new Set();
    for (const userData of usersData) {
      const emailLowerCase = userData.email.toLowerCase();
      if (emailSet.has(emailLowerCase)) {
        result.failed.push({
          data: userData,
          error: {
            message: 'Duplicate email in batch',
            code: 'DUPLICATE_EMAIL_IN_BATCH'
          }
        });
        result.failureCount++;
        // Skip this user
        continue;
      }
      emailSet.add(emailLowerCase);
    }

    // Check for existing emails in database (case-insensitive)
    // Convert all emails to lowercase for comparison
    const emailsToCheck = Array.from(emailSet).map(email => email.toLowerCase());
    
    const existingEmails = await User.findAll({
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('email')),
        { [Sequelize.Op.in]: emailsToCheck }
      ),
      attributes: ['email']
    });

    // Add existing emails to failed list and remove from processing (case-insensitive)
    const existingEmailSet = new Set(existingEmails.map(user => user.email.toLowerCase()));
    const filteredUsersData = usersData.filter(userData => {
      if (existingEmailSet.has(userData.email.toLowerCase())) {
        result.failed.push({
          data: userData,
          error: {
            message: 'Email already exists in database',
            code: 'EMAIL_IN_USE',
            field: 'email',
            value: userData.email
          }
        });
        result.failureCount++;
        return false;
      }
      return !result.failed.some(item => item.data.email.toLowerCase() === userData.email.toLowerCase());
    });

    // Process each user individually within a transaction
    for (const userData of filteredUsersData) {
      try {
        // Generate a password if none is provided
        let generatedPassword = null;
        if (!userData.password) {
          generatedPassword = generateInitialPassword(userData);
          userData.password = generatedPassword;
        }
        
        // Use transaction to ensure both user and role-specific profile are created or none
        const userResult = await db.sequelize.transaction(async (t) => {
          // Create new user
          const newUser = await User.create({
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            password: userData.password,
            role: userData.role || 'parent' // Default role is parent
          }, { transaction: t });
          
          // Create corresponding profile based on role
          switch (newUser.role) {
            case 'parent':
              await Parent.create({
                id: newUser.id,
                userId: newUser.id,
                phone: userData.phoneNumber || userData.phone || null,
                address: userData.address || null
              }, { transaction: t });
              break;
              
            case 'teacher':
              await Teacher.create({
                id: newUser.id,
                userId: newUser.id,
                totalStudent: userData.totalStudent || 0
              }, { transaction: t });
              break;
              
            case 'child':
              if (!userData.classID) {
                throw new AppError('Class ID is required for child registration', 400, {
                  code: 'MISSING_REQUIRED_FIELD',
                  field: 'classID'
                });
              }
              
              // Check if the class exists before trying to create the child
              const classExists = await db.Class.findByPk(userData.classID, { transaction: t });
              if (!classExists) {
                throw new AppError('The specified Class ID does not exist', 400, {
                  code: 'INVALID_CLASS_ID',
                  field: 'classID',
                  value: userData.classID
                });
              }
              
              await Child.create({
                id: newUser.id,
                userId: newUser.id,
                classID: userData.classID,
                age: userData.age || 0,
                gender: userData.gender || null,
                dateOfBirth: userData.dateOfBirth || null,
                admissionDate: userData.admissionDate || new Date(),
                rollNumber: userData.rollNumber || null
              }, { transaction: t });
              break;
              
            case 'admin':
              await Admin.create({
                id: newUser.id,
                userId: newUser.id,
                department: userData.department || 'Administration'
              }, { transaction: t });
              break;
              
            default:
              throw new AppError(`Invalid role: ${newUser.role}`, 400, {
                code: 'INVALID_ROLE',
                field: 'role',
                value: newUser.role
              });
          }
          
          // Return user data (exclude password)
          const { password, ...userWithoutPassword } = newUser.toJSON();
          
          // Create response object
          const userResponse = { ...userWithoutPassword };
          
          // Include generated password if one was created (only at creation time)
          if (generatedPassword) {
            userResponse.generatedPassword = generatedPassword;
          }
          
          return userResponse;
        });

        // Add successful registration to results
        result.successful.push(userResult);
        result.successCount++;
        
      } catch (error) {
        logger.error(`Bulk registration error for ${userData.email}: ${error.message}`);
        
        // Add failed registration to results
        result.failed.push({
          data: userData,
          error: {
            message: error instanceof AppError ? error.message : `Registration failed: ${error.message}`,
            code: error instanceof AppError ? error.errorCode : 'REGISTRATION_FAILED',
            details: error instanceof AppError ? error.details : error.message
          }
        });
        result.failureCount++;
      }
    }

    return result;
  }
  
  /**
   * Link parents with children in bulk
   * 
   * This method creates associations between multiple parents and children.
   * It validates that all parents and children exist and have the correct roles,
   * checks for duplicate associations, and creates the relationships.
   * The method returns detailed results of successful and failed linking operations.
   * 
   * @param {Array} links - Array of objects containing parent and child IDs
   * @param {string} links[].parentId - UUID of the parent user
   * @param {string} links[].childId - UUID of the child user
   * 
   * @returns {Object} Results of bulk linking operation containing:
   * @returns {Array} successful - Array of successfully linked parent-child relationships
   * @returns {Array} failed - Array of failed linking attempts with error details
   * @returns {number} totalProcessed - Total number of links processed
   * @returns {number} successCount - Count of successful links
   * @returns {number} failureCount - Count of failed links
   * 
   * @throws {AppError} If a parent or child doesn't exist or has an invalid role
   * @throws {AppError} If the relationship already exists
   */
  async linkParentChildren(links) {
    // Prepare result tracking
    const result = {
      successful: [],
      failed: [],
      totalProcessed: links.length,
      successCount: 0,
      failureCount: 0
    };
    
    // Get all unique parent and child IDs
    const parentIds = [...new Set(links.map(link => link.parentId))];
    const childIds = [...new Set(links.map(link => link.childId))];
    
    // Validate that all parents exist and are actually parents
    const existingParents = await User.findAll({
      where: {
        id: parentIds,
        role: 'parent'
      },
      include: [{ model: Parent }],
      attributes: ['id']
    });
    
    const validParentIds = new Set(existingParents.map(p => p.id));
    
    // Validate that all children exist and are actually children
    const existingChildren = await User.findAll({
      where: {
        id: childIds,
        role: 'child'
      },
      include: [{ model: Child }],
      attributes: ['id']
    });
    
    const validChildIds = new Set(existingChildren.map(c => c.id));
    
    // Model for parent-child association
    const ParentChild = db.sequelize.models.ParentChildren;
    
    // Check for existing associations to avoid duplicates
    const existingAssociations = await ParentChild.findAll({
      where: {
        parentId: parentIds,
        childId: childIds
      }
    });
    
    // Create a set of existing parent-child pairs
    const existingPairs = new Set();
    existingAssociations.forEach(assoc => {
      existingPairs.add(`${assoc.parentId}-${assoc.childId}`);
    });
    
    // Process each link
    for (const link of links) {
      try {
        // Validate parent
        if (!validParentIds.has(link.parentId)) {
          throw new AppError('Parent not found or invalid role', 404, {
            code: 'INVALID_PARENT',
            field: 'parentId',
            value: link.parentId
          });
        }
        
        // Validate child
        if (!validChildIds.has(link.childId)) {
          throw new AppError('Child not found or invalid role', 404, {
            code: 'INVALID_CHILD',
            field: 'childId',
            value: link.childId
          });
        }
        
        // Check if this association already exists
        const pairKey = `${link.parentId}-${link.childId}`;
        if (existingPairs.has(pairKey)) {
          throw new AppError('Parent-child relationship already exists', 400, {
            code: 'DUPLICATE_ASSOCIATION',
            parentId: link.parentId,
            childId: link.childId
          });
        }
        
        // Create association
        await ParentChild.create({
          parentId: link.parentId,
          childId: link.childId
        });
        
        // Add to successful results
        result.successful.push({
          parentId: link.parentId,
          childId: link.childId
        });
        result.successCount++;
        
        // Add to existing pairs to prevent duplicates within this batch
        existingPairs.add(pairKey);
        
      } catch (error) {
        logger.error(`Error linking parent ${link.parentId} to child ${link.childId}: ${error.message}`);
        
        // Add failed link to results
        result.failed.push({
          data: link,
          error: {
            message: error instanceof AppError ? error.message : `Linking failed: ${error.message}`,
            code: error instanceof AppError ? error.errorCode : 'LINKING_FAILED',
            details: error instanceof AppError ? error.details : error.message
          }
        });
        result.failureCount++;
      }
    }
    
    return result;
  }
  
  /**
   * Assign teachers to classes in bulk
   * 
   * This method creates associations between multiple teachers and classes.
   * It validates that all teachers exist and have the teacher role,
   * verifies that all classes exist, checks for duplicate assignments,
   * and creates the relationships. The method returns detailed results
   * of successful and failed assignment operations.
   * 
   * @param {Array} assignments - Array of objects containing teacher and class IDs
   * @param {string} assignments[].teacherId - UUID of the teacher user
   * @param {number} assignments[].classId - ID of the class
   * 
   * @returns {Object} Results of bulk assignment operation containing:
   * @returns {Array} successful - Array of successfully assigned teacher-class relationships
   * @returns {Array} failed - Array of failed assignment attempts with error details
   * @returns {number} totalProcessed - Total number of assignments processed
   * @returns {number} successCount - Count of successful assignments
   * @returns {number} failureCount - Count of failed assignments
   * 
   * @throws {AppError} If a teacher doesn't exist or has an invalid role
   * @throws {AppError} If a class doesn't exist
   * @throws {AppError} If the relationship already exists
   */
  async assignTeacherClasses(assignments) {
    // Prepare result tracking
    const result = {
      successful: [],
      failed: [],
      totalProcessed: assignments.length,
      successCount: 0,
      failureCount: 0
    };
    
    // Get all unique teacher and class IDs
    const teacherIds = [...new Set(assignments.map(a => a.teacherId))];
    const classIds = [...new Set(assignments.map(a => a.classId))];
    
    // Validate that all teachers exist and are actually teachers
    const existingTeachers = await User.findAll({
      where: {
        id: teacherIds,
        role: 'teacher'
      },
      include: [{ model: Teacher }],
      attributes: ['id']
    });
    
    const validTeacherIds = new Set(existingTeachers.map(t => t.id));
    
    // Validate that all classes exist
    const existingClasses = await db.Class.findAll({
      where: {
        id: classIds
      },
      attributes: ['id']
    });
    
    const validClassIds = new Set(existingClasses.map(c => c.id));
    
    // Model for teacher-class association
    const TeacherClass = db.sequelize.models.TeacherClasses;
    
    // Check for existing associations to avoid duplicates
    const existingAssociations = await TeacherClass.findAll({
      where: {
        teacherId: teacherIds,
        classId: classIds
      }
    });
    
    // Create a set of existing teacher-class pairs
    const existingPairs = new Set();
    existingAssociations.forEach(assoc => {
      existingPairs.add(`${assoc.teacherId}-${assoc.classId}`);
    });
    
    // Process each assignment
    for (const assignment of assignments) {
      try {
        // Validate teacher
        if (!validTeacherIds.has(assignment.teacherId)) {
          throw new AppError('Teacher not found or invalid role', 404, {
            code: 'INVALID_TEACHER',
            field: 'teacherId',
            value: assignment.teacherId
          });
        }
        
        // Validate class
        if (!validClassIds.has(assignment.classId)) {
          throw new AppError('Class not found', 404, {
            code: 'INVALID_CLASS',
            field: 'classId',
            value: assignment.classId
          });
        }
        
        // Check if this association already exists
        const pairKey = `${assignment.teacherId}-${assignment.classId}`;
        if (existingPairs.has(pairKey)) {
          throw new AppError('Teacher-class relationship already exists', 400, {
            code: 'DUPLICATE_ASSOCIATION',
            teacherId: assignment.teacherId,
            classId: assignment.classId
          });
        }
        
        // Create association
        await TeacherClass.create({
          teacherId: assignment.teacherId,
          classId: assignment.classId
        });
        
        // Add to successful results
        result.successful.push({
          teacherId: assignment.teacherId,
          classId: assignment.classId
        });
        result.successCount++;
        
        // Add to existing pairs to prevent duplicates within this batch
        existingPairs.add(pairKey);
        
      } catch (error) {
        logger.error(`Error assigning teacher ${assignment.teacherId} to class ${assignment.classId}: ${error.message}`);
        
        // Add failed assignment to results
        result.failed.push({
          data: assignment,
          error: {
            message: error instanceof AppError ? error.message : `Assignment failed: ${error.message}`,
            code: error instanceof AppError ? error.errorCode : 'ASSIGNMENT_FAILED',
            details: error instanceof AppError ? error.details : error.message
          }
        });
        result.failureCount++;
      }
    }
    
    return result;
  }
}

module.exports = new AuthService();
