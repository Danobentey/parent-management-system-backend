# Parent Management System API

This API provides endpoints for managing a school's parent management system. It allows parents to view their children's performance, teachers to update student records, and administrators to create and manage student records.

## Table of Contents

- [Getting Started](#getting-started)
- [Authentication](#authentication)
- [API Documentation](#api-documentation)
- [Endpoints](#endpoints)
- [Models](#models)
- [Examples](#examples)

## Getting Started

### Prerequisites

- Node.js (v14.x or higher)
- PostgreSQL (v12.x or higher)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/iAmSherifCodes/parent-management-system-backend.git
   cd parent-management-system-backend
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up environment variables by creating a `.env` file
   ```
   # Server
   PORT=3000
   NODE_ENV=development

   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=pms_db
   DB_USER=postgres
   DB_PASSWORD=your_password

   # JWT
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   ```

4. Initialize the database
   ```bash
   npm run init-db
   ```

5. Start the server
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## Authentication

This API uses JWT (JSON Web Token) for authentication. To access protected endpoints, you need to include a valid JWT token in the Authorization header:

```
Authorization: Bearer your_jwt_token
```

To obtain a token:

1. Register a new user: `POST /api/auth/register`
2. Login with credentials: `POST /api/auth/login`

## API Documentation

The API is documented using Swagger/OpenAPI. You can access the interactive documentation at:

```
http://localhost:3000/api-docs
```

This documentation provides a detailed overview of all endpoints, request/response schemas, and allows you to try the API directly from the browser.

## Endpoints

The API provides the following main endpoints:

### Authentication
- `POST /api/auth/login` - Login and get access token
- `GET /api/auth/profile` - Get current user profile
- `POST /api/auth/register` - Register a new user (Admin only)
- `POST /api/auth/change-password` - Change user's password (Admin only)

### Parents
- `GET /api/parents` - List all parents (admin only)
- `GET /api/parents/:id` - Get parent details
- `PUT /api/parents/:id` - Update parent details
- `DELETE /api/parents/:id` - Delete a parent (admin only)

### Children
- `GET /api/children` - List all children (admin/teacher only)
- `GET /api/children/:id` - Get child details
- `POST /api/children` - Create a new child (admin only)
- `PUT /api/children/:id` - Update child details (admin/teacher only)
- `DELETE /api/children/:id` - Delete a child (admin only)

### Teachers
- `GET /api/teachers` - List all teachers (admin only)
- `GET /api/teachers/:id` - Get teacher details
- `POST /api/teachers` - Create a new teacher (admin only)
- `PUT /api/teachers/:id` - Update teacher details
- `DELETE /api/teachers/:id` - Delete a teacher (admin only)

### Classes
- `GET /api/classes` - List all classes
- `GET /api/classes/:id` - Get class details
- `POST /api/classes` - Create a new class (admin only)
- `PUT /api/classes/:id` - Update class details (admin/teacher only)
- `DELETE /api/classes/:id` - Delete a class (admin only)

### Subjects
- `GET /api/subjects` - List all subjects
- `GET /api/subjects/:id` - Get subject details
- `POST /api/subjects` - Create a new subject (admin only)
- `PUT /api/subjects/:id` - Update subject details (admin/teacher only)
- `DELETE /api/subjects/:id` - Delete a subject (admin only)

### Payments
- `GET /api/payments/child/:childId` - Get child's payment records
- `GET /api/payments/:id` - Get payment record details
- `POST /api/payments` - Create a new payment record (admin/teacher only)
- `PUT /api/payments/:id` - Update payment record (admin/teacher only)
- `DELETE /api/payments/:id` - Delete a payment record (admin only)

### Attendance
- `GET /api/attendance-records/child/:childId` - Get child's attendance records
- `GET /api/attendance-records/:id` - Get attendance record details
- `POST /api/teachers/attendance` - Create or update attendance records (admin/teacher only)
- `PUT /api/attendance-records/:id` - Update attendance record (admin/teacher only)
- `DELETE /api/attendance-records/:id` - Delete an attendance record (admin only)

For detailed documentation on the attendance system, please see [Attendance System Documentation](./docs/attendance-system.md).

### Statistics
- `GET /api/month-stats/child/:childId` - Get child's monthly statistics
- `GET /api/month-stats/:id` - Get monthly statistic details
- `GET /api/month-stats/class/:classId` - Get class monthly statistics (admin/teacher only)

## Models

The system includes the following main models:

- **User**: Base user model with authentication details
- **Admin**: Administrator profile linked to a user
- **Teacher**: Teacher profile linked to a user
- **Parent**: Parent profile linked to a user
- **Child**: Student profile linked to a user
- **Class**: Class information including teacher and grade
- **Subject**: Subject information including teacher and description
- **Performance**: Academic performance records for children
- **Attendance**: Aggregate attendance statistics for children
- **AttendanceRecord**: Individual daily attendance entries
- **PaymentRecord**: Individual payment transaction records
- **Tuition**: Tuition fee information for children
- **MonthStat**: Monthly attendance statistics

## Examples

### Authentication

#### Register a new user (Admin only)

```json
// POST /api/auth/register
// Requires admin authentication token
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "Password123!",
  "role": "parent"
}
```

#### Login

```json
// POST /api/auth/login
{
  "email": "john.doe@example.com",
  "password": "Password123!"
}
```

### Creating a payment record

```json
// POST /api/payments
{
  "childId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": 5000,
  "paymentDate": "2023-01-15",
  "dueDate": "2023-01-30",
  "status": "paid",
  "paymentMethod": "bank_transfer",
  "referenceNumber": "TXN123456",
  "description": "First term school fees"
}
```

### Recording attendance

```json
// POST /api/teachers/attendance
{
  "classId": 1,
  "date": "2025-08-29",
  "attendanceRecords": [
    {
      "childId": "123e4567-e89b-12d3-a456-426614174000",
      "status": "present", 
      "notes": "Arrived on time",
      "timeIn": "08:00",
      "timeOut": "15:30"
    },
    {
      "childId": "223e4567-e89b-12d3-a456-426614174001",
      "status": "late",
      "notes": "Arrived 15 minutes late",
      "timeIn": "08:15",
      "timeOut": "15:30"
    }
  ]
}
```

## License

This project is licensed under the MIT License.
