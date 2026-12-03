'use strict';

const { Pool } = require('pg');
const config = require('../shared/config');

let pool = null;

if (config.DATABASE_URL) {
  pool = new Pool({
    connectionString: config.DATABASE_URL,
    ssl: {
      rejectUnauthorized: true
    },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  });

  pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL pool error:', error.message);
  });
}

async function checkDatabase() {
  if (!pool) {
    const error = new Error('DATABASE_NOT_CONFIGURED');
    error.code = 'DATABASE_NOT_CONFIGURED';
    throw error;
  }

  const result = await pool.query(
    'SELECT current_database() AS database, NOW() AS server_time'
  );

  return result.rows[0];
}

async function closeDatabase() {
  if (pool) {
    await pool.end();
  }
}

module.exports = {
  pool,
  checkDatabase,
  closeDatabase
};
