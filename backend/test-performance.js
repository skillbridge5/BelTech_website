#!/usr/bin/env node
/**
 * Blog Performance Test Suite
 * Tests performance before and after optimizations
 */

import { pool } from './src/db/postgres.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const resultsPath = join(__dirname, 'performance-results.json');

async function measureQuery(label, queryFn) {
  const start = performance.now();
  let result;
  try {
    result = await queryFn();
    const duration = performance.now() - start;
    const size = JSON.stringify(result).length;
    return {
      success: true,
      duration: Math.round(duration),
      size,
      rows: result.length || 0,
    };
  } catch (error) {
    const duration = performance.now() - start;
    return {
      success: false,
      duration: Math.round(duration),
      error: error.message,
    };
  }
}

async function runTests() {
  console.log('🧪 Blog Performance Test Suite\n');
  console.log('=' .repeat(60));
  
  const results = {
    timestamp: new Date().toISOString(),
    tests: {},
  };

  // Test 1: Database query with SELECT *
  console.log('\n📊 Test 1: SELECT * (baseline)');
  const test1 = await measureQuery('select-all', async () => {
    const result = await pool.query('SELECT * FROM insights ORDER BY date DESC');
    return result.rows;
  });
  results.tests.selectAll = test1;
  console.log(`   Duration: ${test1.duration}ms`);
  console.log(`   Size: ${Math.round(test1.size / 1024)}KB`);
  console.log(`   Rows: ${test1.rows}`);

  // Test 2: Optimized query without detail
  console.log('\n📊 Test 2: SELECT without detail (optimized)');
  const test2 = await measureQuery('select-optimized', async () => {
    const result = await pool.query(
      'SELECT id, title, description, date, image_url, created_at FROM insights ORDER BY date DESC'
    );
    return result.rows;
  });
  results.tests.selectOptimized = test2;
  console.log(`   Duration: ${test2.duration}ms`);
  console.log(`   Size: ${test2.size} bytes`);
  console.log(`   Rows: ${test2.rows}`);
  console.log(`   Speedup: ${(test1.duration / test2.duration).toFixed(1)}x`);

  // Test 3: HTTP endpoint (if server is running)
  console.log('\n📊 Test 3: HTTP /api/insights endpoint');
  try {
    const fetch = (await import('node-fetch')).default;
    const test3 = await measureQuery('http-endpoint', async () => {
      const response = await fetch('http://localhost:4000/api/insights', {
        timeout: 30000,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    });
    results.tests.httpEndpoint = test3;
    console.log(`   Duration: ${test3.duration}ms`);
    console.log(`   Size: ${Math.round(test3.size / 1024)}KB`);
  } catch (error) {
    results.tests.httpEndpoint = { success: false, error: error.message };
    console.log(`   ❌ Failed: ${error.message}`);
  }

  // Test 4: Individual insight detail
  console.log('\n📊 Test 4: Individual article detail');
  const idResult = await pool.query('SELECT id FROM insights LIMIT 1');
  if (idResult.rows.length > 0) {
    const testId = idResult.rows[0].id;
    const test4 = await measureQuery('select-detail', async () => {
      const result = await pool.query('SELECT * FROM insights WHERE id = $1', [testId]);
      return result.rows;
    });
    results.tests.selectDetail = test4;
    console.log(`   Duration: ${test4.duration}ms`);
    console.log(`   Size: ${Math.round(test4.size / 1024)}KB`);
  }

  // Test 5: Query plan analysis
  console.log('\n📊 Test 5: Query plan analysis');
  try {
    const planResult = await pool.query(
      'EXPLAIN (FORMAT JSON) SELECT id, title, description, date, image_url, created_at FROM insights ORDER BY date DESC'
    );
    const plan = planResult.rows[0]['QUERY PLAN'][0];
    const usesIndex = JSON.stringify(plan).includes('Index');
    results.tests.queryPlan = {
      usesIndex,
      plan: plan.Plan['Node Type'],
    };
    console.log(`   Uses index: ${usesIndex ? '✅ Yes' : '❌ No'}`);
    console.log(`   Node type: ${plan.Plan['Node Type']}`);
  } catch (error) {
    results.tests.queryPlan = { success: false, error: error.message };
    console.log(`   ❌ Failed: ${error.message}`);
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📈 Summary:');
  if (test1.success && test2.success) {
    const improvement = ((test1.duration - test2.duration) / test1.duration * 100).toFixed(1);
    console.log(`   Performance improvement: ${improvement}%`);
    console.log(`   Data reduction: ${Math.round(test1.size / test2.size)}x smaller`);
  }

  // Save results
  fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
  console.log(`\n💾 Results saved to: ${resultsPath}`);

  await pool.end();
  process.exit(test1.success && test2.success ? 0 : 1);
}

runTests().catch((error) => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});
