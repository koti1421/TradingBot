import { getHistory } from './yahooFinance.js';

// --- Moving Averages ---
export function calculateSMA(closes, period) {
  const sma = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      sma.push(null);
    } else {
      const slice = closes.slice(i - period + 1, i + 1);
      sma.push(slice.reduce((a, b) => a + b, 0) / period);
    }
  }
  return sma;
}

export function calculateEMA(closes, period) {
  const ema = [];
  const k = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      sum += closes[i];
      ema.push(null);
    } else if (i === period - 1) {
      sum += closes[i];
      ema.push(sum / period);
    } else {
      ema.push(closes[i] * k + ema[i - 1] * (1 - k));
    }
  }
  return ema;
}

// --- RSI ---
export function calculateRSI(closes, period = 14) {
  const rsi = [];
  const deltas = [];

  for (let i = 1; i < closes.length; i++) {
    deltas.push(closes[i] - closes[i - 1]);
  }

  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < period; i++) {
    if (deltas[i] > 0) avgGain += deltas[i];
    else avgLoss += Math.abs(deltas[i]);
  }
  avgGain /= period;
  avgLoss /= period;

  for (let i = 0; i <= period; i++) {
    rsi.push(null);
  }

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  rsi.push(100 - 100 / (1 + rs));

  for (let i = period; i < deltas.length; i++) {
    const gain = deltas[i] > 0 ? deltas[i] : 0;
    const loss = deltas[i] < 0 ? Math.abs(deltas[i]) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rs2 = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi.push(100 - 100 / (1 + rs2));
  }

  return rsi;
}

// --- MACD ---
export function calculateMACD(closes, fast = 12, slow = 26, signal = 9) {
  const emaFast = calculateEMA(closes, fast);
  const emaSlow = calculateEMA(closes, slow);

  const macdLine = [];
  for (let i = 0; i < closes.length; i++) {
    if (emaFast[i] === null || emaSlow[i] === null) {
      macdLine.push(null);
    } else {
      macdLine.push(emaFast[i] - emaSlow[i]);
    }
  }

  const validMacd = macdLine.filter((v) => v !== null);
  const signalEma = calculateEMA(validMacd, signal);

  const signalLine = [];
  const histogram = [];
  let validIdx = 0;

  for (let i = 0; i < closes.length; i++) {
    if (macdLine[i] === null) {
      signalLine.push(null);
      histogram.push(null);
    } else {
      signalLine.push(signalEma[validIdx]);
      histogram.push(
        signalEma[validIdx] !== null ? macdLine[i] - signalEma[validIdx] : null
      );
      validIdx++;
    }
  }

  return { macdLine, signalLine, histogram };
}

// --- Bollinger Bands ---
export function calculateBollingerBands(closes, period = 20, stdDevMultiplier = 2) {
  const sma = calculateSMA(closes, period);
  const upper = [];
  const lower = [];

  for (let i = 0; i < closes.length; i++) {
    if (sma[i] === null) {
      upper.push(null);
      lower.push(null);
    } else {
      const slice = closes.slice(i - period + 1, i + 1);
      const mean = sma[i];
      const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / period;
      const stdDev = Math.sqrt(variance);
      upper.push(mean + stdDevMultiplier * stdDev);
      lower.push(mean - stdDevMultiplier * stdDev);
    }
  }

  return { middle: sma, upper, lower };
}

// --- Volume Analysis ---
export function analyzeVolume(volumes) {
  const len = volumes.length;
  if (len < 20) return { avgVolume: 0, relativeVolume: 0, volumeTrend: 'neutral' };

  const recent5 = volumes.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const avg20 = volumes.slice(-20).reduce((a, b) => a + b, 0) / 20;
  const currentVolume = volumes[len - 1];

  return {
    currentVolume,
    avgVolume20: Math.round(avg20),
    relativeVolume: +(currentVolume / avg20).toFixed(2),
    volumeTrend: recent5 > avg20 * 1.2 ? 'increasing' : recent5 < avg20 * 0.8 ? 'decreasing' : 'normal',
  };
}

// --- Main: Get All Indicators ---
export async function getAllIndicators(symbol, range = '1y') {
  const history = await getHistory(symbol, range, '1d');
  if (!history || history.length < 50) {
    const err = new Error('Insufficient data for analysis');
    err.status = 400;
    throw err;
  }

  const closes = history.map((d) => d.close);
  const volumes = history.map((d) => d.volume);
  const dates = history.map((d) => d.date);

  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, 200);
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const rsi = calculateRSI(closes, 14);
  const macd = calculateMACD(closes);
  const bollinger = calculateBollingerBands(closes);
  const volume = analyzeVolume(volumes);

  const lastIdx = closes.length - 1;

  return {
    symbol,
    currentPrice: closes[lastIdx],
    dataPoints: closes.length,
    dates,
    closes,
    volumes,
    indicators: {
      sma: {
        sma20: sma20[lastIdx],
        sma50: sma50[lastIdx],
        sma200: sma200[lastIdx],
        series: { sma20, sma50, sma200 },
      },
      ema: {
        ema12: ema12[lastIdx],
        ema26: ema26[lastIdx],
      },
      rsi: {
        value: rsi[lastIdx],
        series: rsi,
        zone: rsi[lastIdx] < 30 ? 'oversold' : rsi[lastIdx] > 70 ? 'overbought' : 'neutral',
      },
      macd: {
        line: macd.macdLine[lastIdx],
        signal: macd.signalLine[lastIdx],
        histogram: macd.histogram[lastIdx],
        series: macd,
      },
      bollinger: {
        upper: bollinger.upper[lastIdx],
        middle: bollinger.middle[lastIdx],
        lower: bollinger.lower[lastIdx],
        series: bollinger,
      },
      volume,
    },
  };
}
