require('dotenv').config();
const app = require('./app.js');
const { initDb } = require('./db.js');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await initDb();
    console.log('Database ready');

    app.listen(PORT, () => {
      console.log(`TaskForge API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start TaskForge API:', err.message);
    process.exit(1);
  }
}

start();