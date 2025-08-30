const express = require('express');
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * Admin routes
 * /admin/...
 */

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
 *         totalStudents: 142
 *         totalTeachers: 18
 *         totalParents: 45
 *         totalClasses: 5
 *         totalSubjects: 6
 *         averageAttendance: 94.8
 *         averagePerformance: 74.8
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
 *         id: 27
 *         name: Grade 6B
 *         studentCount: 28
 *         grade: 74.3
 *         attendance: 94.4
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
 *         id: 34
 *         name: Mathematics
 *         averageGrade: 74.7
 *         trend: stable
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
 *         id: "4c9a2b4f-e48c-45c8-a274-e3a8afbebba3"
 *         firstName: "Magdalen"
 *         lastName: "Nienow"
 *         grade: "Grade 8A"
 *         performance: 80.1
 */

// All admin routes require authentication and admin role
router.use(authMiddleware.protect);
router.use(authMiddleware.restrictTo('admin'));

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
 */
router.get('/stats', adminController.getSystemStats);

/**
 * @swagger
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
 */
router.get('/class-performance', adminController.getClassPerformance);

/**
 * @swagger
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
 */
router.get('/subject-performance', adminController.getSubjectPerformance);

/**
 * @swagger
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
router.get('/top-performers', adminController.getTopPerformers);

// Routes for user management
/**
 * @swagger
 * /admin/teachers:
 *   post:
 *     summary: Create a new teacher (Admin only)
 *     description: Create a new teacher account with teacher-specific fields
 *     tags: [Admin]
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
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/teachers', adminController.createTeacher);

/**
 * @swagger
 * /admin/parents:
 *   post:
 *     summary: Create a new parent (Admin only)
 *     description: Create a new parent account with parent-specific fields
 *     tags: [Admin]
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
 *                 description: Parent's first name
 *               lastName:
 *                 type: string
 *                 description: Parent's last name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Parent's email address
 *               password:
 *                 type: string
 *                 description: Parent's password
 *               occupation:
 *                 type: string
 *                 description: Parent's occupation
 *               phoneNumber:
 *                 type: string
 *                 description: Parent's phone number
 *               address:
 *                 type: string
 *                 description: Parent's address
 *     responses:
 *       201:
 *         description: Parent created successfully
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/parents', adminController.createParent);

/**
 * @swagger
 * /admin/children:
 *   post:
 *     summary: Create a new child (Admin only)
 *     description: Create a new child account with child-specific fields
 *     tags: [Admin]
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
 *               - classID
 *             properties:
 *               firstName:
 *                 type: string
 *                 description: Child's first name
 *               lastName:
 *                 type: string
 *                 description: Child's last name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Child's email address
 *               password:
 *                 type: string
 *                 description: Child's password
 *               classID:
 *                 type: integer
 *                 description: ID of the class
 *               age:
 *                 type: integer
 *                 description: Child's age
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Child's gender
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *                 description: Date of birth (YYYY-MM-DD)
 *               admissionDate:
 *                 type: string
 *                 format: date
 *                 description: Date of admission (YYYY-MM-DD)
 *               rollNumber:
 *                 type: string
 *                 description: Roll number/student ID
 *     responses:
 *       201:
 *         description: Child created successfully
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/children', adminController.createChild);

// Routes for relationship management
/**
 * @swagger
 * /admin/assign-child-to-parent:
 *   post:
 *     summary: Assign a child to a parent (Admin only)
 *     description: Create a relationship between a child and a parent
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - parentId
 *               - childId
 *             properties:
 *               parentId:
 *                 type: string
 *                 format: uuid
 *                 description: UUID of the parent
 *               childId:
 *                 type: string
 *                 format: uuid
 *                 description: UUID of the child
 *     responses:
 *       200:
 *         description: Child assigned to parent successfully
 *       400:
 *         description: Bad request, invalid input
 *       404:
 *         description: Parent or child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/assign-child-to-parent', adminController.assignChildToParent);

/**
 * @swagger
 * /admin/assign-teacher-to-class:
 *   post:
 *     summary: Assign a teacher to a class (Admin only)
 *     description: Create a relationship between a teacher and a class
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - teacherId
 *               - classId
 *             properties:
 *               teacherId:
 *                 type: string
 *                 format: uuid
 *                 description: UUID of the teacher
 *               classId:
 *                 type: integer
 *                 description: ID of the class
 *     responses:
 *       200:
 *         description: Teacher assigned to class successfully
 *       400:
 *         description: Bad request, invalid input
 *       404:
 *         description: Teacher or class not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/assign-teacher-to-class', adminController.assignTeacherToClass);

/**
 * @swagger
 * /admin/link-parent-children:
 *   post:
 *     summary: Link parents with children in bulk (Admin only)
 *     description: |
 *       This endpoint allows administrators to create associations between parents and children.
 *       The request body should contain an array of objects with parentId and childId.
 *       
 *       Example:
 *       ```json
 *       {
 *         "links": [
 *           {
 *             "parentId": "123e4567-e89b-12d3-a456-426614174000",
 *             "childId": "123e4567-e89b-12d3-a456-426614174001"
 *           },
 *           {
 *             "parentId": "123e4567-e89b-12d3-a456-426614174000",
 *             "childId": "123e4567-e89b-12d3-a456-426614174002"
 *           }
 *         ]
 *       }
 *       ```
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - links
 *             properties:
 *               links:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - parentId
 *                     - childId
 *                   properties:
 *                     parentId:
 *                       type: string
 *                       format: uuid
 *                       description: UUID of the parent
 *                     childId:
 *                       type: string
 *                       format: uuid
 *                       description: UUID of the child
 *     responses:
 *       200:
 *         description: Parent-child relationships created successfully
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
 *                   example: Successfully linked 2 parent-child relationships
 *                 data:
 *                   type: object
 *                   properties:
 *                     successful:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           parentId:
 *                             type: string
 *                             format: uuid
 *                           childId:
 *                             type: string
 *                             format: uuid
 *                     failed:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           data:
 *                             type: object
 *                           error:
 *                             type: object
 *                     totalProcessed:
 *                       type: number
 *                     successCount:
 *                       type: number
 *                     failureCount:
 *                       type: number
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized, admin authentication required
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/link-parent-children', adminController.linkParentChildren);

/**
 * @swagger
 * /admin/assign-teacher-classes:
 *   post:
 *     summary: Assign teachers to classes in bulk (Admin only)
 *     description: |
 *       This endpoint allows administrators to create associations between teachers and classes.
 *       The request body should contain an array of objects with teacherId and classId.
 *       
 *       Example:
 *       ```json
 *       {
 *         "assignments": [
 *           {
 *             "teacherId": "123e4567-e89b-12d3-a456-426614174000",
 *             "classId": 1
 *           },
 *           {
 *             "teacherId": "123e4567-e89b-12d3-a456-426614174001",
 *             "classId": 2
 *           }
 *         ]
 *       }
 *       ```
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assignments
 *             properties:
 *               assignments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - teacherId
 *                     - classId
 *                   properties:
 *                     teacherId:
 *                       type: string
 *                       format: uuid
 *                       description: UUID of the teacher
 *                     classId:
 *                       type: integer
 *                       description: ID of the class
 *     responses:
 *       200:
 *         description: Teacher-class relationships created successfully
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
 *                   example: Successfully assigned 2 teacher-class relationships
 *                 data:
 *                   type: object
 *                   properties:
 *                     successful:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           teacherId:
 *                             type: string
 *                             format: uuid
 *                           classId:
 *                             type: integer
 *                     failed:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           data:
 *                             type: object
 *                           error:
 *                             type: object
 *                     totalProcessed:
 *                       type: number
 *                     successCount:
 *                       type: number
 *                     failureCount:
 *                       type: number
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized, admin authentication required
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/assign-teacher-classes', adminController.assignTeacherClasses);

// Routes for class and subject management
/**
 * @swagger
 * /admin/classes:
 *   post:
 *     summary: Create a new class (Admin only)
 *     description: Create a new class in the system
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - grade
 *               - section
 *             properties:
 *               name:
 *                 type: string
 *                 description: The class name
 *                 example: "Class 3-A"
 *               grade:
 *                 type: string
 *                 description: The grade level
 *                 example: "3"
 *               section:
 *                 type: string
 *                 description: The section identifier
 *                 example: "A"
 *               academicYear:
 *                 type: string
 *                 description: The academic year
 *                 example: "2025"
 *     responses:
 *       201:
 *         description: Class created successfully
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/classes', adminController.createClass);

/**
 * @swagger
 * /admin/subjects:
 *   post:
 *     summary: Create a new subject (Admin only)
 *     description: Create a new subject in the system
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *             properties:
 *               name:
 *                 type: string
 *                 description: The subject name
 *                 example: "Mathematics"
 *               code:
 *                 type: string
 *                 description: The subject code
 *                 example: "MATH101"
 *               description:
 *                 type: string
 *                 description: Description of the subject
 *     responses:
 *       201:
 *         description: Subject created successfully
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/subjects', adminController.createSubject);

// Admin management routes
/**
 * @swagger
 * /admin:
 *   get:
 *     summary: Get all admin users (Admin only)
 *     description: Retrieve a list of all admin users
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of admin users retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.get('/', adminController.getAll);

/**
 * @swagger
 * /admin:
 *   post:
 *     summary: Create a new admin user (Admin only)
 *     description: Create a new administrator account
 *     tags: [Admin]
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
 *                 description: Admin's first name
 *               lastName:
 *                 type: string
 *                 description: Admin's last name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Admin's email address
 *               password:
 *                 type: string
 *                 description: Admin's password
 *               department:
 *                 type: string
 *                 description: Admin's department
 *     responses:
 *       201:
 *         description: Admin created successfully
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.post('/', adminController.create);

/**
 * @swagger
 * /admin/{id}:
 *   get:
 *     summary: Get admin user by ID (Admin only)
 *     description: Retrieve details for a specific admin user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Admin user ID
 *     responses:
 *       200:
 *         description: Admin details retrieved successfully
 *       404:
 *         description: Admin user not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.get('/:id', adminController.getById);

/**
 * @swagger
 * /admin/{id}:
 *   patch:
 *     summary: Update admin user (Admin only)
 *     description: Update an existing admin user's information
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Admin user ID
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
 *     responses:
 *       200:
 *         description: Admin updated successfully
 *       400:
 *         description: Bad request, invalid input
 *       404:
 *         description: Admin user not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.patch('/:id', adminController.update);

/**
 * @swagger
 * /admin/{id}:
 *   delete:
 *     summary: Delete admin user (Admin only)
 *     description: Delete an admin user from the system
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Admin user ID
 *     responses:
 *       200:
 *         description: Admin deleted successfully
 *       404:
 *         description: Admin user not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 */
router.delete('/:id', adminController.delete);

module.exports = router;
