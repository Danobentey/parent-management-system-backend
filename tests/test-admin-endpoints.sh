#!/bin/bash
# filepath: /home/dxpxo/Documents/parent-management-system-backend/tests/test-admin-endpoints.sh

# Login and get token
echo "🔑 Logging in as admin..."
TOKEN=$(curl -s -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patricia.williams@amiol.edu","password":"admin123"}' \
  | grep -o '"token":"[^"]*' | sed 's/"token":"//')

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed"
  exit 1
fi

echo "✅ Successfully logged in"

# Test system statistics endpoint
echo -e "\n📝 Testing System Statistics..."
curl -s -X GET http://localhost:5001/api/admin/stats \
  -H "Authorization: Bearer $TOKEN" | json_pp

# Test class performance endpoint
echo -e "\n📝 Testing Class Performance..."
curl -s -X GET http://localhost:5001/api/admin/class-performance \
  -H "Authorization: Bearer $TOKEN" | json_pp

# Test subject performance endpoint
echo -e "\n📝 Testing Subject Performance..."
curl -s -X GET http://localhost:5001/api/admin/subject-performance \
  -H "Authorization: Bearer $TOKEN" | json_pp

# Test top performers endpoint
echo -e "\n📝 Testing Top Performers..."
curl -s -X GET http://localhost:5001/api/admin/top-performers \
  -H "Authorization: Bearer $TOKEN" | json_pp

echo -e "\n🏁 All tests completed!"