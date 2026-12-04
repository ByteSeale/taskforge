const express = require('express');
const { body, validationResult } = require('express-validator');
const { createUser, findUserByUsername, verifyPassword } = require('./users.js');
const { generateAccessToken, generateRefreshToken } = require('./tokens.js');
const { requireAuth } = require('./middleware/auth.js');
const { createProject, getProjectsByOwner, getProjectById } = require('./projects.js');
const { createTask, getTasksByProject, updateTaskStatus, getTaskById } = require('./tasks.js');


const app = express();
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
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    const existing = findUserByUsername(username);
    if (existing) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    const user = createUser(username, password);
    res.status(201).json({ message: 'User created', user });
  }
);

app.post(
  '/auth/login',
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    const user = findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const passwordMatches = verifyPassword(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.json({ accessToken, refreshToken });
  }
);

app.post('/projects', requireAuth, (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }
  const project = createProject(name, req.user.id);
  res.status(201).json(project);
});
app.get('/projects', requireAuth, (req, res) => {
  const projects = getProjectsByOwner(req.user.id);
  res.json(projects);
});

app.post('/projects/:projectId/tasks', requireAuth, (req, res) => {
  const { projectId } = req.params;
  const { title } = req.body;

  const project = getProjectById(projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  if (project.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'You do not own this project' });
  }
  if (!title) {
    return res.status(400).json({ error: 'Task title is required' });
  }

  const task = createTask(projectId, title, req.user.id);
  res.status(201).json(task);
});

app.get('/projects/:projectId/tasks', requireAuth, (req, res) => {
  const { projectId } = req.params;
  const tasks = getTasksByProject(projectId);
  res.json(tasks);
});

app.patch('/tasks/:taskId', requireAuth, (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  const validStatuses = ['todo', 'in-progress', 'done'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  const task = getTaskById(taskId);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const updated = updateTaskStatus(taskId, status);
  res.json(updated);
});


module.exports = app;
