const attendanceRecordService = require('../services/attendanceRecord.service');
const { ApiError } = require('../utils/error.utils');
const logger = require('../utils/logger');

class AttendanceRecordController {
  /**
   * Create a new attendance record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async createAttendanceRecord(req, res, next) {
    try {
      const attendanceRecord = await attendanceRecordService.createAttendanceRecord(req.body);
      res.status(201).json({
        success: true,
        message: 'Attendance record created successfully',
        data: attendanceRecord
      });
    } catch (error) {
      logger.error('Error creating attendance record:', error);
      next(error);
    }
  }

  /**
   * Get all attendance records for a child
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async getChildAttendanceRecords(req, res, next) {
    try {
      const { childId } = req.params;
      const { startDate, endDate, status } = req.query;
      const attendanceRecords = await attendanceRecordService.getChildAttendanceRecords(childId, {
        startDate,
        endDate,
        status
      });
      res.status(200).json({
        success: true,
        message: 'Attendance records retrieved successfully',
        data: attendanceRecords
      });
    } catch (error) {
      logger.error('Error retrieving attendance records:', error);
      next(error);
    }
  }

  /**
   * Get an attendance record by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async getAttendanceRecordById(req, res, next) {
    try {
      const { id } = req.params;
      const attendanceRecord = await attendanceRecordService.getAttendanceRecordById(id);
      res.status(200).json({
        success: true,
        message: 'Attendance record retrieved successfully',
        data: attendanceRecord
      });
    } catch (error) {
      logger.error('Error retrieving attendance record:', error);
      next(error);
    }
  }

  /**
   * Update an attendance record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async updateAttendanceRecord(req, res, next) {
    try {
      const { id } = req.params;
      const attendanceRecord = await attendanceRecordService.updateAttendanceRecord(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Attendance record updated successfully',
        data: attendanceRecord
      });
    } catch (error) {
      logger.error('Error updating attendance record:', error);
      next(error);
    }
  }

  /**
   * Delete an attendance record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async deleteAttendanceRecord(req, res, next) {
    try {
      const { id } = req.params;
      await attendanceRecordService.deleteAttendanceRecord(id);
      res.status(200).json({
        success: true,
        message: 'Attendance record deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting attendance record:', error);
      next(error);
    }
  }
}

module.exports = new AttendanceRecordController();
