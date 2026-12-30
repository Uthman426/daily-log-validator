#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const { validateJson } = require('./validator');

/** Exit codes: 0 = valid, 1 = invalid entry, 2 = usage or file error. */
function main(args) {
  if (args.length !== 1) {
    console.error('Usage: node src/cli.js <path-to-entry.json>');
    return 2;
  }

  let text;
  try {
    text = fs.readFileSync(args[0], 'utf8');
  } catch (error) {
    console.error(`Cannot read "${args[0]}" (${error.code}).`);
    return 2;
  }

  const { valid, errors } = validateJson(text);
  if (valid) {
    console.log('VALID: the log entry passed all checks.');
    return 0;
  }

  console.error('INVALID:');
  errors.forEach((message) => console.error(`  - ${message}`));
  return 1;
}

process.exitCode = main(process.argv.slice(2));
