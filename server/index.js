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

// Routes
app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Brain Dots API running'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`[BrainDots API] Server listening on port ${PORT}`);
});
