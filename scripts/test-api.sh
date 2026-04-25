#!/bin/bash

# API Test Script for DocMind
# Usage: ./scripts/test-api.sh http://localhost:5000

BASE_URL=${1:-"http://localhost:5000"}
API_URL="${BASE_URL}/api"

echo "🚀 Starting DocMind API Tests on ${BASE_URL}..."

# 1. Health Check
echo -n "Checking Health... "
HEALTH=$(curl -s -X GET "${BASE_URL}/health")
if [[ $HEALTH == *"healthy"* ]]; then echo "✅ PASS"; else echo "❌ FAIL"; fi

# 2. Signup
echo -n "Testing Signup... "
RANDOM_ID=$RANDOM
EMAIL="test${RANDOM_ID}@example.com"
SIGNUP_RES=$(curl -s -X POST "${API_URL}/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$EMAIL\", \"password\": \"password123\", \"fullName\": \"Test User\"}")

if [[ $SIGNUP_RES == *"success\":true"* ]]; then 
  echo "✅ PASS"
else 
  echo "❌ FAIL ($SIGNUP_RES)"
fi

# 3. Login
echo -n "Testing Login... "
LOGIN_RES=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$EMAIL\", \"password\": \"password123\"}")

TOKEN=$(echo $LOGIN_RES | grep -oE '"token":"[^"]+"' | cut -d'"' -f4)

if [[ -n "$TOKEN" ]]; then 
  echo "✅ PASS"
else 
  echo "❌ FAIL"
fi

# 4. Get User Profile
echo -n "Testing /auth/me... "
ME_RES=$(curl -s -X GET "${API_URL}/auth/me" \
  -H "Authorization: Bearer $TOKEN")

if [[ $ME_RES == *"\"email\":\"$EMAIL\""* ]]; then echo "✅ PASS"; else echo "❌ FAIL"; fi

# 5. List PDFs (Empty)
echo -n "Testing GET /pdfs... "
PDF_RES=$(curl -s -X GET "${API_URL}/pdfs" \
  -H "Authorization: Bearer $TOKEN")

if [[ $PDF_RES == *"success\":true"* ]]; then echo "✅ PASS"; else echo "❌ FAIL"; fi

# 6. Chat Sessions (Empty)
echo -n "Testing GET /chat/sessions... "
SESSION_RES=$(curl -s -X GET "${API_URL}/chat/sessions" \
  -H "Authorization: Bearer $TOKEN")

if [[ $SESSION_RES == *"success\":true"* ]]; then echo "✅ PASS"; else echo "❌ FAIL"; fi

echo -e "\n🎉 API Tests Completed!"
