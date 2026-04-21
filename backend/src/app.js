import express from 'express';
import cors from 'cors';

import stocksRouter from './routes/stocks.js';
import analysisRouter from './routes/analysis.js';
import signalsRouter from './routes/signals.js';
import watchlistRouter from './routes/watchlist.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/stocks', stocksRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/signals', signalsRouter);
app.use('/api/watchlist', watchlistRouter);

app.use(errorHandler);

export default app;
