import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { stocks, technicalScores, priceHistory } from "@/db/schema";
import { eq, desc, like, or } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const sector = searchParams.get("sector");
    const signal = searchParams.get("signal");

    let query = db
      .select({
        id: stocks.id,
        symbol: stocks.symbol,
        name: stocks.name,
        sector: stocks.sector,
        exchange: stocks.exchange,
        compositeScore: technicalScores.compositeScore,
        signal: technicalScores.signal,
        trendScore: technicalScores.trendScore,
        momentumScore: technicalScores.momentumScore,
        volumeScore: technicalScores.volumeScore,
        patternScore: technicalScores.patternScore,
        rsi: technicalScores.rsi,
        macd: technicalScores.macd,
        sma20: technicalScores.sma20,
        sma50: technicalScores.sma50,
      })
      .from(stocks)
      .leftJoin(technicalScores, eq(stocks.id, technicalScores.stockId))
      .$dynamic();

    if (search) {
      query = query.where(
        or(
          like(stocks.symbol, `%${search.toUpperCase()}%`),
          like(stocks.name, `%${search}%`)
        )
      );
    }

    if (sector) {
      query = query.where(eq(stocks.sector, sector));
    }

    if (signal) {
      query = query.where(eq(technicalScores.signal, signal));
    }

    const result = await query;

    // Get latest price for each stock
    const stocksWithPrices = await Promise.all(
      result.map(async (s) => {
        const latestPrices = await db
          .select()
          .from(priceHistory)
          .where(eq(priceHistory.stockId, s.id))
          .orderBy(desc(priceHistory.date))
          .limit(2);

        const lastPrice = latestPrices[0]?.close || 0;
        const prevPrice = latestPrices[1]?.close || lastPrice;
        const change = lastPrice - prevPrice;
        const changePercent = prevPrice ? (change / prevPrice) * 100 : 0;

        return {
          ...s,
          lastPrice,
          change: Math.round(change),
          changePercent: Math.round(changePercent * 100) / 100,
          volume: latestPrices[0]?.volume || 0,
        };
      })
    );

    return NextResponse.json(stocksWithPrices);
  } catch (error) {
    console.error("Stocks fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stocks" },
      { status: 500 }
    );
  }
}
