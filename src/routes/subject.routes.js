const express = require('express');
const subjectController = require('../controllers/subject.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * Subject routes
 * @swagger
 * tags:
 *   name: Subjects
 *   description: Subject management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Subject:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: The subject ID
 *         name:
 *           type: string
 *           description: Name of the subject
 *         code:
 *           type: string
 *           description: Subject code
 *         description:
 *           type: string
 *           description: Description of the subject
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the subject was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the subject was last updated
 *       example:
 *         id: 1
 *         name: "Mathematics"
 *         code: "MATH101"
 *         description: "Fundamental mathematics concepts"
 *         createdAt: "2023-01-15T12:00:00.000Z"
 *         updatedAt: "2023-01-15T12:00:00.000Z"
 */

// All subject routes require authentication
router.use(authMiddleware.protect);

// Routes accessible by teachers and admins
/**
 * @swagger
 * /subjects:
 *   get:
 *     summary: Get all subjects
 *     description: Retrieve a list of all subjects. Accessible by teachers and admins.
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of subjects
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
 *                     $ref: '#/components/schemas/Subject'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/', authMiddleware.restrictTo('teacher', 'admin'), subjectController.getAll);

/**
 * @swagger
 * /subjects/{id}:
 *   get:
 *     summary: Get a subject by ID
 *     description: Retrieve a specific subject by its ID. Accessible by teachers and admins.
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The subject ID
 *     responses:
 *       200:
 *         description: Subject retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Subject'
 *       404:
 *         description: Subject not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id', authMiddleware.restrictTo('teacher', 'admin'), subjectController.getById);

/**
 * @swagger
 * /subjects/{id}/students:
 *   get:
 *     summary: Get all students taking a subject
 *     description: Retrieve all students enrolled in a specific subject. Accessible by teachers and admins.
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The subject ID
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
 *                       classId:
 *                         type: integer
 *                       className:
 *                         type: string
 *       404:
 *         description: Subject not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/students', authMiddleware.restrictTo('teacher', 'admin'), subjectController.getStudents);

/**
 * @swagger
 * /subjects/{id}/teachers:
 *   get:
 *     summary: Get teachers teaching a subject
 *     description: Retrieve all teachers assigned to a specific subject. Accessible by teachers and admins.
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The subject ID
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
 *       404:
 *         description: Subject not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/teachers', authMiddleware.restrictTo('teacher', 'admin'), subjectController.getTeachers);

/**
 * @swagger
 * /subjects/{id}/performance:
 *   get:
 *     summary: Get performance statistics for a subject
 *     description: Retrieve performance statistics for a specific subject across all students. Accessible by teachers and admins.
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The subject ID
 *       - in: query
 *         name: classId
 *         schema:
 *           type: integer
 *         description: Optional - Filter by class ID
 *       - in: query
 *         name: term
 *         schema:
 *           type: string
 *         description: Optional - Filter by academic term
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Optional - Filter by academic year
 *     responses:
 *       200:
 *         description: Performance statistics retrieved successfully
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
 *                     overallAverage:
 *                       type: number
 *                     passingRate:
 *                       type: number
 *                     classBreakdown:
 *                       type: array
 *                       items:
 *                         type: object
 *                     studentBreakdown:
 *                       type: array
 *                       items:
 *                         type: object
 *       404:
 *         description: Subject not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/performance', authMiddleware.restrictTo('teacher', 'admin'), subjectController.getPerformance);

// Routes accessible only by admins
router.use(authMiddleware.restrictTo('admin'));

/**
 * @swagger
 * /subjects:
 *   post:
 *     summary: Create a new subject
 *     description: Create a new subject. Only accessible by admins.
 *     tags: [Subjects]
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Subject'
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.post('/', subjectController.create);

/**
 * @swagger
 * /subjects/{id}:
 *   patch:
 *     summary: Update a subject
 *     description: Update an existing subject. Only accessible by admins.
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The subject ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Subject updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Subject'
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Subject not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.patch('/:id', subjectController.update);

/**
 * @swagger
 * /subjects/{id}:
 *   delete:
 *     summary: Delete a subject
 *     description: Delete a subject. Only accessible by admins.
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The subject ID
 *     responses:
 *       200:
 *         description: Subject deleted successfully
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
 *                   example: Subject successfully deleted
 *       404:
 *         description: Subject not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.delete('/:id', subjectController.delete);

module.exports = router;
