import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { priceHistory } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { simulatePrice } from "@/lib/technical-analysis";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stockId = parseInt(id);
    const { days = 30, volatility = 0.02, drift = 0.0003 } = await req.json();

    const [latestPrice] = await db
      .select()
      .from(priceHistory)
      .where(eq(priceHistory.stockId, stockId))
      .orderBy(desc(priceHistory.date))
      .limit(1);

    if (!latestPrice) {
      return NextResponse.json(
        { error: "No price data found" },
        { status: 404 }
      );
    }

    const simulation = simulatePrice(
      latestPrice.close,
      days,
      volatility,
      drift
    );

    return NextResponse.json({
      startPrice: latestPrice.close,
      simulation,
      finalPrice: simulation[simulation.length - 1].price,
      totalReturn:
        Math.round(
          ((simulation[simulation.length - 1].price - latestPrice.close) /
            latestPrice.close) *
            10000
        ) / 100,
    });
  } catch (error) {
    console.error("Simulation error:", error);
    return NextResponse.json(
      { error: "Simulation failed" },
      { status: 500 }
    );
  }
}
