const express = require('express');
const router = express.Router();
const paymentRecordController = require('../controllers/paymentRecord.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * components:
 *   schemas:
 *     PaymentRecord:
 *       type: object
 *       required:
 *         - childId
 *         - amount
 *         - paymentDate
 *         - status
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the payment record
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child this payment is for
 *         amount:
 *           type: number
 *           format: float
 *           description: Payment amount
 *         paymentDate:
 *           type: string
 *           format: date
 *           description: Date of payment
 *         dueDate:
 *           type: string
 *           format: date
 *           description: Due date for payment
 *         status:
 *           type: string
 *           enum: [paid, pending, overdue]
 *           description: Payment status
 *         paymentMethod:
 *           type: string
 *           enum: [cash, bank_transfer, cheque, online, other]
 *           description: Method of payment
 *         referenceNumber:
 *           type: string
 *           description: Reference number for payment
 *         description:
 *           type: string
 *           description: Description of payment
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Timestamp when the record was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Timestamp when the record was last updated
 *       example:
 *         id: 1
 *         childId: 123e4567-e89b-12d3-a456-426614174000
 *         amount: 5000
 *         paymentDate: "2023-01-15"
 *         dueDate: "2023-01-30"
 *         status: paid
 *         paymentMethod: bank_transfer
 *         referenceNumber: "TXN123456"
 *         description: "First term school fees"
 *         createdAt: "2023-01-15T10:30:00Z"
 *         updatedAt: "2023-01-15T10:30:00Z"
 */

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Create a new payment record
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - childId
 *               - amount
 *               - paymentDate
 *               - status
 *             properties:
 *               childId:
 *                 type: string
 *                 format: uuid
 *               amount:
 *                 type: number
 *                 format: float
 *               paymentDate:
 *                 type: string
 *                 format: date
 *               dueDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [paid, pending, overdue]
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash, bank_transfer, cheque, online, other]
 *               referenceNumber:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Payment record created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/PaymentRecord'
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Child not found
 */
router.post(
  '/',
  protect,
  restrictTo('admin', 'teacher'),
  paymentRecordController.createPaymentRecord
);

/**
 * @swagger
 * /payments/child/{childId}:
 *   get:
 *     summary: Get all payment records for a child
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child's ID
 *     responses:
 *       200:
 *         description: Payment records retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PaymentRecord'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Child not found
 */
router.get(
  '/child/:childId',
  protect,
  restrictTo('admin', 'teacher', 'parent'),
  paymentRecordController.getChildPaymentRecords
);

/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Get a payment record by ID
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The payment record ID
 *     responses:
 *       200:
 *         description: Payment record retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/PaymentRecord'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Payment record not found
 */
router.get(
  '/:id',
  protect,
  restrictTo('admin', 'teacher', 'parent'),
  paymentRecordController.getPaymentRecordById
);

/**
 * @swagger
 * /payments/{id}:
 *   put:
 *     summary: Update a payment record
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The payment record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *                 format: float
 *               paymentDate:
 *                 type: string
 *                 format: date
 *               dueDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [paid, pending, overdue]
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash, bank_transfer, cheque, online, other]
 *               referenceNumber:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment record updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/PaymentRecord'
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Payment record not found
 */
router.put(
  '/:id',
  protect,
  restrictTo('admin', 'teacher'),
  paymentRecordController.updatePaymentRecord
);

/**
 * @swagger
 * /payments/{id}:
 *   delete:
 *     summary: Delete a payment record
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The payment record ID
 *     responses:
 *       200:
 *         description: Payment record deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Payment record not found
 */
router.delete(
  '/:id',
  protect,
  restrictTo('admin'),
  paymentRecordController.deletePaymentRecord
);

module.exports = router;
