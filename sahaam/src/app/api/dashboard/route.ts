import { NextResponse } from "next/server";
import { db } from "@/db";
import { stocks, technicalScores, priceHistory, patterns } from "@/db/schema";
import { eq, desc, count } from "drizzle-orm";

export async function GET() {
  try {
    // Get all stocks with scores
    const allStocks = await db
      .select({
        id: stocks.id,
        symbol: stocks.symbol,
        name: stocks.name,
        sector: stocks.sector,
        compositeScore: technicalScores.compositeScore,
        signal: technicalScores.signal,
        trendScore: technicalScores.trendScore,
        momentumScore: technicalScores.momentumScore,
        rsi: technicalScores.rsi,
      })
      .from(stocks)
      .leftJoin(technicalScores, eq(stocks.id, technicalScores.stockId));

    // Count signals
    const signalCounts = {
      STRONG_BUY: 0,
      BUY: 0,
      NEUTRAL: 0,
      SELL: 0,
      STRONG_SELL: 0,
    };
    for (const s of allStocks) {
      if (s.signal && s.signal in signalCounts) {
        signalCounts[s.signal as keyof typeof signalCounts]++;
      }
    }

    // Top movers (by composite score)
    const topBullish = allStocks
      .filter((s) => s.compositeScore !== null)
      .sort((a, b) => (b.compositeScore || 0) - (a.compositeScore || 0))
      .slice(0, 5);

    const topBearish = allStocks
      .filter((s) => s.compositeScore !== null)
      .sort((a, b) => (a.compositeScore || 0) - (b.compositeScore || 0))
      .slice(0, 5);

    // Fetch latest prices for top stocks
    const enrichStock = async (s: (typeof allStocks)[0]) => {
      const latestPrices = await db
        .select()
        .from(priceHistory)
        .where(eq(priceHistory.stockId, s.id))
        .orderBy(desc(priceHistory.date))
        .limit(2);

      const lastPrice = latestPrices[0]?.close || 0;
      const prevPrice = latestPrices[1]?.close || lastPrice;
      return {
        ...s,
        lastPrice,
        change: Math.round(lastPrice - prevPrice),
        changePercent:
          prevPrice
            ? Math.round(((lastPrice - prevPrice) / prevPrice) * 10000) / 100
            : 0,
        volume: latestPrices[0]?.volume || 0,
      };
    };

    const topBullishWithPrices = await Promise.all(topBullish.map(enrichStock));
    const topBearishWithPrices = await Promise.all(topBearish.map(enrichStock));

    // Recent patterns
    const recentPatterns = await db
      .select({
        id: patterns.id,
        stockId: patterns.stockId,
        patternName: patterns.patternName,
        patternType: patterns.patternType,
        confidence: patterns.confidence,
        description: patterns.description,
        detectedAt: patterns.detectedAt,
        symbol: stocks.symbol,
        stockName: stocks.name,
      })
      .from(patterns)
      .innerJoin(stocks, eq(patterns.stockId, stocks.id))
      .orderBy(desc(patterns.detectedAt))
      .limit(10);

    // Sector breakdown
    const sectorMap: Record<string, { count: number; avgScore: number; scores: number[] }> = {};
    for (const s of allStocks) {
      const sec = s.sector || "Other";
      if (!sectorMap[sec]) sectorMap[sec] = { count: 0, avgScore: 0, scores: [] };
      sectorMap[sec].count++;
      if (s.compositeScore !== null) sectorMap[sec].scores.push(s.compositeScore);
    }
    const sectors = Object.entries(sectorMap).map(([name, data]) => ({
      name,
      count: data.count,
      avgScore:
        data.scores.length > 0
          ? Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length)
          : 0,
    }));

    return NextResponse.json({
      totalStocks: allStocks.length,
      signalCounts,
      topBullish: topBullishWithPrices,
      topBearish: topBearishWithPrices,
      recentPatterns,
      sectors,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard" },
      { status: 500 }
    );
  }
}
