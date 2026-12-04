# TaskForge

A REST API for managing projects and tasks, built with Node.js and Express. Features JWT-based authentication, password hashing, and ownership-based access control.

## Features

- User signup/login with bcrypt password hashing
- JWT access tokens (15-minute expiry) and refresh tokens (7-day expiry)
- Create and list projects (scoped to the logged-in user)
- Create, list, and update tasks within a project
- Ownership checks - users can only manage their own projects and tasks
- Input validation on all routes via express-validator
- Automated test suite (Jest + Supertest)

## Tech Stack

- Node.js / Express
- node:sqlite (built-in SQLite, no native build dependencies)
- bcryptjs for password hashing
- jsonwebtoken for JWT auth
- express-validator for input validation
- Jest + Supertest for testing

## Setup

1. Clone the repo and install dependencies: npm install
2. Create a .env file in the project root with PORT, JWT_SECRET, and JWT_REFRESH_SECRET.
   Generate secrets with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
3. Start the server: node src/server.js

## Running Tests

npx jest

## API Endpoints

- GET / - Health check, no auth required
- POST /auth/signup - Create a new user, no auth required
- POST /auth/login - Log in, returns access and refresh tokens, no auth required
- POST /projects - Create a project, auth required
- GET /projects - List your projects, auth required
- POST /projects/:projectId/tasks - Create a task in a project you own, auth required
- GET /projects/:projectId/tasks - List tasks in a project, auth required
- PATCH /tasks/:taskId - Update a task's status (todo, in-progress, done), auth required

Protected routes require an Authorization header in the format: Bearer [REDACTED]

## Possible Improvements

- Delete and archive endpoints for projects and tasks
- Role-based access (admin vs regular user)
- Refresh token rotation endpoint
- Pagination on list endpoints
