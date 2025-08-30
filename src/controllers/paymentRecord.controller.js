const paymentRecordService = require('../services/paymentRecord.service');
const { ApiError } = require('../utils/error.utils');
const logger = require('../utils/logger');

class PaymentRecordController {
  /**
   * Create a new payment record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async createPaymentRecord(req, res, next) {
    try {
      const paymentRecord = await paymentRecordService.createPaymentRecord(req.body);
      res.status(201).json({
        success: true,
        message: 'Payment record created successfully',
        data: paymentRecord
      });
    } catch (error) {
      logger.error('Error creating payment record:', error);
      next(error);
    }
  }

  /**
   * Get all payment records for a child
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async getChildPaymentRecords(req, res, next) {
    try {
      const { childId } = req.params;
      const paymentRecords = await paymentRecordService.getChildPaymentRecords(childId);
      res.status(200).json({
        success: true,
        message: 'Payment records retrieved successfully',
        data: paymentRecords
      });
    } catch (error) {
      logger.error('Error retrieving payment records:', error);
      next(error);
    }
  }

  /**
   * Get a payment record by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async getPaymentRecordById(req, res, next) {
    try {
      const { id } = req.params;
      const paymentRecord = await paymentRecordService.getPaymentRecordById(id);
      res.status(200).json({
        success: true,
        message: 'Payment record retrieved successfully',
        data: paymentRecord
      });
    } catch (error) {
      logger.error('Error retrieving payment record:', error);
      next(error);
    }
  }

  /**
   * Update a payment record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async updatePaymentRecord(req, res, next) {
    try {
      const { id } = req.params;
      const paymentRecord = await paymentRecordService.updatePaymentRecord(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Payment record updated successfully',
        data: paymentRecord
      });
    } catch (error) {
      logger.error('Error updating payment record:', error);
      next(error);
    }
  }

  /**
   * Delete a payment record
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {Promise<void>}
   */
  async deletePaymentRecord(req, res, next) {
    try {
      const { id } = req.params;
      await paymentRecordService.deletePaymentRecord(id);
      res.status(200).json({
        success: true,
        message: 'Payment record deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting payment record:', error);
      next(error);
    }
  }
}

module.exports = new PaymentRecordController();
