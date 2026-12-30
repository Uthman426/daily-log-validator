'use strict';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True only for a real calendar date written as YYYY-MM-DD. */
function isValidDate(value) {
  if (typeof value !== 'string') return false;
  const match = DATE_PATTERN.exec(value);
  if (!match) return false;

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);

  // Impossible dates roll over (30 Feb becomes 2 Mar), so compare the parts.
  return (
    year > 0 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isNonEmptyText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validates a parsed log entry and reports every problem at once.
 * @param {unknown} entry
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateEntry(entry) {
  if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
    return { valid: false, errors: ['Entry must be a JSON object.'] };
  }

  const errors = [];
  if (!isValidDate(entry.date)) {
    errors.push('date: must be a real date in YYYY-MM-DD format.');
  }
  if (!isNonEmptyText(entry.activity)) {
    errors.push('activity: must be non-empty text.');
  }
  if (!isNonEmptyText(entry.nextStep)) {
    errors.push('nextStep: must be non-empty text.');
  }

  return { valid: errors.length === 0, errors };
}

/** Parses raw file contents, then validates them. Never throws on bad input. */
function validateJson(text) {
  // Some Windows editors add a byte-order mark that JSON.parse rejects.
  const clean = text.replace(/^\uFEFF/, '');
  if (clean.trim() === '') {
    return { valid: false, errors: ['Input is empty.'] };
  }

  let entry;
  try {
    entry = JSON.parse(clean);
  } catch {
    return { valid: false, errors: ['Input is not valid JSON.'] };
  }
  return validateEntry(entry);
}

module.exports = { isValidDate, validateEntry, validateJson };
