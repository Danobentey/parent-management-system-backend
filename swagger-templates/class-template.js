/**
 * @swagger
 * components:
 *   schemas:
 *     Class:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the class
 *         name:
 *           type: string
 *           description: Name of the class
 *         teacherID:
 *           type: string
 *           format: uuid
 *           description: The ID of the class teacher
 *         grade:
 *           type: string
 *           description: Grade level
 *         section:
 *           type: string
 *           description: Class section
 *         academicYear:
 *           type: string
 *           description: Academic year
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
 *         name: "Class 1-A"
 *         teacherID: "123e4567-e89b-12d3-a456-426614174000"
 *         grade: "1"
 *         section: "A"
 *         academicYear: "2023"
 *         createdAt: "2023-01-01T00:00:00Z"
 *         updatedAt: "2023-01-01T00:00:00Z"
 */
