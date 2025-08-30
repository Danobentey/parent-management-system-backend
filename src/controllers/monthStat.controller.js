const monthStatService = require('../services/monthStat.service');
const { ApiError } = require('../utils/error.utils');
const logger = require('../utils/logger');

class MonthStatController {
  /**
   * Get monthly statistics for a child
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async getChildMonthStats(req, res, next) {
    try {
      const { childId } = req.params;
      const { month, year } = req.query;
      const monthStats = await monthStatService.getChildMonthStats(childId, {
        month,
        year
      });
      res.status(200).json({
        success: true,
        message: 'Monthly statistics retrieved successfully',
        data: monthStats
      });
    } catch (error) {
      logger.error('Error retrieving monthly statistics:', error);
      next(error);
    }
  }

  /**
   * Get a monthly statistic by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async getMonthStatById(req, res, next) {
    try {
      const { id } = req.params;
      const monthStat = await monthStatService.getMonthStatById(id);
      res.status(200).json({
        success: true,
        message: 'Monthly statistic retrieved successfully',
        data: monthStat
      });
    } catch (error) {
      logger.error('Error retrieving monthly statistic:', error);
      next(error);
    }
  }

  /**
   * Get class monthly statistics
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async getClassMonthStats(req, res, next) {
    try {
      const { classId } = req.params;
      const { month, year } = req.query;
      const stats = await monthStatService.getClassMonthStats(classId, {
        month,
        year
      });
      res.status(200).json({
        success: true,
        message: 'Class monthly statistics retrieved successfully',
        data: stats
      });
    } catch (error) {
      logger.error('Error retrieving class monthly statistics:', error);
      next(error);
    }
  }
  
  /**
   * Create a new monthly statistic
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async createMonthStat(req, res, next) {
    try {
      const monthStat = await monthStatService.createMonthStat(req.body);
      res.status(201).json({
        success: true,
        message: 'Monthly statistic created successfully',
        data: monthStat
      });
    } catch (error) {
      logger.error('Error creating monthly statistic:', error);
      next(error);
    }
  }

  /**
   * Update a monthly statistic
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async updateMonthStat(req, res, next) {
    try {
      const { id } = req.params;
      const monthStat = await monthStatService.updateMonthStat(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Monthly statistic updated successfully',
        data: monthStat
      });
    } catch (error) {
      logger.error('Error updating monthly statistic:', error);
      next(error);
    }
  }

  /**
   * Delete a monthly statistic
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async deleteMonthStat(req, res, next) {
    try {
      const { id } = req.params;
      await monthStatService.deleteMonthStat(id);
      res.status(200).json({
        success: true,
        message: 'Monthly statistic deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting monthly statistic:', error);
      next(error);
    }
  }
}

module.exports = new MonthStatController();
