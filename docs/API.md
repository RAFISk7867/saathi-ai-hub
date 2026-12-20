# REST API Reference — Saathi AI Hub

Base URL: `http://localhost:5000/api`

## Health
- `GET /health` — Service status, `databaseMode`, `geminiConfigured`

## Auth
- `POST /auth/register` — Register new user account
- `POST /auth/login` — Authenticate and receive JWT + refresh token
- `POST /auth/refresh` — Rotate refresh token and issue new access token
- `POST /auth/logout` — Revoke refresh token and clear cookies
- `POST /auth/verify-email` — Email verification endpoint
- `POST /auth/forgot-password` — Prepare reset token (enumeration-safe)
- `POST /auth/reset-password` — Update password with valid reset token
- `GET /auth/me` — Current authenticated user

## Users (Protected)
- `GET /users/profile` / `PUT /users/profile`
- `GET /users/preferences` / `PUT /users/preferences`
- `GET /users/notifications` / `POST /users/notifications/read-all`
- `GET /users/export` — Export personal account & saved data as JSON
- `DELETE /users/account` — Permanently delete account and user records

## AI (Rate Limited)
- `POST /ai/symptom-assessment`
- `POST /ai/medicine-identification` (`multipart/form-data` image or `medicineName`)
- `POST /ai/diet-plan`
- `POST /ai/chat`
- `POST /ai/wellness-guidance`

## Healthcare Directory & Content
- `GET /healthcare/resources` (`?q=&state=&district=&city=&type=&specialty=`)
- `GET /healthcare/resources/:id`
- `GET /healthcare/programs`
- `GET /healthcare/campaigns` (`?q=&state=&city=&eventType=&specialty=&date=`)
- `GET /healthcare/campaigns/:id`
- `GET /healthcare/wellness-articles` (`?q=&category=`)

## Personal History & Bookmarks (Protected)
- `GET /history` / `GET /history/:id` / `DELETE /history/:id`
- `GET /saved-resources` / `POST /saved-resources` / `DELETE /saved-resources/:id`
- `GET /diet-plans` / `POST /diet-plans` / `DELETE /diet-plans/:id`
- `GET /conversations` / `DELETE /conversations/:id`

## Feedback
- `POST /feedback`
- `GET /feedback` (Admin only)

## Admin (Protected — `role: admin`)
- `GET /admin/dashboard`
- `GET /admin/users`
- `POST /admin/resources` / `PUT /admin/resources/:id` / `DELETE /admin/resources/:id`
- `POST /admin/campaigns` / `PUT /admin/campaigns/:id` / `DELETE /admin/campaigns/:id`
- `GET /admin/audit-logs`
