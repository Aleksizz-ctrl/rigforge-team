import { Router } from 'express';
import { getExchangeRate } from '../controllers/exchangeRate.js';

const router = Router();

router.get('/', getExchangeRate);

export default router;
