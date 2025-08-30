# Student Management System Backend

A Node.js/Express.js backend for a student management system with authentication, PostgreSQL database, and Sequelize ORM.

## Project Structure

```
backend/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middlewares/    # Custom middlewares
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── utils/          # Utility functions
│   └── index.js        # Application entry point
├── .env                # Environment variables
├── .gitignore          # Git ignore file
└── package.json        # Project dependencies
```

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)

## Getting Started

1. **Clone the repository**

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment variables**

Copy the `.env.example` file to `.env` and update the values:

```bash
# Server Configuration
PORT=5001  # Recommend using 5001 to avoid conflicts with frontend ports
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_management
DB_USER=postgres
DB_PASSWORD=postgres

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
```

> **Note for Frontend Developers**: The backend has CORS enabled and accepts requests from any origin in development mode. For production, you may need to configure specific allowed origins.

4. **Create PostgreSQL database**

```bash
createdb student_management
```

5. **Complete setup (database + admin user)**

```bash
# One command to setup everything
npm run setup
```

This will:
- Create the database
- Initialize database schema
- Seed with test data
- Create admin user

Or if you prefer step-by-step setup:

```bash
# Create the database
npm run db:create

# Reset the database (drops and recreates all tables)
npm run db:reset

# Seed the database with test data for the dashboard
npm run db:seed

# Create default admin user
npm run create:admin
```

The admin user will be created with the following credentials:
- Email: patricia.williams@amiol.edu
- Password: admin123

7. **Run the application**

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start

# Run with API documentation enabled (recommended for frontend developers)
npm run start:docs
```

8. **Troubleshooting Common Issues**

- **Database Connection Problems**
  ```bash
  # Check if PostgreSQL is running
  sudo service postgresql status
  
  # Verify database exists
  psql -l | grep student_management
  ```

- **Port Already In Use**
  ```bash
  # Find process using the port and kill it
  lsof -i :5001
  kill -9 <PID>
  ```

- **Authentication Issues**
  ```bash
  # Recreate admin user if login fails
  node scripts/create-admin.js
  ```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user (admin only)
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `POST /api/auth/change-password` - Change password (protected, admin only)

### Admin Dashboard

- `GET /api/admin/stats` - Get system statistics (counts, averages)
- `GET /api/admin/class-performance` - Get performance statistics for all classes
- `GET /api/admin/subject-performance` - Get performance statistics for all subjects
- `GET /api/admin/top-performers` - Get list of top performing students

### User Management

- `POST /api/admin/teachers` - Create a new teacher account
- `POST /api/admin/parents` - Create a new parent account
- `POST /api/admin/children` - Create a new child account
- `POST /api/admin/assign-child-to-parent` - Assign a child to a parent
- `POST /api/admin/assign-teacher-to-class` - Assign a teacher to a class

### Class & Subject Management

- `POST /api/admin/classes` - Create a new class
- `POST /api/admin/subjects` - Create a new subject

## Authentication

The API uses JSON Web Tokens (JWT) for authentication. To access protected routes, include the JWT token in the Authorization header:

```
Authorization: Bearer <your_token>
```

### Default Admin Credentials

For testing and development purposes, you can use the default admin account created by the `create-admin.js` script:

```
Email: patricia.williams@amiol.edu
Password: admin123
```

## Role-Based Access Control

The system supports four user roles:
- `admin` - Full system access
- `teacher` - Access to teaching-related features
- `parent` - Limited access to parent-related features
- `child` - Most restricted access, for student accounts

## API Response Format

All API responses follow a consistent format:

### Success Response

```json
{
  "status": "success",
  "data": {
    // Response data here
  }
}
```

### Error Response

```json
{
  "status": "error",
  "message": "Description of the error",
  "statusCode": 400  // HTTP status code
}
```

## Error Handling

Common HTTP status codes returned by the API:

- `200 OK` - Request succeeded
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input or parameters
- `401 Unauthorized` - Authentication required or failed
- `403 Forbidden` - Authenticated but not authorized
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server-side error

## Testing API Endpoints

You can test the API endpoints using the included test scripts:

```bash
# Test login functionality
npm run test:login

# Test admin dashboard endpoints
npm run test:dashboard

# Run all tests
npm run test:all
```

## API Documentation

The API is documented using Swagger UI. When the server is running, you can access the interactive API documentation at:

```
http://localhost:5001/api-docs
```

This provides a complete reference with:
- All available endpoints
- Required parameters
- Response formats
- Authentication requirements
- Test interface to make live API calls

## Data Models and Relationships

Key data models in the system:

- **User**: Base model for all users with authentication details
- **Admin**: System administrators with full access
- **Teacher**: Educational staff with class and subject assignments
- **Parent**: Guardians with associated children
- **Child**: Student accounts with class assignments and performance records
- **Class**: Class groups with assigned teacher and students
- **Subject**: Academic subjects with performance tracking
- **Performance**: Academic records tracking student achievements
- **Attendance**: Aggregate student attendance statistics
- **AttendanceRecord**: Individual daily attendance entries

For detailed documentation on the attendance system, see [Attendance System Documentation](./docs/attendance-system.md)

### Key Relationships

- Users have one profile type (Admin, Teacher, Parent, or Child)
- Classes have many Children (students)
- Parents can have many Children
- Teachers can teach many Classes and Subjects
- Children belong to one Class and have many Performance records

## Example API Requests

### Login and Get Token

```javascript
// Using fetch API
fetch('http://localhost:5001/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'patricia.williams@amiol.edu',
    password: 'admin123'
  })
})
.then(response => response.json())
.then(data => {
  console.log('Token:', data.data.token);
})
.catch(error => console.error('Error:', error));
```

### Get System Statistics (Authenticated Request)

```javascript
// Using fetch API with JWT
const token = 'your_jwt_token_here';

fetch('http://localhost:5001/api/admin/stats', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log('System Stats:', data))
.catch(error => console.error('Error:', error));
```

## License

This project is licensed under the ISC License.
