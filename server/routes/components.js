import { Router } from 'express';
import {
  getAllComponents,
  getComponentById,
  createComponent,
  updateComponent,
  deleteComponent
} from '../models/components.js';
import validateId from '../middleware/validateId.js';
import validateComponent from '../middleware/validateComponent.js';

const router = Router();

// GET /api/components?search=ryzen&category=cpu
router.get('/', (req, res) => {
  const { search = '', category = '' } = req.query;
  if (typeof search !== 'string' || typeof category !== 'string') {
    return res.status(400).json({
      message: 'Search and category query parameters must be strings.'
    });
  }
  res.json(getAllComponents({ search, category }));
});

// POST /api/components
router.post('/', validateComponent, (req, res) => {
  res.status(201).json(createComponent(req.validatedComponent));
});

// GET /api/components/:id
router.get('/:id', validateId, (req, res) => {
  const component = getComponentById(req.componentId);
  if (!component) return res.status(404).json({ message: 'Component not found.' });
  res.json(component);
});

// PUT /api/components/:id
router.put('/:id', validateId, validateComponent, (req, res) => {
  const component = updateComponent(req.componentId, req.validatedComponent);
  if (!component) return res.status(404).json({ message: 'Component not found.' });
  res.json(component);
});

// DELETE /api/components/:id
router.delete('/:id', validateId, (req, res) => {
  if (!deleteComponent(req.componentId)) {
    return res.status(404).json({ message: 'Component not found.' });
  }
  res.status(204).end();
});

export default router;
