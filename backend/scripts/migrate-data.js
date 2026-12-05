/**
 * BelTech Data Migration Script
 * Migrate data from Supabase to PostgreSQL
 * 
 * Usage:
 *   1. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env for source
 *   2. Set DATABASE_URL for PostgreSQL destination
 *   3. Run: npm run migrate
 */

import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

const { Pool } = pg;

// Check required environment variables
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase credentials. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error('❌ Missing PostgreSQL credentials. Set DATABASE_URL in .env');
  process.exit(1);
}

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Initialize PostgreSQL client
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const stats = {
  admins: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  products: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  solutions: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  insights: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  testimonials: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  contacts: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  analytics_sessions: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  analytics_pageviews: { total: 0, migrated: 0, skipped: 0, failed: 0 },
  analytics_sections: { total: 0, migrated: 0, skipped: 0, failed: 0 },
};

/**
 * Migrate a single table
 */
async function migrateTable(tableName, columns, transform = null) {
  console.log(`\n📦 Migrating ${tableName}...`);
  
  try {
    // Fetch all data from Supabase
    const { data, error } = await supabase.from(tableName).select('*');
    
    if (error) {
      console.error(`❌ Error fetching ${tableName} from Supabase:`, error.message);
      return;
    }
    
    if (!data || data.length === 0) {
      console.log(`ℹ️  No data found in ${tableName}`);
      return;
    }
    
    stats[tableName].total = data.length;
    console.log(`   Found ${data.length} records`);
    
    // Insert into PostgreSQL
    for (const row of data) {
      try {
        // Apply transform if provided
        const transformedRow = transform ? transform(row) : row;
        
        // Build column list and placeholders
        const cols = columns.join(', ');
        const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
        const values = columns.map(col => transformedRow[col]);
        
        // Insert or skip if exists (based on id or unique constraint)
        const query = `
          INSERT INTO ${tableName} (${cols})
          VALUES (${placeholders})
          ON CONFLICT (id) DO NOTHING
          RETURNING id
        `;
        
        const result = await pool.query(query, values);
        
        if (result.rowCount > 0) {
          stats[tableName].migrated++;
        } else {
          stats[tableName].skipped++;
        }
      } catch (err) {
        console.error(`   ⚠️  Failed to migrate record ${row.id}:`, err.message);
        stats[tableName].failed++;
      }
    }
    
    console.log(`   ✅ Migrated: ${stats[tableName].migrated}, Skipped: ${stats[tableName].skipped}, Failed: ${stats[tableName].failed}`);
  } catch (err) {
    console.error(`❌ Error migrating ${tableName}:`, err.message);
  }
}

/**
 * Main migration function
 */
async function migrate() {
  console.log('🚀 Starting BelTech data migration from Supabase to PostgreSQL\n');
  console.log(`   Source: ${process.env.SUPABASE_URL}`);
  console.log(`   Destination: ${process.env.DATABASE_URL.split('@')[1]}\n`);
  
  try {
    // Test PostgreSQL connection
    await pool.query('SELECT 1');
    console.log('✅ PostgreSQL connection successful\n');
    
    // Test Supabase connection
    const { error: supabaseError } = await supabase.from('admins').select('id').limit(1);
    if (supabaseError && !supabaseError.message.includes('no rows')) {
      throw new Error(`Supabase connection failed: ${supabaseError.message}`);
    }
    console.log('✅ Supabase connection successful\n');
    
    // Migrate tables in order (respecting foreign keys)
    
    // 1. Admins (no dependencies)
    await migrateTable('admins', ['id', 'email', 'password_hash', 'created_at']);
    
    // 2. Products (no dependencies)
    await migrateTable('products', [
      'id', 'name', 'kicker', 'detail', 'modules', 'flow', 'hero_image_url',
      'priority', 'status', 'created_at', 'updated_at'
    ], (row) => ({
      ...row,
      modules: JSON.stringify(row.modules || []),
      flow: JSON.stringify(row.flow || []),
    }));
    
    // 3. Solutions (no dependencies)
    await migrateTable('solutions', [
      'id', 'name', 'hero_image_url', 'situation', 'built', 'impact',
      'priority', 'status', 'created_at', 'updated_at'
    ], (row) => ({
      ...row,
      situation: JSON.stringify(row.situation || []),
      built: JSON.stringify(row.built || []),
      impact: JSON.stringify(row.impact || []),
    }));
    
    // 4. Insights (no dependencies)
    await migrateTable('insights', [
      'id', 'slug', 'title', 'excerpt', 'content', 'author', 'published_date',
      'thumbnail_url', 'status', 'created_at', 'updated_at'
    ], (row) => ({
      ...row,
      content: JSON.stringify(row.content || []),
    }));
    
    // 5. Testimonials (no dependencies)
    await migrateTable('testimonials', [
      'id', 'author', 'role', 'company', 'quote', 'avatar_url',
      'priority', 'created_at', 'updated_at'
    ]);
    
    // 6. Contacts (no dependencies)
    await migrateTable('contacts', [
      'id', 'name', 'email', 'phone', 'company', 'message', 'status',
      'created_at', 'updated_at'
    ]);
    
    // 7. Analytics Sessions (no dependencies)
    await migrateTable('analytics_sessions', [
      'id', 'visitor_id', 'started_at', 'ended_at', 'last_seen_at', 'duration_ms',
      'bounced', 'source', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign',
      'utm_content', 'platform', 'platform_key', 'country', 'city', 'device',
      'landing_page', 'current_page', 'is_active', 'pageview_count', 'max_scroll',
      'click_count', 'language'
    ]);
    
    // 8. Analytics Pageviews (depends on sessions)
    await migrateTable('analytics_pageviews', [
      'id', 'visitor_id', 'session_id', 'path', 'title', 'viewed_at',
      'dwell_ms', 'scroll_depth'
    ]);
    
    // 9. Analytics Sections (depends on sessions)
    await migrateTable('analytics_sections', [
      'id', 'visitor_id', 'session_id', 'path', 'section_id', 'dwell_ms', 'viewed_at'
    ]);
    
    // Print final summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 MIGRATION SUMMARY');
    console.log('='.repeat(60));
    
    let totalMigrated = 0;
    let totalSkipped = 0;
    let totalFailed = 0;
    
    for (const [table, stat] of Object.entries(stats)) {
      if (stat.total > 0) {
        console.log(`\n${table}:`);
        console.log(`   Total: ${stat.total}`);
        console.log(`   ✅ Migrated: ${stat.migrated}`);
        console.log(`   ⏭️  Skipped: ${stat.skipped}`);
        if (stat.failed > 0) {
          console.log(`   ❌ Failed: ${stat.failed}`);
        }
        
        totalMigrated += stat.migrated;
        totalSkipped += stat.skipped;
        totalFailed += stat.failed;
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log(`TOTAL: ${totalMigrated} migrated, ${totalSkipped} skipped, ${totalFailed} failed`);
    console.log('='.repeat(60));
    
    if (totalFailed > 0) {
      console.log('\n⚠️  Some records failed to migrate. Check the errors above.');
    } else if (totalMigrated > 0) {
      console.log('\n✅ Migration completed successfully!');
    } else {
      console.log('\nℹ️  No new records to migrate.');
    }
    
  } catch (err) {
    console.error('\n❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run migration
migrate().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
