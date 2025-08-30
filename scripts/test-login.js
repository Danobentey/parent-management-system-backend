const axios = require('axios');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

async function testLogin() {
  try {
    console.log('Testing login endpoint...');
    
    const response = await axios.post(`http://localhost:${process.env.PORT}/api/auth/login`, {
      email: 'patricia.williams@amiol.edu',
      password: 'admin123'
    });
    
    console.log('✅ Login successful!');
    console.log('Response status:', response.status);
    console.log('Token:', response.data.data?.token || 'No token found in response');
    console.log('Full response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ Login failed');
    console.error('Error status:', error.response?.status);
    console.error('Error message:', error.response?.data || error.message);
  }
}

testLogin();