/**
 * @swagger
 * components:
 *   schemas:
 *     SystemStats:
 *       type: object
 *       properties:
 *         totalStudents:
 *           type: integer
 *           description: Total number of students in the system
 *         totalTeachers:
 *           type: integer
 *           description: Total number of teachers in the system
 *         totalParents:
 *           type: integer
 *           description: Total number of parents in the system
 *         totalClasses:
 *           type: integer
 *           description: Total number of classes in the system
 *         totalSubjects:
 *           type: integer
 *           description: Total number of subjects in the system
 *         averageAttendance:
 *           type: number
 *           description: Average attendance percentage across all students
 *         averagePerformance:
 *           type: number
 *           description: Average performance percentage across all students
 *       example:
 *         totalStudents: 128
 *         totalTeachers: 18
 *         totalParents: 45
 *         totalClasses: 5
 *         totalSubjects: 6
 *         averageAttendance: 87.5
 *         averagePerformance: 82.3
 *     
 *     ClassPerformance:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: Class ID
 *         name:
 *           type: string
 *           description: Class name
 *         studentCount:
 *           type: integer
 *           description: Number of students in the class
 *         grade:
 *           type: number
 *           description: Average grade percentage for the class
 *         attendance:
 *           type: number
 *           description: Average attendance percentage for the class
 *       example:
 *         id: 1
 *         name: Grade 6B
 *         studentCount: 28
 *         grade: 89.0
 *         attendance: 94.0
 *         
 *     SubjectPerformance:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: Subject ID
 *         name:
 *           type: string
 *           description: Subject name
 *         averageGrade:
 *           type: number
 *           description: Average grade percentage for the subject
 *         trend:
 *           type: string
 *           enum: [up, down, stable]
 *           description: Performance trend compared to previous term
 *       example:
 *         id: 1
 *         name: Mathematics
 *         averageGrade: 84.0
 *         trend: up
 *         
 *     TopPerformer:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Student ID
 *         firstName:
 *           type: string
 *           description: Student's first name
 *         lastName:
 *           type: string
 *           description: Student's last name
 *         grade:
 *           type: string
 *           description: Student's grade/class
 *         performance:
 *           type: number
 *           description: Student's performance percentage
 *       example:
 *         id: 123e4567-e89b-12d3-a456-426614174000
 *         firstName: Mary
 *         lastName: Johnson
 *         grade: Grade 6B
 *         performance: 94.0
 */

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Get system statistics
 *     description: Retrieve overall system statistics including counts and averages
 *     tags: [Admin Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: System statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/SystemStats'
 *       401:
 *         description: Unauthorized, invalid or expired token
 *       403:
 *         description: Forbidden, insufficient permissions
 *
 * /admin/class-performance:
 *   get:
 *     summary: Get performance statistics for all classes
 *     description: Retrieve performance statistics for all classes including grades and attendance
 *     tags: [Admin Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Class performance statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ClassPerformance'
 *       401:
 *         description: Unauthorized, invalid or expired token
 *       403:
 *         description: Forbidden, insufficient permissions
 *
 * /admin/subject-performance:
 *   get:
 *     summary: Get performance statistics for all subjects
 *     description: Retrieve performance statistics for all subjects including average grades and trends
 *     tags: [Admin Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subject performance statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SubjectPerformance'
 *       401:
 *         description: Unauthorized, invalid or expired token
 *       403:
 *         description: Forbidden, insufficient permissions
 *
 * /admin/top-performers:
 *   get:
 *     summary: Get list of top performing students
 *     description: Retrieve a list of students with the highest academic performance
 *     tags: [Admin Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of top performers to retrieve (default is 4)
 *     responses:
 *       200:
 *         description: Top performers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TopPerformer'
 *       401:
 *         description: Unauthorized, invalid or expired token
 *       403:
 *         description: Forbidden, insufficient permissions
 */
