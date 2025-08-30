require('dotenv').config();
const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:5001/api';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'patricia.williams@amiol.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

/**
 * Script to create a parent user using the API
 */
async function createParent() {
  try {
    console.log('Creating a test parent through API...');
    
    // Step 1: Login as admin
    console.log(`Logging in as admin (${ADMIN_EMAIL})...`);
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });
    
    const { token } = loginResponse.data.data;
    if (!token) {
      throw new Error('Failed to login as admin');
    }
    
    console.log('Admin login successful!');
    
    // Step 2: Create parent via API
    console.log('Creating parent user...');
    const parentData = {
      firstName: 'Test',
      lastName: 'Parent',
      email: 'parent@example.com',
      password: 'password123',
      phone: '555-123-4567',
      address: '123 Parent St, Testville, TS 12345'
    };
    
    const createResponse = await axios.post(
      `${API_URL}/parents`, 
      parentData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('Parent created successfully:', createResponse.data);
    
    console.log('Parent login credentials:');
    console.log('Email:', parentData.email);
    console.log('Password:', parentData.password);
    
  } catch (error) {
    console.error('Error creating parent:');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error('Response:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

createParent();
