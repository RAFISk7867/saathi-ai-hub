# Deployment Guide — Saathi AI Hub

## Recommended Stack
- **Frontend**: Vercel / Netlify (build `client`, output `client/dist`)
- **Backend**: Render / Railway / Fly.io (build `server`, start `node dist/index.js`)
- **Database**: MongoDB Atlas

## Backend Environment Variables
- `NODE_ENV=production`
- `PORT=5000`
- `CLIENT_URL=https://your-frontend-domain.vercel.app`
- `MONGODB_URI=mongodb+srv://...`
- `JWT_ACCESS_SECRET=<random 64-char hex>`
- `JWT_REFRESH_SECRET=<random 64-char hex>`
- `GEMINI_API_KEY=<your Google Gemini API key>`
- `GEMINI_MODEL=gemini-1.5-flash`

## Frontend Environment Variables
- `VITE_API_BASE_URL=https://your-backend-domain.onrender.com/api`

## Pre-Production Checklist
1. Verify `GET /api/health` returns `databaseMode: "live-mongodb"` and `geminiConfigured: true`.
2. Run `npm run seed` to populate MongoDB collections, then replace sample demo entries with verified real-world data via the Admin Console.
3. Confirm HTTPS and `CLIENT_URL` CORS origin match exactly.
4. Change default demo admin password immediately.
