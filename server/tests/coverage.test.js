const test = require('node:test');
const assert = require('node:assert/strict');
const { coverage } = require('../services/coverage');

test('matches multi-word keywords as contiguous phrases', () => {
  const result = coverage(
    ['Power BI'],
    'Power systems and BI tools'
  );

  assert.deepEqual(result.matched, []);
  assert.deepEqual(result.missing, ['power bi']);
});

test('matches a valid multi-word keyword', () => {
  const result = coverage(['Power BI'], 'Experience with Power BI');

  assert.equal(result.score, 1);
});

test('matches keywords followed by punctuation', () => {
  const result = coverage(['Python', 'Node.js'], 'Python. Node.js.');

  assert.equal(result.score, 1);
});

test('supports programming languages and technical skills', () => {
  const result = coverage(
    ['C', 'C++', 'C#', 'CI/CD', 'Node.js'],
    'Skills: C, C++, C#, CI/CD, Node.js'
  );

  assert.equal(result.score, 1);
});

test('does not match partial or different skills', () => {
  const result = coverage(
    ['Java', 'C', 'SQL'],
    'JavaScript, C++, MySQL'
  );

  assert.equal(result.score, 0);
});

test('handles duplicate and case-insensitive keywords', () => {
  const result = coverage(
    ['Python', 'PYTHON', ' python '],
    'PYTHON'
  );

  assert.deepEqual(result.matched, ['python']);
  assert.equal(result.score, 1);
});

test('preserves the empty keyword behavior', () => {
  assert.deepEqual(coverage([], 'Python'), {
    score: 0,
    matched: [],
    missing: [],
  });
});