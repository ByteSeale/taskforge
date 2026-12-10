# TaskForge API

REST API behind [TaskForge](https://github.com/ByteSeale/taskforge-web), a full-stack project and task manager.

**Live demo:** https://taskforge.brittany-m-seale.workers.dev (log in as `demo` / `demo1234`)
**API base URL:** https://taskforge-api-gmcp.onrender.com

> Hosted on a free tier that sleeps when idle, so the first request after a quiet period can take up to a minute.

## Tech

- Node.js and Express 5
- PostgreSQL (Neon) with the `pg` driver and parameterized queries
- JWT access tokens (15 minutes) and refresh tokens (7 days)
- bcrypt password hashing
- express-validator for input checks
- CORS restricted to allowed origins

## Endpoints

All `/projects` and `/tasks` routes need an `Authorization: Bearer <accessToken>` header. Every route checks that the logged-in user owns the project or task, and returns `403` otherwise.

| Method | Route | Description |
|---|---|---|
| `POST` | `/auth/signup` | Create an account |
| `POST` | `/auth/login` | Log in; returns an access token and a refresh token |
| `POST` | `/auth/refresh` | Trade a refresh token for a new access token |
| `GET` | `/projects` | List your projects |
| `POST` | `/projects` | Create a project |
| `PATCH` | `/projects/:projectId` | Rename a project |
| `DELETE` | `/projects/:projectId` | Delete a project and its tasks |
| `GET` | `/projects/:projectId/tasks` | List a project's tasks |
| `POST` | `/projects/:projectId/tasks` | Add a task |
| `PATCH` | `/tasks/:taskId` | Change a task's title, status (`todo`, `in-progress`, `done`) or both |
| `DELETE` | `/tasks/:taskId` | Delete a task |

Usernames are case-insensitive; passwords are case-sensitive.

## Running it locally

You'll need Node.js 22+ and a Postgres database (a free [Neon](https://neon.tech) project works).

```bash
git clone https://github.com/ByteSeale/taskforge.git
cd taskforge
npm install
```

Create a `.env` file:

```
PORT=3000
JWT_SECRET=<long random string>
JWT_REFRESH_SECRET=<a different long random string>
DATABASE_URL_POOLED=<your Postgres connection string>
CORS_ORIGINS=http://localhost:5173
```

Generate each secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then start it:

```bash
npm start
```

The tables are created automatically on startup.

## Project history

TaskForge started as an Express API on SQLite. It was later migrated to Postgres for deployment, converting all queries to async/await. During that work, two authorization bugs were found and fixed: listing and updating tasks didn't check who owned the project. Those routes now return `403` for other users' data.

## License

[MIT](LICENSE) © 2026 ByteSeale