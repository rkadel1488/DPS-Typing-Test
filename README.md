# DPS Typing Championship

Inter-House Typing Competition web app for DPS Biratnagar. Built as a lean
end-to-end MVP: auth → student registration → competition creation → live
typing test → server-verified scoring → leaderboard/house scoreboard →
certificates.

## Stack

- **Backend:** Node.js + Express + MongoDB (Mongoose) + JWT
- **Frontend:** React (Vite) + Tailwind CSS + Chart.js
- **Certificates:** Generated on-demand as PDF (pdfkit)

## Project structure

```
dps-typing-championship/
├── backend/
│   ├── models/         User, Passage, Competition, Result
│   ├── routes/         auth, students, passages, competitions, results, certificates
│   ├── middleware/      JWT auth + role guard
│   ├── utils/scoring.js   Core WPM/accuracy/ranking calculation (server-side, tamper-proof)
│   ├── seed.js           Sample admin/teacher/student/passage data
│   └── server.js
└── frontend/
    └── src/
        ├── pages/        Login, StudentDashboard, TypingTest, Leaderboard, AdminDashboard
        ├── components/   Timer, HouseBadge
        └── context/      AuthContext
```

## Local setup

### Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI and JWT_SECRET
npm install
npm run seed              # creates sample admin/teacher/students + passages
npm run dev                # starts on :5000
```

Seeded logins (password for all: `password123`):
- Admin: `admin@dps.edu.np`
- Teacher: `teacher@dps.edu.np`
- Students: `DPS1001`, `DPS1002`

### Frontend

```bash
cd frontend
npm install
npm run dev                # starts on :5173
```

Create a `.env` in `frontend/` if your API isn't on localhost:5000:

```
VITE_API_URL=https://your-api-domain/api
```

## Deploying on your Coolify VPS

Since you're already running `dps-crm` and `moviex` on the Contabo VPS via
Coolify, the pattern here is the same:

1. Push this repo to GitHub (e.g. `rkadel1488/dps-typing-championship`).
2. In Coolify, create two services from the repo:
   - **Backend**: Node app, build command `npm install`, start command `npm start`, expose port `5000`. Set env vars from `.env.example` (use a MongoDB instance — either a Coolify-managed MongoDB service or your existing Mongo/Atlas).
   - **Frontend**: Static/Vite build — build command `npm install && npm run build`, serve the `dist/` folder (Coolify's static site or Nginx service). Set `VITE_API_URL` to your backend's public URL at build time.
3. Point a subdomain at each, e.g. `typing-api.dsb.com.np` and `typing.dpsbiratnagar.edu.np`.
4. Update `CLIENT_URL` in the backend env to the frontend's domain (for CORS).

## What's intentionally NOT built yet (v2 candidates)

- Fine-grained admin vs teacher permission splitting (currently both share most write access)
- Tab-switch detection is a `visibilitychange` listener — good enough as a
  deterrent, not forensic-grade. True lockdown would need a proctoring
  browser extension, which is a much bigger project.
- Excel/CSV export (PDF certificates + raw data via API for now)
- Practice mode, daily challenge, badges, Hall of Fame
- Offline mode / auto-backup automation
- Speed-over-time graph per attempt (data exists in `Result.typedText`, just
  needs a keystroke-timeline capture on the frontend to actually plot it)

## Suggested rollout

1. Seed a few passages per level and run the flow once yourself as a "student."
2. Pilot with one class/house to confirm timing, scoring, and the leaderboard
   feel right.
3. Layer in certificates and the fuller admin dashboard once the core loop is
   solid.
