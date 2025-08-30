#!/usr/bin/env node

/**
 * Test script for attendance system
 * This script tests the attendance recording functionality
 */

require('dotenv').config();
const axios = require('axios');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Configuration
const API_URL = process.env.API_URL || 'http://localhost:5001/api';
let authToken = '';
let classId = '';

async function login() {
  console.log('Logging in as teacher...');
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'patricia.williams@amiol.edu',
      password: 'admin123'
    });
    
    authToken = response.data.data.token;
    console.log('✅ Login successful!');
    return true;
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function getClasses() {
  console.log('\nFetching available classes...');
  
  try {
    // First get the teacher ID
    const userResponse = await axios.get(`${API_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (!userResponse.data.data.teacherId) {
      console.error('❌ Current user is not a teacher');
      return false;
    }
    
    const teacherId = userResponse.data.data.teacherId;
    
    const response = await axios.get(`${API_URL}/teachers/${teacherId}/classes`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (!response.data.data || response.data.data.length === 0) {
      console.log('No classes found for this teacher');
      return false;
    }
    
    console.log('\nAvailable classes:');
    response.data.data.forEach((cls, index) => {
      console.log(`${index + 1}. ${cls.name} (ID: ${cls.id})`);
    });
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Failed to fetch classes:', error.response?.data?.message || error.message);
    return false;
  }
}

async function getStudents(classId) {
  console.log(`\nFetching students for class ID ${classId}...`);
  
  try {
    // First get the teacher ID
    const userResponse = await axios.get(`${API_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (!userResponse.data.data.teacherId) {
      console.error('❌ Current user is not a teacher');
      return false;
    }
    
    const teacherId = userResponse.data.data.teacherId;
    
    const response = await axios.get(`${API_URL}/teachers/${teacherId}/students`, {
      params: { classId },
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (!response.data.data || response.data.data.length === 0) {
      console.log('No students found in this class');
      return false;
    }
    
    console.log('\nStudents in this class:');
    response.data.data.forEach((student, index) => {
      console.log(`${index + 1}. ${student.firstName} ${student.lastName} (ID: ${student.id})`);
    });
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Failed to fetch students:', error.response?.data?.message || error.message);
    return false;
  }
}

async function recordAttendance(classId, students) {
  console.log('\nRecording attendance for selected class...');
  
  const today = new Date().toISOString().split('T')[0];
  
  // Create an attendance record for each student
  const attendanceRecords = students.map(student => {
    // Random status (70% present, 20% late, 10% absent)
    const rand = Math.random();
    let status = 'present';
    let notes = 'Arrived on time';
    let timeIn = '08:00';
    
    if (rand > 0.9) {
      status = 'absent';
      notes = 'Student absent';
      timeIn = null;
    } else if (rand > 0.7) {
      status = 'late';
      notes = 'Arrived late';
      timeIn = '08:' + (Math.floor(Math.random() * 30) + 10); // Random time between 08:10 and 08:39
    }
    
    return {
      childId: student.id,
      status,
      notes,
      timeIn,
      timeOut: status !== 'absent' ? '15:30' : null
    };
  });
  
  try {
    const response = await axios.post(`${API_URL}/teachers/attendance`, {
      classId,
      date: today,
      attendanceRecords
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    console.log('✅ Attendance recorded successfully!');
    console.log(`\nCreated ${response.data.data.length} attendance records for ${today}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to record attendance:', error.response?.data?.message || error.message);
    return false;
  }
}

async function main() {
  console.log('=== Attendance System Test Script ===');
  
  // Login
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.log('Exiting due to login failure');
    rl.close();
    return;
  }
  
  // Get classes
  const classes = await getClasses();
  if (!classes || classes.length === 0) {
    console.log('Exiting due to no available classes');
    rl.close();
    return;
  }
  
  // Prompt for class selection
  rl.question('\nEnter the number of the class to record attendance for: ', async (answer) => {
    const classIndex = parseInt(answer) - 1;
    
    if (isNaN(classIndex) || classIndex < 0 || classIndex >= classes.length) {
      console.log('Invalid selection. Exiting...');
      rl.close();
      return;
    }
    
    const selectedClass = classes[classIndex];
    console.log(`\nSelected class: ${selectedClass.name}`);
    
    // Get students for the class
    const students = await getStudents(selectedClass.id);
    if (!students || students.length === 0) {
      console.log('Exiting due to no students in this class');
      rl.close();
      return;
    }
    
    // Record attendance
    await recordAttendance(selectedClass.id, students);
    
    console.log('\nTest completed. You can now check the attendance records in the database.');
    rl.close();
  });
}

main().catch(err => {
  console.error('Unhandled error:', err);
  rl.close();
});
