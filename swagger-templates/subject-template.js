/**
 * @swagger
 * components:
 *   schemas:
 *     Subject:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the subject
 *         name:
 *           type: string
 *           description: Name of the subject
 *         description:
 *           type: string
 *           description: Description of the subject
 *         teacherId:
 *           type: string
 *           format: uuid
 *           description: The ID of the main teacher for this subject
 *         grade:
 *           type: string
 *           description: Grade level for this subject
 *         trend:
 *           type: string
 *           enum: [up, down, stable]
 *           description: Performance trend for this subject
 *         lastUpdated:
 *           type: string
 *           format: date-time
 *           description: When the subject was last updated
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
 *         name: "Mathematics"
 *         description: "Basic mathematics including arithmetic, algebra, and geometry"
 *         teacherId: "123e4567-e89b-12d3-a456-426614174000"
 *         grade: "1"
 *         trend: "up"
 *         lastUpdated: "2023-01-15T10:00:00Z"
 *         createdAt: "2023-01-01T00:00:00Z"
 *         updatedAt: "2023-01-15T10:00:00Z"
 */
