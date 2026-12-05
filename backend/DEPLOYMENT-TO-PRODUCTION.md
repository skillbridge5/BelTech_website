# Production Deployment Guide
## BelTech Blog Performance Optimization

**Target:** cPanel Production Server  
**Risk Level:** 🟢 LOW  
**Estimated Time:** 30-60 minutes  
**Rollback:** Available

---

## Pre-Deployment Checklist

Before starting deployment, ensure you have:

- [ ] SSH/cPanel access to production server
- [ ] Neon DATABASE_URL credentials
- [ ] Current production backup (or ability to create one)
- [ ] 30-60 minutes of available time
- [ ] Team notified of deployment window
- [ ] Rollback plan understood

---

## Step 1: Backup Production (5 minutes)

```bash
# SSH into production server
ssh user@production-server

# Navigate to production directory
cd /path/to/beltech-backend-cpanel

# Create backup
tar -czf ../beltech-backend-backup-$(date +%Y%m%d-%H%M%S).tar.gz .

# Verify backup created
ls -lh ../beltech-backend-backup-*.tar.gz
```

---

## Step 2: Prepare Files Locally (5 minutes)

On your local machine:

```bash
# Navigate to optimized backend
cd /Users/fuad.s/App/Beltech/BelTech_website/backend

# Create deployment package
mkdir -p deployment-package
cp src/db/repository-postgres.js deployment-package/
cp src/db/postgres.js deployment-package/
cp src/routes/insights.js deployment-package/
cp src/index-postgres.js deployment-package/
cp package.json deployment-package/
cp .env deployment-package/.env.example

# Create deployment archive
tar -czf deployment-package.tar.gz deployment-package/

echo "Deployment package ready: deployment-package.tar.gz"
```

---

## Step 3: Upload Files to Production (5 minutes)

```bash
# From local machine, upload deployment package
scp deployment-package.tar.gz user@production:/path/to/

# SSH into production
ssh user@production

# Extract deployment package
cd /path/to/
tar -xzf deployment-package.tar.gz
cd deployment-package
```

---

## Step 4: Deploy Files (10 minutes)

On production server:

```bash
# Navigate to production backend
cd /path/to/beltech-backend-cpanel

# Copy new files
cp /path/to/deployment-package/repository-postgres.js src/db/
cp /path/to/deployment-package/postgres.js src/db/
cp /path/to/deployment-package/insights.js src/routes/
cp /path/to/deployment-package/index-postgres.js src/

# Update package.json start script
# Change from: "start": "node src/index.js"
# To: "start": "node src/index-postgres.js"
sed -i.bak 's/"node src\/index.js"/"node src\/index-postgres.js"/' package.json

# Install PostgreSQL driver
npm install pg@^8.11.0
```

---

## Step 5: Update Environment Variables (5 minutes)

```bash
# Edit .env file
nano .env

# Update or add these variables:
DATABASE_URL="postgresql://neondb_owner:npg_Od0fnDIJHpl6@ep-wild-sound-bjoew1wm-pooler.c-3.eu-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
NODE_ENV=production

# Save and exit (Ctrl+X, Y, Enter)
```

**Important:** Use the actual Neon DATABASE_URL from local backend/.env

---

## Step 6: Restart Backend (5 minutes)

```bash
# Stop current backend process
# (Method depends on your process manager - pm2, forever, systemd, etc.)

# If using pm2:
pm2 stop beltech-backend
pm2 start npm --name "beltech-backend" -- start

# If using forever:
forever stop src/index.js
forever start src/index-postgres.js

# If using systemd:
sudo systemctl restart beltech-backend

# If manual node process:
# Find and kill existing process
ps aux | grep "node src/index"
kill <PID>

# Start new process
nohup npm start > backend.log 2>&1 &
```

---

## Step 7: Verify Deployment (15 minutes)

### 7.1 Check Backend is Running

```bash
# Check process
ps aux | grep "index-postgres"

# Check logs
tail -f backend.log
# or
pm2 logs beltech-backend
```

Look for:
- ✅ "BelTech backend running on port 4000"
- ✅ "[PostgreSQL] Connected successfully"
- ❌ No connection errors

### 7.2 Test Health Endpoint

```bash
curl https://api.beltechisolns.et/api/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected"
}
```

### 7.3 Test Insights Endpoint

```bash
# Test 1: Blog listing
curl -w "\nTime: %{time_total}s\n" https://api.beltechisolns.et/api/insights

# Expected: Response in <100ms, no "detail" field in results
```

```bash
# Test 2: Cached request (run immediately after test 1)
curl -w "\nTime: %{time_total}s\n" https://api.beltechisolns.et/api/insights

# Expected: Response in <20ms (cached)
```

```bash
# Test 3: Individual article
ARTICLE_ID=$(curl -s https://api.beltechisolns.et/api/insights | jq -r '.data.insights[0].id')
curl https://api.beltechisolns.et/api/insights/$ARTICLE_ID | jq '.data.detail' | head -1

# Expected: Article detail present (not null)
```

### 7.4 Test Production Website

1. Open browser: `https://beltechisolns.et/blog`
2. Verify blog loads quickly (should feel instant)
3. Click on an article
4. Verify article opens with full content
5. Check images load correctly

### 7.5 Test Admin Functions

1. Login to admin panel
2. Create a test article
3. Verify it appears on blog page
4. Edit the article
5. Delete the article
6. Verify it's removed from blog page

---

## Step 8: Monitor (1-2 hours)

After deployment, monitor for first 1-2 hours:

```bash
# Watch logs continuously
tail -f backend.log | grep -E "(error|Error|ERROR|failed|Failed|FAILED)"

# Check for errors
grep -i error backend.log | tail -20

# Monitor database connections
grep -i "PostgreSQL" backend.log | tail -10
```

**What to watch for:**
- ✅ No connection errors
- ✅ No 500 errors
- ✅ Fast response times in logs
- ✅ Cache working (repeated requests faster)
- ❌ Database connection failures
- ❌ Authentication errors
- ❌ Cache errors

---

## Success Criteria

Deployment is successful if:

- [ ] Backend process running without errors
- [ ] Health endpoint returns "ok"
- [ ] Blog listing loads in <100ms (uncached)
- [ ] Blog listing loads in <20ms (cached)
- [ ] Individual articles load completely
- [ ] Images display correctly
- [ ] Admin login works
- [ ] Admin can create/edit/delete articles
- [ ] Cache invalidates after admin changes
- [ ] No errors in server logs
- [ ] Website performs noticeably faster

---

## Rollback Procedure

If anything goes wrong:

```bash
# Stop new backend
pm2 stop beltech-backend
# or: kill <PID>

# Navigate to production directory
cd /path/to/beltech-backend-cpanel

# Remove new files
rm src/db/repository-postgres.js
rm src/db/postgres.js
rm src/index-postgres.js

# Restore old insights.js if backed up
cp src/routes/insights.js.bak src/routes/insights.js

# Restore package.json
cp package.json.bak package.json

# Or restore entire backup
cd ..
tar -xzf beltech-backend-backup-YYYYMMDD-HHMMSS.tar.gz -C beltech-backend-cpanel/

# Restart with old code
pm2 start npm --name "beltech-backend" -- start
# or: nohup npm start > backend.log 2>&1 &

# Verify site working
curl https://api.beltechisolns.et/api/health
```

---

## Post-Deployment Tasks

After successful deployment:

### Day 1 (Immediate)
- [ ] Verify all endpoints working
- [ ] Check response times
- [ ] Monitor error logs
- [ ] Test admin functions
- [ ] Verify cache working

### Day 2-7 (First Week)
- [ ] Monitor performance metrics
- [ ] Review server logs daily
- [ ] Check cache hit rates
- [ ] Gather user feedback
- [ ] Document any issues

### Week 2+ (Ongoing)
- [ ] Review performance trends
- [ ] Optimize further if needed
- [ ] Update documentation
- [ ] Plan next improvements

---

## Troubleshooting

### Issue: Backend won't start

**Check:**
```bash
# Check for syntax errors
node -c src/index-postgres.js

# Check environment variables
grep DATABASE_URL .env

# Check dependencies
npm list pg
```

**Solution:** Verify .env has correct DATABASE_URL and pg is installed

---

### Issue: Database connection fails

**Check:**
```bash
# Test connection manually
psql "$DATABASE_URL" -c "SELECT 1"

# Check SSL requirements
echo $DATABASE_URL | grep ssl
```

**Solution:** Verify DATABASE_URL is correct and includes SSL parameters

---

### Issue: Cache not working

**Check logs for:**
```bash
grep -i cache backend.log
```

**Solution:** Verify insights.js has cache implementation

---

### Issue: 500 errors on /api/insights

**Check:**
```bash
# View recent errors
grep "GET /api/insights" backend.log | grep 500

# Check database queries
grep "SELECT.*insights" backend.log
```

**Solution:** Check repository-postgres.js is being used

---

## Support Contacts

If you encounter issues:

1. **Check logs first:** Most issues are visible in logs
2. **Review this guide:** Common issues documented above
3. **Rollback if critical:** Use rollback procedure above
4. **Document the issue:** Note error messages, steps taken

---

## Files Changed Summary

**New files:**
- `src/db/repository-postgres.js` (PostgreSQL repository)
- `src/db/postgres.js` (Connection pool)
- `src/index-postgres.js` (New entry point)

**Modified files:**
- `src/routes/insights.js` (Added caching)
- `package.json` (Updated start script)
- `.env` (Updated DATABASE_URL)

**Unchanged files:**
- All other routes remain the same
- Authentication unchanged
- Upload functionality unchanged
- Analytics unchanged

---

## Performance Expectations

After deployment, expect:

| Metric | Before | After |
|--------|--------|-------|
| Blog listing (first visit) | ~1.8s | <100ms |
| Blog listing (cached) | ~1.8s | <20ms |
| Individual article | ~9s | ~2s |
| Data transferred (listing) | 521KB | <1KB |

---

**Deployment prepared by:** Kiro AI  
**Date:** December 5, 2026  
**Version:** 1.0  
**Next review:** After production deployment

---

## Quick Command Reference

```bash
# Backup
tar -czf backup.tar.gz .

# Deploy
cp <files> production/

# Install
npm install pg@^8.11.0

# Update start script
sed -i 's/index.js/index-postgres.js/' package.json

# Restart
pm2 restart beltech-backend

# Test
curl https://api.beltechisolns.et/api/health
curl https://api.beltechisolns.et/api/insights

# Monitor
tail -f backend.log
pm2 logs beltech-backend

# Rollback
tar -xzf backup.tar.gz
pm2 restart beltech-backend
```

Good luck with deployment! 🚀
