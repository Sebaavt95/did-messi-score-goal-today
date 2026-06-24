# Project Plan — Did Messi score a goal today?

## Phase 1 — Monorepo scaffold

- [x] 1. Create root `package.json` with `workspaces: ["frontend", "backend"]`
- [x] 2. Create root `.gitignore`
- [x] 3. Create `README.md` with empty structure

## Phase 2 — Database

- [x] 4. Write full SQL for `matches` table (with indexes)
- [x] 5. Write full SQL for `goals` table (with foreign key)
- [x] 6. Document how to run the SQL in Supabase

## Phase 3 — Backend (Hono)

- [x] 7. Initialize `backend/package.json` with dependencies (hono, @supabase/supabase-js, zod)
- [x] 8. Create folder structure (`src/routes`, `src/services`, `src/db`, `src/validators`, `src/middleware`, `src/utils`)
- [x] 9. Create `backend/src/app.js` and `backend/src/server.js`
- [x] 10. Create Supabase client at `backend/src/db/supabase.js`
- [x] 11. Implement `GET /api/health`
- [x] 12. Implement `GET /api/today`
- [x] 13. Implement `GET /api/calendar?year=YYYY`
- [x] 14. Implement `GET /api/stats`
- [x] 15. Add centralized error handling middleware
- [x] 16. Add Zod validation on all endpoints
- [x] 17. Create `backend/.env.example`

## Phase 4 — Import script

- [x] 18. Create `backend/scripts/importMessiData.js` (scrape messistats.com)
- [x] 19. Implement transformation and idempotent upsert into Supabase
- [x] 20. Add `npm run import-data` script to `backend/package.json`

## Phase 5 — Frontend (React + Vite)

- [x] 21. Initialize `frontend/package.json` with dependencies (react, vite, react-router-dom, @tanstack/react-query, react-day-picker)
- [x] 22. Create `frontend/vite.config.js` with backend proxy
- [x] 23. Create folder structure (`src/api`, `src/components`, `src/pages`, `src/hooks`, `src/services`, `src/router`)
- [x] 24. Create API client in `frontend/src/api/`
- [x] 25. Implement home page (today's date + goals of the day)
- [x] 26. Implement calendar component with React Day Picker
- [x] 27. Integrate TanStack Query for data fetching
- [x] 28. Highlight days with goals in the calendar

## Phase 6 — Quality and delivery

- [ ] 29. Complete `README.md` with installation, development, and deployment instructions
- [ ] 30. Verify `npm install` from root installs everything
- [ ] 31. Verify a single command starts both frontend and backend
