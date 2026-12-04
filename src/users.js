const bcrypt = require('bcryptjs');
const db = require('./db.js');

function createUser(username, password, role = 'user') {
  const passwordHash = bcrypt.hashSync(password, 10);

  const stmt = db.prepare(
    'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)'
  );
  const result = stmt.run(username, passwordHash, role);

  return { id: result.lastInsertRowid, username, role };
}

function findUserByUsername(username) {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  return stmt.get(username);
}

function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compareSync(plainPassword, passwordHash);
}

module.exports = { createUser, findUserByUsername, verifyPassword };
