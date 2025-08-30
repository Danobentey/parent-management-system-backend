const express = require('express');
const router = express.Router();
const monthStatController = require('../controllers/monthStat.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: MonthlyStats
 *   description: Monthly statistical data endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     MonthStat:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the monthly statistic
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child this statistic is for (null if class statistic)
 *         classId:
 *           type: integer
 *           description: The ID of the class this statistic is for (null if child statistic)
 *         month:
 *           type: integer
 *           description: Month number (1-12)
 *         year:
 *           type: integer
 *           description: Year
 *         attendanceRate:
 *           type: number
 *           description: Attendance rate percentage
 *         averagePerformance:
 *           type: number
 *           description: Average performance percentage
 *         subjectBreakdown:
 *           type: object
 *           description: Performance breakdown by subject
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
 *         childId: "123e4567-e89b-12d3-a456-426614174000"
 *         classId: null
 *         month: 1
 *         year: 2023
 *         attendanceRate: 95.5
 *         averagePerformance: 87.2
 *         subjectBreakdown: { "Mathematics": 90, "Science": 85, "English": 88 }
 *         createdAt: "2023-01-15T10:30:00Z"
 *         updatedAt: "2023-01-15T10:30:00Z"
 */

/**
 * @swagger
 * /month-stats/child/{childId}:
 *   get:
 *     summary: Get monthly statistics for a child
 *     tags: [MonthlyStats]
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
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *         description: Optional - Filter by month (1-12)
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Optional - Filter by year
 *     responses:
 *       200:
 *         description: Monthly statistics retrieved successfully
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
 *                     $ref: '#/components/schemas/MonthStat'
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
  monthStatController.getChildMonthStats
);

/**
 * @swagger
 * /month-stats/{id}:
 *   get:
 *     summary: Get a monthly statistic by ID
 *     tags: [MonthlyStats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The monthly statistic ID
 *     responses:
 *       200:
 *         description: Monthly statistic retrieved successfully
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
 *                   $ref: '#/components/schemas/MonthStat'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Monthly statistic not found
 */
router.get(
  '/:id',
  protect,
  restrictTo('admin', 'teacher', 'parent'),
  monthStatController.getMonthStatById
);

/**
 * @swagger
 * /month-stats/class/{classId}:
 *   get:
 *     summary: Get monthly statistics for a class
 *     tags: [MonthlyStats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         schema:
 *           type: integer
 *         required: true
 *         description: The class ID
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *         description: Optional - Filter by month (1-12)
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Optional - Filter by year
 *     responses:
 *       200:
 *         description: Monthly class statistics retrieved successfully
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
 *                     $ref: '#/components/schemas/MonthStat'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Class not found
 */
router.get(
  '/class/:classId',
  protect,
  restrictTo('admin', 'teacher'),
  monthStatController.getClassMonthStats
);

/**
 * @swagger
 * /month-stats:
 *   post:
 *     summary: Create a new monthly statistic record
 *     tags: [MonthlyStats]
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
 *               - month
 *               - year
 *               - attendanceRate
 *               - averagePerformance
 *             properties:
 *               childId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the child
 *               month:
 *                 type: integer
 *                 description: Month number (1-12)
 *               year:
 *                 type: integer
 *                 description: Year
 *               attendanceRate:
 *                 type: number
 *                 description: Attendance rate percentage
 *               averagePerformance:
 *                 type: number
 *                 description: Average performance percentage
 *               subjectBreakdown:
 *                 type: object
 *                 description: Performance breakdown by subject
 *     responses:
 *       201:
 *         description: Monthly statistic created successfully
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
 *                   $ref: '#/components/schemas/MonthStat'
 *       400:
 *         description: Bad request - invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post(
  '/',
  protect,
  restrictTo('admin', 'teacher'),
  monthStatController.createMonthStat
);

/**
 * @swagger
 * /month-stats/{id}:
 *   patch:
 *     summary: Update a monthly statistic record
 *     tags: [MonthlyStats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The monthly statistic ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               attendanceRate:
 *                 type: number
 *               averagePerformance:
 *                 type: number
 *               subjectBreakdown:
 *                 type: object
 *     responses:
 *       200:
 *         description: Monthly statistic updated successfully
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
 *                   $ref: '#/components/schemas/MonthStat'
 *       400:
 *         description: Bad request - invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Monthly statistic not found
 */
router.patch(
  '/:id',
  protect,
  restrictTo('admin', 'teacher'),
  monthStatController.updateMonthStat
);

/**
 * @swagger
 * /month-stats/{id}:
 *   delete:
 *     summary: Delete a monthly statistic record
 *     tags: [MonthlyStats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The monthly statistic ID
 *     responses:
 *       200:
 *         description: Monthly statistic deleted successfully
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
 *         description: Monthly statistic not found
 */
router.delete(
  '/:id',
  protect,
  restrictTo('admin', 'teacher'),
  monthStatController.deleteMonthStat
);

module.exports = router;
