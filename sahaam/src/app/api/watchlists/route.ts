import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { watchlists, watchlistItems, stocks, technicalScores, priceHistory } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userWatchlists = await db
      .select()
      .from(watchlists)
      .where(eq(watchlists.userId, session.userId))
      .orderBy(desc(watchlists.createdAt));

    const result = await Promise.all(
      userWatchlists.map(async (wl) => {
        const items = await db
          .select({
            id: watchlistItems.id,
            stockId: stocks.id,
            symbol: stocks.symbol,
            name: stocks.name,
            sector: stocks.sector,
            compositeScore: technicalScores.compositeScore,
            signal: technicalScores.signal,
          })
          .from(watchlistItems)
          .innerJoin(stocks, eq(watchlistItems.stockId, stocks.id))
          .leftJoin(technicalScores, eq(stocks.id, technicalScores.stockId))
          .where(eq(watchlistItems.watchlistId, wl.id));

        const itemsWithPrices = await Promise.all(
          items.map(async (item) => {
            const latestPrices = await db
              .select()
              .from(priceHistory)
              .where(eq(priceHistory.stockId, item.stockId))
              .orderBy(desc(priceHistory.date))
              .limit(2);

            const lastPrice = latestPrices[0]?.close || 0;
            const prevPrice = latestPrices[1]?.close || lastPrice;
            return {
              ...item,
              lastPrice,
              change: Math.round(lastPrice - prevPrice),
              changePercent:
                prevPrice
                  ? Math.round(((lastPrice - prevPrice) / prevPrice) * 10000) / 100
                  : 0,
            };
          })
        );

        return { ...wl, items: itemsWithPrices };
      })
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Watchlist fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch watchlists" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name } = await req.json();
    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const [wl] = await db
      .insert(watchlists)
      .values({ userId: session.userId, name })
      .returning();

    return NextResponse.json({ ...wl, items: [] });
  } catch (error) {
    console.error("Watchlist create error:", error);
    return NextResponse.json(
      { error: "Failed to create watchlist" },
      { status: 500 }
    );
  }
}
