import { generateSignal } from './signalGenerator.js';
import { getTrendAnalysis } from './trendAnalysis.js';

function buildSummary(signal, trend, sr) {
  const { symbol } = signal;
  const dir = trend.trend.direction;
  const strength = trend.trend.strength;
  const rsi = signal.indicators.rsi;
  const macdHist = signal.indicators.macdHistogram;
  const price = signal.price;

  const parts = [];

  if (dir === 'uptrend') {
    parts.push(`${symbol} shows ${strength > 70 ? 'a strong' : 'an'} uptrend with ${trend.trend.crossover === 'golden_cross' ? 'a golden cross pattern' : 'moving averages aligned bullishly'}.`);
  } else if (dir === 'downtrend') {
    parts.push(`${symbol} is in ${strength > 70 ? 'a strong' : 'a'} downtrend with ${trend.trend.crossover === 'death_cross' ? 'a death cross pattern' : 'moving averages aligned bearishly'}.`);
  } else {
    parts.push(`${symbol} is trading sideways with no clear directional trend.`);
  }

  if (rsi !== null) {
    if (rsi < 30) parts.push(`RSI at ${rsi.toFixed(1)} indicates oversold conditions, suggesting potential upside.`);
    else if (rsi > 70) parts.push(`RSI at ${rsi.toFixed(1)} indicates overbought conditions, suggesting caution.`);
    else if (rsi > 50) parts.push(`RSI at ${rsi.toFixed(1)} shows moderate bullish momentum.`);
    else parts.push(`RSI at ${rsi.toFixed(1)} shows weakening momentum.`);
  }

  if (macdHist !== null) {
    if (macdHist > 0) parts.push('MACD histogram is positive, confirming bullish momentum.');
    else parts.push('MACD histogram is negative, indicating bearish pressure.');
  }

  const nearestSupport = sr.support.filter((s) => s < price).pop();
  const nearestResistance = sr.resistance.find((r) => r > price);
  if (nearestSupport) parts.push(`Nearest support at $${nearestSupport.toFixed(2)}.`);
  if (nearestResistance) parts.push(`Nearest resistance at $${nearestResistance.toFixed(2)}.`);

  parts.push(`Recommendation: ${signal.signal} with ${signal.confidence}% confidence.`);

  return parts.join(' ');
}

export async function getRecommendation(symbol) {
  const [signal, trend] = await Promise.all([
    generateSignal(symbol),
    getTrendAnalysis(symbol),
  ]);

  const summary = buildSummary(signal, trend, trend.supportResistance);

  return {
    ...signal,
    trend: trend.trend,
    supportResistance: trend.supportResistance,
    summary,
  };
}
