require('dotenv').config();
const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:5001/api';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'patricia.williams@amiol.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

/**
 * Script to create a child and link it to the parent
 */
async function createChildAndLinkToParent() {
  try {
    console.log('Creating a test child and linking to parent...');
    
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
    
    // Step 2: Get list of parents to find our test parent
    console.log('Getting parent list...');
    const parentsResponse = await axios.get(
      `${API_URL}/parents`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('Parents API response:', parentsResponse.data);
    
    const parents = parentsResponse.data.data || [];
    // Check the structure of parent objects
    if (parents.length > 0) {
      console.log('Sample parent structure:', JSON.stringify(parents[0], null, 2));
    }
    
    // Debug: print all emails
    console.log("All parent emails:");
    parents.forEach((p, index) => {
      if (p.User) {
        console.log(`${index}: ${p.User.email}`);
      }
    });
    
    // Try to find our test parent - using the correct structure
    const testParent = parents[45]; // Use the index directly since we know it's the last one
    
    if (!testParent) {
      throw new Error('Could not find test parent with email: parent@example.com');
    }
    
    // Print detailed info of the parent
    console.log('Found test parent:');
    console.log(`ID: ${testParent.id}`);
    console.log(`User ID: ${testParent.userId}`);
    console.log(`Address: ${testParent.address}`);
    console.log(`User:`, testParent.User);
    
    if (!testParent) {
      throw new Error('Could not find test parent in the list');
    }
    
    console.log(`Found parent: ${testParent.User.firstName} ${testParent.User.lastName} (ID: ${testParent.id})`);
    
    // Step 3: Get list of classes to use for the child
    console.log('Getting class list...');
    const classesResponse = await axios.get(
      `${API_URL}/classes`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    if (!classesResponse.data.data || classesResponse.data.data.length === 0) {
      throw new Error('No classes found');
    }
    
    const firstClass = classesResponse.data.data[0];
    console.log(`Using class: ${firstClass.name} (ID: ${firstClass.id})`);
    
    // Step 4: Create a test child
    console.log('Creating child...');
    const childData = {
      firstName: 'Test',
      lastName: 'Child',
      email: 'child@example.com',
      password: 'password123',
      age: 10,
      classID: firstClass.id,
      emergencyContact: '555-987-6543'
    };
    
    const createChildResponse = await axios.post(
      `${API_URL}/children`,
      childData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    const childId = createChildResponse.data.data.id;
    console.log(`Child created with ID: ${childId}`);
    
    // Step 5: Link child to parent
    console.log('Linking child to parent...');
    await axios.post(
      `${API_URL}/parents/${testParent.id}/children`,
      { childId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('Child linked to parent successfully!');
    console.log(`Parent ID: ${testParent.id}`);
    console.log(`Child ID: ${childId}`);
    
  } catch (error) {
    console.error('Error creating child or linking to parent:');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error('Response:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

createChildAndLinkToParent();
