# Attendance System Documentation

## Overview

The attendance system in the Parent Management System manages student attendance records through a two-tier model:

1. **Attendance** - Aggregate records that store summary statistics for a student in a class
2. **AttendanceRecord** - Individual daily attendance entries for each student

This design allows for efficient storage and retrieval of both individual attendance entries and aggregate statistics.

## Data Models

### Attendance Model

The Attendance model stores aggregate attendance statistics for each student in a class.

```javascript
Attendance {
  id: BIGINT (PK),
  childId: UUID (FK to Child),
  classId: BIGINT (FK to Class),
  totalDays: BIGINT,
  presentDays: BIGINT,
  absentDays: BIGINT,
  lateDays: BIGINT,
  attendanceRate: DECIMAL(5,2)
}
```

### AttendanceRecord Model

The AttendanceRecord model stores individual daily attendance entries.

```javascript
AttendanceRecord {
  id: BIGINT (PK),
  childId: UUID (FK to Child),
  attendanceId: BIGINT (FK to Attendance),
  date: DATEONLY,
  status: ENUM('present', 'absent', 'late'),
  notes: TEXT,
  timeIn: STRING,
  timeOut: STRING
}
```

## Relationships

- Each **Child** can have one **Attendance** record per class
- Each **Attendance** record can have many **AttendanceRecord** entries (one per day)

## API Endpoints

### Record Attendance

```
POST /api/teachers/attendance
```

Records or updates attendance for students in a class.

#### Request Body

```json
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

#### Response

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "childId": "123e4567-e89b-12d3-a456-426614174000",
      "attendanceId": 1,
      "date": "2025-08-29",
      "status": "present",
      "notes": "Arrived on time",
      "timeIn": "08:00",
      "timeOut": "15:30",
      "createdAt": "2025-08-29T12:00:00.000Z",
      "updatedAt": "2025-08-29T12:00:00.000Z"
    },
    {
      "id": 2,
      "childId": "223e4567-e89b-12d3-a456-426614174001",
      "attendanceId": 2,
      "date": "2025-08-29",
      "status": "late",
      "notes": "Arrived 15 minutes late",
      "timeIn": "08:15",
      "timeOut": "15:30",
      "createdAt": "2025-08-29T12:00:00.000Z",
      "updatedAt": "2025-08-29T12:00:00.000Z"
    }
  ]
}
```

### Get Attendance Records for a Child

```
GET /api/attendance-records/child/:childId
```

Retrieves attendance records for a specific child.

#### Response

```json
{
  "status": "success",
  "data": {
    "summary": {
      "id": 1,
      "childId": "123e4567-e89b-12d3-a456-426614174000",
      "classId": 1,
      "totalDays": 20,
      "presentDays": 15,
      "lateDays": 3,
      "absentDays": 2,
      "attendanceRate": 90.00
    },
    "records": [
      {
        "id": 1,
        "date": "2025-08-29",
        "status": "present",
        "notes": "Arrived on time",
        "timeIn": "08:00",
        "timeOut": "15:30"
      },
      // Additional records...
    ]
  }
}
```

## Implementation Details

### Recording Attendance

When recording attendance:

1. The system first finds or creates an **Attendance** record for the child in the class
2. It then checks if an **AttendanceRecord** already exists for that date:
   - If it exists, it updates the status and notes
   - If not, it creates a new record
3. The system then updates the counters (totalDays, presentDays, etc.) in the main **Attendance** record
4. The attendance rate is automatically calculated based on the formula:
   `attendanceRate = ((presentDays + lateDays) / totalDays) * 100`

### Data Type Handling

To avoid numeric overflows, all counter fields use the BIGINT type and are carefully handled when performing calculations.

## Best Practices

1. Always provide the complete list of students when updating attendance for a class
2. When updating existing attendance records, provide all fields to maintain consistency
3. Ensure date values are in ISO format (YYYY-MM-DD)
4. Use the enum values for status: 'present', 'absent', or 'late'

## Error Handling

Common errors:

- 400: Bad Request - Missing or invalid parameters
- 403: Forbidden - Teacher not assigned to the class
- 404: Not Found - Child not found or not in specified class
- 500: Internal Server Error - Database or processing error
