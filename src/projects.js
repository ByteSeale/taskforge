const db = require('./db.js');

async function createProject(name, ownerId) {
  const result = await db.query(
    'INSERT INTO projects (name, owner_id) VALUES ($1, $2) RETURNING *',
    [name, ownerId]
  );
  return result.rows[0];
}

async function getProjectsByOwner(ownerId) {
  const result = await db.query(
    'SELECT * FROM projects WHERE owner_id = $1 ORDER BY id',
    [ownerId]
  );
  return result.rows;
}

async function getProjectById(id) {
  const result = await db.query('SELECT * FROM projects WHERE id = $1', [id]);
  return result.rows[0];
}

module.exports = { createProject, getProjectsByOwner, getProjectById };