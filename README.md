# TaskFlow – Week 4 MERN Capstone

A responsive project-management dashboard built with MongoDB, Express, React and Node.js.

## Features
- JWT registration/login; bcrypt password hashing
- Protected dashboard and task API
- Create, edit, list and update tasks
- Kanban columns (To do, In progress, Done) with drag-and-drop
- Priority filtering and task search
- Admin-only task deletion (promote a test account by setting its MongoDB `role` to `admin`)
- Responsive UI and deployment instructions

## Requirements
Node.js 18+, npm, MongoDB Atlas or local MongoDB.

## Run locally
1. Backend: `cd server && npm install`
2. Copy `server/.env.example` to `server/.env`; set `MONGO_URI` and a long random `JWT_SECRET`.
3. Run backend: `npm run dev` (port 5000).
4. In a second terminal: `cd client && npm install`
5. Copy `client/.env.example` to `client/.env` if using a non-default API URL.
6. Run frontend: `npm run dev` (normally http://localhost:5173).

Never commit `.env` or expose database credentials in frontend code.

## API
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id` (admin only)

## Deployment
- Create a MongoDB Atlas database and use its connection string as backend `MONGO_URI`.
- Deploy `server` to Render. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` and `PORT`.
- Deploy `client` to Vercel. Set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`.
- Set Render `CLIENT_URL` to the deployed Vercel URL.

## Test checklist
Register/login; create tasks; drag between columns; refresh to confirm persistence; search/filter; log out and verify dashboard protection; verify member cannot delete; promote a test user to admin and test deletion.

Educational starter project. Add rate limiting, refresh tokens, email verification, audit logs and automated tests before production use.
