# Task Management System

A full-stack task management web application written in TypeScript, with a Node.js + Express backend and Next.js frontend. Uses PostgreSQL via Prisma ORM, deployed on Railway (backend) and Vercel (frontend). Features JWT authentication with refresh token rotation, full CRUD task management, and a responsive UI built for both desktop and mobile.

**Live Demo:** https://task-management-system-one-beryl.vercel.app
<br>
<br>

Dashboard Demo <br>

<img width="1919" height="932" alt="image" src="https://github.com/user-attachments/assets/0523f32d-a79c-4a2c-8ad6-fc6c78c31717" />

## Features

**Authentication**
- Register and login with email, username, and password
- JWT access tokens (15 min) for protecting API routes
- Refresh tokens (7 days, httpOnly cookie) for seamless session persistence
- Refresh token rotation — old token invalidated on every refresh
- Passwords hashed with bcrypt before storage
- Session restored automatically on page reload via refresh token cookie

**Task Management**
- Create, read, update, and delete tasks
- Toggle task completion status
- Filter tasks by status (all / pending / completed)
- Search tasks by title with debounced input
- Paginated task list (10 per page)
- Progress bar showing overall completion percentage
- Real-time stats: total, pending, and completed counts

**Technical**
- Input validation on both frontend (Zod + React Hook Form) and backend (Zod)
- Proper HTTP status codes (400, 401, 403, 404, 409, 500)
- Axios interceptor auto-refreshes expired access tokens transparently
- Toast notifications for all user-facing operations
- Fully responsive — works on mobile and desktop


## System Architecture

> Next.js frontend communicates with the Express API over HTTPS, using short-lived JWT access tokens for protected routes and a long-lived httpOnly refresh token cookie for session persistence. Prisma manages all database operations against a Railway-hosted PostgreSQL instance. 
<br>

<img width="1541" height="833" alt="image" src="https://github.com/user-attachments/assets/895031f8-3410-4ff4-8a32-3f8e6573f444" />

## Local Development

### Prerequisites

- Node.js 18+
- Docker (for local PostgreSQL)
- Git

### 1. Clone and install

```bash
git clone https://github.com/adrxkn/task-management-system.git
cd task-management-system

cd backend && npm install
cd ../frontend && npm install
```

### 2. Start local database

```bash
docker run --name taskflow-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=taskflow \
  -e POSTGRES_HOST_AUTH_METHOD=trust \
  -p 5432:5432 \
  -d postgres
```

### 3. Configure environment variables

Create `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskflow"
JWT_ACCESS_SECRET="your-access-secret-here"
JWT_REFRESH_SECRET="your-refresh-secret-here"
PORT=5000
NODE_ENV="development"
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 4. Run migrations and start

```bash
# backend
cd backend
npx prisma migrate dev
npm run dev

# frontend (new terminal)
cd frontend
npm run dev
```

Frontend runs on `http://localhost:3000`, backend on `http://localhost:5000`.