import express from 'express';
import logger from './middleware/logger.js';
import componentsRouter from './routes/components.js';

const app = express();

app.use(express.json());
app.use(logger);
app.use(express.static('../client'));
app.use('/api/components', componentsRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message });
});

export default app;