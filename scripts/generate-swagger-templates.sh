#!/bin/bash

# This script adds Swagger documentation templates to route files

cat << 'EOL' > /home/dxpxo/Documents/parent-management-system-backend/swagger-templates/attendanceRecord-template.js
/**
 * @swagger
 * components:
 *   schemas:
 *     AttendanceRecord:
 *       type: object
 *       required:
 *         - childId
 *         - date
 *         - status
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the attendance record
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child this attendance is for
 *         date:
 *           type: string
 *           format: date
 *           description: Date of attendance
 *         status:
 *           type: string
 *           enum: [present, absent, late]
 *           description: Attendance status
 *         reason:
 *           type: string
 *           description: Reason for absence or lateness
 *         comments:
 *           type: string
 *           description: Additional comments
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
 *         childId: 123e4567-e89b-12d3-a456-426614174000
 *         date: "2023-01-15"
 *         status: present
 *         reason: null
 *         comments: "Arrived on time"
 *         createdAt: "2023-01-15T08:00:00Z"
 *         updatedAt: "2023-01-15T08:00:00Z"
 */
EOL

cat << 'EOL' > /home/dxpxo/Documents/parent-management-system-backend/swagger-templates/monthStat-template.js
/**
 * @swagger
 * components:
 *   schemas:
 *     MonthStat:
 *       type: object
 *       required:
 *         - childId
 *         - month
 *         - year
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the monthly statistic
 *         childId:
 *           type: string
 *           format: uuid
 *           description: The ID of the child these statistics are for
 *         month:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *           description: Month (1-12)
 *         year:
 *           type: integer
 *           description: Year
 *         totalDays:
 *           type: integer
 *           description: Total school days in the month
 *         present:
 *           type: integer
 *           description: Days the child was present
 *         absent:
 *           type: integer
 *           description: Days the child was absent
 *         late:
 *           type: integer
 *           description: Days the child was late
 *         attendanceRate:
 *           type: number
 *           format: float
 *           description: Attendance rate as a percentage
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
 *         childId: 123e4567-e89b-12d3-a456-426614174000
 *         month: 1
 *         year: 2023
 *         totalDays: 22
 *         present: 20
 *         absent: 1
 *         late: 1
 *         attendanceRate: 95.45
 *         createdAt: "2023-01-31T23:59:59Z"
 *         updatedAt: "2023-01-31T23:59:59Z"
 */
EOL

cat << 'EOL' > /home/dxpxo/Documents/parent-management-system-backend/swagger-templates/child-template.js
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
EOL

cat << 'EOL' > /home/dxpxo/Documents/parent-management-system-backend/swagger-templates/class-template.js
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
EOL

cat << 'EOL' > /home/dxpxo/Documents/parent-management-system-backend/swagger-templates/subject-template.js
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
EOL

cat << 'EOL' > /home/dxpxo/Documents/parent-management-system-backend/swagger-templates/performance-template.js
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
EOL

echo "Swagger documentation templates created successfully!"
