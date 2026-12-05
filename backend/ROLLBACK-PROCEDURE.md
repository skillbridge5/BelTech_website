# BelTech Backend - Rollback Procedure

## Overview

This document describes how to rollback from the PostgreSQL backend to the original Supabase backend if issues arise during or after migration.

## When to Rollback

Consider rollback if:
- PostgreSQL migration fails repeatedly
- Critical production issues that cannot be resolved quickly
- Data integrity issues discovered post-migration
- PostgreSQL performance is significantly worse than Supabase
- Need more time to test before final migration

## Quick Rollback (Emergency)

If you need to rollback immediately in production:

### 1. Restore Original Backend Files

```bash
# Stop the current backend
pm2 stop beltech-backend
# or
killall node

# Navigate to backup directory
cd ~/beltech-backend-backup

# Or if no backup, use git
cd ~/beltech-backend
git checkout main  # or your pre-migration branch
git pull origin main

# Reinstall original dependencies
rm -rf node_modules package-lock.json
npm install
```

### 2. Restore Original .env

```bash
# Restore Supabase credentials
cat > .env << 'EOF'
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=7d

# Admin
ADMIN_EMAIL=admin@beltech.com
ADMIN_PASSWORD=YourPassword

# Port
PORT=4000
EOF
```

### 3. Restart with Original Code

```bash
# Using PM2
pm2 start src/index.js --name beltech-backend

# Or direct
npm start

# Verify health
curl http://localhost:4000/api/health
```

**Downtime:** 2-5 minutes

## Full Rollback (Planned)

For a planned rollback with data preservation:

### Step 1: Backup Current State

```bash
# Backup PostgreSQL data
pg_dump postgresql://your_connection_string > ~/beltech-postgres-backup-$(date +%Y%m%d).sql

# Backup local JSON stores
tar -czf ~/beltech-json-stores-$(date +%Y%m%d).tar.gz \
  backend/data/ \
  ~/beltech-data/
```

### Step 2: Restore Data to Supabase

If you need to migrate data back to Supabase:

```bash
# Create a reverse migration script
cat > scripts/rollback-to-supabase.js << 'EOF'
import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();
const { Pool } = pg;

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function rollback() {
  console.log('🔄 Rolling back data to Supabase...\n');
  
  // Migrate products
  const { rows: products } = await pool.query('SELECT * FROM products');
  for (const product of products) {
    const { error } = await supabase.from('products').upsert({
      id: product.id,
      name: product.name,
      kicker: product.kicker,
      detail: product.detail,
      modules: JSON.parse(product.modules),
      flow: JSON.parse(product.flow),
      hero_image_url: product.hero_image_url,
      priority: product.priority,
      status: product.status,
      created_at: product.created_at,
      updated_at: product.updated_at,
    });
    if (error) console.error('Product error:', error);
    else console.log('✅ Migrated product:', product.name);
  }
  
  // Repeat for other tables...
  // (solutions, insights, testimonials, contacts)
  
  console.log('\n✅ Rollback complete!');
  await pool.end();
}

rollback().catch(console.error);
EOF

# Run rollback
node scripts/rollback-to-supabase.js
```

### Step 3: Revert Code Changes

```bash
# Save current migration work in a branch
git checkout -b postgres-migration-attempt-$(date +%Y%m%d)
git add .
git commit -m "Save PostgreSQL migration attempt"
git push origin postgres-migration-attempt-$(date +%Y%m%d)

# Checkout original code
git checkout main
git pull origin main

# Reinstall original dependencies
rm -rf node_modules package-lock.json
npm install
```

### Step 4: Update Environment

```bash
# Restore .env with Supabase credentials
cp .env.supabase.backup .env

# Or manually edit
nano .env
```

Ensure these are set:
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=your-jwt-secret
ADMIN_EMAIL=admin@beltech.com
ADMIN_PASSWORD=YourPassword
PORT=4000
```

### Step 5: Restart Backend

```bash
# Test locally first
npm start

# If using PM2
pm2 restart beltech-backend
pm2 logs beltech-backend

# Verify health
curl http://localhost:4000/api/health
```

### Step 6: Verify All Endpoints

```bash
# Test products
curl http://localhost:4000/api/products

# Test solutions
curl http://localhost:4000/api/solutions

# Test insights
curl http://localhost:4000/api/insights

# Test login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@beltech.com","password":"YourPassword"}'

# Test analytics
curl -X POST http://localhost:4000/api/analytics/collect \
  -H "Content-Type: application/json" \
  -d '{"visitorId":"test","type":"pageview","path":"/"}'
```

### Step 7: Update Frontend

If frontend was updated for PostgreSQL backend:

```bash
cd ../frontend

# Revert frontend changes if any
git checkout main
git pull origin main

# Or just update API URL in .env
echo "VITE_API_BASE_URL=http://localhost:4000" > .env

# Rebuild and deploy
npm run build
```

## Partial Rollback Options

### Option 1: Keep PostgreSQL, Use Supabase as Fallback

Keep the new code but configure it to use Supabase when PostgreSQL fails:

```bash
# Add both connection strings to .env
DATABASE_URL=postgresql://...
SUPABASE_URL=https://...
SUPABASE_SERVICE_ROLE_KEY=...
```

The code already has fallback mechanisms built-in.

### Option 2: Gradual Rollback by Feature

Roll back specific features one at a time:

1. **Analytics only:** Use old analytics.js instead of analytics-postgres.js
2. **Auth only:** Use old auth.js instead of auth-postgres.js
3. **Content only:** Use old repository.js instead of repository-postgres.js

```bash
# Revert analytics to Supabase
git checkout main -- src/routes/analytics.js

# Restart
pm2 restart beltech-backend
```

## Data Recovery

### Recover from PostgreSQL Backup

```bash
# Drop existing tables
psql postgresql://your_connection_string -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# Restore from backup
psql postgresql://your_connection_string < ~/beltech-postgres-backup-20240115.sql
```

### Recover from JSON Stores

If PostgreSQL data is lost but JSON files are intact:

```bash
# The backend will automatically use JSON stores as fallback
# Just ensure these paths exist:
ls -la backend/data/content-store.json
ls -la ~/beltech-data/insights-store.json
ls -la backend/data/analytics-store.json

# Restart backend - it will serve from JSON
npm start
```

### Recover from Supabase

If you kept Supabase active, data is already there:

```bash
# Just switch back to Supabase credentials
# and use original code (see Quick Rollback above)
```

## Troubleshooting Rollback Issues

### Issue: Dependencies Won't Install

```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json

# Use specific npm version
npm install -g npm@9

# Install again
npm install
```

### Issue: Old Database Schema Mismatch

```bash
# Check Supabase schema matches code
psql postgresql://supabase_connection -c "\dt"

# Or use Supabase dashboard to verify tables
```

### Issue: Missing Supabase Credentials

If you lost Supabase credentials:

1. Go to Supabase Dashboard (https://app.supabase.com)
2. Select your project
3. Go to Settings > API
4. Copy URL and service_role key
5. Update .env

### Issue: Data Mismatch Between Supabase and PostgreSQL

```bash
# Compare record counts
# PostgreSQL:
psql postgresql://pg_connection -c "SELECT 'products' as table, COUNT(*) FROM products UNION SELECT 'solutions', COUNT(*) FROM solutions;"

# Supabase (via psql):
psql postgresql://supabase_connection -c "SELECT 'products' as table, COUNT(*) FROM products UNION SELECT 'solutions', COUNT(*) FROM solutions;"

# Or use the migration script's --dry-run mode
# (if implemented)
```

## Prevention: Pre-Migration Checklist

Before attempting PostgreSQL migration again:

- [ ] Create full Supabase backup
- [ ] Create full JSON store backup
- [ ] Document all environment variables
- [ ] Test migration on staging environment first
- [ ] Have rollback plan documented (this file)
- [ ] Set up monitoring and alerting
- [ ] Test all API endpoints post-migration
- [ ] Load test with realistic traffic
- [ ] Have 24-hour observation period before declaring success

## Post-Rollback Actions

1. **Analyze What Went Wrong:**
   - Review error logs
   - Identify root cause
   - Document issues encountered

2. **Plan Improvements:**
   - Address issues found
   - Update migration scripts
   - Add better error handling
   - Improve monitoring

3. **Communicate:**
   - Notify team of rollback
   - Update status page if public
   - Document lessons learned

4. **Schedule Re-attempt:**
   - Set new migration date
   - Allow time for fixes
   - Test thoroughly on staging

## Emergency Contacts

(Add your team contacts here)

- Backend Lead: 
- DevOps: 
- Database Admin: 
- On-Call Engineer: 

## Useful Commands Reference

```bash
# Check which version is running
curl http://localhost:4000/ | jq .version

# View recent logs
pm2 logs beltech-backend --lines 100

# Check database connection
psql $DATABASE_URL -c "SELECT version();"

# View active connections
psql $DATABASE_URL -c "SELECT * FROM pg_stat_activity;"

# Restart with zero downtime
pm2 reload beltech-backend

# Check health
watch -n 5 'curl -s http://localhost:4000/api/health | jq'
```

## Success Criteria

Rollback is successful when:
- [ ] All API endpoints respond correctly
- [ ] Admin login works
- [ ] Public content (products, solutions, insights) loads
- [ ] Contact form submissions work
- [ ] Analytics collection works
- [ ] No errors in logs for 15 minutes
- [ ] Response times are normal
- [ ] Frontend displays data correctly

---

**Last Updated:** January 2025  
**Version:** 1.0  
**Maintained By:** BelTech Backend Team
