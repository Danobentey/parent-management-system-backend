#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:5001/api/auth/bulk-register';
const MOCK_DATA_PATH = path.join(__dirname, '..', 'mock-data', 'mock-children.json');
const TOKEN = process.argv[2]; // Get token from command line argument

if (!TOKEN) {
  console.error('Error: Admin authentication token is required');
  console.error('Usage: node import-children.js <admin_token>');
  process.exit(1);
}

async function importChildren() {
  try {
    // Read the mock data file
    const mockData = JSON.parse(fs.readFileSync(MOCK_DATA_PATH, 'utf8'));
    
    console.log(`Importing ${mockData.users.length} children...`);

    // Send the request to the API
    const response = await axios.post(API_URL, mockData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`
      }
    });

    console.log('Import completed successfully!');
    console.log(`Successfully registered: ${response.data.data.successCount} children`);
    console.log(`Failed registrations: ${response.data.data.failureCount}`);

    // If there are any failed registrations, log them
    if (response.data.data.failureCount > 0) {
      console.log('\nFailed registrations:');
      response.data.data.failed.forEach((failure, index) => {
        console.log(`\n${index + 1}. ${failure.data.firstName} ${failure.data.lastName} (${failure.data.email}):`);
        console.log(`   Error: ${failure.error.message}`);
      });
    }

    // If passwords were auto-generated, save them to a file for reference
    const successfulWithPasswords = response.data.data.successful.filter(user => user.generatedPassword);
    if (successfulWithPasswords.length > 0) {
      const passwordsFile = path.join(__dirname, '..', 'mock-data', 'generated-passwords.json');
      const passwordData = successfulWithPasswords.map(user => ({
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        password: user.generatedPassword
      }));
      
      fs.writeFileSync(passwordsFile, JSON.stringify(passwordData, null, 2));
      console.log(`\nGenerated passwords saved to: ${passwordsFile}`);
    }

  } catch (error) {
    console.error('Error importing children:');
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error(`Status: ${error.response.status}`);
      console.error('Error data:', error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received from server. Is the server running?');
    } else {
      // Something happened in setting up the request
      console.error('Error:', error.message);
    }
  }
}

// Run the import
importChildren();
