const express = require('express');
const parentController = require('../controllers/parent.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * Parent routes
 * @swagger
 * tags:
 *   name: Parents
 *   description: Parent management endpoints
 */

// All parent routes require authentication
router.use(authMiddleware.protect);

// Parent dashboard route - accessible to parent users
/**
 * @swagger
 * /parents/dashboard:
 *   get:
 *     summary: Get current parent's dashboard overview
 *     tags: [Parents]
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 */
router.get('/dashboard', authMiddleware.restrictTo('parent'), parentController.getDashboard);

/**
 * @swagger
 * /parents/children/{childId}/overview:
 *   get:
 *     summary: Get detailed overview of a specific child for current parent
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *     responses:
 *       200:
 *         description: Child overview retrieved successfully
 */
router.get('/children/:childId/overview', authMiddleware.restrictTo('parent'), parentController.getChildOverview);

/**
 * @swagger
 * /parents/children/{childId}/attendance:
 *   get:
 *     summary: Get child's attendance records for current parent
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Optional - Start date for attendance records (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Optional - End date for attendance records (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Attendance records retrieved successfully
 */
router.get('/children/:childId/attendance', authMiddleware.restrictTo('parent'), parentController.getChildAttendance);

/**
 * @swagger
 * /parents/children/{childId}/tuition:
 *   get:
 *     summary: Get child's tuition records for current parent
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: term
 *         schema:
 *           type: string
 *         description: Optional - Filter by term
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Optional - Filter by academic year
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, paid, overdue]
 *         description: Optional - Filter by payment status
 *     responses:
 *       200:
 *         description: Tuition records retrieved successfully
 */
router.get('/children/:childId/tuition', authMiddleware.restrictTo('parent'), parentController.getChildTuition);

/**
 * @swagger
 * /parents/children/{childId}/subjects:
 *   get:
 *     summary: Get child's subjects breakdown for current parent
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *     responses:
 *       200:
 *         description: Subjects data retrieved successfully
 */
router.get('/children/:childId/subjects', authMiddleware.restrictTo('parent'), parentController.getChildSubjects);

/**
 * @swagger
 * /parents/children/{childId}/performance-trend:
 *   get:
 *     summary: Get child's performance trend over time
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [term, year, all]
 *         description: Optional - Time period for trend data (defaults to term)
 *     responses:
 *       200:
 *         description: Performance trend data retrieved successfully
 */
router.get('/children/:childId/performance-trend', authMiddleware.restrictTo('parent'), parentController.getChildPerformanceTrend);

/**
 * @swagger
 * /parents/children/{childId}/tuition/payment:
 *   post:
 *     summary: Process payment for a child's tuition
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentRecordId
 *               - amount
 *               - paymentMethod
 *             properties:
 *               paymentRecordId:
 *                 type: string
 *                 description: ID of the payment record being paid
 *               amount:
 *                 type: number
 *                 description: Amount being paid
 *               paymentMethod:
 *                 type: string
 *                 enum: [credit_card, bank_transfer, mobile_money, cash]
 *                 description: Method of payment
 *               paymentDetails:
 *                 type: object
 *                 description: Additional payment details (varies by payment method)
 *     responses:
 *       200:
 *         description: Payment processed successfully
 */
router.post('/children/:childId/tuition/payment', authMiddleware.restrictTo('parent'), parentController.makePayment);

/**
 * @swagger
 * /parents/profile:
 *   patch:
 *     summary: Update current parent's profile
 *     tags: [Parents]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.patch('/profile', authMiddleware.restrictTo('parent'), parentController.updateProfile);

/**
 * @swagger
 * /parents/children/{childId}/performance/report:
 *   get:
 *     summary: Generate and download performance report for a child
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: term
 *         schema:
 *           type: string
 *         description: Optional - Filter by term
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Optional - Filter by academic year
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [pdf, excel]
 *         description: Optional - Report format (defaults to pdf)
 *     responses:
 *       200:
 *         description: Report generated successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/children/:childId/performance/report', authMiddleware.restrictTo('parent'), parentController.downloadPerformanceReport);

// Admin-only routes
router.use(authMiddleware.restrictTo('admin'));
router.get('/', parentController.getAll);
router.post('/', parentController.create);

// Routes for specific parent
router.get('/:id', parentController.getById);
router.patch('/:id', parentController.update); // TODO: ALLOW PARENT TO UPDATE THEIR DETAILS
router.delete('/:id', parentController.delete);

// Reset to allow parent access to their own data
router.use('/:id', authMiddleware.allowSelfOrRole('parent', 'admin'));

/**
 * @swagger
 * /parents/{id}/dashboard:
 *   get:
 *     summary: Get parent dashboard overview with all children summary
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 */
router.get('/:id/dashboard', parentController.getDashboard);

/**
 * @swagger
 * /parents/{id}/profile:
 *   patch:
 *     summary: Update parent profile by ID
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.patch('/:id/profile', parentController.updateProfile);

/**
 * @swagger
 * /parents/{id}/children:
 *   get:
 *     summary: Get all children for a parent
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *     responses:
 *       200:
 *         description: Children retrieved successfully
 */
router.get('/:id/children', parentController.getChildren);

// Admin-only routes for managing parent-child relationships
router.use(authMiddleware.restrictTo('admin'));
router.post('/:id/children', parentController.addChild);
router.delete('/:id/children/:childId', parentController.removeChild);

// Reset again to allow parent access to their child data
router.use('/:id/children/:childId', authMiddleware.allowSelfOrRole('parent', 'admin'));

/**
 * @swagger
 * /parents/{id}/children/{childId}/overview:
 *   get:
 *     summary: Get detailed overview of a specific child
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *     responses:
 *       200:
 *         description: Child overview retrieved successfully
 */
router.get('/:id/children/:childId/overview', parentController.getChildOverview);

/**
 * @swagger
 * /parents/{id}/children/{childId}/performance:
 *   get:
 *     summary: View child's academic performance
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: subjectId
 *         schema:
 *           type: string
 *         description: Optional - Filter by subject ID
 *     responses:
 *       200:
 *         description: Performance data retrieved successfully
 */
router.get('/:id/children/:childId/performance', parentController.viewChildPerformance);

/**
 * @swagger
 * /parents/{id}/children/{childId}/attendance:
 *   get:
 *     summary: Get child's attendance records
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Optional - Start date for attendance records (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Optional - End date for attendance records (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Attendance records retrieved successfully
 */
router.get('/:id/children/:childId/attendance', parentController.getChildAttendance);

/**
 * @swagger
 * /parents/{id}/children/{childId}/tuition:
 *   get:
 *     summary: Get child's tuition records
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: term
 *         schema:
 *           type: string
 *         description: Optional - Filter by term
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Optional - Filter by academic year
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, paid, overdue]
 *         description: Optional - Filter by payment status
 *     responses:
 *       200:
 *         description: Tuition records retrieved successfully
 */
router.get('/:id/children/:childId/tuition', parentController.getChildTuition);

/**
 * @swagger
 * /parents/{id}/children/{childId}/subjects:
 *   get:
 *     summary: Get child's subjects breakdown with performance
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *     responses:
 *       200:
 *         description: Subjects data retrieved successfully
 */
router.get('/:id/children/:childId/subjects', parentController.getChildSubjects);

/**
 * @swagger
 * /parents/{id}/children/{childId}/performance/report:
 *   get:
 *     summary: Generate and download performance report for a child
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: term
 *         schema:
 *           type: string
 *         description: Optional - Filter by term
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Optional - Filter by academic year
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [pdf, excel]
 *         description: Optional - Report format (defaults to pdf)
 *     responses:
 *       200:
 *         description: Report generated successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/:id/children/:childId/performance/report', parentController.downloadPerformanceReport);

/**
 * @swagger
 * /parents/{id}/children/{childId}/tuition/payment:
 *   post:
 *     summary: Process payment for a child's tuition
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentRecordId
 *               - amount
 *               - paymentMethod
 *             properties:
 *               paymentRecordId:
 *                 type: string
 *                 description: ID of the payment record being paid
 *               amount:
 *                 type: number
 *                 description: Amount being paid
 *               paymentMethod:
 *                 type: string
 *                 enum: [credit_card, bank_transfer, mobile_money, cash]
 *                 description: Method of payment
 *               paymentDetails:
 *                 type: object
 *                 description: Additional payment details (varies by payment method)
 *     responses:
 *       200:
 *         description: Payment processed successfully
 */
router.post('/:id/children/:childId/tuition/payment', parentController.makePayment);

/**
 * @swagger
 * /parents/{id}/children/{childId}/performance-trend:
 *   get:
 *     summary: Get child's performance trend over time
 *     tags: [Parents]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Parent ID
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *         required: true
 *         description: Child ID
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [term, year, all]
 *         description: Optional - Time period for trend data (defaults to term)
 *     responses:
 *       200:
 *         description: Performance trend data retrieved successfully
 */
router.get('/:id/children/:childId/performance-trend', parentController.getChildPerformanceTrend);

module.exports = router;
