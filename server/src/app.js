import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import logger from './middleware/logger.js';
import componentsRouter from './routes/components.js';
import exchangeRateRouter from './routes/exchangeRate.js';

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientDirectory = path.resolve(currentDirectory, '../../client');

app.use(logger);
app.use(express.json());
app.use(express.static(clientDirectory));
app.use('/api/components', componentsRouter);
app.use('/api/exchange-rate', exchangeRateRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON in request body.' });
  }
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.'
  });
});

export default app;
