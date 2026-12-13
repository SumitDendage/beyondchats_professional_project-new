const test = require('node:test');
const assert = require('node:assert');
const { keywords, optimise } = require('../lib/seo');

test('keywords ignores stop words and ranks by frequency', () => {
  assert.deepStrictEqual(keywords('the chatbot and the chatbot answer support support support', 2), ['support', 'chatbot']);
});

test('optimise builds an updated version linked to its source', () => {
  const out = optimise({ id: 7, title: 'Live chat', content: 'Live chat helps sales. Chat answers questions fast. Visitors convert.' });
  assert.strictEqual(out.version, 'updated');
  assert.strictEqual(out.sourceId, 7);
  assert.match(out.title, /^Live chat \| /);
  assert.match(out.content, /Meta description/);
  assert.match(out.content, /## References/);
});
