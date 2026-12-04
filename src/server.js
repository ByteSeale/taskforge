require('dotenv').config();
const app = require('./app.js');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`TaskForge API listening on http://localhost:${PORT}`);
});
