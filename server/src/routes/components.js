import { Router } from 'express';
import {
  listComponents,
  getComponent,
  createComponent,
  updateComponent,
  deleteComponent
} from '../controllers/components.js';
import validateId from '../middleware/validateId.js';
import validateComponent from '../middleware/validateComponent.js';

const router = Router();

router.get('/', listComponents);
router.get('/:id', validateId, getComponent);
router.post('/', validateComponent, createComponent);
router.put('/:id', validateId, validateComponent, updateComponent);
router.delete('/:id', validateId, deleteComponent);

export default router;
