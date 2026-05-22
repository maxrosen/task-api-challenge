const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());

// GET /tasks — list all tasks, optional ?completed=true|false filter
app.get('/tasks', (req, res) => {
  const { completed } = req.query;
  if (completed !== undefined) {
    const rows = db
      .prepare('SELECT * FROM tasks WHERE completed = ?')
      .all(completed);
    return res.json(rows);
  }
  const rows = db.prepare('SELECT * FROM tasks').all();
  res.json(rows);
});

// GET /tasks/:id — get a single task
app.get('/tasks/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  res.json(row);
});

// POST /tasks — create a new task
app.post('/tasks', (req, res) => {
  const { title, description } = req.body;
  const result = db
    .prepare('INSERT INTO tasks (title, description) VALUES (?, ?)')
    .run(title, description ?? null);
  const newTask = db
    .prepare('SELECT * FROM tasks WHERE id = ?')
    .get(result.lastInsertRowid);
  res.status(201).json(newTask);
});

// PATCH /tasks/:id — update fields on a task
app.patch('/tasks/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM tasks WHERE id = ?')
    .get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  const { title, description, completed } = req.body;
  const updated = {
    title: title ?? existing.title,
    description: description ?? existing.description,
    completed: completed ?? existing.completed,
  };
  db.prepare(
    'UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?'
  ).run(
    updated.title,
    updated.description,
    updated.completed ? 1 : 0,
    req.params.id
  );
  const row = db
    .prepare('SELECT * FROM tasks WHERE id = ?')
    .get(req.params.id);
  res.json(row);
});

// DELETE /tasks/:id — delete a task
app.delete('/tasks/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM tasks WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0)
    return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
