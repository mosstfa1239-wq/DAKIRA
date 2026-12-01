'use strict';

const app = require('./app');
const config = require('./foundations/shared/config');

const server = app.listen(config.PORT, '0.0.0.0', () => {
  console.log(`DAKIRA API listening on port ${config.PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
});

function shutdown(signal) {
  console.log(`${signal} received. Closing DAKIRA server...`);

  server.close(error => {
    if (error) {
      console.error('Server shutdown failed:', error);
      process.exit(1);
    }

    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
