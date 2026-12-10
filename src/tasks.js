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

async function getTaskById(taskId) {
  const result = await db.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
  return result.rows[0];
}

async function updateTask(taskId, { title, status }) {
  const result = await db.query(
    `UPDATE tasks
     SET title = COALESCE($1, title),
         status = COALESCE($2, status)
     WHERE id = $3
     RETURNING *`,
    [title ?? null, status ?? null, taskId]
  );
  return result.rows[0];
}

async function deleteTask(taskId) {
  await db.query('DELETE FROM tasks WHERE id = $1', [taskId]);
}

module.exports = { createTask, getTasksByProject, getTaskById, updateTask, deleteTask };