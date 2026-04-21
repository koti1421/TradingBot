import express from 'express';
import config from '../config/index.js';
import { getQuote } from '../services/yahooFinance.js';
import { generateSignal } from '../services/signalGenerator.js';

const router = express.Router();

let watchlist = [...config.defaultWatchlist];

router.get('/', (req, res) => {
  res.json({ symbols: watchlist });
});

router.post('/', (req, res) => {
  const { symbol } = req.body;
  if (!symbol) return res.status(400).json({ error: 'Symbol required' });
  const upper = symbol.toUpperCase();
  if (!watchlist.includes(upper)) {
    watchlist.push(upper);
  }
  res.json({ symbols: watchlist });
});

router.delete('/:symbol', (req, res) => {
  const upper = req.params.symbol.toUpperCase();
  watchlist = watchlist.filter((s) => s !== upper);
  res.json({ symbols: watchlist });
});

router.get('/signals', async (req, res, next) => {
  try {
    const signals = await Promise.all(
      watchlist.map(async (symbol) => {
        try {
          const [quote, signal] = await Promise.all([
            getQuote(symbol),
            generateSignal(symbol),
          ]);
          return { ...quote, ...signal };
        } catch {
          return { symbol, error: 'Failed to fetch data' };
        }
      })
    );
    res.json(signals);
  } catch (err) {
    next(err);
  }
});

export default router;
