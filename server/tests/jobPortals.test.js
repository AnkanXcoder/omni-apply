const test = require('node:test');
const assert = require('node:assert/strict');
const { searchPublicPortals } = require('../services/jobPortals');

test('both portal requests receive a timeout signal', async (t) => {
  const signals = [];

  t.mock.method(globalThis, 'fetch', async (url, options) => {
    signals.push(options.signal);

    return {
      ok: true,
      json: async () => ({ jobs: [], data: [] }),
    };
  });

  await searchPublicPortals('developer');

  assert.equal(signals.length, 2);

  for (const signal of signals) {
    assert.ok(signal instanceof AbortSignal);
  }
});

test('preserves results when one portal times out', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.includes('remotive.com')) {
      throw new DOMException('Request timed out', 'TimeoutError');
    }

    return {
      ok: true,
      json: async () => ({
        data: [
          {
            title: 'Java Developer',
            company_name: 'Example Company',
            url: 'https://example.com/job/1',
            description: 'Java development',
          },
        ],
      }),
    };
  });

  const results = await searchPublicPortals('Java');

  assert.equal(results.length, 1);
  assert.equal(results[0].source, 'Arbeitnow');
  assert.equal(results[0].title, 'Java Developer');
});

test('returns an empty list when both portals time out', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new DOMException('Request timed out', 'TimeoutError');
  });

  const results = await searchPublicPortals();

  assert.deepEqual(results, []);
});