<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# GrahaGanita

## Live App

[Open GrahaGanita](https://grahaganita.vercel.app)

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/3a6ab2f0-a37c-4c8c-beb9-a527588d1160

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Vercel

The Vercel configuration serves the Vite single-page app and routes `/api/*` requests through the Express API. Configure these environment variables in the Vercel project before using the associated features:

- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, and `SQL_DB_NAME` for PostgreSQL-backed accounts and saved data
- `FIREBASE_SERVICE_ACCOUNT_JSON` for Firebase Admin token verification
- `GEMINI_API_KEY` for AI explanations
- `VITE_GOOGLE_MAPS_API_KEY` for map search and location services

Set credentials in Vercel's environment-variable settings; do not commit them to the repository.
