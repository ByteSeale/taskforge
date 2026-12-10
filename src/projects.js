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

async function renameProject(id, name) {
  const result = await db.query(
    'UPDATE projects SET name = $1 WHERE id = $2 RETURNING *',
    [name, id]
  );
  return result.rows[0];
}

async function deleteProject(id) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM tasks WHERE project_id = $1', [id]);
    await client.query('DELETE FROM projects WHERE id = $1', [id]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { createProject, getProjectsByOwner, getProjectById, renameProject, deleteProject };