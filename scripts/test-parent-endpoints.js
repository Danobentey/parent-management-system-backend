require('dotenv').config();
const axios = require('axios');
const logger = require('../src/utils/logger');

const API_URL = process.env.API_URL || 'http://localhost:5001/api';

// Parent credentials from environment variables
const parentCredentials = {
  email: process.env.PARENT_EMAIL || 'parent@example.com',
  password: process.env.PARENT_PASSWORD || 'password123'
};

/**
 * Tests parent endpoints
 */
async function testParentEndpoints() {
  try {
    logger.info('Starting parent endpoints test...');
    
    // Step 1: Login as a parent
    logger.info('1. Logging in as parent...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, parentCredentials);
    const { token, user } = loginResponse.data.data;
    
    if (!token || !user || user.role !== 'parent') {
      throw new Error('Failed to login as parent');
    }
    
    logger.info('✅ Parent login successful');
    logger.info(`Parent ID: ${user.id}`);
    logger.info(`Parent name: ${user.firstName} ${user.lastName}`);
    
    // Set up axios headers with JWT token
    const config = {
      headers: { Authorization: `Bearer ${token}` }
    };
    
    // Step 2: Get parent dashboard
    logger.info('2. Getting parent dashboard...');
    // Use the /dashboard endpoint which doesn't require the parent ID
    const dashboardResponse = await axios.get(
      `${API_URL}/parents/dashboard`,
      config
    );
    
    if (dashboardResponse.data.status !== 'success') {
      throw new Error('Failed to get parent dashboard');
    }
    
    const dashboardData = dashboardResponse.data.data;
    
    // Log the dashboard data structure to help debug
    logger.info('✅ Parent dashboard retrieved successfully');
    logger.info('Dashboard data structure:', JSON.stringify(dashboardData, null, 2));
    logger.info(`Children count: ${dashboardData.childrenCount || 0}`);
    
    // Extract the parent ID from the dashboard data
    const parentId = dashboardData?.parent?.id;
    
    if (!parentId) {
      logger.error('Parent ID not found in dashboard data');
      return;
    }
    
    logger.info(`Parent ID from dashboard: ${parentId}`);
    
    // If no children, our test ends here
    if (!dashboardData.childrenCount || dashboardData.childrenCount === 0 || 
        !dashboardData.childrenOverview || dashboardData.childrenOverview.length === 0) {
      logger.info('No children found for this parent. Please add children to continue testing.');
      return;
    }
    
    // Get the first child from dashboard data
    const firstChildOverview = dashboardData.childrenOverview[0];
    const childId = firstChildOverview?.childId;
    
    if (!childId) {
      logger.error('Child ID not found in dashboard data');
      return;
    }
    logger.info(`Testing with child: ${firstChildOverview.name}, ID: ${childId}`);
    
    // Step 3: Get child overview
    logger.info('3. Getting child overview...');
    const overviewResponse = await axios.get(
      `${API_URL}/parents/children/${childId}/overview`,
      config
    );
    
    if (overviewResponse.data.status !== 'success') {
      throw new Error('Failed to get child overview');
    }
    
    logger.info('✅ Child overview retrieved successfully');
    
    // Step 4: Get child attendance
    logger.info('4. Getting child attendance...');
    const attendanceResponse = await axios.get(
      `${API_URL}/parents/children/${childId}/attendance`,
      config
    );
    
    if (attendanceResponse.data.status !== 'success') {
      throw new Error('Failed to get child attendance');
    }
    
    logger.info('✅ Attendance records retrieved successfully');
    
    // Step 5: Get child tuition
    logger.info('5. Getting child tuition...');
    const tuitionResponse = await axios.get(
      `${API_URL}/parents/children/${childId}/tuition`,
      config
    );
    
    if (tuitionResponse.data.status !== 'success') {
      throw new Error('Failed to get child tuition');
    }
    
    logger.info('✅ Tuition records retrieved successfully');
    
    // Step 6: Get child subjects
    logger.info('6. Getting child subjects...');
    const subjectsResponse = await axios.get(
      `${API_URL}/parents/children/${childId}/subjects`,
      config
    );
    
    if (subjectsResponse.data.status !== 'success') {
      throw new Error('Failed to get child subjects');
    }
    
    logger.info(`✅ Subject data retrieved successfully`);
    
    // Step 7: Get child performance trend
    logger.info('7. Getting child performance trend...');
    const trendResponse = await axios.get(
      `${API_URL}/parents/children/${childId}/performance-trend`,
      config
    );
    
    if (trendResponse.data.status !== 'success') {
      throw new Error('Failed to get child performance trend');
    }
    
    logger.info(`✅ Performance trend data retrieved successfully`);
    
    // Test completed
    logger.info('All parent endpoints tested successfully! 🎉');
    
  } catch (error) {
    logger.error('Error testing parent endpoints:');
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      logger.error(`Status: ${error.response.status}`);
      logger.error('Response data:', error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      logger.error('No response received:', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      logger.error('Error:', error.message);
    }
  }
}

// Run the test function
testParentEndpoints();
