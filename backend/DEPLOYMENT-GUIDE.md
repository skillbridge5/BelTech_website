# BelTech Backend - PostgreSQL Deployment Guide

## Overview

This guide covers deploying the migrated BelTech backend from Supabase to PostgreSQL.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL 14 or higher (local, cloud, or managed service)
- Access to Supabase project (for data migration only)

## Migration Steps

### 1. Set Up PostgreSQL Database

#### Option A: Local PostgreSQL

```bash
# Install PostgreSQL (macOS)
brew install postgresql@14

# Start PostgreSQL service
brew services start postgresql@14

# Create database
createdb beltech

# Create user (optional)
psql beltech -c "CREATE USER beltech_user WITH PASSWORD 'your_password';"
psql beltech -c "GRANT ALL PRIVILEGES ON DATABASE beltech TO beltech_user;"
```

#### Option B: Cloud PostgreSQL

Popular options:
- **Neon** (https://neon.tech) - Serverless PostgreSQL
- **Supabase PostgreSQL** - Use existing Supabase Postgres directly
- **Railway** (https://railway.app) - Easy PostgreSQL hosting
- **DigitalOcean** - Managed PostgreSQL
- **AWS RDS** - Enterprise PostgreSQL

Get your connection string in format:
```
postgresql://username:password@hostname:5432/database_name
```

### 2. Initialize Database Schema

```bash
# Navigate to backend directory
cd backend

# Connect to PostgreSQL and run schema
psql postgresql://your_connection_string < database/001_schema.sql

# Create indexes
psql postgresql://your_connection_string < database/002_indexes.sql

# Or using a single command
cat database/001_schema.sql database/002_indexes.sql | psql postgresql://your_connection_string
```

### 3. Update Environment Variables

Create or update `.env` file:

```bash
# PostgreSQL Connection
DATABASE_URL=postgresql://username:password@hostname:5432/beltech

# JWT Configuration
JWT_SECRET=your-long-random-secret-key-here
JWT_EXPIRES_IN=7d

# Admin Credentials
ADMIN_EMAIL=admin@beltech.com
ADMIN_PASSWORD=YourSecurePassword123!

# Server Port
PORT=4000

# Optional: Insights Store Path (defaults to ~/beltech-data/insights-store.json)
INSIGHTS_STORE_PATH=/path/to/insights-store.json
```

**Generate a secure JWT secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Install Dependencies

```bash
# Install new dependencies (removes Supabase, adds pg)
npm install

# Or if you want to clean install
rm -rf node_modules package-lock.json
npm install
```

### 5. Migrate Data from Supabase (One-Time)

**Important:** Keep your Supabase credentials temporarily for migration.

Add to `.env` temporarily:
```bash
# Keep these for migration only
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Run migration:
```bash
npm run migrate
```

Expected output:
```
🚀 Starting BelTech data migration from Supabase to PostgreSQL

📦 Migrating admins...
   Found 1 records
   ✅ Migrated: 1, Skipped: 0, Failed: 0

📦 Migrating products...
   Found 5 records
   ✅ Migrated: 5, Skipped: 0, Failed: 0

...

✅ Migration completed successfully!
```

**After successful migration, remove Supabase credentials from .env**

### 6. Test the Backend

```bash
# Start the server
npm start

# Or use development mode with auto-reload
npm run dev
```

Test endpoints:
```bash
# Health check
curl http://localhost:4000/api/health

# Should return: {"status":"ok","database":"connected"}

# Get products (public)
curl http://localhost:4000/api/products

# Login (admin)
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@beltech.com","password":"YourPassword"}'
```

### 7. Update Frontend Configuration

Update your frontend `.env` to point to the new backend:

```bash
VITE_API_BASE_URL=http://localhost:4000
# or for production:
VITE_API_BASE_URL=https://api.beltech.com
```

### 8. Deploy to Production

#### Option A: Deploy on cPanel (Traditional Hosting)

1. **Prepare deployment package:**
   ```bash
   # Create deployment archive
   zip -r beltech-backend-postgres.zip \
     src/ \
     database/ \
     scripts/ \
     package.json \
     .env.example \
     -x "*/node_modules/*" "*/uploads/*"
   ```

2. **Upload and extract on cPanel:**
   - Upload via File Manager or FTP
   - Extract to your desired directory (e.g., `/home/username/beltech-backend`)

3. **Install dependencies on server:**
   ```bash
   cd ~/beltech-backend
   npm install --production
   ```

4. **Configure PostgreSQL on cPanel:**
   - Use cPanel's "PostgreSQL Databases" to create database
   - Or use external PostgreSQL service (recommended)

5. **Set up environment:**
   ```bash
   cp .env.example .env
   nano .env  # Edit with your values
   ```

6. **Initialize database:**
   ```bash
   psql postgresql://cpanel_user:password@localhost:5432/database_name < database/001_schema.sql
   psql postgresql://cpanel_user:password@localhost:5432/database_name < database/002_indexes.sql
   ```

7. **Start with PM2 or Forever:**
   ```bash
   # Install PM2 globally
   npm install -g pm2

   # Start application
   pm2 start src/index-postgres.js --name beltech-backend

   # Save PM2 process list
   pm2 save

   # Setup auto-restart on server reboot
   pm2 startup
   ```

8. **Configure reverse proxy in cPanel:**
   - Use cPanel's "Setup Node.js App" feature
   - Or configure Apache/Nginx manually to proxy port 4000

#### Option B: Deploy on Cloud Platform (Recommended)

**Railway:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Create new project
railway init

# Add PostgreSQL
railway add

# Deploy
railway up
```

**Render.com:**
1. Create new Web Service
2. Connect GitHub repository
3. Configure:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Add PostgreSQL from Render dashboard
5. Set environment variables in dashboard

**DigitalOcean App Platform:**
1. Create new App
2. Connect repository
3. Add PostgreSQL managed database
4. Configure environment variables
5. Deploy

### 9. Post-Deployment Verification

1. **Check health endpoint:**
   ```bash
   curl https://your-domain.com/api/health
   ```

2. **Verify database connection:**
   ```bash
   psql postgresql://your_connection_string -c "SELECT COUNT(*) FROM products;"
   ```

3. **Test admin login:**
   ```bash
   curl -X POST https://your-domain.com/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@beltech.com","password":"YourPassword"}'
   ```

4. **Check analytics collection:**
   ```bash
   curl -X POST https://your-domain.com/api/analytics/collect \
     -H "Content-Type: application/json" \
     -d '{
       "visitorId":"test-visitor",
       "type":"pageview",
       "path":"/",
       "title":"Home"
     }'
   ```

### 10. Fallback Mechanisms

The backend includes automatic fallback to local JSON files if PostgreSQL is unavailable:

- **Content (products, solutions, insights):** `backend/data/content-store.json`
- **Insights (special sync):** `~/beltech-data/insights-store.json` or `backend/data/insights-store.json`
- **Analytics:** `backend/data/analytics-store.json`

These files are created automatically and sync back to PostgreSQL when it recovers.

## Environment Variables Reference

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string | - |
| `JWT_SECRET` | Yes | Secret key for JWT tokens | - |
| `JWT_EXPIRES_IN` | No | Token expiration time | `7d` |
| `ADMIN_EMAIL` | Yes | Admin user email | - |
| `ADMIN_PASSWORD` | Yes | Admin user password | - |
| `PORT` | No | Server port | `4000` |
| `NODE_ENV` | No | Environment (production/development) | `development` |
| `INSIGHTS_STORE_PATH` | No | Path for insights JSON fallback | `~/beltech-data/insights-store.json` |

## Troubleshooting

### Database Connection Fails

```bash
# Test connection manually
psql postgresql://your_connection_string -c "SELECT version();"

# Check PostgreSQL is running
pg_isready -h hostname -p 5432

# Verify DATABASE_URL format
echo $DATABASE_URL
```

### Schema Already Exists Error

```bash
# Drop and recreate (WARNING: deletes all data)
psql postgresql://your_connection_string -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# Then re-run schema files
```

### Migration Script Fails

```bash
# Check both Supabase and PostgreSQL credentials
node -e "console.log(process.env.SUPABASE_URL, process.env.DATABASE_URL)"

# Run migration with verbose output
NODE_OPTIONS='--trace-warnings' npm run migrate
```

### Port Already in Use

```bash
# Find process using port 4000
lsof -ti:4000

# Kill the process
kill -9 $(lsof -ti:4000)

# Or change PORT in .env
echo "PORT=4001" >> .env
```

### Admin Login Fails

```bash
# Reseed admin
npm run seed-admin

# Check admin exists in database
psql postgresql://your_connection_string -c "SELECT email FROM admins;"
```

## Security Checklist

- [ ] Generate a strong random JWT_SECRET
- [ ] Use a strong ADMIN_PASSWORD
- [ ] Enable SSL for PostgreSQL connection in production
- [ ] Restrict PostgreSQL access by IP if possible
- [ ] Keep DATABASE_URL and secrets out of version control
- [ ] Use environment-specific .env files
- [ ] Enable CORS only for trusted domains
- [ ] Keep Node.js and dependencies updated

## Rollback Procedure

See `ROLLBACK-PROCEDURE.md` for detailed rollback instructions.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review migration logs in `backend/migration.log`
3. Check database logs for connection issues
4. Verify all environment variables are set correctly

## Next Steps

After successful deployment:
1. Set up automated backups for PostgreSQL
2. Configure monitoring and alerting
3. Set up SSL certificates for HTTPS
4. Configure CDN for static assets
5. Set up log aggregation
6. Plan regular database maintenance
