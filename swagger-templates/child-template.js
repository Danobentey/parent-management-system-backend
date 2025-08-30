/**
 * @swagger
 * components:
 *   schemas:
 *     Child:
 *       type: object
 *       required:
 *         - userId
 *         - classID
 *         - age
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: The UUID of the child
 *         userId:
 *           type: string
 *           format: uuid
 *           description: The ID of the user record associated with this child
 *         classID:
 *           type: integer
 *           description: The ID of the class the child belongs to
 *         age:
 *           type: integer
 *           minimum: 0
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
 *           description: Date of admission to the school
 *         rollNumber:
 *           type: string
 *           description: School roll number
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Timestamp when the record was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Timestamp when the record was last updated
 *       example:
 *         id: 123e4567-e89b-12d3-a456-426614174000
 *         userId: 123e4567-e89b-12d3-a456-426614174001
 *         classID: 1
 *         age: 10
 *         gender: male
 *         dateOfBirth: "2013-05-15"
 *         admissionDate: "2019-09-01"
 *         rollNumber: "2019001"
 *         createdAt: "2019-09-01T10:00:00Z"
 *         updatedAt: "2023-01-15T10:00:00Z"
 */
