# Architecture Guide — Saathi AI Hub

## Structure

```
saathi-ai-hub/
├── client/                  # React 18 + Vite + TypeScript + Tailwind + Framer Motion
│   ├── src/
│   │   ├── components/
│   │   │   ├── brand/       # SaathiLogo.tsx, SaathiAIProcessing.tsx
│   │   │   ├── layout/      # Navbar.tsx, Footer.tsx, AppLayout.tsx
│   │   │   └── ui/          # Reusable design system primitives
│   │   ├── context/         # AuthContext, LanguageContext, ToastContext
│   │   ├── lib/             # Axios API client (refresh interceptor), utils
│   │   └── pages/           # Landing, Auth, Dashboard, Symptom, Medicine, Diet, etc.
├── server/                  # Node.js + Express + TypeScript + Mongoose + Gemini
│   ├── src/
│   │   ├── config/          # Zod-validated env.ts, MongoDB connector db.ts
│   │   ├── data/            # Clearly-labeled sample seed data
│   │   ├── middleware/      # JWT auth, RBAC, Zod validate, Multer upload, rate limiters
│   │   ├── models/          # 18 Mongoose schemas
│   │   ├── routes/          # auth, users, ai, healthcare, history, feedback, admin
│   │   ├── services/        # dataStore.ts, geminiService.ts
│   │   └── utils/           # errors, logger, tokens
└── docs/                    # Architecture, API, Deployment documentation
```

## Security & Privacy Highlights

- Password hashing via `bcryptjs`
- Short-lived JWT access tokens + rotated refresh tokens (SHA-256 hashed server-side)
- Helmet security headers, CORS allowlist, and tiered rate limiting (`generalLimiter`, `authLimiter`, `aiLimiter`)
- Strict image upload validation (MIME type + 5 MB cap, memory buffer only)
- Server-side Gemini API execution (keys never exposed to client)
- Emergency red-flag detection prior to AI generation
