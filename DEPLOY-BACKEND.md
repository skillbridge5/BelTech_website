# Backend Deployment Instructions (CORS Fix)

## Problem
The blog page shows "No posts yet" with CORS errors in the browser console because the backend is blocking requests from the frontend domain.

## Solution
Deploy the updated backend with the CORS configuration fix.

## Deployment Steps for cPanel

### 1. Upload the new backend package
- File: `beltech-backend-cpanel-NEW.zip` (3.7 MB)
- Location: Upload to your cPanel File Manager or via FTP

### 2. Extract on cPanel
1. Navigate to your Node.js application directory (likely `/home/username/api.beltechisolns.et/` or similar)
2. **BACKUP CURRENT .env FILE** (important - it contains your secrets!)
   ```
   cp .env .env.backup
   ```
3. Extract the new zip file (this will overwrite existing files)
4. **RESTORE YOUR .env FILE** (don't use .env.example!)
   ```
   # Make sure your production .env is in place with:
   # - SUPABASE_URL
   # - SUPABASE_SERVICE_ROLE_KEY
   # - JWT_SECRET
   # - ADMIN_EMAIL
   # - ADMIN_PASSWORD
   ```

### 3. Install/Update Dependencies
Run in the backend directory:
```bash
npm install
```

### 4. Restart the Node.js Application
In cPanel:
- Go to **Setup Node.js App**
- Find your API application
- Click **Restart**
- Or use the restart button in Phusion Passenger

### 5. Verify the Fix
1. Open browser to: `https://beltechisolns.et/blog`
2. Open Developer Tools (F12) → Console tab
3. Refresh the page
4. ✅ **CORS errors should be GONE**
5. ✅ **Blog posts should load** (or show "No posts yet" if database is empty)

## What Changed

**File**: `backend/src/index.js`

**Before:**
```javascript
app.use(cors());
```

**After:**
```javascript
app.use(cors({
  origin: [
    'https://beltechisolns.et',
    'https://www.beltechisolns.et',
    'https://beltechsolns.et',
    'https://www.beltechsolns.et',
    'http://localhost:5173',
    'http://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));
```

This explicitly allows requests from your frontend domains.

## If Still Not Working After Deployment

1. **Check the backend is actually running:**
   - Visit: `https://api.beltechisolns.et/api/health`
   - Should return: `{"status":"ok"}`

2. **Check CORS headers:**
   ```bash
   curl -I -X OPTIONS https://api.beltechisolns.et/api/insights \
     -H "Origin: https://beltechisolns.et" \
     -H "Access-Control-Request-Method: GET"
   ```
   - Should include: `Access-Control-Allow-Origin: https://beltechisolns.et`

3. **Check application logs** in cPanel for any errors

4. **Verify the code was actually updated:**
   - SSH into the server
   - Check `backend/src/index.js` contains the CORS configuration

## Notes
- The old `beltech-backend-cpanel.zip` is from October and has the old CORS config
- The new `beltech-backend-cpanel-NEW.zip` includes the CORS fix
- No database changes required
- No .env configuration changes required
- All existing data is preserved
