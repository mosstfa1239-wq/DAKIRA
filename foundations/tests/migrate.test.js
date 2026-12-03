'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { checksum } = require('../database/migrate');

test('Migration checksum is a stable SHA-256 hash', () => {
  const first = checksum('DAKIRA migration test');
  const second = checksum('DAKIRA migration test');

  assert.equal(first, second);
  assert.match(first, /^[a-f0-9]{64}$/);
});

test('Migration checksum changes when content changes', () => {
  const first = checksum('CREATE TABLE example (id UUID);');
  const second = checksum('CREATE TABLE example (id TEXT);');

  assert.notEqual(first, second);
});
