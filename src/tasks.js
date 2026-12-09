const db = require('./db.js');

async function createTask(projectId, title, createdBy) {
  const result = await db.query(
    'INSERT INTO tasks (project_id, title, created_by) VALUES ($1, $2, $3) RETURNING *',
    [projectId, title, createdBy]
  );
  return result.rows[0];
}

async function getTasksByProject(projectId) {
  const result = await db.query(
    'SELECT * FROM tasks WHERE project_id = $1 ORDER BY id',
    [projectId]
  );
  return result.rows;
}

async function updateTaskStatus(taskId, status) {
  const result = await db.query(
    'UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',
    [status, taskId]
  );
  return result.rows[0];
}

async function getTaskById(taskId) {
  const result = await db.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
  return result.rows[0];
}

module.exports = { createTask, getTasksByProject, updateTaskStatus, getTaskById };