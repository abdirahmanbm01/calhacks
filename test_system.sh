#!/bin/bash

# Integration Test Script for PROJECT_NAME
# Tests backend API, extension build, and demo sites

echo "🧪 PROJECT_NAME - Integration Test Suite"
echo "========================================"
echo ""

PASS=0
FAIL=0

# Helper function for test assertions
assert_pass() {
    PASS=$((PASS + 1))
    echo "✅ $1"
}

assert_fail() {
    FAIL=$((FAIL + 1))
    echo "❌ $1"
}

# Test 1: Backend Health Check
echo "1️⃣  Testing Backend Health..."
response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8001/api/)
if [ "$response" = "200" ]; then
    assert_pass "Backend is running and healthy"
else
    assert_fail "Backend returned HTTP $response (expected 200)"
fi

# Test 2: Cards Endpoint
echo "2️⃣  Testing /api/cards endpoint..."
cards=$(curl -s http://localhost:8001/api/cards)
card_count=$(echo "$cards" | python3 -c "import sys, json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo "0")
if [ "$card_count" = "5" ]; then
    assert_pass "Cards endpoint returns 5 cards"
else
    assert_fail "Cards endpoint returned $card_count cards (expected 5)"
fi

# Test 3: Promos Endpoint
echo "3️⃣  Testing /api/promos endpoint..."
promos=$(curl -s http://localhost:8001/api/promos)
if echo "$promos" | grep -q "currentQuarter"; then
    assert_pass "Promos endpoint returns valid data"
else
    assert_fail "Promos endpoint returned invalid data"
fi

# Test 4: Recommendation Endpoint - Dining
echo "4️⃣  Testing recommendation for dining ($50 at DoorDash)..."
rec=$(curl -s -X POST http://localhost:8001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"merchant": "doordash", "amount": 50.0, "category": "dining"}')
card=$(echo "$rec" | python3 -c "import sys, json; print(json.load(sys.stdin)['cardName'])" 2>/dev/null || echo "ERROR")
if [[ "$card" == *"Gold"* ]]; then
    assert_pass "Recommends Amex Gold for dining (correct)"
else
    assert_fail "Recommended $card for dining (expected Amex Gold)"
fi

# Test 5: Recommendation Endpoint - Travel
echo "5️⃣  Testing recommendation for travel ($1500 flight)..."
rec=$(curl -s -X POST http://localhost:8001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"merchant": "expedia", "amount": 1500.0, "category": "travel"}')
card=$(echo "$rec" | python3 -c "import sys, json; print(json.load(sys.stdin)['cardName'])" 2>/dev/null || echo "ERROR")
rate=$(echo "$rec" | python3 -c "import sys, json; print(json.load(sys.stdin)['totalRate'])" 2>/dev/null || echo "0")
if [[ "$card" == *"Venture"* ]] && [ "$(echo "$rate" | cut -d'.' -f1)" -ge 5 ]; then
    assert_pass "Recommends Capital One Venture X for travel (correct)"
else
    assert_fail "Recommended $card ($rate x) for travel (expected Venture X with high rate)"
fi

# Test 6: Link Sandbox Endpoint
echo "6️⃣  Testing Lava sandbox linking..."
link=$(curl -s -X POST http://localhost:8001/api/link/sandbox \
  -H "Content-Type: application/json" \
  -d '{"userId": "test-123"}')
if echo "$link" | grep -q "success"; then
    assert_pass "Lava sandbox linking works"
else
    assert_fail "Lava sandbox linking failed"
fi

# Test 7: Extension Build
echo "7️⃣  Testing extension build..."
if [ -f "/app/extension/dist/manifest.json" ] && \
   [ -f "/app/extension/dist/background.js" ] && \
   [ -f "/app/extension/dist/content.js" ] && \
   [ -f "/app/extension/dist/popup.html" ]; then
    assert_pass "Extension built successfully (all files present)"
else
    assert_fail "Extension build incomplete (missing files)"
fi

# Test 8: Demo Sites Exist
echo "8️⃣  Testing demo sites..."
demo_count=0
for file in /app/demo-sites/*.html; do
    if [ -f "$file" ]; then
        demo_count=$((demo_count + 1))
    fi
done
if [ "$demo_count" -ge 3 ]; then
    assert_pass "Demo sites present ($demo_count found)"
else
    assert_fail "Missing demo sites (found $demo_count, expected 3+)"
fi

# Test 9: Documentation
echo "9️⃣  Testing documentation..."
doc_count=0
for file in /app/README.md /app/HACKATHON_PLAN.md /app/DEMO_SCRIPT.md /app/QUICK_START.md; do
    if [ -f "$file" ]; then
        doc_count=$((doc_count + 1))
    fi
done
if [ "$doc_count" = "4" ]; then
    assert_pass "All documentation files present"
else
    assert_fail "Missing documentation (found $doc_count/4)"
fi

# Test 10: Mock Data Files
echo "🔟 Testing mock data files..."
if [ -f "/app/backend/data/cards.mock.json" ] && \
   [ -f "/app/backend/data/promos.mock.json" ]; then
    assert_pass "Mock data files present"
else
    assert_fail "Mock data files missing"
fi

# Summary
echo ""
echo "========================================"
echo "📊 Test Results Summary"
echo "========================================"
echo "✅ Passed: $PASS"
echo "❌ Failed: $FAIL"
echo "========================================"

if [ "$FAIL" = "0" ]; then
    echo "🎉 All tests passed! System is ready for demo."
    echo ""
    echo "Next steps:"
    echo "1. Load extension in Chrome: chrome://extensions/"
    echo "2. Open demo sites in: /app/demo-sites/"
    echo "3. Review demo script: /app/DEMO_SCRIPT.md"
    exit 0
else
    echo "⚠️  Some tests failed. Please review errors above."
    exit 1
fi
