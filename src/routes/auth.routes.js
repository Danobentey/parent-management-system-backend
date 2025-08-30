const express = require('express');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * Authentication routes
 * /auth/...
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - firstName
 *         - lastName
 *         - email
 *         - password
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Auto-generated UUID of the user
 *         firstName:
 *           type: string
 *           description: First name of the user
 *         lastName:
 *           type: string
 *           description: Last name of the user
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the user
 *         role:
 *           type: string
 *           enum: [admin, teacher, parent, child]
 *           description: Role of the user
 *         isActive:
 *           type: boolean
 *           description: Whether the user account is active
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Timestamp when the user was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Timestamp when the user was last updated
 *       example:
 *         id: 123e4567-e89b-12d3-a456-426614174000
 *         firstName: John
 *         lastName: Doe
 *         email: john.doe@example.com
 *         role: parent
 *         isActive: true
 *         createdAt: "2023-01-01T00:00:00.000Z"
 *         updatedAt: "2023-01-01T00:00:00.000Z"
 *
 *     LoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the user
 *         password:
 *           type: string
 *           format: password
 *           description: Password of the user
 *       example:
 *         email: john.doe@example.com
 *         password: password123
 *
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - firstName
 *         - lastName
 *         - email
 *         - password
 *         - role
 *       properties:
 *         firstName:
 *           type: string
 *           description: First name of the user
 *         lastName:
 *           type: string
 *           description: Last name of the user
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the user
 *         password:
 *           type: string
 *           format: password
 *           description: Password of the user
 *         role:
 *           type: string
 *           enum: [admin, teacher, parent, child]
 *           description: Role of the user
 *         # Parent-specific fields
 *         occupation:
 *           type: string
 *           description: Parent's occupation (only for parent role)
 *         phoneNumber:
 *           type: string
 *           description: Parent's phone number (only for parent role)
 *         address:
 *           type: string
 *           description: Parent's address (only for parent role)
 *         # Teacher-specific fields
 *         department:
 *           type: string
 *           description: Teacher's department (only for teacher role)
 *         qualification:
 *           type: string
 *           description: Teacher's qualification (only for teacher role)
 *         specialization:
 *           type: string
 *           description: Teacher's area of specialization (only for teacher role)
 *         joinDate:
 *           type: string
 *           format: date
 *           description: Teacher's join date (only for teacher role)
 *         # Child-specific fields
 *         classID:
 *           type: integer
 *           description: Class ID for the child (required for child role)
 *         age:
 *           type: integer
 *           description: Child's age (only for child role)
 *         gender:
 *           type: string
 *           enum: [male, female, other]
 *           description: Child's gender (only for child role)
 *         dateOfBirth:
 *           type: string
 *           format: date
 *           description: Child's date of birth (only for child role)
 *         admissionDate:
 *           type: string
 *           format: date
 *           description: Child's admission date (only for child role)
 *         rollNumber:
 *           type: string
 *           description: Child's roll number (only for child role)
 *       examples:
 *         parent_example:
 *           summary: Parent registration example
 *           value:
 *             firstName: John
 *             lastName: Doe
 *             email: john.doe@example.com
 *             password: password123
 *             role: parent
 *             occupation: Engineer
 *             phoneNumber: "1234567890"
 *             address: "123 Main St, Anytown, USA"
 *         teacher_example:
 *           summary: Teacher registration example
 *           value:
 *             firstName: Jane
 *             lastName: Smith
 *             email: jane.smith@example.com
 *             password: password123
 *             role: teacher
 *             department: Science
 *             qualification: PhD
 *             specialization: Physics
 *             joinDate: "2023-01-01"
 *         child_example:
 *           summary: Child registration example
 *           value:
 *             firstName: Jimmy
 *             lastName: Doe
 *             email: jimmy.doe@example.com
 *             password: password123
 *             role: child
 *             classID: 1
 *             age: 10
 *             gender: male
 *             dateOfBirth: "2013-05-15"
 *             admissionDate: "2023-09-01"
 *             rollNumber: "2023-C1-001"
 *
 *     AuthResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Whether the operation was successful
 *         message:
 *           type: string
 *           description: Message describing the result of the operation
 *         token:
 *           type: string
 *           description: JWT token for authentication
 *         user:
 *           $ref: '#/components/schemas/User'
 *       example:
 *         success: true
 *         message: Successfully authenticated
 *         token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         user:
 *           id: 123e4567-e89b-12d3-a456-426614174000
 *           firstName: John
 *           lastName: Doe
 *           email: john.doe@example.com
 *           role: parent
 *           isActive: true
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user (Admin only)
 *     description: |
 *       This endpoint allows administrators to register new users in the system.
 *       Different role-specific fields are required depending on the role specified.
 *       
 *       Examples:
 *       1. Register a parent:
 *       ```json
 *       {
 *         "firstName": "John",
 *         "lastName": "Doe",
 *         "email": "john.doe@example.com",
 *         "password": "password123",
 *         "role": "parent",
 *         "occupation": "Engineer",
 *         "phoneNumber": "1234567890",
 *         "address": "123 Main St, Anytown, USA"
 *       }
 *       ```
 *       
 *       2. Register a teacher:
 *       ```json
 *       {
 *         "firstName": "Jane",
 *         "lastName": "Smith",
 *         "email": "jane.smith@example.com",
 *         "password": "password123",
 *         "role": "teacher",
 *         "department": "Science",
 *         "qualification": "PhD",
 *         "specialization": "Physics",
 *         "joinDate": "2023-01-01"
 *       }
 *       ```
 *       
 *       3. Register a child:
 *       ```json
 *       {
 *         "firstName": "Jimmy",
 *         "lastName": "Doe",
 *         "email": "jimmy.doe@example.com",
 *         "password": "password123",
 *         "role": "child",
 *         "classID": 1,
 *         "age": 10,
 *         "gender": "male",
 *         "dateOfBirth": "2013-05-15",
 *         "admissionDate": "2023-09-01",
 *         "rollNumber": "2023-C1-001"
 *       }
 *       ```
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Bad request, invalid input
 *       401:
 *         description: Unauthorized, admin authentication required
 *       403:
 *         description: Forbidden, insufficient permissions
 *       409:
 *         description: Email already exists
 */
// Move register to protected routes - Only admins can register new users
router.post('/register', authMiddleware.protect, authMiddleware.restrictTo('admin'), authController.register);

/**
 * @swagger
 * /auth/bulk-register:
 *   post:
 *     summary: Register multiple users at once (Admin only)
 *     description: |
 *       This endpoint allows administrators to register multiple users at once.
 *       The request body should contain an array of user objects with role-specific fields.
 *       
 *       Example:
 *       ```json
 *       {
 *         "users": [
 *           {
 *             "firstName": "John",
 *             "lastName": "Doe",
 *             "email": "john.doe@example.com",
 *             "password": "password123",
 *             "role": "parent",
 *             "phoneNumber": "1234567890",
 *             "address": "123 Main St, Anytown, USA"
 *           },
 *           {
 *             "firstName": "Jane",
 *             "lastName": "Smith",
 *             "email": "jane.smith@example.com",
 *             "password": "password123",
 *             "role": "teacher"
 *           }
 *         ]
 *       }
 *       ```
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - users
 *             properties:
 *               users:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Users registered successfully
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
 *                   example: Successfully registered 2 users
 *                 data:
 *                   type: object
 *                   properties:
 *                     successful:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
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
router.post('/bulk-register', authMiddleware.protect, authMiddleware.restrictTo('admin'), authController.bulkRegister);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate a user and get token
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - role
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               role:
 *                 type: string
 *                 enum: [admin, teacher, parent]
 *                 description: User role - required for authentication
 *     responses:
 *       200:
 *         description: User authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Bad request - missing required fields
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Forbidden - role mismatch
 *       404:
 *         description: User not found
 */
router.post('/login', authController.login);

/**
 * @swagger
 * /auth/login/admin:
 *   post:
 *     summary: Authenticate an admin user
 *     description: Endpoint specifically for admin login. Will reject users with non-admin roles.
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Admin authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Forbidden - user is not an admin
 */
router.post('/login/admin', (req, res, next) => {
  // Add admin role to body before forwarding to the controller
  const originalBody = { ...req.body };
  originalBody.role = 'admin';
  req.body = originalBody;
  return authController.login(req, res, next);
});

/**
 * @swagger
 * /auth/login/teacher:
 *   post:
 *     summary: Authenticate a teacher user
 *     description: Endpoint specifically for teacher login. Will reject users with non-teacher roles.
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Teacher authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Forbidden - user is not a teacher
 */
router.post('/login/teacher', (req, res, next) => {
  // Add teacher role to body before forwarding to the controller
  const originalBody = { ...req.body };
  originalBody.role = 'teacher';
  req.body = originalBody;
  return authController.login(req, res, next);
});

/**
 * @swagger
 * /auth/login/parent:
 *   post:
 *     summary: Authenticate a parent user
 *     description: Endpoint specifically for parent login. Will reject users with non-parent roles.
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Parent authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Forbidden - user is not a parent
 */
router.post('/login/parent', (req, res, next) => {
  // Add parent role to body before forwarding to the controller
  const originalBody = { ...req.body };
  originalBody.role = 'parent';
  req.body = originalBody;
  return authController.login(req, res, next);
});

// Child login endpoint removed as per requirements
// The application is only meant for parents, teachers, and administrators

// Add a specific handler for GET requests to /login to provide a better error message
router.get('/login', (req, res, next) => {
  return res.status(405).json({
    success: false,
    message: 'Method Not Allowed - Use POST for login requests'
  });
});

// Protected routes (require authentication)
router.use(authMiddleware.protect);

/**
 * @swagger
 * /auth/profile:
 *   get:
 *     summary: Get current user's profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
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
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized, invalid or expired token
 */
router.get('/profile', authController.getProfile);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user and invalidate token
 *     description: |
 *       This endpoint logs out the current user by blacklisting their JWT token.
 *       The token will no longer be valid for authentication after logout.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User logged out successfully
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
 *                   example: Logged out successfully
 *       400:
 *         description: Bad request, no token provided
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 message:
 *                   type: string
 *                   example: No token provided
 *       401:
 *         description: Unauthorized, invalid or expired token
 *       500:
 *         description: Internal server error during logout
 */
router.post('/logout', authController.logout);

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     summary: Change user's password by email (Admin only)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - newPassword
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email of the user whose password is being changed
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 description: New password
 *     responses:
 *       200:
 *         description: Password changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden, insufficient permissions
 *       404:
 *         description: User not found
 */
router.post('/change-password', authMiddleware.restrictTo('admin'), authController.changePassword);

module.exports = router;
