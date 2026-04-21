import YahooFinance from 'yahoo-finance2';
import config from '../config/index.js';

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// In-memory cache
const cache = new Map();

function getCached(key, ttl) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < ttl) {
    return entry.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

export async function searchStocks(query) {
  const cacheKey = `search:${query}`;
  const cached = getCached(cacheKey, config.cache.searchTTL);
  if (cached) return cached;

  const result = await yahooFinance.search(query);
  const stocks = (result.quotes || [])
    .filter((q) => q.quoteType === 'EQUITY')
    .map((q) => ({
      symbol: q.symbol,
      name: q.shortname || q.longname || q.symbol,
      exchange: q.exchange,
      type: q.quoteType,
    }));

  setCache(cacheKey, stocks);
  return stocks;
}

export async function getQuote(symbol) {
  const cacheKey = `quote:${symbol}`;
  const cached = getCached(cacheKey, config.cache.quoteTTL);
  if (cached) return cached;

  const quote = await yahooFinance.quote(symbol);
  const data = {
    symbol: quote.symbol,
    name: quote.shortName || quote.longName || quote.symbol,
    price: quote.regularMarketPrice,
    change: quote.regularMarketChange,
    changePercent: quote.regularMarketChangePercent,
    volume: quote.regularMarketVolume,
    avgVolume: quote.averageDailyVolume3Month,
    marketCap: quote.marketCap,
    pe: quote.trailingPE,
    eps: quote.epsTrailingTwelveMonths,
    high52: quote.fiftyTwoWeekHigh,
    low52: quote.fiftyTwoWeekLow,
    dayHigh: quote.regularMarketDayHigh,
    dayLow: quote.regularMarketDayLow,
    open: quote.regularMarketOpen,
    prevClose: quote.regularMarketPreviousClose,
    exchange: quote.fullExchangeName,
    currency: quote.currency,
    marketState: quote.marketState,
  };

  setCache(cacheKey, data);
  return data;
}

export async function getHistory(symbol, range = '6mo', interval = '1d') {
  const cacheKey = `history:${symbol}:${range}:${interval}`;
  const cached = getCached(cacheKey, config.cache.historyTTL);
  if (cached) return cached;

  const rangeMap = {
    '1mo': { months: 1 },
    '3mo': { months: 3 },
    '6mo': { months: 6 },
    '1y': { years: 1 },
    '5y': { years: 5 },
  };

  const period = rangeMap[range] || rangeMap['6mo'];
  const now = new Date();
  const start = new Date(now);
  if (period.months) start.setMonth(start.getMonth() - period.months);
  if (period.years) start.setFullYear(start.getFullYear() - period.years);

  const result = await yahooFinance.chart(symbol, {
    period1: start.toISOString().split('T')[0],
    period2: now.toISOString().split('T')[0],
    interval,
  });

  const data = (result.quotes || []).map((q) => ({
    date: q.date,
    open: q.open,
    high: q.high,
    low: q.low,
    close: q.close,
    volume: q.volume,
  })).filter((q) => q.close !== null);

  setCache(cacheKey, data);
  return data;
}

export async function getProfile(symbol) {
  const cacheKey = `profile:${symbol}`;
  const cached = getCached(cacheKey, config.cache.profileTTL);
  if (cached) return cached;

  const result = await yahooFinance.quoteSummary(symbol, {
    modules: ['assetProfile', 'summaryDetail'],
  });

  const profile = result.assetProfile || {};
  const summary = result.summaryDetail || {};
  const data = {
    sector: profile.sector,
    industry: profile.industry,
    description: profile.longBusinessSummary,
    employees: profile.fullTimeEmployees,
    website: profile.website,
    dividendYield: summary.dividendYield,
    beta: summary.beta,
  };

  setCache(cacheKey, data);
  return data;
}

export async function getQuotes(symbols) {
  return Promise.all(symbols.map((s) => getQuote(s).catch(() => null)));
}
