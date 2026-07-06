import { NextResponse } from "next/server";
import { db } from "@/db";
import { patterns, stocks, priceHistory } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const allPatterns = await db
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
        sector: stocks.sector,
      })
      .from(patterns)
      .innerJoin(stocks, eq(patterns.stockId, stocks.id))
      .orderBy(desc(patterns.confidence));

    const withPrices = await Promise.all(
      allPatterns.map(async (p) => {
        const latestPrices = await db
          .select()
          .from(priceHistory)
          .where(eq(priceHistory.stockId, p.stockId))
          .orderBy(desc(priceHistory.date))
          .limit(2);

        const lastPrice = latestPrices[0]?.close || 0;
        const prevPrice = latestPrices[1]?.close || lastPrice;
        return {
          ...p,
          lastPrice,
          change: Math.round(lastPrice - prevPrice),
          changePercent: prevPrice
            ? Math.round(((lastPrice - prevPrice) / prevPrice) * 10000) / 100
            : 0,
        };
      })
    );

    return NextResponse.json(withPrices);
  } catch (error) {
    console.error("Patterns error:", error);
    return NextResponse.json(
      { error: "Failed to fetch patterns" },
      { status: 500 }
    );
  }
}
