/**
 * @swagger
 * components:
 *   schemas:
 *     Performance:
 *       type: object
 *       required:
 *         - childId
 *         - term
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the performance record
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child this performance record is for
 *         subjectId:
 *           type: integer
 *           description: The ID of the subject this performance record is for
 *         overallGrade:
 *           type: string
 *           description: Overall grade (e.g., A+, B-, etc.)
 *         attendanceId:
 *           type: integer
 *           description: ID of the attendance record associated with this performance
 *         rank:
 *           type: integer
 *           description: Rank in class
 *         term:
 *           type: string
 *           description: Academic term
 *         assessmentType:
 *           type: string
 *           enum: [quiz, homework, exam, project, attendance]
 *           description: Type of assessment
 *         score:
 *           type: number
 *           format: float
 *           description: Score achieved
 *         maxScore:
 *           type: number
 *           format: float
 *           description: Maximum possible score
 *         date:
 *           type: string
 *           format: date-time
 *           description: Date of assessment
 *         comments:
 *           type: string
 *           description: Teacher comments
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
 *         childId: "123e4567-e89b-12d3-a456-426614174000"
 *         subjectId: 1
 *         overallGrade: "A"
 *         attendanceId: 1
 *         rank: 3
 *         term: "First Term 2023"
 *         assessmentType: "exam"
 *         score: 85
 *         maxScore: 100
 *         date: "2023-01-15T00:00:00Z"
 *         comments: "Excellent work, shows great understanding"
 *         createdAt: "2023-01-15T10:00:00Z"
 *         updatedAt: "2023-01-15T10:00:00Z"
 */
