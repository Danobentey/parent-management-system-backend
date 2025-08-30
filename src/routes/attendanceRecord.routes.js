const express = require('express');
const router = express.Router();
const attendanceRecordController = require('../controllers/attendanceRecord.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Attendance
 *   description: Attendance record management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AttendanceRecord:
 *       type: object
 *       required:
 *         - childId
 *         - attendanceId
 *         - date
 *         - status
 *       properties:
 *         id:
 *           type: integer
 *           format: int64
 *           description: The auto-generated id of the attendance record
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child this attendance record is for
 *         attendanceId:
 *           type: integer
 *           format: int64
 *           description: The ID of the parent attendance record (aggregate statistics)
 *         date:
 *           type: string
 *           format: date
 *           description: Date of attendance
 *         status:
 *           type: string
 *           enum: [present, absent, late]
 *           description: Attendance status
 *         notes:
 *           type: string
 *           description: Optional notes about attendance
 *         timeIn:
 *           type: string
 *           description: Time when student arrived (format HH:MM)
 *         timeOut:
 *           type: string
 *           description: Time when student left (format HH:MM)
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
 *         attendanceId: 1
 *         date: "2025-08-29"
 *         status: "present"
 *         notes: "Arrived on time"
 *         timeIn: "08:00"
 *         timeOut: "15:30"
 *         createdAt: "2025-08-29T10:30:00Z"
 *         updatedAt: "2025-08-29T10:30:00Z"
 *         
 *     Attendance:
 *       type: object
 *       description: Aggregate attendance statistics for a student in a class
 *       properties:
 *         id:
 *           type: integer
 *           format: int64
 *           description: The attendance ID
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child
 *         classId:
 *           type: integer
 *           format: int64
 *           description: The ID of the class
 *         totalDays:
 *           type: integer
 *           format: int64
 *           description: Total number of school days
 *         presentDays:
 *           type: integer
 *           format: int64
 *           description: Number of days present
 *         lateDays:
 *           type: integer
 *           format: int64
 *           description: Number of days late
 *         absentDays:
 *           type: integer
 *           format: int64
 *           description: Number of days absent
 *         attendanceRate:
 *           type: number
 *           format: decimal
 *           description: Attendance rate as percentage
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: 1
 *         childId: "123e4567-e89b-12d3-a456-426614174000"
 *         classId: 1
 *         totalDays: 20
 *         presentDays: 15
 *         lateDays: 3
 *         absentDays: 2
 *         attendanceRate: 90.00
 *         createdAt: "2025-08-15T12:00:00.000Z"
 *         updatedAt: "2025-08-29T12:00:00.000Z"
 */

/**
 * @swagger
 * /attendance-records:
 *   post:
 *     summary: Create a new attendance record
 *     description: Create a single attendance record. For bulk updates, prefer using POST /teachers/attendance
 *     tags: [Attendance]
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
 *               - classId
 *               - date
 *               - status
 *             properties:
 *               childId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the child
 *               classId:
 *                 type: integer
 *                 format: int64
 *                 description: ID of the class
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Date of attendance (YYYY-MM-DD)
 *               status:
 *                 type: string
 *                 enum: [present, absent, late]
 *                 description: Attendance status
 *               notes:
 *                 type: string
 *                 description: Optional notes about attendance
 *               timeIn:
 *                 type: string
 *                 description: Time when student arrived (format HH:MM)
 *               timeOut:
 *                 type: string
 *                 description: Time when student left (format HH:MM)
 *     responses:
 *       201:
 *         description: Attendance record created successfully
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
 *                   $ref: '#/components/schemas/AttendanceRecord'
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
  attendanceRecordController.createAttendanceRecord
);

/**
 * @swagger
 * /attendance-records/child/{childId}:
 *   get:
 *     summary: Get all attendance records for a child
 *     description: Returns both aggregate attendance statistics and individual daily records
 *     tags: [Attendance]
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
 *         name: classId
 *         schema:
 *           type: integer
 *         description: Optional - Filter by class ID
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Attendance records retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       $ref: '#/components/schemas/Attendance'
 *                     records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/AttendanceRecord'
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
  attendanceRecordController.getChildAttendanceRecords
);

/**
 * @swagger
 * /attendance-records/{id}:
 *   get:
 *     summary: Get an attendance record by ID
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The attendance record ID
 *     responses:
 *       200:
 *         description: Attendance record retrieved successfully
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
 *                   $ref: '#/components/schemas/AttendanceRecord'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Attendance record not found
 */
router.get(
  '/:id',
  protect,
  restrictTo('admin', 'teacher', 'parent'),
  attendanceRecordController.getAttendanceRecordById
);

/**
 * @swagger
 * /attendance-records/{id}:
 *   put:
 *     summary: Update an attendance record
 *     description: Update a single attendance record. This will also update the aggregate statistics in the parent Attendance record.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The attendance record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Date of attendance (YYYY-MM-DD)
 *               status:
 *                 type: string
 *                 enum: [present, absent, late]
 *                 description: Attendance status
 *               notes:
 *                 type: string
 *                 description: Optional notes about attendance
 *               timeIn:
 *                 type: string
 *                 description: Time when student arrived (format HH:MM)
 *               timeOut:
 *                 type: string
 *                 description: Time when student left (format HH:MM)
 *     responses:
 *       200:
 *         description: Attendance record updated successfully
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
 *                   $ref: '#/components/schemas/AttendanceRecord'
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: Attendance record not found
 */
router.put(
  '/:id',
  protect,
  restrictTo('admin', 'teacher'),
  attendanceRecordController.updateAttendanceRecord
);

/**
 * @swagger
 * /attendance-records/{id}:
 *   delete:
 *     summary: Delete an attendance record
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The attendance record ID
 *     responses:
 *       200:
 *         description: Attendance record deleted successfully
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
 *         description: Attendance record not found
 */
router.delete(
  '/:id',
  protect,
  restrictTo('admin'),
  attendanceRecordController.deleteAttendanceRecord
);

module.exports = router;
