# GeoAssist

GeoAssist is a full-stack geospatial application scaffold using Express, MongoDB, React, Vite, Tailwind CSS, and Leaflet.

## Requirements

- Node.js 20.19 or newer
- Docker Compose (or a local MongoDB instance)

## Getting started

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Start MongoDB with `docker compose up -d`.
3. In `backend/`, run `npm install` and `npm run dev`.
4. In a separate terminal, in `frontend/`, run `npm install` and `npm run dev`.
5. Open the Vite URL shown in the frontend terminal. The API health check is at `http://localhost:5000/api/health`.

The backend stores geospatial locations as GeoJSON Points with a MongoDB `2dsphere` index.
The User model normalizes email addresses, stores passwords as scrypt hashes, supports user, technician, and admin roles, and represents technician availability and location with `isAvailable` and an optional GeoJSON Point.
The shared root `.env` file is loaded by the backend and Vite frontend.

## Development

- Run backend tests with `npm test` from the `backend/` directory.
- Use two spaces, single quotes, and semicolons in JavaScript.
- Use PascalCase for React components and Mongoose models; use camelCase for functions and variables.
