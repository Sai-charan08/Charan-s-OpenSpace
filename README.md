# Charan's OpenSpace

Charan's OpenSpace is a production-style collaborative project and task management platform. It includes JWT authentication, role-based access, MongoDB relationships, project CRUD, task assignment, Kanban task movement, analytics, team management, profile settings, polished responsive UI, dark mode, and toast notifications.

All application records are stored in MongoDB through the Express API. Authentication users, hashed passwords, projects, tasks, comments, profile updates, activity logs, team membership, and analytics source data are Mongo-backed. The browser stores only the JWT/session user snapshot and theme preference so protected routes can persist between refreshes.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, React Router, Axios, Recharts, hello-pangea DnD
- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: JWT, bcrypt password hashing, protected routes, Admin/Member middleware

## Folder Structure

```text
Open Space/
  backend/
    src/config/        MongoDB connection
    src/controllers/   Route business logic
    src/middleware/    Auth, RBAC, validation, errors
    src/models/        User, Project, Task, Comment, Activity schemas
    src/routes/        REST API modules
    src/utils/         Token helpers and seed script
  frontend/
    src/api/           Axios client
    src/components/    Shell, cards, modal, protected route
    src/context/       Auth and theme state
    src/hooks/         API data hook
    src/pages/         Dashboard, projects, tasks, team, profile, auth
    src/styles/        Tailwind and custom design system CSS
```

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create backend environment:

```bash
cp backend/.env.example backend/.env
```

3. Set `MONGO_URI` in `backend/.env` if your local MongoDB URL is different.

4. Clear the local database so the app starts empty:

```bash
npm run seed
```

5. Start both apps:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`. Backend runs at `http://localhost:5000`.

Create your first account from the signup screen. Choose `Admin` for the first user so you can create projects, assign tasks, and manage members.

The frontend expects the API and MongoDB to be running for application data. If MongoDB is not connected, the UI will show loading/error states instead of silently writing local-only data.

## API Overview

Auth:

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

Projects:

- `GET /api/projects`
- `POST /api/projects` Admin only
- `GET /api/projects/:id`
- `PATCH /api/projects/:id` Admin only
- `DELETE /api/projects/:id` Admin only

Tasks:

- `GET /api/tasks`
- `POST /api/tasks` Admin only
- `PATCH /api/tasks/:id` Admin or assigned member
- `DELETE /api/tasks/:id` Admin only
- `GET /api/tasks/:id/comments`
- `POST /api/tasks/:id/comments`

Users and analytics:

- `GET /api/users`
- `PATCH /api/users/profile`
- `POST /api/users/projects/:projectId/members` Admin only
- `DELETE /api/users/projects/:projectId/members/:userId` Admin only
- `GET /api/analytics`

## Database Design

- `User` stores account identity, role, profile metadata, and indexed email.
- `Project` references owner and team members through `ObjectId`.
- `Task` references project, assignee, creator, and embeds task activity.
- `Comment` references task and author.
- `Activity` references actor plus optional project/task for an audit timeline.

Indexes are included for email, role, text search, status, priority, due dates, project ownership, and task assignment.

## Deployment

Frontend on Vercel or Netlify:

- Build command: `npm run build`
- Publish directory: `frontend/dist`
- Root/base directory: `frontend`
- Environment: `VITE_API_URL=https://your-api-host/api`

Backend on Render or Railway:

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `NODE_ENV=production`, `PORT`, `MONGO_URI`, `CLIENT_URL`

MongoDB Atlas:

- Create a free cluster.
- Add a database user.
- Allow your backend host IP or use provider-specific outbound IP settings.
- Copy the connection string into `MONGO_URI`.

## Production Notes

- Passwords are hashed with bcrypt before storage.
- JWT tokens are signed server-side and required for protected APIs.
- Admin and Member permissions are enforced by middleware and task ownership checks.
- Frontend routes persist login through local storage.
- The UI is responsive across desktop, tablet, and mobile with animated transitions and accessible control sizing.
