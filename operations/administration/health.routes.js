'use strict';

const express = require('express');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'DAKIRA API',
    status: 'operational',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
