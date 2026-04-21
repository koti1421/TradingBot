import express from 'express';
import { searchStocks, getQuote, getHistory, getProfile } from '../services/yahooFinance.js';

const router = express.Router();

router.get('/search', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const results = await searchStocks(q);
    res.json(results);
  } catch (err) {
    next(err);
  }
});

router.get('/quote/:symbol', async (req, res, next) => {
  try {
    const quote = await getQuote(req.params.symbol.toUpperCase());
    res.json(quote);
  } catch (err) {
    next(err);
  }
});

router.get('/history/:symbol', async (req, res, next) => {
  try {
    const { range = '6mo', interval = '1d' } = req.query;
    const data = await getHistory(req.params.symbol.toUpperCase(), range, interval);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/profile/:symbol', async (req, res, next) => {
  try {
    const profile = await getProfile(req.params.symbol.toUpperCase());
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

export default router;
