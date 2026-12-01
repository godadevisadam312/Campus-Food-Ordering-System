'use strict';

require('dotenv').config();
const app = require('./app');
const db = require('./config/db');

const port = Number(process.env.PORT || 3000);

async function start() {
  await db.waitForDatabase();
  app.listen(port, () => {
    console.log(`CampusEats is running at http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
