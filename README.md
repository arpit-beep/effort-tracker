# Effort Tracker

A mobile-first full-stack app for recording daily effort and reflecting on progress.

## Features

- Today dashboard with category counts
- Entry form with date, time spent, notes, and browser speech recognition
- Day-wise and week-wise insights
- Searchable, filterable history
- Excel export

## Setup

1. Make sure Node.js, npm, and MongoDB are installed.

2. Install dependencies:

   ```bash
   npm run install:all
   ```

3. Create `server/.env` from `server/.env.example` and set your MongoDB connection string.

4. Start the frontend and backend:

   ```bash
   npm run dev
   ```

The React app runs at `http://localhost:5173` and the API runs at `http://localhost:5001`.

## Deploy to Vercel

The project includes a Vercel Function entry point and routing configuration.

1. Push the project to a Git repository and import it into Vercel.
2. Keep the Vercel project Root Directory set to the repository root.
3. Add `MONGODB_URI` in Vercel Project Settings → Environment Variables.
4. Ensure MongoDB Atlas allows connections from the deployed backend.
5. Deploy, then verify `/api/health` on the generated Vercel URL.

The Vite frontend and Express API are served from the same Vercel domain.

## API

- `POST /api/efforts` creates an effort
- `GET /api/efforts` lists efforts and supports `category`, `search`, `startDate`, and `endDate` query parameters
- `GET /api/efforts/today` returns today's efforts and summary
- `GET /api/efforts/insights` returns day, week, month, and year summaries for a date range
- `GET /api/efforts/export` downloads an Excel file
- `PUT /api/efforts/:id` updates an effort
- `DELETE /api/efforts/:id` deletes an effort
