'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const { pool, closeDatabase } = require('./connection');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const LOCK_KEY_1 = 0x44414b49;
const LOCK_KEY_2 = 1;

function checksum(content) {
  return crypto
    .createHash('sha256')
    .update(content)
    .digest('hex');
}

async function runMigrations() {
  if (!pool) {
    throw new Error('DATABASE_URL is not configured.');
  }

  const client = await pool.connect();
  let lockAcquired = false;
  let releaseError;

  try {
    await client.query(
      'SELECT pg_advisory_lock($1, $2)',
      [LOCK_KEY_1, LOCK_KEY_2]
    );

    lockAcquired = true;

    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        filename VARCHAR(200) NOT NULL UNIQUE,
        checksum CHAR(64) NOT NULL,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await client.query('COMMIT');

    const files = fs.readdirSync(MIGRATIONS_DIR)
      .filter(file => /^\d{4}_[a-z0-9_]+\.sql$/.test(file))
      .sort();

    for (const filename of files) {
      const filePath = path.join(MIGRATIONS_DIR, filename);
      const content = fs.readFileSync(filePath, 'utf8');
      const fileChecksum = checksum(content);

      await client.query('BEGIN');

      try {
        const existing = await client.query(
          `SELECT checksum
           FROM schema_migrations
           WHERE filename = $1`,
          [filename]
        );

        if (existing.rowCount > 0) {
          const storedChecksum = existing.rows[0].checksum.trim();

          if (storedChecksum !== fileChecksum) {
            throw new Error(
              `Migration checksum mismatch: ${filename}`
            );
          }

          await client.query('COMMIT');
          console.log(`Already applied: ${filename}`);
          continue;
        }

        await client.query(content);

        await client.query(
          `INSERT INTO schema_migrations (filename, checksum)
           VALUES ($1, $2)`,
          [filename, fileChecksum]
        );

        await client.query('COMMIT');

        console.log(`Applied migration: ${filename}`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }

    console.log('Database migrations completed successfully.');
  } finally {
    if (lockAcquired) {
      try {
        await client.query(
          'SELECT pg_advisory_unlock($1, $2)',
          [LOCK_KEY_1, LOCK_KEY_2]
        );
      } catch (error) {
        releaseError = error;
      }
    }

    client.release(releaseError);
  }
}

if (require.main === module) {
  runMigrations()
    .catch(error => {
      console.error('Migration failed:', error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDatabase();
    });
}

module.exports = {
  checksum,
  runMigrations
};
