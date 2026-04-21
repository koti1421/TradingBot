import express from 'express';
import { generateSignal } from '../services/signalGenerator.js';
import { getRecommendation } from '../services/botRecommendation.js';

const router = express.Router();

router.get('/recommendation/:symbol', async (req, res, next) => {
  try {
    const data = await getRecommendation(req.params.symbol.toUpperCase());
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/:symbol', async (req, res, next) => {
  try {
    const signal = await generateSignal(req.params.symbol.toUpperCase());
    res.json(signal);
  } catch (err) {
    next(err);
  }
});

export default router;
