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
 * Tests parent dashboard and child overview endpoints
 */
async function testParentDashboard() {
  try {
    logger.info('Starting parent dashboard test...');
    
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
    try {
      const dashboardResponse = await axios.get(
        `${API_URL}/parents/dashboard`,
        config
      );
      
      if (dashboardResponse.data.status !== 'success') {
        throw new Error('Failed to get parent dashboard');
      }
      
      const dashboardData = dashboardResponse.data.data;
      
      logger.info('✅ Parent dashboard retrieved successfully');
      logger.info(`Parent ID from dashboard: ${dashboardData?.parent?.id}`);
      logger.info(`Children count: ${dashboardData.childrenCount || 0}`);
      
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
      
      // Step 3: Get child overview using new endpoint
      logger.info('3. Getting child overview using new endpoint...');
      try {
        const overviewResponse = await axios.get(
          `${API_URL}/parents/children/${childId}/overview`,
          config
        );
        
        if (overviewResponse.data.status !== 'success') {
          throw new Error('Failed to get child overview');
        }
        
        logger.info('✅ Child overview retrieved successfully');
        logger.info(JSON.stringify(overviewResponse.data, null, 2));
      } catch (error) {
        logger.error('Error getting child overview with new endpoint:');
        if (error.response) {
          logger.error(`Status: ${error.response.status}`);
          logger.error('Response data:', error.response.data);
        } else {
          logger.error('Error:', error.message);
        }
      }
      
    } catch (error) {
      logger.error('Error getting dashboard:');
      if (error.response) {
        logger.error(`Status: ${error.response.status}`);
        logger.error('Response data:', error.response.data);
      } else {
        logger.error(error);
      }
    }
    
  } catch (error) {
    logger.error('Error testing parent dashboard:');
    if (error.response) {
      logger.error(`Status: ${error.response.status}`);
      logger.error('Response data:', error.response.data);
    } else if (error.request) {
      logger.error('No response received:', error.request);
    } else {
      logger.error('Error:', error.message);
    }
  }
}

// Run the test function
testParentDashboard();
