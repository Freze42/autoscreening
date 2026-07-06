import { db } from "@/db";
import {
  users,
  stocks,
  priceHistory,
  supportResistance,
  technicalScores,
  patterns,
  watchlists,
  watchlistItems,
} from "@/db/schema";
import { hashPassword } from "./auth";
import {
  calculateCompositeScore,
  detectSupportResistance,
  detectPatterns,
  type PriceData,
} from "./technical-analysis";
import { eq } from "drizzle-orm";

const STOCKS_DATA = [
  { symbol: "BBCA", name: "Bank Central Asia Tbk", sector: "Financials" },
  { symbol: "BBRI", name: "Bank Rakyat Indonesia Tbk", sector: "Financials" },
  { symbol: "TLKM", name: "Telkom Indonesia Tbk", sector: "Telecommunications" },
  { symbol: "ASII", name: "Astra International Tbk", sector: "Consumer Discretionary" },
  { symbol: "UNVR", name: "Unilever Indonesia Tbk", sector: "Consumer Staples" },
  { symbol: "BMRI", name: "Bank Mandiri Tbk", sector: "Financials" },
  { symbol: "GGRM", name: "Gudang Garam Tbk", sector: "Consumer Staples" },
  { symbol: "HMSP", name: "HM Sampoerna Tbk", sector: "Consumer Staples" },
  { symbol: "ICBP", name: "Indofood CBP Tbk", sector: "Consumer Staples" },
  { symbol: "KLBF", name: "Kalbe Farma Tbk", sector: "Healthcare" },
  { symbol: "INDF", name: "Indofood Sukses Makmur Tbk", sector: "Consumer Staples" },
  { symbol: "PGAS", name: "Perusahaan Gas Negara Tbk", sector: "Energy" },
  { symbol: "SMGR", name: "Semen Indonesia Tbk", sector: "Materials" },
  { symbol: "JSMR", name: "Jasa Marga Tbk", sector: "Industrials" },
  { symbol: "ANTM", name: "Aneka Tambang Tbk", sector: "Materials" },
  { symbol: "PTBA", name: "Bukit Asam Tbk", sector: "Energy" },
  { symbol: "MDKA", name: "Merdeka Copper Gold Tbk", sector: "Materials" },
  { symbol: "EMTK", name: "Elang Mahkota Teknologi Tbk", sector: "Technology" },
  { symbol: "ACES", name: "Ace Hardware Indonesia Tbk", sector: "Consumer Discretionary" },
  { symbol: "BRIS", name: "Bank Syariah Indonesia Tbk", sector: "Financials" },
];

function generatePriceHistory(basePrice: number, days: number = 120): PriceData[] {
  const result: PriceData[] = [];
  let price = basePrice;
  const now = new Date();
  const volatility = 0.015 + Math.random() * 0.02;
  const trend = (Math.random() - 0.4) * 0.002;

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const change = price * (trend + volatility * (Math.random() - 0.5) * 2);
    price = Math.max(price + change, basePrice * 0.5);

    const dayVolatility = Math.random() * 0.02;
    const open = price * (1 + (Math.random() - 0.5) * dayVolatility);
    const close = price;
    const high = Math.max(open, close) * (1 + Math.random() * dayVolatility);
    const low = Math.min(open, close) * (1 - Math.random() * dayVolatility);
    const volume = Math.round(
      (5000000 + Math.random() * 50000000) * (1 + Math.random() * 0.5)
    );

    result.push({
      date: date.toISOString(),
      open: Math.round(open),
      high: Math.round(high),
      low: Math.round(low),
      close: Math.round(close),
      volume,
    });
  }
  return result;
}

const BASE_PRICES: Record<string, number> = {
  BBCA: 9500,
  BBRI: 5200,
  TLKM: 3800,
  ASII: 5400,
  UNVR: 4200,
  BMRI: 6100,
  GGRM: 25000,
  HMSP: 1400,
  ICBP: 10500,
  KLBF: 1650,
  INDF: 6800,
  PGAS: 1500,
  SMGR: 7500,
  JSMR: 4800,
  ANTM: 1800,
  PTBA: 2700,
  MDKA: 2400,
  EMTK: 1200,
  ACES: 800,
  BRIS: 2500,
};

export async function seedDatabase() {
  // Check if data exists
  const existingStocks = await db.select().from(stocks).limit(1);
  if (existingStocks.length > 0) return;

  console.log("🌱 Seeding database...");

  // Create demo user
  const hashedPassword = await hashPassword("demo123");
  const [demoUser] = await db
    .insert(users)
    .values({
      email: "demo@stockscreener.id",
      password: hashedPassword,
      name: "Demo Trader",
    })
    .returning();

  // Insert stocks
  const insertedStocks = [];
  for (const stockData of STOCKS_DATA) {
    const [stock] = await db
      .insert(stocks)
      .values(stockData)
      .returning();
    insertedStocks.push(stock);
  }

  // Generate and insert price history for each stock
  for (const stock of insertedStocks) {
    const basePrice = BASE_PRICES[stock.symbol] || 5000;
    const priceData = generatePriceHistory(basePrice);

    // Insert price history in batches
    const batchSize = 50;
    for (let i = 0; i < priceData.length; i += batchSize) {
      const batch = priceData.slice(i, i + batchSize);
      await db.insert(priceHistory).values(
        batch.map((p) => ({
          stockId: stock.id,
          date: new Date(p.date),
          open: p.open,
          high: p.high,
          low: p.low,
          close: p.close,
          volume: p.volume,
        }))
      );
    }

    // Calculate and store technical scores
    if (priceData.length >= 50) {
      const scores = calculateCompositeScore(priceData);
      await db.insert(technicalScores).values({
        stockId: stock.id,
        trendScore: scores.trendScore,
        momentumScore: scores.momentumScore,
        volumeScore: scores.volumeScore,
        patternScore: scores.patternScore,
        compositeScore: scores.compositeScore,
        signal: scores.signal,
        rsi: scores.indicators.rsi,
        macd: scores.indicators.macd,
        macdSignal: scores.indicators.macdSignal,
        sma20: scores.indicators.sma20,
        sma50: scores.indicators.sma50,
        ema12: scores.indicators.ema12,
        ema26: scores.indicators.ema26,
        bollingerUpper: scores.indicators.bollingerUpper,
        bollingerLower: scores.indicators.bollingerLower,
        atr: scores.indicators.atr,
      });

      // Detect and store support/resistance
      const sr = detectSupportResistance(priceData);
      for (const s of sr.supports) {
        await db.insert(supportResistance).values({
          stockId: stock.id,
          level: s.level,
          type: "support",
          strength: s.strength,
          touchCount: s.touches,
        });
      }
      for (const r of sr.resistances) {
        await db.insert(supportResistance).values({
          stockId: stock.id,
          level: r.level,
          type: "resistance",
          strength: r.strength,
          touchCount: r.touches,
        });
      }

      // Detect and store patterns
      const detectedPatterns = detectPatterns(priceData);
      for (const p of detectedPatterns) {
        await db.insert(patterns).values({
          stockId: stock.id,
          patternName: p.name,
          patternType: p.type,
          confidence: p.confidence,
          description: p.description,
        });
      }
    }
  }

  // Create watchlists
  const [wl1] = await db
    .insert(watchlists)
    .values({ userId: demoUser.id, name: "Blue Chips" })
    .returning();
  const [wl2] = await db
    .insert(watchlists)
    .values({ userId: demoUser.id, name: "High Momentum" })
    .returning();

  // Add items to watchlists
  const blueChips = insertedStocks.filter((s) =>
    ["BBCA", "BBRI", "TLKM", "BMRI", "ASII"].includes(s.symbol)
  );
  for (const s of blueChips) {
    await db.insert(watchlistItems).values({
      watchlistId: wl1.id,
      stockId: s.id,
    });
  }

  const highMom = insertedStocks.filter((s) =>
    ["ANTM", "PTBA", "MDKA", "PGAS"].includes(s.symbol)
  );
  for (const s of highMom) {
    await db.insert(watchlistItems).values({
      watchlistId: wl2.id,
      stockId: s.id,
    });
  }

  console.log("✅ Database seeded successfully!");
}
