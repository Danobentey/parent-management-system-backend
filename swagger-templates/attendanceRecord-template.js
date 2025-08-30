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
 *         createdAt: "2025-08-29T08:00:00Z"
 *         updatedAt: "2025-08-29T08:00:00Z"
 */
