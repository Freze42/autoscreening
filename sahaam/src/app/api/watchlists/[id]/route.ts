import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { watchlists, watchlistItems } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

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
    await db
      .delete(watchlists)
      .where(
        and(
          eq(watchlists.id, parseInt(id)),
          eq(watchlists.userId, session.userId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Watchlist delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete watchlist" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { name } = await req.json();

    const [updated] = await db
      .update(watchlists)
      .set({ name })
      .where(
        and(
          eq(watchlists.id, parseInt(id)),
          eq(watchlists.userId, session.userId)
        )
      )
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Watchlist update error:", error);
    return NextResponse.json(
      { error: "Failed to update watchlist" },
      { status: 500 }
    );
  }
}
