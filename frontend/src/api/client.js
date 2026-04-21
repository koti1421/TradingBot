import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  timeout: 30000,
});

export const fetchStockSearch = (q) => api.get(`/stocks/search?q=${q}`).then((r) => r.data);
export const fetchQuote = (symbol) => api.get(`/stocks/quote/${symbol}`).then((r) => r.data);
export const fetchHistory = (symbol, range = '6mo', interval = '1d') =>
  api.get(`/stocks/history/${symbol}?range=${range}&interval=${interval}`).then((r) => r.data);
export const fetchProfile = (symbol) => api.get(`/stocks/profile/${symbol}`).then((r) => r.data);
export const fetchTechnical = (symbol, range = '1y') =>
  api.get(`/analysis/technical/${symbol}?range=${range}`).then((r) => r.data);
export const fetchTrend = (symbol) => api.get(`/analysis/trend/${symbol}`).then((r) => r.data);
export const fetchSignal = (symbol) => api.get(`/signals/${symbol}`).then((r) => r.data);
export const fetchRecommendation = (symbol) => api.get(`/signals/recommendation/${symbol}`).then((r) => r.data);
export const fetchWatchlist = () => api.get('/watchlist').then((r) => r.data);
export const addToWatchlist = (symbol) => api.post('/watchlist', { symbol }).then((r) => r.data);
export const removeFromWatchlist = (symbol) => api.delete(`/watchlist/${symbol}`).then((r) => r.data);
export const fetchWatchlistSignals = () => api.get('/watchlist/signals').then((r) => r.data);

export default api;
