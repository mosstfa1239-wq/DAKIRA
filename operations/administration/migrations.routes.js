'use strict';

const crypto = require('node:crypto');
const express = require('express');

const config = require('../../foundations/shared/config');
const { runMigrations } = require('../../foundations/database/migrate');

const router = express.Router();

function validMigrationSecret(req) {
  const expected = config.MIGRATION_SECRET;

  if (!expected) return false;

  const authorization = req.get('authorization') || '';
  const prefix = 'Bearer ';

  if (!authorization.startsWith(prefix)) return false;

  const supplied = authorization.slice(prefix.length);

  if (Buffer.byteLength(supplied) !== Buffer.byteLength(expected)) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(supplied),
    Buffer.from(expected)
  );
}

router.post('/migrations/run', async (req, res) => {
  res.set('Cache-Control', 'no-store');

  if (!config.MIGRATION_SECRET || !validMigrationSecret(req)) {
    return res.status(404).json({
      success: false,
      error: 'NOT_FOUND'
    });
  }

  try {
    await runMigrations();

    return res.status(200).json({
      success: true,
      service: 'DAKIRA database migrations',
      status: 'completed'
    });
  } catch (error) {
    console.error('Protected migration execution failed:', error.message);

    return res.status(503).json({
      success: false,
      service: 'DAKIRA database migrations',
      status: 'failed',
      error: 'MIGRATION_FAILED'
    });
  }
});

module.exports = router;
