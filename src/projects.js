const db = require('./db.js');

function createProject(name, ownerId) {
  const stmt = db.prepare('INSERT INTO projects (name, owner_id) VALUES (?, ?)');
  const result = stmt.run(name, ownerId);
  return { id: result.lastInsertRowid, name, owner_id: ownerId };
}

function getProjectsByOwner(ownerId) {
  const stmt = db.prepare('SELECT * FROM projects WHERE owner_id = ?');
  return stmt.all(ownerId);
}

function getProjectById(id) {
  const stmt = db.prepare('SELECT * FROM projects WHERE id = ?');
  return stmt.get(id);
}

module.exports = { createProject, getProjectsByOwner, getProjectById };
