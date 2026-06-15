# Decision Maker QA Helper

A full-stack local web app for Decision Maker List QA. Enter only a person's name, then generate a structured QA result card with DM type, company size, discrepancy notes, source links, and copy-ready Google Sheets output.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Styling: plain CSS
- Data storage: none for now
- API keys: environment variables for Gemini API integration

## Project Structure

```text
dm-qa-helper/
  client/
    src/
      App.jsx
      components/
        SearchForm.jsx
        ResultsCard.jsx
        DiscrepancyNote.jsx
      utils/
        classifyDmType.js
        classifyCompanySize.js
        generateDiscrepancy.js
      styles.css
  functions/
    api/
      analyze.js
      health.js
  server/
    index.js
    package.json
  wrangler.toml
  README.md
```

## Install

Install frontend dependencies:

```bash
cd dm-qa-helper/client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

## Run Locally

Start the backend:

```bash
cd dm-qa-helper/server
npm start
```

The API runs on `http://localhost:4000`.

Start the frontend in a second terminal:

```bash
cd dm-qa-helper/client
npm run dev
```

Vite will show a local URL, usually `http://localhost:5173`.

## Deploy To Cloudflare Pages

This project is ready for Cloudflare Pages. The React frontend is deployed as static assets and the API routes run through Pages Functions.

Cloudflare Pages settings:

```text
Framework preset: None
Build command: npm run build
Build output directory: client/dist
Root directory: dm-qa-helper
Functions directory: functions
```

Add these Cloudflare Pages environment variables:

```text
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash
```

Do not commit `.env`. Local secrets are ignored by git.

You can also deploy from this folder with Wrangler after logging in:

```bash
npm run deploy
```

## Environment Variables

No API key is required for the local fallback. To use Gemini research, create `server/.env`:

```text
PORT=4000
GEMINI_API_KEY=your_new_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash
```

Get the key from Google AI Studio. The backend keeps the key server-side and calls the Gemini `generateContent` API with Google Search grounding enabled.

For Cloudflare, add the same variables in the Pages project settings instead of using `.env`.

## How To Use

1. Open the frontend URL.
2. Enter the person's first and last name.
3. Click `Research DM`.
4. Review the result card.
5. Use the copy buttons:
   - `Copy Main Sheet Row` copies a tab-separated row for Google Sheets.
   - `Copy Discrepancy Note` copies the generated QA note.
   - `Copy Source Summary` copies the source links.

## Backend Endpoints

### GET `/api/health`

Returns backend health status.

### POST `/api/analyze`

Accepts the form payload and returns a structured result with:

- Name
- Corrected spelling
- Current role
- Current company/organization
- Party
- State
- District
- DM Type
- County if local
- Company size if non-political
- Non-US flag
- Discrepancy status
- Suggested replacement DM
- Short discrepancy note
- Source links

## Future Improvements

- Add optional client-side confidence labels for fields returned by Grok.
- Add a review/edit step before copying rows to Google Sheets.
- Add editable result fields before copying to Google Sheets.
- Add saved QA history with a database.
