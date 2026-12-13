// Phase 1: articles REST API backed by SQLite.
// The same routes are served at /articles and /api/articles so the frontend
// works unchanged against this server or the hosted serverless API.
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const { optimise } = require('../lib/seo');

const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));

const db = new sqlite3.Database(process.env.DB_PATH || path.join(__dirname, 'articles.db'));
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT 'original',
    sourceId INTEGER,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
});

const all = (sql, params = []) => new Promise((ok, fail) => db.all(sql, params, (e, rows) => (e ? fail(e) : ok(rows))));
const run = (sql, params = []) => new Promise((ok, fail) => db.run(sql, params, function (e) { e ? fail(e) : ok(this); }));

const router = express.Router();

router.get('/articles', async (req, res, next) => {
  try { res.json(await all('SELECT * FROM articles ORDER BY id')); } catch (e) { next(e); }
});

router.post('/articles', async (req, res, next) => {
  const title = String(req.body.title || '').trim();
  const content = String(req.body.content || '').trim();
  const version = req.body.version === 'updated' ? 'updated' : 'original';
  if (!title || !content) return res.status(400).json({ error: 'Title and content are required.' });
  try {
    const r = await run('INSERT INTO articles (title, content, version, sourceId) VALUES (?, ?, ?, ?)',
      [title, content, version, req.body.sourceId || null]);
    res.status(201).json({ id: r.lastID });
  } catch (e) { next(e); }
});

// Phase 2 as an endpoint: optimise every original article that has no updated version yet.
router.post('/automate', async (req, res, next) => {
  try {
    const pending = await all(`SELECT * FROM articles a WHERE version = 'original'
      AND NOT EXISTS (SELECT 1 FROM articles u WHERE u.sourceId = a.id)`);
    for (const article of pending) {
      const o = optimise(article);
      await run('INSERT INTO articles (title, content, version, sourceId) VALUES (?, ?, ?, ?)', [o.title, o.content, o.version, o.sourceId]);
    }
    res.json({ created: pending.length });
  } catch (e) { next(e); }
});

app.use('/', router);
app.use('/api', router);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
