import app from './app.js';
import pool from './db.js';

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Проверяем подключение к базе
    await pool.query('SELECT 1');

    console.log('PostgreSQL connected');

    app.listen(PORT, () => {
      console.log(`RigForge server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('PostgreSQL connection failed:', error);
    process.exit(1);
  }
}

startServer();
