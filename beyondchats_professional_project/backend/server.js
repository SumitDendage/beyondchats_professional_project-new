
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('articles.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    content TEXT,
    version TEXT
  )`);
});

app.get('/articles', (req, res) => {
  db.all("SELECT * FROM articles", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

app.post('/articles', (req, res) => {
  const { title, content, version } = req.body;
  db.run(
    "INSERT INTO articles (title, content, version) VALUES (?, ?, ?)",
    [title, content, version || 'original'],
    function(err) {
      if (err) return res.status(500).json(err);
      res.json({ id: this.lastID });
    }
  );
});

app.listen(4000, () =>
  console.log("Backend running on http://localhost:4000")
);
