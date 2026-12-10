const bcrypt = require('bcryptjs');
const db = require('./db.js');

function normalizeUsername(username) {
  return username.trim().toLowerCase();
}

async function createUser(username, password, role = 'user') {
  const passwordHash = await bcrypt.hash(password, 10);

  const result = await db.query(
    'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id, username, role',
    [normalizeUsername(username), passwordHash, role]
  );
  return result.rows[0];
}

async function findUserByUsername(username) {
  const result = await db.query('SELECT * FROM users WHERE username = $1', [
    normalizeUsername(username),
  ]);
  return result.rows[0];
}

async function findUserById(id) {
  const result = await db.query('SELECT id, username, role FROM users WHERE id = $1', [id]);
  return result.rows[0];
}

async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

module.exports = { createUser, findUserByUsername, findUserById, verifyPassword };