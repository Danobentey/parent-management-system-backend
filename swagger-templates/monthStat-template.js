/**
 * @swagger
 * components:
 *   schemas:
 *     MonthStat:
 *       type: object
 *       required:
 *         - childId
 *         - month
 *         - year
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the monthly statistic
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child these statistics are for
 *         month:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *           description: Month (1-12)
 *         year:
 *           type: integer
 *           description: Year
 *         totalDays:
 *           type: integer
 *           description: Total school days in the month
 *         present:
 *           type: integer
 *           description: Days the child was present
 *         absent:
 *           type: integer
 *           description: Days the child was absent
 *         late:
 *           type: integer
 *           description: Days the child was late
 *         attendanceRate:
 *           type: number
 *           format: float
 *           description: Attendance rate as a percentage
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
 *         month: 1
 *         year: 2023
 *         totalDays: 22
 *         present: 20
 *         absent: 1
 *         late: 1
 *         attendanceRate: 95.45
 *         createdAt: "2023-01-31T23:59:59Z"
 *         updatedAt: "2023-01-31T23:59:59Z"
 */
