# Insight-Rental

A simple car rental web application with a React frontend and an Express backend.

## Project structure
- `client/` — React + Vite frontend
- `server/` — Express backend (MySQL used via `mysql2`)
- `uploads/` — uploaded files (images)

## Prerequisites
- Node.js (v16+ recommended)
- npm
- MySQL server (or adjust DB config in `server/config/db.js`)

## Setup
1. Open two terminals.

Server
```bash
cd server
npm install
# development (auto-restart)
npm run server
# or run production start
npm start
```

Client
```bash
cd client
npm install
npm run dev
```

## Environment variables
Create a `.env` file in `server/` with at least:

- `PORT` — server port (e.g. `5000`)
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — MySQL connection values
- `JWT_SECRET` — secret for signing JWTs

Adjust additional variables if your `server/config/db.js` expects different names.

## Available scripts

Server (`server/package.json`)
- `npm run server` — start server with `nodemon` (development)
- `npm start` — run `node server.js`

Client (`client/package.json`)
- `npm run dev` — start Vite dev server
- `npm run build` — build for production
- `npm run preview` — preview production build

## Notes
- The backend uses `multer` for uploads and `mysql2` for database access. Check `server/middleware/upload.js` and `server/config/db.js`.
- The frontend uses `react`, `react-router-dom`, `leaflet` for maps, and TailwindCSS utilities.

## Troubleshooting
- If the client can't reach the API, confirm the server `PORT` and update API base URL in `client/src/utils/api.js`.

## License
This project has no specified license.

