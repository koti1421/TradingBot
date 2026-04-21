import { getAllIndicators } from './technicalAnalysis.js';

function scoreSMA(indicators, price) {
  const { sma20, sma50, sma200 } = indicators.sma;
  let score = 0;

  if (sma20 && price > sma20) score += 30;
  else if (sma20 && price < sma20) score -= 30;

  if (sma50 && price > sma50) score += 25;
  else if (sma50 && price < sma50) score -= 25;

  if (sma200 && price > sma200) score += 20;
  else if (sma200 && price < sma200) score -= 20;

  if (sma50 && sma200) {
    if (sma50 > sma200) score += 25;
    else score -= 25;
  }

  return Math.max(-100, Math.min(100, score));
}

function scoreRSI(indicators) {
  const rsi = indicators.rsi.value;
  if (rsi === null) return 0;

  if (rsi <= 30) return 80 + (30 - rsi) * (20 / 30);
  if (rsi >= 70) return -80 - (rsi - 70) * (20 / 30);
  return ((50 - rsi) / 20) * 60;
}

function scoreMACD(indicators) {
  const { line, signal, histogram } = indicators.macd;
  if (line === null || signal === null) return 0;

  let score = 0;
  if (line > signal) score += 50;
  else score -= 50;

  if (histogram > 0) score += 30;
  else score -= 30;

  if (line > 0) score += 20;
  else score -= 20;

  return Math.max(-100, Math.min(100, score));
}

function scoreBollinger(indicators, price) {
  const { upper, lower } = indicators.bollinger;
  if (!upper || !lower) return 0;

  const bandWidth = upper - lower;
  if (bandWidth === 0) return 0;

  const position = (price - lower) / bandWidth;

  if (position <= 0.1) return 80;
  if (position >= 0.9) return -80;
  return ((0.5 - position) / 0.5) * 60;
}

function scoreVolume(indicators) {
  const { volumeTrend } = indicators.volume;
  if (volumeTrend === 'increasing') return 30;
  if (volumeTrend === 'decreasing') return -20;
  return 0;
}

export async function generateSignal(symbol) {
  const data = await getAllIndicators(symbol);
  const price = data.currentPrice;
  const ind = data.indicators;

  const scores = {
    sma: { value: scoreSMA(ind, price), weight: 0.25 },
    rsi: { value: scoreRSI(ind), weight: 0.20 },
    macd: { value: scoreMACD(ind), weight: 0.25 },
    bollinger: { value: scoreBollinger(ind, price), weight: 0.15 },
    volume: { value: scoreVolume(ind), weight: 0.15 },
  };

  const composite = Object.values(scores).reduce(
    (sum, s) => sum + s.value * s.weight, 0
  );

  let signal;
  if (composite > 40) signal = 'BUY';
  else if (composite < -40) signal = 'SELL';
  else signal = 'HOLD';

  const confidence = Math.min(100, Math.round(Math.abs(composite)));

  return {
    symbol,
    price,
    signal,
    confidence,
    composite: +composite.toFixed(2),
    breakdown: Object.fromEntries(
      Object.entries(scores).map(([k, v]) => [k, { score: +v.value.toFixed(2), weight: v.weight }])
    ),
    indicators: {
      sma20: ind.sma.sma20 ? +ind.sma.sma20.toFixed(2) : null,
      sma50: ind.sma.sma50 ? +ind.sma.sma50.toFixed(2) : null,
      sma200: ind.sma.sma200 ? +ind.sma.sma200.toFixed(2) : null,
      rsi: ind.rsi.value ? +ind.rsi.value.toFixed(2) : null,
      rsiZone: ind.rsi.zone,
      macdLine: ind.macd.line ? +ind.macd.line.toFixed(4) : null,
      macdSignal: ind.macd.signal ? +ind.macd.signal.toFixed(4) : null,
      macdHistogram: ind.macd.histogram ? +ind.macd.histogram.toFixed(4) : null,
      bollingerUpper: ind.bollinger.upper ? +ind.bollinger.upper.toFixed(2) : null,
      bollingerLower: ind.bollinger.lower ? +ind.bollinger.lower.toFixed(2) : null,
      relativeVolume: ind.volume.relativeVolume,
    },
    timestamp: new Date().toISOString(),
  };
}
