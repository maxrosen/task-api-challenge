const Database = require('better-sqlite3');

const db = new Database(':memory:');

db.exec(`
  CREATE TABLE tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const seed = db.prepare(
  'INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)'
);
seed.run('Buy groceries', 'Milk, eggs, bread', 0);
seed.run('Walk the dog', null, 1);
seed.run('Finish homework', 'Math chapter 5', 0);
seed.run('Call mom', null, 1);
seed.run('Read a book', '30 pages of the new novel', 0);

module.exports = db;
