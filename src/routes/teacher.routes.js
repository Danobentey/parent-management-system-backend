const express = require('express');
const teacherController = require('../controllers/teacher.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * Teacher routes
 * @swagger
 * tags:
 *   name: Teachers
 *   description: Teacher management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Teacher:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: The teacher ID
 *         userId:
 *           type: string
 *           format: uuid
 *           description: The associated user ID
 *         firstName:
 *           type: string
 *           description: First name of the teacher
 *         lastName:
 *           type: string
 *           description: Last name of the teacher
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the teacher
 *         department:
 *           type: string
 *           description: Department the teacher belongs to
 *         qualification:
 *           type: string
 *           description: Teacher's qualification
 *         specialization:
 *           type: string
 *           description: Teacher's area of specialization
 *         joinDate:
 *           type: string
 *           format: date
 *           description: Date when the teacher joined
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the teacher record was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the teacher record was last updated
 *       example:
 *         id: "123e4567-e89b-12d3-a456-426614174000"
 *         userId: "123e4567-e89b-12d3-a456-426614174001"
 *         firstName: "Jane"
 *         lastName: "Smith"
 *         email: "jane.smith@example.com"
 *         department: "Science"
 *         qualification: "PhD"
 *         specialization: "Physics"
 *         joinDate: "2023-01-15"
 *         createdAt: "2023-01-15T12:00:00.000Z"
 *         updatedAt: "2023-01-15T12:00:00.000Z"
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
 *         
 *     AttendanceRecord:
 *       type: object
 *       description: Individual daily attendance record for a student
 *       properties:
 *         id:
 *           type: integer
 *           format: int64
 *           description: The attendance record ID
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child
 *         attendanceId:
 *           type: integer
 *           format: int64
 *           description: The ID of the parent attendance record
 *         date:
 *           type: string
 *           format: date
 *           description: Date of the attendance record
 *         status:
 *           type: string
 *           enum: [present, absent, late]
 *           description: Attendance status
 *         notes:
 *           type: string
 *           description: Additional notes about attendance
 *         timeIn:
 *           type: string
 *           description: Time when student arrived (format HH:MM)
 *         timeOut:
 *           type: string
 *           description: Time when student left (format HH:MM)
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: 1
 *         childId: "123e4567-e89b-12d3-a456-426614174000"
 *         attendanceId: 1
 *         date: "2025-08-29"
 *         status: "present"
 *         notes: "Arrived on time"
 *         timeIn: "08:00"
 *         timeOut: "15:30"
 *         createdAt: "2025-08-29T12:00:00.000Z"
 *         updatedAt: "2025-08-29T12:00:00.000Z"
 */

// All teacher routes require authentication
router.use(authMiddleware.protect);

// Create separate routers for admin-only and teacher-accessible routes
const adminOnlyRoutes = express.Router();
const teacherAccessibleRoutes = express.Router();

// Split the routes between the two routers
router.use('/admin', adminOnlyRoutes);
router.use('/teacher-actions', teacherAccessibleRoutes);

// Admin-only routes for teacher management
adminOnlyRoutes.use(authMiddleware.restrictTo('admin'));

/**
 * @swagger
 * /teachers/admin:
 *   get:
 *     summary: Get all teachers
 *     description: Retrieve a list of all teachers. Only accessible by admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of teachers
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
 *                     $ref: '#/components/schemas/Teacher'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.get('/', teacherController.getAll);

/**
 * @swagger
 * /teachers/admin:
 *   post:
 *     summary: Create a new teacher
 *     description: Create a new teacher account. Only accessible by admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - password
 *             properties:
 *               firstName:
 *                 type: string
 *                 description: Teacher's first name
 *               lastName:
 *                 type: string
 *                 description: Teacher's last name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Teacher's email address
 *               password:
 *                 type: string
 *                 format: password
 *                 description: Teacher's password
 *               department:
 *                 type: string
 *                 description: Teacher's department
 *               qualification:
 *                 type: string
 *                 description: Teacher's qualification
 *               specialization:
 *                 type: string
 *                 description: Teacher's area of specialization
 *               joinDate:
 *                 type: string
 *                 format: date
 *                 description: When the teacher joined (YYYY-MM-DD)
 *     responses:
 *       201:
 *         description: Teacher created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Teacher'
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Email already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.post('/', teacherController.create);

/**
 * @swagger
 * /teachers/admin/{id}:
 *   delete:
 *     summary: Delete a teacher
 *     description: Delete a teacher account. Only accessible by admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The teacher ID
 *     responses:
 *       200:
 *         description: Teacher deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Teacher successfully deleted
 *       404:
 *         description: Teacher not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.delete('/:id', teacherController.delete);

// Routes for specific teacher - admin or self
/**
 * @swagger
 * /teachers/{id}:
 *   get:
 *     summary: Get a teacher by ID
 *     description: Retrieve a specific teacher's information. Accessible by the teacher themselves or admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The teacher ID
 *     responses:
 *       200:
 *         description: Teacher retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Teacher'
 *       404:
 *         description: Teacher not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id', authMiddleware.allowSelfOrRole('teacher', 'admin'), teacherController.getById);

/**
 * @swagger
 * /teachers/{id}:
 *   patch:
 *     summary: Update a teacher's information
 *     description: Update a teacher's profile information. Accessible by the teacher themselves or admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The teacher ID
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
 *               department:
 *                 type: string
 *               qualification:
 *                 type: string
 *               specialization:
 *                 type: string
 *     responses:
 *       200:
 *         description: Teacher updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Teacher'
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Teacher not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.patch('/:id', authMiddleware.allowSelfOrRole('teacher', 'admin'), teacherController.update);

// Routes for teacher's classes and students
/**
 * @swagger
 * /teachers/{id}/classes:
 *   get:
 *     summary: Get classes assigned to a teacher
 *     description: Retrieve all classes assigned to a specific teacher. Accessible by the teacher themselves or admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The teacher ID
 *     responses:
 *       200:
 *         description: Classes retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       grade:
 *                         type: string
 *                       section:
 *                         type: string
 *                       academicYear:
 *                         type: string
 *                       studentCount:
 *                         type: integer
 *       404:
 *         description: Teacher not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/classes', authMiddleware.allowSelfOrRole('teacher', 'admin'), teacherController.getClasses);

/**
 * @swagger
 * /teachers/{id}/students:
 *   get:
 *     summary: Get all students taught by a teacher
 *     description: Retrieve all students from all classes assigned to a specific teacher. Accessible by the teacher themselves or admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The teacher ID
 *       - in: query
 *         name: classId
 *         schema:
 *           type: integer
 *         description: Optional - Filter by class ID
 *     responses:
 *       200:
 *         description: Students retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       firstName:
 *                         type: string
 *                       lastName:
 *                         type: string
 *                       rollNumber:
 *                         type: string
 *                       classId:
 *                         type: integer
 *                       className:
 *                         type: string
 *       404:
 *         description: Teacher not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/students', authMiddleware.allowSelfOrRole('teacher', 'admin'), teacherController.getStudents);

// Define a route group for teacher actions
const teacherRoutes = express.Router();

// Routes for attendance and performance (teacher can update)
/**
 * @swagger
 * /teachers/attendance:
 *   post:
 *     summary: Update student attendance
 *     description: Record or update attendance for students. Accessible by teachers and admins. Uses a two-tier model with Attendance (aggregate stats) and AttendanceRecord (daily entries).
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - classId
 *               - date
 *               - attendanceRecords
 *             properties:
 *               classId:
 *                 type: integer
 *                 description: ID of the class
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Date of attendance (YYYY-MM-DD)
 *               attendanceRecords:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - childId
 *                     - status
 *                   properties:
 *                     childId:
 *                       type: string
 *                       format: uuid
 *                       description: ID of the child
 *                     status:
 *                       type: string
 *                       enum: [present, absent, late]
 *                       description: Attendance status
 *                     notes:
 *                       type: string
 *                       description: Optional notes about attendance
 *                     timeIn:
 *                       type: string
 *                       description: Time when student arrived (format HH:MM)
 *                     timeOut:
 *                       type: string
 *                       description: Time when student left (format HH:MM)
 *     responses:
 *       200:
 *         description: Attendance updated successfully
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
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       childId:
 *                         type: string
 *                         format: uuid
 *                       attendanceId:
 *                         type: integer
 *                       date:
 *                         type: string
 *                         format: date
 *                       status:
 *                         type: string
 *                         enum: [present, absent, late]
 *                       notes:
 *                         type: string
 *                       timeIn:
 *                         type: string
 *                       timeOut:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.post('/attendance', authMiddleware.restrictTo('teacher', 'admin'), teacherController.updateAttendance);

/**
 * @swagger
 * /teachers/students/{childId}/performance:
 *   post:
 *     summary: Record student performance
 *     description: Record or update academic performance for a student. Accessible by teachers and admins.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: childId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child/student ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - subjectId
 *               - assessmentType
 *               - score
 *             properties:
 *               subjectId:
 *                 type: integer
 *                 description: ID of the subject
 *               assessmentType:
 *                 type: string
 *                 enum: [quiz, test, assignment, midterm, final]
 *                 description: Type of assessment
 *               score:
 *                 type: number
 *                 description: Score achieved (percentage or points)
 *               maxScore:
 *                 type: number
 *                 description: Maximum possible score
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Date of assessment (YYYY-MM-DD)
 *               term:
 *                 type: string
 *                 description: Academic term
 *               academicYear:
 *                 type: string
 *                 description: Academic year
 *               comments:
 *                 type: string
 *                 description: Teacher's comments on the performance
 *     responses:
 *       201:
 *         description: Performance record created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     childId:
 *                       type: string
 *                       format: uuid
 *                     subjectId:
 *                       type: integer
 *                     assessmentType:
 *                       type: string
 *                     score:
 *                       type: number
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 *       404:
 *         description: Student or subject not found
 */
router.post('/students/:childId/performance', authMiddleware.restrictTo('teacher', 'admin'), teacherController.recordPerformance);

module.exports = router;
