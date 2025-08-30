/**
 * @swagger
 * components:
 *   schemas:
 *     Attendance:
 *       type: object
 *       description: Aggregate attendance statistics for a student in a class
 *       required:
 *         - childId
 *         - classId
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
 *           description: When the attendance record was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the attendance record was last updated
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
