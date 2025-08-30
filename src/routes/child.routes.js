const express = require('express');
const childController = require('../controllers/child.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Children
 *   description: Child/student management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Child:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: The child ID
 *         userId:
 *           type: string
 *           format: uuid
 *           description: The associated user ID
 *         firstName:
 *           type: string
 *           description: First name of the child
 *         lastName:
 *           type: string
 *           description: Last name of the child
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the child
 *         classID:
 *           type: integer
 *           description: ID of the class the child belongs to
 *         age:
 *           type: integer
 *           description: Age of the child
 *         gender:
 *           type: string
 *           enum: [male, female, other]
 *           description: Gender of the child
 *         dateOfBirth:
 *           type: string
 *           format: date
 *           description: Date of birth
 *         admissionDate:
 *           type: string
 *           format: date
 *           description: Date of admission
 *         rollNumber:
 *           type: string
 *           description: Roll number/student ID
 *       example:
 *         id: "123e4567-e89b-12d3-a456-426614174000"
 *         userId: "123e4567-e89b-12d3-a456-426614174001"
 *         firstName: "Jimmy"
 *         lastName: "Doe"
 *         email: "jimmy.doe@example.com"
 *         classID: 1
 *         age: 10
 *         gender: "male"
 *         dateOfBirth: "2015-05-15"
 *         admissionDate: "2023-09-01"
 *         rollNumber: "2023-C1-001"
 */

// All child routes require authentication
router.use(authMiddleware.protect);

// Create separate routers for different user roles
const adminOnlyRoutes = express.Router();
const teacherAccessibleRoutes = express.Router();
const parentAccessibleRoutes = express.Router();

// Apply role-based middlewares to each router
adminOnlyRoutes.use(authMiddleware.restrictTo('admin'));
teacherAccessibleRoutes.use(authMiddleware.restrictTo('teacher'));
parentAccessibleRoutes.use(authMiddleware.restrictTo('parent'));

// Mount the role-specific routers
router.use('/admin', adminOnlyRoutes);
router.use('/teacher', teacherAccessibleRoutes);
router.use('/parent', parentAccessibleRoutes);

/**
 * @swagger
 * /children/admin:
 *   get:
 *     summary: Get all children
 *     description: Retrieve a list of all children/students. Only accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of children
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
 *                     $ref: '#/components/schemas/Child'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.get('/', childController.getAll);

/**
 * @swagger
 * /children/admin:
 *   post:
 *     summary: Create a new child
 *     description: Create a new child/student account. Only accessible by admins.
 *     tags: [Children]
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
 *                 format: password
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Child'
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Email already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.post('/', childController.create);

/**
 * @swagger
 * /children/admin/{id}:
 *   delete:
 *     summary: Delete a child
 *     description: Delete a child/student account. Only accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
 *     responses:
 *       200:
 *         description: Child deleted successfully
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
 *                   example: Child successfully deleted
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.delete('/:id', childController.delete);

// Routes for specific child - admin access
/**
 * @swagger
 * /children/admin/{id}:
 *   get:
 *     summary: Get a child by ID (admin access)
 *     description: Retrieve a specific child's information. Accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
 *     responses:
 *       200:
 *         description: Child retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Child'
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.get('/:id', childController.getById);

/**
 * @swagger
 * /children/admin/{id}:
 *   patch:
 *     summary: Update a child's information
 *     description: Update a child/student's profile information. Only accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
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
 *               age:
 *                 type: integer
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               rollNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: Child updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Child'
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.patch('/:id', childController.update);

// Routes for specific child - teacher access
/**
 * @swagger
 * /children/teacher/{id}:
 *   get:
 *     summary: Get a child by ID (teacher access)
 *     description: Retrieve a specific child's information. Accessible by teachers.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
 *     responses:
 *       200:
 *         description: Child retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Child'
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
teacherAccessibleRoutes.get('/:id', childController.getById);

// Routes for child's academic information - Admin access
/**
 * @swagger
 * /children/admin/{id}/performance:
 *   get:
 *     summary: Get child's academic performance (admin access)
 *     description: Retrieve academic performance records for a specific child. Accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
 *       - in: query
 *         name: subjectId
 *         schema:
 *           type: integer
 *         description: Optional - Filter by subject ID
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
 *         description: Performance records retrieved successfully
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
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.get('/:id/performance', childController.getPerformance);

/**
 * @swagger
 * /children/admin/{id}/attendance:
 *   get:
 *     summary: Get child's attendance records (admin access)
 *     description: Retrieve attendance records for a specific child. Accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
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
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       status:
 *                         type: string
 *                         enum: [present, absent, late, excused]
 *                       note:
 *                         type: string
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.get('/:id/attendance', childController.getAttendance);

/**
 * @swagger
 * /children/admin/{id}/tuition:
 *   get:
 *     summary: Get child's tuition records
 *     description: Retrieve tuition payment records for a specific child. Only accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
 *       - in: query
 *         name: term
 *         schema:
 *           type: string
 *         description: Optional - Filter by term
 *       - in: query
 *         name: academicYear
 *         schema:
 *           type: string
 *         description: Optional - Filter by academic year
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, paid, overdue]
 *         description: Optional - Filter by payment status
 *     responses:
 *       200:
 *         description: Tuition records retrieved successfully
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
 *                       amount:
 *                         type: number
 *                       dueDate:
 *                         type: string
 *                         format: date
 *                       status:
 *                         type: string
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.get('/:id/tuition', childController.getTuition);

/**
 * @swagger
 * /children/admin/{id}/class:
 *   post:
 *     summary: Add child to a class
 *     description: Assign a child to a specific class. Only accessible by admins.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - classId
 *             properties:
 *               classId:
 *                 type: integer
 *                 description: ID of the class to assign the child to
 *     responses:
 *       200:
 *         description: Child added to class successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Child'
 *       400:
 *         description: Invalid input or class not found
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
adminOnlyRoutes.post('/:id/class', childController.addToClass);

// Routes for child's academic information - Teacher access
/**
 * @swagger
 * /children/teacher/{id}/performance:
 *   get:
 *     summary: Get child's academic performance (teacher access)
 *     description: Retrieve academic performance records for a specific child. Accessible by teachers.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
 *       - in: query
 *         name: subjectId
 *         schema:
 *           type: integer
 *         description: Optional - Filter by subject ID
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
 *         description: Performance records retrieved successfully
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
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
teacherAccessibleRoutes.get('/:id/performance', childController.getPerformance);

/**
 * @swagger
 * /children/teacher/{id}/attendance:
 *   get:
 *     summary: Get child's attendance records (teacher access)
 *     description: Retrieve attendance records for a specific child. Accessible by teachers.
 *     tags: [Children]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: The child ID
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
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       status:
 *                         type: string
 *                         enum: [present, absent, late, excused]
 *                       note:
 *                         type: string
 *       404:
 *         description: Child not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - insufficient permissions
 */
teacherAccessibleRoutes.get('/:id/attendance', childController.getAttendance);

// Legacy routes - these will help with backward compatibility
// By placing them at the end, they will only be reached if none of the above routes match

// Add a middleware to warn about deprecated routes
const warnDeprecated = (req, res, next) => {
  console.warn(`DEPRECATED: Route ${req.method} ${req.originalUrl} is deprecated. Please use the new route structure.`);
  next();
};

// GET all children (redirect to admin route)
router.get('/', warnDeprecated, authMiddleware.restrictTo('admin'), (req, res, next) => {
  req.url = '/admin' + req.url;
  router.handle(req, res, next);
});

// POST new child (redirect to admin route)
router.post('/', warnDeprecated, authMiddleware.restrictTo('admin'), (req, res, next) => {
  req.url = '/admin' + req.url;
  router.handle(req, res, next);
});

// GET/PATCH/DELETE child by ID (redirect to appropriate route based on user role)
router.get('/:id', warnDeprecated, (req, res, next) => {
  const userRole = req.user?.role;
  if (userRole === 'admin') {
    req.url = '/admin' + req.url;
  } else if (userRole === 'teacher') {
    req.url = '/teacher' + req.url;
  } else if (userRole === 'parent') {
    req.url = '/parent' + req.url;
  } else {
    return res.status(403).json({
      status: 'fail',
      message: 'You do not have permission to access this resource'
    });
  }
  router.handle(req, res, next);
});

router.patch('/:id', warnDeprecated, authMiddleware.restrictTo('admin'), (req, res, next) => {
  req.url = '/admin' + req.url;
  router.handle(req, res, next);
});

router.delete('/:id', warnDeprecated, authMiddleware.restrictTo('admin'), (req, res, next) => {
  req.url = '/admin' + req.url;
  router.handle(req, res, next);
});

module.exports = router;
