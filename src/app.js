const express = require('express');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
const { createUser, findUserByUsername, findUserById, verifyPassword } = require('./users.js');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('./tokens.js');
const { requireAuth } = require('./middleware/auth.js');
const { createProject, getProjectsByOwner, getProjectById } = require('./projects.js');
const { createTask, getTasksByProject, updateTaskStatus, getTaskById } = require('./tasks.js');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',');
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'TaskForge API is running' });
});

app.post(
  '/auth/signup',
  [
    body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    const existing = await findUserByUsername(username);
    if (existing) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    const user = await createUser(username, password);
    res.status(201).json({ message: 'User created', user });
  }
);

app.post(
  '/auth/login',
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const passwordMatches = await verifyPassword(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.json({ accessToken, refreshToken });
  }
);

app.post(
  '/auth/refresh',
  [body('refreshToken').notEmpty().withMessage('Refresh token is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let payload;
    try {
      payload = verifyRefreshToken(req.body.refreshToken);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const user = await findUserById(payload.id);
    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    res.json({ accessToken: generateAccessToken(user) });
  }
);

app.post('/projects', requireAuth, async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }
  const project = await createProject(name, req.user.id);
  res.status(201).json(project);
});

app.get('/projects', requireAuth, async (req, res) => {
  const projects = await getProjectsByOwner(req.user.id);
  res.json(projects);
});

app.post('/projects/:projectId/tasks', requireAuth, async (req, res) => {
  const { projectId } = req.params;
  const { title } = req.body;

  const project = await getProjectById(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'You do not own this project' });
  }
  if (!title) {
    return res.status(400).json({ error: 'Task title is required' });
  }

  const task = await createTask(projectId, title, req.user.id);
  res.status(201).json(task);
});

app.get('/projects/:projectId/tasks', requireAuth, async (req, res) => {
  const { projectId } = req.params;

  const project = await getProjectById(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'You do not own this project' });
  }

  const tasks = await getTasksByProject(projectId);
  res.json(tasks);
});

app.patch('/tasks/:taskId', requireAuth, async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  const validStatuses = ['todo', 'in-progress', 'done'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  const task = await getTaskById(taskId);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const project = await getProjectById(task.project_id);
  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'You do not own this task' });
  }

  const updated = await updateTaskStatus(taskId, status);
  res.json(updated);
});

module.exports = app;