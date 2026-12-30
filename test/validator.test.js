'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { isValidDate, validateEntry, validateJson } = require('../src/validator');

const goodEntry = {
  date: '2026-12-29',
  activity: 'Drafted the sample inventory screen',
  nextStep: 'Add tests for the search box',
};

test('accepts a complete entry', () => {
  assert.deepEqual(validateEntry(goodEntry), { valid: true, errors: [] });
});

test('accepts a leap day in a leap year', () => {
  assert.equal(isValidDate('2028-02-29'), true);
});

test('rejects impossible and badly formatted dates', () => {
  const bad = ['2027-02-29', '2026-04-31', '2026-13-01', '2026-00-10',
    '0000-01-01', '29/12/2026', '2026-1-5', ' 2026-12-29', 20261229];
  for (const value of bad) {
    assert.equal(isValidDate(value), false, `expected rejection: ${value}`);
  }
});

test('rejects empty or whitespace-only text fields', () => {
  const result = validateEntry({ ...goodEntry, activity: '', nextStep: ' \n\t ' });
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 2);
});

test('reports every missing field in an empty object', () => {
  assert.equal(validateEntry({}).errors.length, 3);
});

test('rejects non-text field values', () => {
  const result = validateEntry({ ...goodEntry, activity: 42, nextStep: ['x'] });
  assert.equal(result.errors.length, 2);
});

test('rejects empty input', () => {
  assert.deepEqual(validateJson('  \n').errors, ['Input is empty.']);
});

test('rejects malformed JSON without throwing', () => {
  assert.deepEqual(validateJson('{"date": ').errors, ['Input is not valid JSON.']);
});

test('rejects JSON that is not an object', () => {
  for (const text of ['null', '[]', '"hello"', '7']) {
    assert.equal(validateJson(text).valid, false, text);
  }
});

test('accepts a file that starts with a byte-order mark', () => {
  assert.equal(validateJson('\uFEFF' + JSON.stringify(goodEntry)).valid, true);
});

test('command line returns the documented exit codes', () => {
  const root = path.join(__dirname, '..');
  const run = (...args) =>
    spawnSync(process.execPath, ['src/cli.js', ...args], { cwd: root }).status;

  assert.equal(run('examples/valid.json'), 0);
  assert.equal(run('examples/invalid.json'), 1);
  assert.equal(run('examples/malformed.json'), 1);
  assert.equal(run('examples/missing.json'), 2);
  assert.equal(run(), 2);
});
