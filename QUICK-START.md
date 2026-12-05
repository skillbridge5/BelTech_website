# BelTech Website - Quick Start Guide

## Running the Full Stack Locally

### Prerequisites
- ✅ Node.js 20+ installed
- ✅ Backend already running on Neon PostgreSQL
- ✅ Frontend dependencies installed

---

## Step 1: Start the Backend

Open a terminal and run:

```bash
cd backend
npm start
```

You should see:
```
BelTech backend running on port 4000 (PostgreSQL)
```

**Backend is now running at:** http://localhost:4000

Test it:
```bash
curl http://localhost:4000/api/health
```

---

## Step 2: Start the Frontend

Open a **new terminal** (keep backend running) and run:

```bash
cd /Users/fuad.s/App/Beltech/BelTech_website
npm run dev
```

You should see:
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

**Frontend is now running at:** http://localhost:5173

---

## Step 3: Access Your Website

Open your browser and go to:

### Public Website
- **Home:** http://localhost:5173/
- **Products:** http://localhost:5173/products
- **Solutions:** http://localhost:5173/solutions
- **Insights (Blog):** http://localhost:5173/insights
- **Contact:** http://localhost:5173/contact

### Admin Panel
- **Login:** http://localhost:5173/admin/login
  - Email: `admin@beltech.com`
  - Password: `Admin123!`

After login, access:
- **Dashboard:** http://localhost:5173/admin
- **Products Management:** http://localhost:5173/admin/products
- **Solutions Management:** http://localhost:5173/admin/solutions
- **Blog Management:** http://localhost:5173/admin/insights
- **Testimonials:** http://localhost:5173/admin/testimonials
- **Contacts:** http://localhost:5173/admin/contacts
- **Analytics:** http://localhost:5173/admin/analytics

---

## Troubleshooting

### Frontend Can't Connect to Backend

**Error:** `Network Error` or `ECONNREFUSED`

**Solution:** Make sure backend is running on port 4000
```bash
# In backend directory
npm start

# Or check if it's running
curl http://localhost:4000/api/health
```

### Port Already in Use

**Error:** `Port 5173 is already in use`

**Solution:** Kill the existing process
```bash
lsof -ti:5173 | xargs kill -9
```

Or use a different port:
```bash
npm run dev -- --port 3000
```

### CORS Errors

If you see CORS errors in browser console, the backend CORS is already configured for localhost:5173, so this shouldn't happen. If it does:

1. Check backend is running: `curl http://localhost:4000/`
2. Check `.env` in frontend has: `VITE_API_BASE=http://localhost:4000/api`
3. Restart both backend and frontend

---

## Development Workflow

### Making Changes

#### Backend Changes
1. Edit files in `backend/src/`
2. Backend will auto-reload (if using `npm run dev`)
3. Or manually restart: `npm start`

#### Frontend Changes
1. Edit files in `src/`
2. Vite auto-reloads instantly
3. See changes immediately in browser

### Adding Content

Use the admin panel to add:
1. **Products:** Features or software products
2. **Solutions:** Case studies or project showcases
3. **Insights:** Blog posts or articles
4. **Testimonials:** Client testimonials
5. **Contacts:** View form submissions

---

## Building for Production

### Build Frontend
```bash
npm run build
```

Output will be in `dist/` folder.

### Deploy

#### Frontend (Vercel/Netlify)
```bash
# Vercel
vercel

# Netlify
netlify deploy --prod
```

Update `.env` with production API:
```
VITE_API_BASE=https://api.beltechsolns.et/api
VITE_SITE_URL=https://beltechsolns.et
```

#### Backend (Already on Neon)
Your backend is already on Neon! Deploy to any Node.js host:
- Railway
- Render
- DigitalOcean
- Vercel Functions
- Traditional VPS

---

## Environment Files

### Frontend `.env` (Already Created)
```bash
VITE_API_BASE=http://localhost:4000/api  # Local backend
VITE_SITE_URL=http://localhost:5173      # Local frontend
```

### Backend `.env` (Already Configured)
```bash
DATABASE_URL=postgresql://...            # Neon PostgreSQL
JWT_SECRET=...                           # Secure token
ADMIN_EMAIL=admin@beltech.com           # Admin email
ADMIN_PASSWORD=Admin123!                # Admin password
PORT=4000                               # Backend port
```

---

## Quick Commands Reference

```bash
# Backend
cd backend
npm start              # Start backend
npm run dev           # Start with auto-reload
npm run seed-admin    # Reseed admin user

# Frontend
cd /Users/fuad.s/App/Beltech/BelTech_website
npm run dev           # Start dev server
npm run build         # Build for production
npm run preview       # Preview production build

# Both (run in separate terminals)
# Terminal 1: cd backend && npm start
# Terminal 2: cd /Users/fuad.s/App/Beltech/BelTech_website && npm run dev
```

---

## What's Connected

✅ **Frontend** (Vite + React + TypeScript)
- Running on http://localhost:5173
- Connected to backend via `VITE_API_BASE`

✅ **Backend** (Express + Node.js)
- Running on http://localhost:4000
- Connected to Neon PostgreSQL

✅ **Database** (Neon PostgreSQL)
- Hosted on Neon (AWS EU West London)
- Automatic scaling and backups
- Access via Neon Console

---

## Next Steps

1. ✅ **Add Content:** Log into admin panel and add your products/solutions/blog posts
2. ✅ **Customize:** Edit branding, colors, and content in `src/`
3. ✅ **Deploy:** Push to production when ready
4. ✅ **Monitor:** Use Neon Console to monitor database

---

## Support

- **Backend Documentation:** `backend/NEON-INTEGRATION-REPORT.md`
- **Deployment Guide:** `backend/DEPLOYMENT-GUIDE.md`
- **Neon Console:** https://console.neon.tech/app/projects/nameless-lake-92565835

---

**You're all set! Happy coding! 🚀**
