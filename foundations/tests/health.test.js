'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../../app');

test('DAKIRA health endpoint returns operational status', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.service, 'DAKIRA API');
  assert.equal(response.body.status, 'operational');
  assert.ok(response.body.timestamp);
});

test('Unknown API route returns a structured 404', async () => {
  const response = await request(app).get('/api/not-found');

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.error.code, 'NOT_FOUND');
});

test('Database health endpoint reports missing configuration safely', async () => {
  const response = await request(app).get('/api/database/health');

  assert.equal(response.status, 503);
  assert.equal(response.body.success, false);
  assert.equal(response.body.service, 'DAKIRA PostgreSQL');
  assert.equal(response.body.status, 'not_configured');
  assert.equal(response.body.error, 'DATABASE_NOT_CONFIGURED');
});
