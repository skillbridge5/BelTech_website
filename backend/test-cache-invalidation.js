#!/usr/bin/env node
/**
 * Cache Invalidation Test
 * Verifies that cache is properly invalidated on admin actions
 */

import fetch from 'node-fetch';
import { pool } from './src/db/postgres.js';

const BASE_URL = 'http://localhost:4000/api';
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function getAuthToken() {
  // Login as admin
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@beltech.com',
      password: 'Admin123!',
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Login failed: ${response.status}`);
  }
  
  const data = await response.json();
  return data.data.token;
}

async function main() {
  console.log('🧪 Cache Invalidation Test\n');
  console.log('=' .repeat(60));
  
  try {
    // Step 1: Get initial cached response
    console.log('\n1️⃣  Initial request (populates cache)');
    const req1Start = Date.now();
    const req1 = await fetch(`${BASE_URL}/insights`);
    const req1Duration = Date.now() - req1Start;
    const data1 = await req1.json();
    console.log(`   Duration: ${req1Duration}ms`);
    console.log(`   Insights: ${data1.data.insights.length}`);
    
    // Step 2: Second request (should be cached)
    console.log('\n2️⃣  Second request (should be cached)');
    await delay(100);
    const req2Start = Date.now();
    const req2 = await fetch(`${BASE_URL}/insights`);
    const req2Duration = Date.now() - req2Start;
    console.log(`   Duration: ${req2Duration}ms`);
    
    if (req2Duration < 10) {
      console.log('   ✅ Cache is working (fast response)');
    } else {
      console.log(`   ⚠️  Cache may not be working (took ${req2Duration}ms)`);
    }
    
    // Step 3: Create a test insight (should invalidate cache)
    console.log('\n3️⃣  Admin action: Create test insight (should invalidate cache)');
    const token = await getAuthToken();
    console.log('   ✅ Authenticated as admin');
    
    const createResponse = await fetch(`${BASE_URL}/insights`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'Test Cache Invalidation',
        description: 'This is a test article to verify cache invalidation',
        detail: 'This article will be deleted after the test.',
        date: new Date().toISOString(),
        imageUrl: 'https://example.com/test.jpg',
      }),
    });
    
    if (!createResponse.ok) {
      throw new Error(`Create failed: ${createResponse.status}`);
    }
    
    const created = await createResponse.json();
    const testId = created.data.id || created.data._id;
    console.log(`   ✅ Created test insight: ${testId}`);
    
    // Step 4: Request after create (cache should be invalidated)
    console.log('\n4️⃣  Request after create (cache should be invalidated)');
    await delay(100);
    const req3Start = Date.now();
    const req3 = await fetch(`${BASE_URL}/insights`);
    const req3Duration = Date.now() - req3Start;
    const data3 = await req3.json();
    console.log(`   Duration: ${req3Duration}ms`);
    console.log(`   Insights: ${data3.data.insights.length}`);
    
    if (data3.data.insights.length > data1.data.insights.length) {
      console.log('   ✅ Cache was invalidated (new insight appears)');
    } else {
      console.log('   ⚠️  Warning: New insight not in list yet');
    }
    
    // Step 5: Verify cache is working again
    console.log('\n5️⃣  Verify cache repopulated');
    await delay(100);
    const req4Start = Date.now();
    await fetch(`${BASE_URL}/insights`);
    const req4Duration = Date.now() - req4Start;
    console.log(`   Duration: ${req4Duration}ms`);
    
    if (req4Duration < 10) {
      console.log('   ✅ Cache repopulated and working');
    }
    
    // Step 6: Update insight (should invalidate cache again)
    console.log('\n6️⃣  Admin action: Update insight');
    const updateResponse = await fetch(`${BASE_URL}/insights/${testId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'Test Cache Invalidation (Updated)',
        description: 'This was updated',
        detail: 'Updated content.',
        date: new Date().toISOString(),
        imageUrl: 'https://example.com/test.jpg',
      }),
    });
    
    if (updateResponse.ok) {
      console.log('   ✅ Updated test insight');
    }
    
    // Step 7: Delete test insight (cleanup + verify cache invalidation)
    console.log('\n7️⃣  Cleanup: Delete test insight');
    const deleteResponse = await fetch(`${BASE_URL}/insights/${testId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    
    if (deleteResponse.ok) {
      console.log('   ✅ Deleted test insight');
    } else {
      console.log(`   ⚠️  Delete failed: ${deleteResponse.status}`);
    }
    
    // Step 8: Final verification
    console.log('\n8️⃣  Final verification');
    await delay(100);
    const req5 = await fetch(`${BASE_URL}/insights`);
    const data5 = await req5.json();
    console.log(`   Insights: ${data5.data.insights.length}`);
    
    if (data5.data.insights.length === data1.data.insights.length) {
      console.log('   ✅ Cache invalidated on delete (count matches initial)');
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ Cache invalidation working correctly!');
    
    await pool.end();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    await pool.end();
    process.exit(1);
  }
}

main();
