'use strict';

// Creates the schema and loads the seed data in one step for local runs.
// Equivalent to running db/schema.sql then db/seed.sql in the MySQL client.
// Run with: npm run db:setup

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  const schema = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  const seed = fs.readFileSync(path.join(__dirname, '..', 'db', 'seed.sql'), 'utf8');

  console.log('Creating database schema...');
  await connection.query(schema);

  console.log('Loading seed data...');
  await connection.query(seed);

  console.log('Database setup complete.');
  await connection.end();
}

run().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});
