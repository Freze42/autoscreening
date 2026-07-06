import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { watchlistItems } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { stockId } = await req.json();

    const [item] = await db
      .insert(watchlistItems)
      .values({ watchlistId: parseInt(id), stockId })
      .returning();

    return NextResponse.json(item);
  } catch (error) {
    console.error("Add watchlist item error:", error);
    return NextResponse.json(
      { error: "Failed to add item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const itemId = searchParams.get("itemId");

    if (itemId) {
      await db
        .delete(watchlistItems)
        .where(
          and(
            eq(watchlistItems.id, parseInt(itemId)),
            eq(watchlistItems.watchlistId, parseInt(id))
          )
        );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Remove watchlist item error:", error);
    return NextResponse.json(
      { error: "Failed to remove item" },
      { status: 500 }
    );
  }
}
