const axios = require('axios');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Base URL for API
const API_URL = process.env.API_URL || 'http://localhost:5001/api';

// Admin credentials for login
const ADMIN_EMAIL = 'patricia.williams@amiol.edu';
const ADMIN_PASSWORD = 'admin123';

// Function to login and get token
async function login() {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });
    
    return response.data.data.token;
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

// Function to test an endpoint
async function testEndpoint(token, endpoint, description) {
  try {
    console.log(`\n📝 Testing ${description}...`);
    
    const response = await axios.get(`${API_URL}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('✅ Status:', response.status);
    console.log('📊 Response data:', JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    return null;
  }
}

// Main function to run all tests
async function runTests() {
  console.log('🔑 Logging in as admin...');
  const token = await login();
  console.log('✅ Successfully logged in');
  
  // Test all admin dashboard endpoints
  await testEndpoint(token, '/admin/stats', 'System Statistics');
  await testEndpoint(token, '/admin/class-performance', 'Class Performance');
  await testEndpoint(token, '/admin/subject-performance', 'Subject Performance');
  await testEndpoint(token, '/admin/top-performers', 'Top Performers');
  
  console.log('\n🏁 All tests completed!');
}

// Run the tests
runTests().catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});