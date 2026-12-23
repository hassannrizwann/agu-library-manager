# Shelfmark • Library Book Manager

[Live catalog](https://agu-library-manager.vercel.app) · [Books API](https://agu-library-manager-production.up.railway.app/api/books) · [Health](https://agu-library-manager-production.up.railway.app/health)

React and Vite call a separate Express API. Only the API connects to PostgreSQL. The shared demo has open write access. Use sample data only.

## Run locally

Use Node.js 24 with npm. From the project root, open two terminals.

1. Run `cd backend`, then `npm ci`. For a local demo run `npm run preview`. It uses PGlite in .preview and reads the development port from .env.example.
2. In the other terminal run `cd frontend`, `npm ci`, then `npm run dev`. Open http://localhost:5173. The development API is http://localhost:5000.

## Run with Supabase

Run backend/sql/schema.sql once in the SQL editor. Copy backend/.env.example to backend/.env, set DATABASE_URL to the SSL pooler URI and set CORS_ORIGIN to your frontend origin. Use a database role with books CRUD, sequence usage and a matching row security policy. Stop the preview before running `npm run dev` in backend. Keep credentials out of Git.

## Test and deploy

Issue sets a 14-day loan. Click the borrower line or Edit to record a nickname and due date. Existing undated loans remain undated until edited. Overdue means a due date earlier than today in the viewer's local calendar. Returning clears the loan. Borrower names stay in this browser's local storage and are excluded from REST requests and CSV exports. Avoid real personal information on shared devices. Stars and theme also persist locally. Export CSV downloads the current filtered and sorted catalog.

On an existing database, run the two ADD COLUMN clauses in backend/sql/schema.sql before deploying the API. No existing rows need to be replaced.

Import tests/Shelfmark.postman_collection.json into Postman and run in order. The default base targets the live API. The collection creates and removes a temporary record. Alternatively run `npx newman run tests/Shelfmark.postman_collection.json` from the root.

Railway uses /backend, npm start, PORT, DATABASE_URL and CORS_ORIGIN. Vercel uses frontend, Vite, npm run build and dist. Set VITE_API_URL to the Railway origin and redeploy after changes. Never place DATABASE_URL in Vite.
