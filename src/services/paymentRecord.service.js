const { PaymentRecord, Tuition, Child } = require('../models');
const { ApiError } = require('../utils/error.utils');

class PaymentRecordService {
  /**
   * Create a new payment record
   * @param {Object} paymentData - Payment record data
   * @returns {Promise<PaymentRecord>} - Created payment record
   */
  async createPaymentRecord(paymentData) {
    const { childId, amount } = paymentData;
    
    // Check if child exists
    const child = await Child.findByPk(childId);
    if (!child) {
      throw new ApiError(404, 'Child not found');
    }

    // Create payment record
    const paymentRecord = await PaymentRecord.create(paymentData);
    
    // Update tuition record if exists
    const tuition = await Tuition.findOne({
      where: { childId }
    });
    
    if (tuition) {
      tuition.paidAmount = parseFloat(tuition.paidAmount || 0) + parseFloat(amount);
      await tuition.save();
    }

    return paymentRecord;
  }

  /**
   * Get all payment records for a child
   * @param {string} childId - ID of the child
   * @returns {Promise<Array<PaymentRecord>>} - List of payment records
   */
  async getChildPaymentRecords(childId) {
    // Check if child exists
    const child = await Child.findByPk(childId);
    if (!child) {
      throw new ApiError(404, 'Child not found');
    }

    // Get payment records
    const paymentRecords = await PaymentRecord.findAll({
      where: { childId },
      order: [['createdAt', 'DESC']]
    });

    return paymentRecords;
  }

  /**
   * Get a payment record by ID
   * @param {number} id - Payment record ID
   * @returns {Promise<PaymentRecord>} - Payment record
   */
  async getPaymentRecordById(id) {
    const paymentRecord = await PaymentRecord.findByPk(id);
    if (!paymentRecord) {
      throw new ApiError(404, 'Payment record not found');
    }

    return paymentRecord;
  }

  /**
   * Update a payment record
   * @param {number} id - Payment record ID
   * @param {Object} paymentData - Payment record data
   * @returns {Promise<PaymentRecord>} - Updated payment record
   */
  async updatePaymentRecord(id, paymentData) {
    const paymentRecord = await PaymentRecord.findByPk(id);
    if (!paymentRecord) {
      throw new ApiError(404, 'Payment record not found');
    }

    // If amount is being updated, update tuition record as well
    if (paymentData.amount && paymentData.amount !== paymentRecord.amount) {
      const tuition = await Tuition.findOne({
        where: { childId: paymentRecord.childId }
      });
      
      if (tuition) {
        // Calculate the difference and update paid amount
        const amountDifference = parseFloat(paymentData.amount) - parseFloat(paymentRecord.amount);
        tuition.paidAmount = parseFloat(tuition.paidAmount) + amountDifference;
        await tuition.save();
      }
    }

    // Update payment record
    await paymentRecord.update(paymentData);
    return paymentRecord;
  }

  /**
   * Delete a payment record
   * @param {number} id - Payment record ID
   * @returns {Promise<void>}
   */
  async deletePaymentRecord(id) {
    const paymentRecord = await PaymentRecord.findByPk(id);
    if (!paymentRecord) {
      throw new ApiError(404, 'Payment record not found');
    }

    // Update tuition record by subtracting the payment amount
    const tuition = await Tuition.findOne({
      where: { childId: paymentRecord.childId }
    });
    
    if (tuition) {
      tuition.paidAmount = parseFloat(tuition.paidAmount) - parseFloat(paymentRecord.amount);
      await tuition.save();
    }

    // Delete payment record
    await paymentRecord.destroy();
  }
}

module.exports = new PaymentRecordService();
