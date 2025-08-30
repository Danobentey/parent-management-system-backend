const express = require('express');
const classController = require('../controllers/class.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * Class routes
 * @swagger
 * tags:
 *   name: Classes
 *   description: Class management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Class:
 *       type: object
 *       required:
 *         - name
 *         - grade
 *         - section
 *       properties:
 *         id:
 *           type: integer
 *           description: The class ID
 *         name:
 *           type: string
 *           description: The class name (e.g., "Class 3-A")
 *         grade:
 *           type: string
 *           description: The grade level (e.g., "3")
 *         section:
 *           type: string
 *           description: The section identifier (e.g., "A")
 *         academicYear:
 *           type: string
 *           description: The academic year (e.g., "2025")
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the class was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the class was last updated
 *       example:
 *         id: 1
 *         name: "Class 3-A"
 *         grade: "3"
 *         section: "A"
 *         academicYear: "2025"
 *         createdAt: "2025-01-15T12:00:00.000Z"
 *         updatedAt: "2025-01-15T12:00:00.000Z"
 */

// All class routes require authentication
router.use(authMiddleware.protect);

// Routes accessible by teachers and admins
/**
 * @swagger
 * /classes:
 *   get:
 *     summary: Get all classes
 *     description: Retrieve all classes. Accessible by teachers and admins.
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of classes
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
 *                     $ref: '#/components/schemas/Class'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/', authMiddleware.restrictTo('teacher', 'admin'), classController.getAll);

/**
 * @swagger
 * /classes/{id}:
 *   get:
 *     summary: Get a class by ID
 *     description: Retrieve a specific class by its ID. Accessible by teachers and admins.
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The class ID
 *     responses:
 *       200:
 *         description: Class retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Class'
 *       404:
 *         description: Class not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id', authMiddleware.restrictTo('teacher', 'admin'), classController.getById);

/**
 * @swagger
 * /classes/{id}/students:
 *   get:
 *     summary: Get all students in a class
 *     description: Retrieve all students enrolled in a specific class. Accessible by teachers and admins.
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The class ID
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
 *                       email:
 *                         type: string
 *                       rollNumber:
 *                         type: string
 *       404:
 *         description: Class not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/students', authMiddleware.restrictTo('teacher', 'admin'), classController.getStudents);

/**
 * @swagger
 * /classes/{id}/teachers:
 *   get:
 *     summary: Get teachers assigned to a class
 *     description: Retrieve all teachers assigned to a specific class. Accessible by teachers and admins.
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The class ID
 *     responses:
 *       200:
 *         description: Teachers retrieved successfully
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
 *                       email:
 *                         type: string
 *                       department:
 *                         type: string
 *                       subjects:
 *                         type: array
 *                         items:
 *                           type: object
 *       404:
 *         description: Class not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/teachers', authMiddleware.restrictTo('teacher', 'admin'), classController.getTeachers);

/**
 * @swagger
 * /classes/{id}/attendance:
 *   get:
 *     summary: Get attendance records for a class
 *     description: Retrieve attendance records for all students in a specific class. Accessible by teachers and admins.
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The class ID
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
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     records:
 *                       type: array
 *                       items:
 *                         type: object
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalDays:
 *                           type: integer
 *                         averageAttendance:
 *                           type: number
 *       404:
 *         description: Class not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/attendance', authMiddleware.restrictTo('teacher', 'admin'), classController.getAttendance);

// Routes accessible only by admins
router.use(authMiddleware.restrictTo('admin'));

/**
 * @swagger
 * /classes:
 *   post:
 *     summary: Create a new class
 *     description: Create a new class. Only accessible by admins.
 *     tags: [Classes]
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Class'
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.post('/', classController.create);

/**
 * @swagger
 * /classes/{id}:
 *   patch:
 *     summary: Update a class
 *     description: Update an existing class. Only accessible by admins.
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The class ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               grade:
 *                 type: string
 *               section:
 *                 type: string
 *               academicYear:
 *                 type: string
 *     responses:
 *       200:
 *         description: Class updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Class'
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Class not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.patch('/:id', classController.update);

/**
 * @swagger
 * /classes/{id}:
 *   delete:
 *     summary: Delete a class
 *     description: Delete a class. Only accessible by admins. If there are students in the class, you must either remove them first or use the force parameter.
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The class ID
 *       - in: query
 *         name: force
 *         schema:
 *           type: boolean
 *         required: false
 *         description: If set to true, will automatically unassign all students from this class before deletion
 *     responses:
 *       200:
 *         description: Class deleted successfully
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
 *                   example: Class successfully deleted
 *       404:
 *         description: Class not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.delete('/:id', classController.delete);

module.exports = router;
