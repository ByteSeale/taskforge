const db = require('./db.js');

function createTask(projectId, title, createdBy) {
  const stmt = db.prepare(
    'INSERT INTO tasks (project_id, title, created_by) VALUES (?, ?, ?)'
  );
  const result = stmt.run(projectId, title, createdBy);
  return { id: result.lastInsertRowid, project_id: projectId, title, status: 'todo', created_by: createdBy };
}

function getTasksByProject(projectId) {
  const stmt = db.prepare('SELECT * FROM tasks WHERE project_id = ?');
  return stmt.all(projectId);
}

function updateTaskStatus(taskId, status) {
  const stmt = db.prepare('UPDATE tasks SET status = ? WHERE id = ?');
  stmt.run(status, taskId);
  return getTaskById(taskId);
}

function getTaskById(taskId) {
  const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  return stmt.get(taskId);
}

module.exports = { createTask, getTasksByProject, updateTaskStatus, getTaskById };
