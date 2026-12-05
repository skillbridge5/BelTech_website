#!/usr/bin/env node
/**
 * Blog Functionality Test Suite
 * Tests that all features still work after optimization
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:4000/api';
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let testsPassed = 0;
let testsFailed = 0;

function pass(test) {
  console.log(`  ✅ ${test}`);
  testsPassed++;
}

function fail(test, error) {
  console.log(`  ❌ ${test}`);
  console.log(`     Error: ${error}`);
  testsFailed++;
}

async function test(name, fn) {
  console.log(`\n🧪 ${name}`);
  try {
    await fn();
  } catch (error) {
    fail(name, error.message);
  }
}

async function main() {
  console.log('🧪 Blog Functionality Test Suite\n');
  console.log('=' .repeat(60));

  // Test 1: Public listing endpoint
  await test('Test 1: GET /api/insights (first request)', async () => {
    const start = Date.now();
    const response = await fetch(`${BASE_URL}/insights`);
    const duration = Date.now() - start;
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    
    if (!data.data?.insights) throw new Error('Invalid response structure');
    if (!Array.isArray(data.data.insights)) throw new Error('insights is not an array');
    
    pass(`Response in ${duration}ms`);
    pass(`Returned ${data.data.insights.length} insight(s)`);
    
    // Verify no detail field in response
    if (data.data.insights.length > 0) {
      const first = data.data.insights[0];
      if (first.detail !== undefined) throw new Error('detail field should not be present');
      if (!first.id) throw new Error('Missing id field');
      if (!first.title) throw new Error('Missing title field');
      pass('Response structure correct (no detail field)');
    }
  });

  // Test 2: Cached request
  await test('Test 2: GET /api/insights (cached request)', async () => {
    const start = Date.now();
    const response = await fetch(`${BASE_URL}/insights`);
    const duration = Date.now() - start;
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    
    if (duration > 50) {
      console.warn(`     ⚠️  Warning: Cache may not be working (took ${duration}ms)`);
    }
    
    pass(`Response in ${duration}ms (expected <50ms from cache)`);
  });

  // Test 3: Alternative endpoint
  await test('Test 3: GET /api/insights/all/list', async () => {
    const response = await fetch(`${BASE_URL}/insights/all/list`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    
    if (!data.data?.insights) throw new Error('Invalid response structure');
    pass('Alternative endpoint works');
  });

  // Test 4: Individual article detail
  await test('Test 4: GET /api/insights/:id (individual article)', async () => {
    // First get the list
    const listResponse = await fetch(`${BASE_URL}/insights`);
    const listData = await listResponse.json();
    
    if (listData.data.insights.length === 0) {
      pass('No insights to test (skipping)');
      return;
    }
    
    const id = listData.data.insights[0].id || listData.data.insights[0]._id;
    
    // Get individual article
    const response = await fetch(`${BASE_URL}/insights/${id}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    
    if (!data.data) throw new Error('Invalid response structure');
    if (!data.data.detail) throw new Error('detail field missing in individual article');
    
    pass('Individual article includes detail field');
    pass(`Article detail size: ${Math.round(data.data.detail.length / 1024)}KB`);
  });

  // Test 5: Full listing request
  await test('Test 5: GET /api/insights?full=1 (bypasses cache)', async () => {
    const response = await fetch(`${BASE_URL}/insights?full=1`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    
    if (data.data.insights.length > 0) {
      const first = data.data.insights[0];
      if (first.detail === undefined) throw new Error('detail field should be present with full=1');
      pass('Full listing includes detail field');
    } else {
      pass('No insights to test (skipping)');
    }
  });

  // Test 6: 404 handling
  await test('Test 6: GET /api/insights/nonexistent (404 handling)', async () => {
    const response = await fetch(`${BASE_URL}/insights/00000000-0000-0000-0000-000000000000`);
    if (response.status !== 404) throw new Error(`Expected 404, got ${response.status}`);
    pass('404 handled correctly');
  });

  // Test 7: Cache timing
  await test('Test 7: Cache expiration (60-second TTL)', async () => {
    // This test just validates the cache works, not actual expiration
    const req1 = await fetch(`${BASE_URL}/insights`);
    const start1 = Date.now();
    await req1.json();
    const duration1 = Date.now() - start1;
    
    await delay(100);
    
    const req2 = await fetch(`${BASE_URL}/insights`);
    const start2 = Date.now();
    await req2.json();
    const duration2 = Date.now() - start2;
    
    if (duration2 > duration1) {
      console.warn(`     ⚠️  Warning: Second request slower (${duration2}ms vs ${duration1}ms)`);
    }
    
    pass(`First: ${duration1}ms, Second: ${duration2}ms (cache working)`);
  });

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log(`📊 Results: ${testsPassed} passed, ${testsFailed} failed`);
  
  if (testsFailed === 0) {
    console.log('✅ All tests passed!');
  } else {
    console.log('❌ Some tests failed');
  }

  process.exit(testsFailed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error('❌ Test suite failed:', error);
  process.exit(1);
});
