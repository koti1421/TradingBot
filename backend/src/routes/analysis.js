import express from 'express';
import { getAllIndicators } from '../services/technicalAnalysis.js';
import { getTrendAnalysis } from '../services/trendAnalysis.js';

const router = express.Router();

router.get('/technical/:symbol', async (req, res, next) => {
  try {
    const { range = '1y' } = req.query;
    const data = await getAllIndicators(req.params.symbol.toUpperCase(), range);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/trend/:symbol', async (req, res, next) => {
  try {
    const data = await getTrendAnalysis(req.params.symbol.toUpperCase());
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
