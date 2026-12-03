'use strict';

const express = require('express');
const { checkDatabase } = require('../../foundations/database/connection');

const router = express.Router();

router.get('/database/health', async (req, res) => {
  try {
    const result = await checkDatabase();

    return res.status(200).json({
      success: true,
      service: 'DAKIRA PostgreSQL',
      status: 'connected',
      database: result.database,
      timestamp: result.server_time
    });
  } catch (error) {
    const notConfigured = error.code === 'DATABASE_NOT_CONFIGURED';

    console.error(
      'Database health check failed:',
      notConfigured ? 'DATABASE_URL is not configured' : error.message
    );

    return res.status(503).json({
      success: false,
      service: 'DAKIRA PostgreSQL',
      status: notConfigured ? 'not_configured' : 'unavailable',
      error: notConfigured
        ? 'DATABASE_NOT_CONFIGURED'
        : 'DATABASE_CONNECTION_FAILED'
    });
  }
});

module.exports = router;
