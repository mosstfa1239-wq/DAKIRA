'use strict';

const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const config = require('./foundations/shared/config');
const healthRoutes = require('./operations/administration/health.routes');
const databaseRoutes = require('./operations/administration/database.routes');
const migrationRoutes = require('./operations/administration/migrations.routes');

const app = express();

app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    if (!origin || config.corsOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

app.use('/api', healthRoutes);
app.use('/api', databaseRoutes);
app.use('/api/internal', migrationRoutes);

app.use(express.static(path.join(__dirname, 'public'), {
  index: false
}));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'المسار المطلوب غير موجود'
    }
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.message === 'Origin not allowed' ? 403 : 500;

  if (status === 500) {
    console.error('Unhandled request error:', err.message);
  }

  res.status(status).json({
    success: false,
    error: {
      code: status === 403 ? 'ORIGIN_NOT_ALLOWED' : 'INTERNAL_ERROR',
      message: status === 403
        ? 'هذا المصدر غير مسموح له'
        : 'حدث خطأ داخلي في الخادم'
    }
  });
});

module.exports = app;
