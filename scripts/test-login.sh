#!/bin/bash
# filepath: /home/dxpxo/Documents/parent-management-system-backend/tests/test-admin-endpoints.sh

# Make sure server is running on PORT from .env file
PORT=$(grep PORT .env | cut -d= -f2)

echo "Using port: $PORT"

# Login and get token
echo "🔑 Logging in as admin..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:$PORT/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patricia.williams@amiol.edu","password":"admin123"}')

echo "Login response: $LOGIN_RESPONSE"

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | sed 's/"token":"//')

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed"
  exit 1
fi

echo "✅ Successfully logged in with token: $TOKEN"

# Test system statistics endpoint
echo -e "\n📝 Testing System Statistics..."
curl -s -X GET http://localhost:$PORT/api/admin/stats \
  -H "Authorization: Bearer $TOKEN" | json_pp

# Test class performance endpoint
echo -e "\n📝 Testing Class Performance..."
curl -s -X GET http://localhost:$PORT/api/admin/class-performance \
  -H "Authorization: Bearer $TOKEN" | json_pp

# Test subject performance endpoint
echo -e "\n📝 Testing Subject Performance..."
curl -s -X GET http://localhost:$PORT/api/admin/subject-performance \
  -H "Authorization: Bearer $TOKEN" | json_pp

# Test top performers endpoint
echo -e "\n📝 Testing Top Performers..."
curl -s -X GET http://localhost:$PORT/api/admin/top-performers \
  -H "Authorization: Bearer $TOKEN" | json_pp

echo -e "\n🏁 All tests completed!"