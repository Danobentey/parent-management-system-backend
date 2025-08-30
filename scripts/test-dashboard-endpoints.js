/**
 * Script to test the admin dashboard endpoints
 * Run with: node scripts/test-dashboard-endpoints.js
 */

require('dotenv').config();
const fetch = require('node-fetch');

// Configuration
const API_BASE_URL = process.env.API_URL || 'http://localhost:5001/api';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'patricia.williams@amiol.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
let authToken = '';

// Test function
async function testDashboardEndpoints() {
  try {
    console.log('Testing Admin Dashboard Endpoints');
    console.log('================================');

    // 1. Login as admin
    console.log(`\n1. Login as admin (${ADMIN_EMAIL})...`);
    authToken = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
    console.log('Login successful! Token received.');

    // 2. Test system stats endpoint
    console.log('\n2. Testing system stats endpoint...');
    await testEndpoint('/admin/stats');

    // 3. Test class performance endpoint
    console.log('\n3. Testing class performance endpoint...');
    await testEndpoint('/admin/class-performance');

    // 4. Test subject performance endpoint
    console.log('\n4. Testing subject performance endpoint...');
    await testEndpoint('/admin/subject-performance');

    // 5. Test top performers endpoint
    console.log('\n5. Testing top performers endpoint...');
    await testEndpoint('/admin/top-performers');

    console.log('\nAll tests completed successfully!');
    
  } catch (error) {
    console.error('Error during testing:', error);
  }
}

// Helper function to login
async function login(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email,
      password
    })
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(`Login failed: ${data.message}`);
  }
  
  return data.data.token;
}

// Helper function to test an endpoint
async function testEndpoint(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(`API request failed: ${data.message}`);
  }
  
  console.log(`Endpoint ${endpoint} returned:`);
  console.log(JSON.stringify(data, null, 2));
  
  return data;
}

// Execute tests
testDashboardEndpoints();
