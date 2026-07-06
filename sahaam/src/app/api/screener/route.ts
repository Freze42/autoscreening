import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { stocks, technicalScores, priceHistory } from "@/db/schema";
import { eq, desc, gte, lte, and } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const criteria = await req.json();
    const {
      minCompositeScore,
      maxCompositeScore,
      signal,
      minRSI,
      maxRSI,
      sector,
    } = criteria;

    const conditions = [];

    if (minCompositeScore !== undefined) {
      conditions.push(gte(technicalScores.compositeScore, minCompositeScore));
    }
    if (maxCompositeScore !== undefined) {
      conditions.push(lte(technicalScores.compositeScore, maxCompositeScore));
    }
    if (signal) {
      conditions.push(eq(technicalScores.signal, signal));
    }
    if (minRSI !== undefined) {
      conditions.push(gte(technicalScores.rsi, minRSI));
    }
    if (maxRSI !== undefined) {
      conditions.push(lte(technicalScores.rsi, maxRSI));
    }
    if (sector) {
      conditions.push(eq(stocks.sector, sector));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const result = await db
      .select({
        id: stocks.id,
        symbol: stocks.symbol,
        name: stocks.name,
        sector: stocks.sector,
        compositeScore: technicalScores.compositeScore,
        signal: technicalScores.signal,
        trendScore: technicalScores.trendScore,
        momentumScore: technicalScores.momentumScore,
        volumeScore: technicalScores.volumeScore,
        patternScore: technicalScores.patternScore,
        rsi: technicalScores.rsi,
        macd: technicalScores.macd,
      })
      .from(stocks)
      .innerJoin(technicalScores, eq(stocks.id, technicalScores.stockId))
      .where(whereClause)
      .orderBy(desc(technicalScores.compositeScore));

    const withPrices = await Promise.all(
      result.map(async (s) => {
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
      })
    );

    return NextResponse.json(withPrices);
  } catch (error) {
    console.error("Screener error:", error);
    return NextResponse.json(
      { error: "Screening failed" },
      { status: 500 }
    );
  }
}
