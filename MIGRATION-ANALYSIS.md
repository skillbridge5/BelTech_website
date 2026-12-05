# BelTech Supabase-to-PostgreSQL Migration Analysis

**Date**: December 4, 2026  
**Status**: Phase 1 - Project Analysis Complete

---

## 1. Backend Directory Structure

### Two Backend Directories Identified:

1. **`backend/`** (Primary Development Directory)
   - Location: `/Users/fuad.s/App/Beltech/BelTech_website/backend/`
   - Status: Active development code with latest changes (CORS fix, insights store improvements)
   - Git tracked: Yes
   - Contains: Latest repository.js with pending sync mechanism
   
2. **`beltech-backend-cpanel/`** (Extracted Production Deploy)
   - Location: `/Users/fuad.s/App/Beltech/BelTech_website/beltech-backend-cpanel/`
   - Status: Extracted from old deployment zip
   - Purpose: Reference/backup only
   - Recommendation: **Do NOT modify this directory**

### Deployment Packages:
- `beltech-backend-cpanel.zip` (5.2 MB) - Old deployment from October
- `beltech-backend-cpanel-NEW.zip` (3.7 MB) - New deployment with CORS fix

**Decision**: Migrate the **`backend/`** directory only. This is the active codebase.

---

## 2. Database Schema Inventory

### Confirmed Tables (from supabase/schema.sql):

1. **admins**
   - Columns: id (uuid), email (text unique), password_hash (text), created_at (timestamptz)
   - Purpose: Admin authentication
   - RLS: Enabled

2. **products**
   - Columns: id (uuid), title, description, image_url, link, priority (int), created_at
   - Purpose: Product catalog
   - RLS: Enabled, public read policy

3. **solutions**
   - Columns: id (uuid), title, description, detail, image_url, link, created_at
   - Purpose: Case studies/projects
   - RLS: Enabled, public read policy

4. **insights**
   - Columns: id (uuid), title, description, detail, date (timestamptz), image_url, created_at
   - Purpose: Blog posts
   - RLS: Enabled, public read policy

5. **testimonials**
   - Columns: id (uuid), name, testimonial, image_url, priority (int), created_at
   - Purpose: Client testimonials
   - RLS: Enabled, public read policy

6. **contacts**
   - Columns: id (uuid), name, last_name, email, phone, organization, message, status, created_at
   - Purpose: Contact form submissions
   - RLS: Enabled, public insert policy

### Analytics Tables (from sql/analytics.sql):

7. **analytics_sessions**
   - Columns: id, visitor_id, started_at, ended_at, last_seen_at, duration_ms, bounced, source, referrer, country, city, device, landing_page, current_page, is_active, pageview_count
   - Indexes: started_at, visitor_id, is_active+last_seen_at

8. **analytics_pageviews**
   - Columns: id, visitor_id, session_id (FK to analytics_sessions), path, title, viewed_at, dwell_ms
   - Indexes: viewed_at, path

9. **analytics_sections**
   - Columns: id, visitor_id, session_id (FK to analytics_sessions), path, section_id, dwell_ms, viewed_at
   - Indexes: path+section_id, viewed_at

### Missing Columns Discovered:
Based on repository.js code analysis, `products` table is missing additional columns used in production:
- `kicker` (text)
- `detail` (text)
- `modules` (text)
- `flow` (text)

**Action Required**: Schema must be updated to include these columns.

---

## 3. Supabase Dependencies Inventory

### Direct Supabase Usage Locations:

1. **`backend/src/db/supabase.js`**
   - Creates Supabase client with `@supabase/supabase-js`
   - Exports singleton `supabase` object
   - **Action**: Replace entirely with PostgreSQL pool

2. **`backend/src/db/repository.js`**
   - Imports `supabase` from `./supabase.js`
   - 50+ Supabase client method calls:
     - `supabase.from(table).select()`
     - `supabase.from(table).insert()`
     - `supabase.from(table).update()`
     - `supabase.from(table).delete()`
   - **Action**: Convert all queries to raw SQL with parameterization

3. **`backend/src/routes/auth.js`**
   - Line 4: `import { supabase } from "../db/supabase.js"`
   - Functions using Supabase:
     - `trySupabaseAdmin()` - Query admins table
     - `seedAdmin()` - Insert/check admin user
     - POST `/login` route - Query admins table
     - PUT `/account` route - Update admin email/password
   - **Action**: Replace with PostgreSQL queries

4. **`backend/src/routes/analytics.js`**
   - Line 6: `import { supabase } from "../db/supabase.js"`
   - Extensive direct Supabase usage for analytics operations
   - Functions using Supabase:
     - Session tracking
     - Pageview recording
     - Analytics reporting
     - Live visitor tracking
   - **Action**: Replace with PostgreSQL queries

### Dependencies to Remove:
- `@supabase/supabase-js` (v2.45.0)
- `ws` (v8.22.0) - Only used for Supabase realtime, not needed for PostgreSQL

### Dependencies to Add:
- `pg` (^8.11.0 or latest)

---

## 4. Local JSON Fallback Mechanism

### Current Implementation:

1. **Main Content Store**
   - Location: `backend/data/content-store.json`
   - Structure: `{ products: [], solutions: [], testimonials: [], insights: [], contacts: [] }`
   - Used by: products, solutions, testimonials, contacts (legacy fallback)
   
2. **Insights Dedicated Store** (New - from recent fix)
   - Location: Determined at runtime by `initInsightsStorePath()`
     - Priority 1: `process.env.INSIGHTS_STORE_PATH`
     - Priority 2: `~/beltech-data/insights-store.json`
     - Priority 3: `backend/data/insights-store.json`
   - Atomic writes with `.bak` backup
   - Corrupt file recovery with `.corrupt-{timestamp}` quarantine
   - **Critical**: This mechanism MUST be preserved

3. **Analytics Store**
   - Location: `backend/data/analytics-store.json`
   - Structure: `{ sessions: [], pageviews: [], sections: [], events: [] }`
   - Used by: analytics routes

### Fallback Behavior to Preserve:

- **Insights**: 
  - Pending sync mechanism with `_pending` flag
  - Merge by ID only (not title)
  - Remote wins unless `_pending`
  - 15-second cooldown on PostgreSQL failures
  - Auto-sync pending records when PostgreSQL recovers

- **Other Collections**:
  - Merge remote + local (remote wins)
  - Continue operation when PostgreSQL unavailable
  - Local writes when database fails

**Migration Strategy**: 
- Keep all JSON fallback code
- Replace only Supabase→PostgreSQL
- Preserve merge logic
- Preserve error handling
- Preserve pending sync

---

## 5. Authentication Implementation

### Current JWT Auth:
- **Library**: `jsonwebtoken` (v9.0.2)
- **Hashing**: `bcryptjs` (v2.4.3)
- **Middleware**: `backend/src/middleware/auth.js` (requireAuth)
- **Storage**: JWT stored in `localStorage` on frontend
- **Local Fallback**: `backend/src/lib/adminStore.js`
  - JSON file: `backend/data/admin-store.json`
  - Functions: `ensureLocalAdmin()`, `findLocalAdminByEmail()`, etc.

### Database Usage:
- `admins` table in Supabase
- Queries: SELECT by email, INSERT new admin, UPDATE email/password
- Local fallback when Supabase unavailable

**Migration Strategy**:
- Keep JWT implementation unchanged
- Keep bcryptjs password hashing unchanged
- Keep local admin fallback unchanged
- Replace only the Supabase table queries with PostgreSQL

---

## 6. File Upload Implementation

### Current Setup (`backend/src/routes/upload.js`):
- **Storage**: Local filesystem
- **Location**: `backend/uploads/` directory
- **Process**: 
  1. Frontend sends base64-encoded image in POST body
  2. Backend converts base64 to buffer
  3. Saves file with timestamp-based name
  4. Returns URL: `http://localhost:4000/uploads/{filename}`
- **Static serving**: `app.use("/uploads", express.static(...))`

**Good News**: File uploads do NOT use Supabase Storage. They already use local filesystem.

**Migration Impact**: NONE - no changes needed for uploads

---

## 7. API Endpoints Inventory

### Public Endpoints (No Auth Required):
- `GET /api/products` - List products
- `GET /api/solutions` - List solutions
- `GET /api/insights` or `GET /api/insights?full=1` - List blog posts
- `GET /api/insights/:id` - Get single blog post
- `GET /api/testimonials` - List testimonials
- `POST /api/contact` - Submit contact form
- `POST /api/analytics/collect` - Track analytics events
- `GET /api/analytics/live` - Live visitors (admin only by middleware)
- `GET /api/analytics/summary` - Analytics summary (admin only)
- `POST /api/auth/login` - Admin login

### Admin Endpoints (Require Auth):
- `PUT /api/auth/account` - Update admin credentials
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `POST /api/solutions` - Create solution
- `PUT /api/solutions/:id` - Update solution
- `DELETE /api/solutions/:id` - Delete solution
- `POST /api/insights` - Create blog post
- `PUT /api/insights/:id` - Update blog post
- `DELETE /api/insights/:id` - Delete blog post
- `POST /api/testimonials` - Create testimonial
- `PUT /api/testimonials/:id` - Update testimonial
- `DELETE /api/testimonials/:id` - Delete testimonial
- `GET /api/contact` - List contacts (paginated)
- `GET /api/contact/:id` - Get single contact
- `PATCH /api/contact/:id/status` - Update contact status
- `DELETE /api/contact/:id` - Delete contact
- `POST /api/upload` - Upload image

**All endpoint signatures must remain identical after migration.**

---

## 8. Current Production Issue

### Symptoms:
- HTTP 500 errors on public blog page
- Admin panel works
- Multiple console errors: `Failed to load resource: 500`

### Likely Causes (Based on Analysis):
1. **Missing or corrupt `.env` file** after new backend deployment
2. **Insights store initialization failure** due to permissions
3. **Node modules not installed** after extracting new zip
4. **Supabase credentials invalid/missing** in production `.env`

### Why Migration Won't Fix This:
The 500 errors are deployment configuration issues, not Supabase architecture issues.

### Recommendation:
Production recovery and migration can proceed in parallel:
1. Fix production .env and restart (immediate)
2. Implement PostgreSQL migration (this project)
3. Test thoroughly in development
4. Deploy after validation

---

## 9. Migration Risks

### High Risk:
1. **Data loss during migration** if script fails
2. **Downtime during cutover** to PostgreSQL
3. **Broken admin panel** if auth queries fail
4. **Lost analytics data** if analytics migration incomplete
5. **Broken pending sync** if insights mechanism disrupted

### Medium Risk:
1. **Performance degradation** without proper indexes
2. **Connection pool exhaustion** under load
3. **Foreign key violations** during data import
4. **UUID sequence conflicts** if not handled

### Low Risk:
1. **API compatibility** (can be tested locally)
2. **File uploads** (already using filesystem)
3. **Frontend changes** (should be zero)

---

## 10. Migration Implementation Strategy

### Phase 2: PostgreSQL Infrastructure
1. Create complete PostgreSQL schema (001_schema.sql)
2. Add missing product columns
3. Create indexes (002_indexes.sql)
4. Create PostgreSQL connection pool (postgres.js)
5. Add health check function

### Phase 3: Repository Migration
1. Create new repository-postgres.js
2. Convert all CRUD operations to SQL
3. Preserve function signatures
4. Maintain fallback logic
5. Preserve insights pending sync
6. Test each function

### Phase 4: Routes Migration
1. Update auth.js queries
2. Update analytics.js queries  
3. Keep middleware unchanged
4. Keep JWT logic unchanged

### Phase 5: Data Migration
1. Create migration script
2. Connect to both databases
3. Migrate data with transactions
4. Verify row counts
5. Test data integrity

### Phase 6: Testing
1. Unit test repository functions
2. Integration test all API endpoints
3. Test auth flow
4. Test analytics tracking
5. Test fallback mechanisms
6. Test pending sync

### Phase 7: Deployment
1. Backup Supabase database
2. Set up PostgreSQL server
3. Run schema migrations
4. Run data migration
5. Update .env with PostgreSQL credentials
6. Deploy new backend
7. Monitor for errors
8. Keep Supabase available for rollback

---

## 11. Required Information

### From Company/DevOps:

1. **PostgreSQL Server Details:**
   ```
   Host: ?
   Port: ? (default 5432)
   Database Name: ?
   Username: ?
   Password: ?
   SSL Required: ? (yes/no)
   ```

2. **Connection String Format:**
   ```
   DATABASE_URL=postgresql://username:password@hostname:5432/dbname?sslmode=require
   ```

3. **Server Access:**
   - SSH access to run migrations?
   - Database admin GUI access (pgAdmin, DBeaver)?
   - Method for backup/restore?

4. **Production Environment:**
   - Where will PostgreSQL be hosted? (same cPanel, external service, cloud)
   - Will it use connection pooling (PgBouncer)?
   - Expected concurrent connections?

---

## 12. Files to Create

### Database:
- `backend/database/001_schema.sql`
- `backend/database/002_indexes.sql`
- `backend/database/003_seed_admin.sql`

### Source Code:
- `backend/src/db/postgres.js` (new)
- `backend/src/db/repository.js` (modify)
- `backend/src/routes/auth.js` (modify)
- `backend/src/routes/analytics.js` (modify)

### Scripts:
- `backend/scripts/migrate-data.js`
- `backend/scripts/verify-migration.js`
- `backend/scripts/test-postgres-connection.js`

### Documentation:
- `backend/MIGRATION-GUIDE.md`
- `backend/ROLLBACK-PROCEDURE.md`

### Configuration:
- `backend/.env.example` (update)
- `backend/package.json` (update dependencies)

---

## 13. Next Steps

**Ready to proceed to Phase 2: Implementation**

Waiting for:
1. ✅ Project analysis complete
2. ⏳ PostgreSQL connection credentials
3. ⏳ Approval to begin code changes

**Estimated Implementation Time**: 6-8 hours of focused work across all phases

**Critical Success Factors**:
- Zero data loss
- Zero API breaking changes
- Preserved fallback mechanisms
- Thorough testing before production
- Rollback plan ready

---

**Analysis Complete. Ready for Phase 2 implementation upon approval.**
