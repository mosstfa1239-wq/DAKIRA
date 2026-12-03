'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../../app');

test('Migration endpoint stays hidden without a secret', async () => {
  const response = await request(app)
    .post('/api/internal/migrations/run');

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.error, 'NOT_FOUND');
});
