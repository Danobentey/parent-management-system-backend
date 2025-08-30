#!/bin/bash

# Set your API endpoint and admin token
API_URL="http://localhost:5001/api/v1/auth/bulk-register"
ADMIN_TOKEN="YOUR_ADMIN_TOKEN_HERE" # Replace with your actual admin token

# Send the request using curl
curl -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d @/home/dxpxo/Documents/parent-management-system-backend/mock-data/mock-children.json \
  $API_URL
