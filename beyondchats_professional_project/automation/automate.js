// Phase 2 as a CLI job: read every article from the API, create an
// SEO-optimised version of each original that has none yet, and publish it back.
//   API_URL=http://localhost:4000 node automate.js
const axios = require('axios');
const { optimise } = require('../lib/seo');

const API_URL = (process.env.API_URL || 'http://localhost:4000').replace(/\/$/, '');

async function automate() {
  const { data: articles } = await axios.get(`${API_URL}/articles`);
  const done = new Set(articles.filter((a) => a.version === 'updated').map((a) => a.sourceId));
  const pending = articles.filter((a) => a.version === 'original' && !done.has(a.id));

  for (const article of pending) {
    await axios.post(`${API_URL}/articles`, optimise(article));
    console.log(`Optimised #${article.id}: ${article.title}`);
  }
  console.log(`Automation completed: ${pending.length} article(s) optimised.`);
}

automate().catch((err) => {
  console.error('Automation failed:', err.message);
  process.exit(1);
});
