// Technical Analysis Engine

export interface PriceData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Simple Moving Average
export function calculateSMA(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
    } else {
      const slice = data.slice(i - period + 1, i + 1);
      result.push(slice.reduce((a, b) => a + b, 0) / period);
    }
  }
  return result;
}

// Exponential Moving Average
export function calculateEMA(data: number[], period: number): number[] {
  const result: number[] = [];
  const multiplier = 2 / (period + 1);
  result.push(data[0]);
  for (let i = 1; i < data.length; i++) {
    const ema = (data[i] - result[i - 1]) * multiplier + result[i - 1];
    result.push(ema);
  }
  return result;
}

// Relative Strength Index
export function calculateRSI(closes: number[], period: number = 14): number[] {
  const result: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  for (let i = 0; i < closes.length; i++) {
    if (i < period) {
      result.push(NaN);
    } else {
      const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
      const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
      if (avgLoss === 0) {
        result.push(100);
      } else {
        const rs = avgGain / avgLoss;
        result.push(100 - 100 / (1 + rs));
      }
    }
  }
  return result;
}

// MACD
export function calculateMACD(closes: number[]) {
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const signalLine = calculateEMA(macdLine, 9);
  const histogram = macdLine.map((v, i) => v - signalLine[i]);
  return { macdLine, signalLine, histogram };
}

// Bollinger Bands
export function calculateBollingerBands(closes: number[], period: number = 20, stdDev: number = 2) {
  const sma = calculateSMA(closes, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      lower.push(NaN);
    } else {
      const slice = closes.slice(i - period + 1, i + 1);
      const mean = sma[i];
      const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / period;
      const sd = Math.sqrt(variance);
      upper.push(mean + stdDev * sd);
      lower.push(mean - stdDev * sd);
    }
  }
  return { upper, middle: sma, lower };
}

// Average True Range
export function calculateATR(highs: number[], lows: number[], closes: number[], period: number = 14): number[] {
  const trueRanges: number[] = [];
  for (let i = 0; i < highs.length; i++) {
    if (i === 0) {
      trueRanges.push(highs[i] - lows[i]);
    } else {
      const tr = Math.max(
        highs[i] - lows[i],
        Math.abs(highs[i] - closes[i - 1]),
        Math.abs(lows[i] - closes[i - 1])
      );
      trueRanges.push(tr);
    }
  }
  return calculateSMA(trueRanges, period);
}

// Support and Resistance Detection
export function detectSupportResistance(
  prices: PriceData[],
  lookback: number = 20
): { supports: { level: number; strength: number; touches: number }[]; resistances: { level: number; strength: number; touches: number }[] } {
  const supports: { level: number; strength: number; touches: number }[] = [];
  const resistances: { level: number; strength: number; touches: number }[] = [];
  
  const tolerance = 0.02; // 2% tolerance

  // Find local minima and maxima
  for (let i = 2; i < prices.length - 2; i++) {
    // Local minimum (support)
    if (
      prices[i].low <= prices[i - 1].low &&
      prices[i].low <= prices[i - 2].low &&
      prices[i].low <= prices[i + 1].low &&
      prices[i].low <= prices[i + 2].low
    ) {
      const level = prices[i].low;
      let touches = 0;
      for (const p of prices) {
        if (Math.abs(p.low - level) / level < tolerance) touches++;
      }
      const strength = Math.min(touches * 20, 100);
      supports.push({ level: Math.round(level), strength, touches });
    }
    // Local maximum (resistance)
    if (
      prices[i].high >= prices[i - 1].high &&
      prices[i].high >= prices[i - 2].high &&
      prices[i].high >= prices[i + 1].high &&
      prices[i].high >= prices[i + 2].high
    ) {
      const level = prices[i].high;
      let touches = 0;
      for (const p of prices) {
        if (Math.abs(p.high - level) / level < tolerance) touches++;
      }
      const strength = Math.min(touches * 20, 100);
      resistances.push({ level: Math.round(level), strength, touches });
    }
  }

  // Deduplicate close levels
  const dedup = (arr: typeof supports) => {
    const result: typeof supports = [];
    for (const item of arr.sort((a, b) => a.level - b.level)) {
      const last = result[result.length - 1];
      if (last && Math.abs(last.level - item.level) / last.level < tolerance) {
        if (item.strength > last.strength) {
          result[result.length - 1] = item;
        }
      } else {
        result.push(item);
      }
    }
    return result;
  };

  return {
    supports: dedup(supports).slice(-5),
    resistances: dedup(resistances).slice(-5),
  };
}

// Pattern Detection
export function detectPatterns(prices: PriceData[]): {
  name: string;
  type: "bullish" | "bearish" | "neutral";
  confidence: number;
  description: string;
}[] {
  const detected: {
    name: string;
    type: "bullish" | "bearish" | "neutral";
    confidence: number;
    description: string;
  }[] = [];

  if (prices.length < 5) return detected;

  const last = prices[prices.length - 1];
  const prev = prices[prices.length - 2];
  const prev2 = prices[prices.length - 3];

  // Doji
  if (Math.abs(last.close - last.open) / (last.high - last.low + 0.01) < 0.1) {
    detected.push({
      name: "Doji",
      type: "neutral",
      confidence: 70,
      description: "Indecision candle - open and close nearly equal. Watch for reversal confirmation.",
    });
  }

  // Hammer (bullish reversal)
  const bodySize = Math.abs(last.close - last.open);
  const lowerShadow = Math.min(last.open, last.close) - last.low;
  const upperShadow = last.high - Math.max(last.open, last.close);
  if (lowerShadow > bodySize * 2 && upperShadow < bodySize * 0.5 && prev.close > prev.open) {
    detected.push({
      name: "Hammer",
      type: "bullish",
      confidence: 75,
      description: "Bullish reversal pattern. Long lower shadow shows buyers stepping in.",
    });
  }

  // Shooting Star (bearish reversal)
  if (upperShadow > bodySize * 2 && lowerShadow < bodySize * 0.5) {
    detected.push({
      name: "Shooting Star",
      type: "bearish",
      confidence: 72,
      description: "Bearish reversal pattern. Long upper shadow shows selling pressure.",
    });
  }

  // Bullish Engulfing
  if (
    prev.close < prev.open &&
    last.close > last.open &&
    last.open < prev.close &&
    last.close > prev.open
  ) {
    detected.push({
      name: "Bullish Engulfing",
      type: "bullish",
      confidence: 80,
      description: "Strong bullish reversal. Current candle completely engulfs prior bearish candle.",
    });
  }

  // Bearish Engulfing
  if (
    prev.close > prev.open &&
    last.close < last.open &&
    last.open > prev.close &&
    last.close < prev.open
  ) {
    detected.push({
      name: "Bearish Engulfing",
      type: "bearish",
      confidence: 80,
      description: "Strong bearish reversal. Current candle completely engulfs prior bullish candle.",
    });
  }

  // Morning Star (3-candle bullish)
  if (prices.length >= 3) {
    if (
      prev2.close < prev2.open &&
      Math.abs(prev.close - prev.open) < (prev2.open - prev2.close) * 0.3 &&
      last.close > last.open &&
      last.close > (prev2.open + prev2.close) / 2
    ) {
      detected.push({
        name: "Morning Star",
        type: "bullish",
        confidence: 85,
        description: "Three-candle bullish reversal pattern. Strong signal for upward movement.",
      });
    }
  }

  // Three White Soldiers
  if (prices.length >= 3) {
    if (
      prev2.close > prev2.open &&
      prev.close > prev.open &&
      last.close > last.open &&
      prev.close > prev2.close &&
      last.close > prev.close
    ) {
      detected.push({
        name: "Three White Soldiers",
        type: "bullish",
        confidence: 82,
        description: "Three consecutive bullish candles. Strong upward momentum signal.",
      });
    }
  }

  // Three Black Crows
  if (prices.length >= 3) {
    if (
      prev2.close < prev2.open &&
      prev.close < prev.open &&
      last.close < last.open &&
      prev.close < prev2.close &&
      last.close < prev.close
    ) {
      detected.push({
        name: "Three Black Crows",
        type: "bearish",
        confidence: 82,
        description: "Three consecutive bearish candles. Strong downward momentum signal.",
      });
    }
  }

  // Double Bottom Detection (simplified)
  const lows = prices.slice(-20).map((p) => p.low);
  const minLow = Math.min(...lows);
  const lowOccurrences = lows.filter(
    (l) => Math.abs(l - minLow) / minLow < 0.02
  ).length;
  if (lowOccurrences >= 2 && last.close > minLow * 1.03) {
    detected.push({
      name: "Double Bottom",
      type: "bullish",
      confidence: 78,
      description: "Price tested support twice and bounced. Classic reversal pattern.",
    });
  }

  return detected;
}

// Volume Analysis
export function analyzeVolume(prices: PriceData[]): {
  avgVolume: number;
  volumeTrend: "increasing" | "decreasing" | "stable";
  volumeRatio: number;
  obv: number[];
  unusualVolume: boolean;
} {
  const volumes = prices.map((p) => p.volume);
  const recentVol = volumes.slice(-5);
  const historicalVol = volumes.slice(-20, -5);

  const avgRecent = recentVol.reduce((a, b) => a + b, 0) / recentVol.length;
  const avgHistorical = historicalVol.length > 0
    ? historicalVol.reduce((a, b) => a + b, 0) / historicalVol.length
    : avgRecent;

  const volumeRatio = avgRecent / (avgHistorical || 1);

  // OBV (On-Balance Volume)
  const obv: number[] = [volumes[0]];
  for (let i = 1; i < prices.length; i++) {
    if (prices[i].close > prices[i - 1].close) {
      obv.push(obv[i - 1] + volumes[i]);
    } else if (prices[i].close < prices[i - 1].close) {
      obv.push(obv[i - 1] - volumes[i]);
    } else {
      obv.push(obv[i - 1]);
    }
  }

  return {
    avgVolume: Math.round(avgRecent),
    volumeTrend:
      volumeRatio > 1.2
        ? "increasing"
        : volumeRatio < 0.8
        ? "decreasing"
        : "stable",
    volumeRatio: Math.round(volumeRatio * 100) / 100,
    obv,
    unusualVolume: volumeRatio > 2,
  };
}

// Composite Technical Scoring
export function calculateCompositeScore(prices: PriceData[]): {
  trendScore: number;
  momentumScore: number;
  volumeScore: number;
  patternScore: number;
  compositeScore: number;
  signal: string;
  indicators: {
    rsi: number;
    macd: number;
    macdSignal: number;
    sma20: number;
    sma50: number;
    ema12: number;
    ema26: number;
    bollingerUpper: number;
    bollingerLower: number;
    atr: number;
  };
} {
  const closes = prices.map((p) => p.close);
  const highs = prices.map((p) => p.high);
  const lows = prices.map((p) => p.low);
  const lastClose = closes[closes.length - 1];

  // Trend Score based on MAs
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);

  let trendScore = 0;
  const lastSma20 = sma20[sma20.length - 1];
  const lastSma50 = sma50[sma50.length - 1];
  const lastEma12 = ema12[ema12.length - 1];
  const lastEma26 = ema26[ema26.length - 1];

  if (lastClose > lastSma20) trendScore += 25;
  else trendScore -= 25;
  if (lastClose > lastSma50) trendScore += 25;
  else trendScore -= 25;
  if (lastSma20 > lastSma50) trendScore += 25;
  else trendScore -= 25;
  if (lastEma12 > lastEma26) trendScore += 25;
  else trendScore -= 25;

  // Momentum Score based on RSI and MACD
  const rsi = calculateRSI(closes);
  const lastRSI = rsi[rsi.length - 1] || 50;
  const macd = calculateMACD(closes);
  const lastMACD = macd.macdLine[macd.macdLine.length - 1];
  const lastMACDSignal = macd.signalLine[macd.signalLine.length - 1];

  let momentumScore = 0;
  if (lastRSI > 50) momentumScore += 30;
  else if (lastRSI < 30) momentumScore -= 40;
  else if (lastRSI > 70) momentumScore -= 10;
  else momentumScore -= 20;

  if (lastMACD > lastMACDSignal) momentumScore += 35;
  else momentumScore -= 35;

  if (lastMACD > 0) momentumScore += 20;
  else momentumScore -= 20;

  // Clamp
  momentumScore = Math.max(-100, Math.min(100, momentumScore));

  // Volume Score
  const volAnalysis = analyzeVolume(prices);
  let volumeScore = 0;
  if (volAnalysis.volumeTrend === "increasing" && lastClose > closes[closes.length - 2]) {
    volumeScore = 60;
  } else if (volAnalysis.volumeTrend === "increasing" && lastClose < closes[closes.length - 2]) {
    volumeScore = -40;
  } else if (volAnalysis.volumeTrend === "decreasing") {
    volumeScore = -20;
  }
  if (volAnalysis.unusualVolume) {
    volumeScore += lastClose > closes[closes.length - 2] ? 30 : -30;
  }
  volumeScore = Math.max(-100, Math.min(100, volumeScore));

  // Pattern Score
  const patterns = detectPatterns(prices);
  let patternScore = 0;
  for (const p of patterns) {
    if (p.type === "bullish") patternScore += p.confidence * 0.5;
    else if (p.type === "bearish") patternScore -= p.confidence * 0.5;
  }
  patternScore = Math.max(-100, Math.min(100, patternScore));

  // Composite
  const compositeScore = Math.round(
    trendScore * 0.3 + momentumScore * 0.25 + volumeScore * 0.2 + patternScore * 0.25
  );

  let signal: string;
  if (compositeScore >= 50) signal = "STRONG_BUY";
  else if (compositeScore >= 20) signal = "BUY";
  else if (compositeScore >= -20) signal = "NEUTRAL";
  else if (compositeScore >= -50) signal = "SELL";
  else signal = "STRONG_SELL";

  // Bollinger Bands
  const bb = calculateBollingerBands(closes);
  const atr = calculateATR(highs, lows, closes);

  return {
    trendScore: Math.round(trendScore),
    momentumScore: Math.round(momentumScore),
    volumeScore: Math.round(volumeScore),
    patternScore: Math.round(patternScore),
    compositeScore,
    signal,
    indicators: {
      rsi: Math.round((lastRSI || 50) * 100) / 100,
      macd: Math.round(lastMACD * 100) / 100,
      macdSignal: Math.round(lastMACDSignal * 100) / 100,
      sma20: Math.round(lastSma20 * 100) / 100,
      sma50: Math.round(lastSma50 * 100) / 100,
      ema12: Math.round(lastEma12 * 100) / 100,
      ema26: Math.round(lastEma26 * 100) / 100,
      bollingerUpper: Math.round((bb.upper[bb.upper.length - 1] || 0) * 100) / 100,
      bollingerLower: Math.round((bb.lower[bb.lower.length - 1] || 0) * 100) / 100,
      atr: Math.round((atr[atr.length - 1] || 0) * 100) / 100,
    },
  };
}

// Price Simulation (Monte Carlo)
export function simulatePrice(
  startPrice: number,
  days: number,
  volatility: number = 0.02,
  drift: number = 0.0003
): { date: string; price: number; change: number }[] {
  const result: { date: string; price: number; change: number }[] = [];
  let price = startPrice;
  const now = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    const random = (Math.random() - 0.5) * 2;
    const changePercent = drift + volatility * random;
    const change = price * changePercent;
    price = Math.max(price + change, 1);
    result.push({
      date: date.toISOString().split("T")[0],
      price: Math.round(price * 100) / 100,
      change: Math.round(changePercent * 10000) / 100,
    });
  }
  return result;
}
