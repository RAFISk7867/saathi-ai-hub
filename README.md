# SAATHI AI HUB

> **Your AI Healthcare Companion. Anytime. Anywhere.**  
> Smarter Healthcare Guidance. Better Access. Healthier Communities.

Saathi AI Hub is a full-stack, responsive, multilingual MERN + TypeScript AI healthcare platform built with React, Vite, Tailwind CSS, Framer Motion, Node.js, Express, MongoDB/Mongoose, and Google Gemini AI.

---

## Key Features

- **Signature Rotating Brand Animation (`SaathiAIProcessing.tsx`)**: Smooth clockwise-rotating custom Saathi SVG logo used across every AI workflow (6 variants: `fullscreen`, `modal`, `inline`, `chat`, `button`, `dashboard`), respecting `prefers-reduced-motion`.
- **Premium Animated Landing Page**: Hero with floating preview cards, 7 interactive feature modules, How It Works, Trust & Privacy, FAQ accordion, and live feedback form.
- **Secure Authentication & RBAC**: Register, Login, Logout, Refresh Token rotation, Forgot/Reset Password & Email Verification infrastructure, bcrypt hashing, HttpOnly cookies, and Admin role enforcement.
- **AI Symptom Finder**: Multi-symptom selector, duration, severity, emergency keyword alerts (108/112), structured educational explanations, save/print/download summary.
- **AI Medicine Identifier**: Drag & drop / camera packaging upload (validated JPG/PNG/WebP ≤ 5 MB) + manual name lookup, verification warnings, source links, and safe fallback guidance.
- **Free Treatment Finder**: Searchable government hospitals, PHCs, CHCs, and national public health assurance programs with state/type filters, bookmarking, and Google Maps directions.
- **Free Medical Campaign Finder**: Filterable community health camps, screenings, and immunization drives with bookmark & share support.
- **AI Diet Planner**: Regional Indian meal guidance, hydration advice, 7-day wellness rhythm, grocery list, save & print.
- **Ayurvedic Wellness**: Educational articles explicitly separating traditional claims from clinical evidence, plus interactive AI topic Q&A.
- **Multilingual AI Assistant**: Real-time chat in **English**, **Telugu (`తెలుగు`)**, and **Hindi (`हिन्दी`)** with voice input (where browser-supported) and text-to-speech.
- **Personalized User Dashboard & Profile**: Live backend history, saved resources, saved diet plans, notifications, JSON data export, and permanent account deletion.
- **Admin Console**: Real usage metrics, Recharts analytics bar chart, live system status (`databaseMode` & Gemini status), user directory, and healthcare resource CRUD with audit logs.

---

## Demo vs Live Data Transparency

- When `MONGODB_URI` is **not set or unreachable**, the backend automatically runs in clearly-labeled **`demo-in-memory`** mode with realistic **Sample Demo** directory entries (`isSampleData: true`).
- When `GEMINI_API_KEY` is **not set**, AI endpoints return clearly-labeled **Demo / Safe Fallback** responses while preserving all safety checks and emergency alerts.
- Set `MONGODB_URI` and `GEMINI_API_KEY` in `server/.env` to switch seamlessly to live MongoDB and live Google Gemini AI.

---

## Local Setup

1. **Install dependencies** (from project root):
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` values into `server/.env` and `client/.env`.

3. **Run development servers** (from project root):
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`
   - Health check: `http://localhost:5000/api/health`

4. **Demo Admin Account (local development only)**:
   - Email: `admin@saathiaihub.demo`
   - Password: `SaathiAdmin!2026` (override via `DEMO_ADMIN_PASSWORD`)

5. **Run build & tests**:
   ```bash
   npm run build
   npm run test
   ```

6. **Seed MongoDB (when using live MongoDB)**:
   ```bash
   npm run seed
   ```

---

## Documentation

- [Architecture Guide](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

---

## Medical Disclaimer

Saathi AI Hub provides general educational healthcare information only. It does **not** diagnose diseases, prescribe medicines, or replace qualified medical professionals. In emergencies, immediately call **108 / 112** (India) or local emergency services.
