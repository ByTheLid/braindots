import express from 'express';
import cors from 'cors';
import { initDB } from './database.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database before setting up routes
let db;
initDB().then(database => {
  db = database;
  console.log('[BrainDots API] Database ready for queries.');
}).catch(err => {
  console.error('[BrainDots API] Database initialization failed:', err);
});

// --- Routes ---

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', message: 'Brain Dots API running' });
});

// GET /api/levels
app.get('/api/levels', async (req, res) => {
  try {
    const levels = await db.all('SELECT * FROM levels');
    res.json(levels);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/levels
app.post('/api/levels', async (req, res) => {
  const { name, level_data } = req.body;
  if (!name || !level_data) {
    return res.status(400).json({ error: 'name and level_data are required' });
  }
  try {
    const result = await db.run(
      'INSERT INTO levels (name, level_data) VALUES (?, ?)',
      [name, level_data]
    );
    res.status(201).json({ id: result.lastID, name, level_data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/levels/:id
app.put('/api/levels/:id', async (req, res) => {
  const { id } = req.params;
  const { name, level_data } = req.body;
  if (!name || !level_data) {
    return res.status(400).json({ error: 'name and level_data are required' });
  }
  try {
    await db.run(
      'UPDATE levels SET name = ?, level_data = ? WHERE id = ?',
      [name, level_data, id]
    );
    res.json({ id: parseInt(id), name, level_data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/levels/:id
app.delete('/api/levels/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.run('DELETE FROM levels WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`[BrainDots API] Server listening on port ${PORT}`);
});
