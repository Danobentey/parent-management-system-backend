# Role-Based Login Implementation

## Overview

To ensure users can only access their appropriate dashboards, we've implemented role-specific login endpoints. This prevents scenarios where users can log in through the wrong frontend page (e.g., a teacher logging in through the admin login page).

## Implementation Details

### Role-Specific Login Endpoints

The following endpoints have been added to restrict login based on user role:

- `/api/auth/login/admin` - For admin users only
- `/api/auth/login/teacher` - For teacher users only
- `/api/auth/login/parent` - For parent users only
- `/api/auth/login/child` - For child users only

### How It Works

1. The frontend should use the appropriate login endpoint based on which login page the user is accessing.
2. If a user tries to log in through an endpoint that doesn't match their role, they'll receive a 403 Forbidden error with a message explaining that they're using the wrong login page.
3. The general `/api/auth/login` endpoint still exists without role validation, but frontend applications should use the specific endpoints to ensure role-based access control.

### Example Usage

#### Admin Login

```bash
curl -X POST http://localhost:5001/api/auth/login/admin \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password123"}'
```

If a teacher tries to use this endpoint:

```json
{
  "status": "error",
  "message": "Access denied. This login page is for admin users only.",
  "error": {
    "code": "INVALID_ROLE_FOR_LOGIN",
    "expectedRole": "admin",
    "actualRole": "teacher"
  }
}
```

#### Teacher Login

```bash
curl -X POST http://localhost:5001/api/auth/login/teacher \
  -H "Content-Type: application/json" \
  -d '{"email": "teacher@example.com", "password": "password123"}'
```

#### Parent Login

```bash
curl -X POST http://localhost:5001/api/auth/login/parent \
  -H "Content-Type: application/json" \
  -d '{"email": "parent@example.com", "password": "password123"}'
```

### Frontend Implementation

Update your frontend to use the appropriate login endpoint:

```javascript
// Admin login page
const loginAdmin = async (email, password) => {
  try {
    const response = await fetch('/api/auth/login/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};
```

Similarly, implement separate login functions for teacher, parent, and child login pages.

## Benefits

- Prevents users from accessing the wrong dashboard
- Provides clear feedback when users try to log in through the wrong interface
- Maintains backward compatibility with the general login endpoint
- Improves security by ensuring role-specific access control at the authentication level
