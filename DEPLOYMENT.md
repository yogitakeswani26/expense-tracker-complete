# 🚀 Expense Tracker - Deployment Guide

## Overview
Production deployment with:
- **Frontend**: Vercel (React + Vite)
- **Backend**: Render (Node.js + Express)
- **Database**: MongoDB Atlas (Free Tier)

---

## 📋 Pre-Deployment Checklist

- [ ] MongoDB Atlas account created
- [ ] GitHub repository pushed (yogitakeswani26/expense-tracker-complete)
- [ ] GitHub token deleted for security
- [ ] Render account created
- [ ] Vercel account created with GitHub authorization

---

## 🌍 PART 1: DATABASE SETUP (MongoDB Atlas)

### Step 1: Create MongoDB Atlas Account
1. Visit: https://www.mongodb.com/cloud/atlas
2. Click "Start free"
3. Create account with GitHub (or email)
4. Create organization and project

### Step 2: Create Free Cluster
1. Click "Build a Database"
2. Select "Shared" (Free tier)
3. Select region: **Asia Pacific (Mumbai)** for best performance from India
4. Click "Create Cluster"
5. Wait 5-10 minutes for cluster to initialize

### Step 3: Configure Network Access
1. Go to "Network Access"
2. Click "Add IP Address"
3. Add: `0.0.0.0/0` (Allow all - for development/testing)
   - ⚠️ For production, whitelist only your server IPs
4. Click "Confirm"

### Step 4: Create Database User
1. Go to "Database Access"
2. Click "Add Database User"
3. Enter username: `expensetracker`
4. Enter password: (save this securely!)
5. Click "Add User"
6. Grant "readWriteAnyDatabase" role

### Step 5: Get Connection String
1. Click "Database" (top left)
2. Click "Connect" on your cluster
3. Select "Driver" > "Node.js"
4. Copy connection string
5. Replace `<username>` and `<password>` with your credentials
6. Replace `myFirstDatabase` with `expense-tracker-complete`

**Example:**
```
mongodb+srv://expensetracker:myPassword@cluster.mongodb.net/expense-tracker-complete?retryWrites=true&w=majority
```

---

## 🔧 PART 2: BACKEND DEPLOYMENT (Render)

### Step 1: Create Render Account
1. Visit: https://render.com
2. Click "Sign Up"
3. Authorize with GitHub
4. Accept permissions

### Step 2: Create Web Service
1. Dashboard → Click "New +"
2. Select "Web Service"
3. Click "Connect a repository"
4. Search for: `expense-tracker-complete`
5. Select and authorize

### Step 3: Configure Web Service

**Name:** `expense-tracker-backend`

**Environment:** Node

**Region:** Singapore (closest to India)

**Build Command:**
```bash
cd backend && npm install && npm run build
```

**Start Command:**
```bash
cd backend && npm start
```

**Instance Type:** Free (for testing) or Starter (production)

### Step 4: Set Environment Variables
Click "Advanced" → "Add Environment Variable"

Add these variables:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `3001` |
| `MONGODB_URI` | `mongodb+srv://expensetracker:PASSWORD@cluster.mongodb.net/expense-tracker-complete?retryWrites=true&w=majority` |
| `JWT_SECRET` | Generate random string (min 32 chars) |
| `JWT_REFRESH_SECRET` | Generate random string (min 32 chars) |
| `FRONTEND_URL` | `https://expense-tracker-complete-frontend.vercel.app` |
| `LOG_LEVEL` | `info` |

**To generate random secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 5: Deploy
1. Click "Create Web Service"
2. Wait for deployment (5-10 minutes)
3. Check "Logs" for any errors
4. Once deployed, you'll get a URL like:
   ```
   https://expense-tracker-backend.onrender.com
   ```

### Step 6: Test Backend
```bash
# In browser or terminal
curl https://expense-tracker-backend.onrender.com/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-12-01T10:30:00.000Z",
  "uptime": 125.456
}
```

---

## 🎨 PART 3: FRONTEND DEPLOYMENT (Vercel)

### Step 1: Create Vercel Account
1. Visit: https://vercel.com
2. Click "Sign Up"
3. Authorize with GitHub
4. Accept permissions

### Step 2: Import Project
1. Dashboard → Click "Add New"
2. Select "Project"
3. Click "Import Git Repository"
4. Search for: `expense-tracker-complete`
5. Select and import

### Step 3: Configure Project

**Project Name:** `expense-tracker-complete-frontend`

**Root Directory:** `frontend`

**Build Command:** (Vercel auto-detects)
```bash
npm run build
```

**Output Directory:** `dist`

### Step 4: Set Environment Variables
Go to "Settings" → "Environment Variables"

Add these variables for all environments (Production, Preview, Development):

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://expense-tracker-backend.onrender.com/api` |
| `VITE_WS_URL` | `wss://expense-tracker-backend.onrender.com` |

### Step 5: Deploy
1. Click "Deploy"
2. Wait for build (2-3 minutes)
3. Check deployment logs if needed
4. Once complete, you'll get a URL like:
   ```
   https://expense-tracker-complete-frontend.vercel.app
   ```

---

## ✅ PART 4: POST-DEPLOYMENT TESTING

### Test Backend API
```bash
# Health check
curl https://expense-tracker-backend.onrender.com/health

# Test signup
curl -X POST https://expense-tracker-backend.onrender.com/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password@123",
    "name": "Test User"
  }'

# Test login
curl -X POST https://expense-tracker-backend.onrender.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password@123"
  }'
```

### Test Frontend
1. Open: https://expense-tracker-complete-frontend.vercel.app
2. Test Login page loads
3. Test Sign Up page works
4. Create account with test email
5. Verify expenses can be added
6. Check real-time updates

### Test WebSocket Connection
Open browser DevTools console and run:
```javascript
// Should see connection message
const socket = io('https://expense-tracker-backend.onrender.com');
socket.on('connected', (data) => console.log(data));
```

---

## 🔄 PART 5: CONTINUOUS DEPLOYMENT

### Auto-Deploy on Git Push
Both Vercel and Render watch your GitHub repository:

1. **Vercel**: Auto-deploys on `main` branch push
   - Preview deployments for pull requests
   - Production deployment on merge to main

2. **Render**: Auto-deploys on GitHub push
   - Use "Settings" → "Auto-Deploy" for auto restart

### Manual Redeploy
**Vercel:**
- Dashboard → "Deployments" → "⋯" → "Redeploy"

**Render:**
- Dashboard → "Logs" → "Rerun Last Deployment"

---

## 📊 PART 6: MONITORING

### View Logs
**Vercel:** Settings → "Logs" → Real-time
**Render:** Dashboard → "Logs" → Stream logs

### Monitor Performance
**Vercel:** Analytics → Deployment analytics
**Render:** Dashboard → "Metrics" → CPU/Memory usage

### Error Tracking
Check logs if:
- Frontend won't load: Check Vercel build logs
- API calls fail: Check Render server logs
- Database issues: Check MongoDB Atlas activity monitor

---

## 🔒 SECURITY CHECKLIST

- [ ] Delete GitHub token from local machine
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable MongoDB IP whitelist (production)
- [ ] Set environment variables on Vercel/Render
- [ ] Use HTTPS for all requests
- [ ] Enable CORS only for your domain
- [ ] Rotate JWT secrets periodically
- [ ] Monitor API rate limiting

---

## 🆘 TROUBLESHOOTING

### Backend won't deploy
```
Error: ENOENT: no such file or directory, open 'src/server.ts'
```
✅ Fix: Ensure `cd backend && npm run build` in Build Command

### Frontend shows blank page
```
Check: VITE_API_URL is correct
Check: CORS headers on backend
Check: Network tab for failed requests
```

### WebSocket connection fails
```
Error: Failed to connect to WebSocket
```
✅ Fix: Ensure `VITE_WS_URL` uses `wss://` (secure WebSocket)

### Database connection times out
```
Error: MongooseError: Unable to connect to mongodb+srv://
```
✅ Fix: Check IP whitelist on MongoDB Atlas (allow 0.0.0.0/0)

---

## 📱 PRODUCTION URLS

Once deployed, your app is live at:

**Frontend:** https://expense-tracker-complete-frontend.vercel.app

**Backend API:** https://expense-tracker-backend.onrender.com/api

**Health Check:** https://expense-tracker-backend.onrender.com/health

---

## 📈 NEXT STEPS

1. ✅ Set up custom domain (optional)
   - Vercel: Add domain in "Settings" → "Domains"
   - Render: Add domain in "Settings" → "Custom Domains"

2. ✅ Set up SSL certificates (auto on both platforms)

3. ✅ Configure GitHub Actions for CI/CD (optional)

4. ✅ Set up error tracking (Sentry, LogRocket)

5. ✅ Monitor performance with analytics

---

**Deployment Complete! 🎉**

Your expense tracker is now live and accessible worldwide! 🌍

Happy tracking! 💰
