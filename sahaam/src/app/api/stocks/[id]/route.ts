import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  stocks,
  priceHistory,
  technicalScores,
  supportResistance,
  patterns,
} from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stockId = parseInt(id);

    const [stock] = await db
      .select()
      .from(stocks)
      .where(eq(stocks.id, stockId))
      .limit(1);

    if (!stock) {
      return NextResponse.json({ error: "Stock not found" }, { status: 404 });
    }

    const prices = await db
      .select()
      .from(priceHistory)
      .where(eq(priceHistory.stockId, stockId))
      .orderBy(asc(priceHistory.date));

    const [score] = await db
      .select()
      .from(technicalScores)
      .where(eq(technicalScores.stockId, stockId))
      .limit(1);

    const srLevels = await db
      .select()
      .from(supportResistance)
      .where(eq(supportResistance.stockId, stockId));

    const detectedPatterns = await db
      .select()
      .from(patterns)
      .where(eq(patterns.stockId, stockId))
      .orderBy(desc(patterns.detectedAt));

    const lastPrice = prices[prices.length - 1];
    const prevPrice = prices[prices.length - 2];

    return NextResponse.json({
      stock,
      prices: prices.map((p) => ({
        date: p.date,
        open: p.open,
        high: p.high,
        low: p.low,
        close: p.close,
        volume: p.volume,
      })),
      technicalScore: score,
      supportResistance: srLevels,
      patterns: detectedPatterns,
      lastPrice: lastPrice?.close || 0,
      change: lastPrice && prevPrice ? lastPrice.close - prevPrice.close : 0,
      changePercent:
        lastPrice && prevPrice
          ? Math.round(
              ((lastPrice.close - prevPrice.close) / prevPrice.close) * 10000
            ) / 100
          : 0,
    });
  } catch (error) {
    console.error("Stock detail error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stock details" },
      { status: 500 }
    );
  }
}
