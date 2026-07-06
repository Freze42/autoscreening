"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  SignalBadge,
  PriceChange,
  LoadingSpinner,
  EmptyState,
  Badge,
} from "@/components/ui";

interface WatchlistItem {
  id: number;
  stockId: number;
  symbol: string;
  name: string;
  sector: string | null;
  compositeScore: number | null;
  signal: string | null;
  lastPrice: number;
  change: number;
  changePercent: number;
}

interface Watchlist {
  id: number;
  name: string;
  createdAt: string;
  items: WatchlistItem[];
}

interface Stock {
  id: number;
  symbol: string;
  name: string;
}

export default function WatchlistPage() {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [showAddStock, setShowAddStock] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const fetchWatchlists = async () => {
    const res = await fetch("/api/watchlists");
    const data = await res.json();
    if (Array.isArray(data)) setWatchlists(data);
  };

  useEffect(() => {
    Promise.all([
      fetchWatchlists(),
      fetch("/api/stocks")
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setStocks(data);
        }),
    ]).finally(() => setLoading(false));
  }, []);

  const createWatchlist = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/watchlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      const data = await res.json();
      setWatchlists((prev) => [{ ...data, items: data.items || [] }, ...prev]);
      setNewName("");
    } finally {
      setCreating(false);
    }
  };

  const deleteWatchlist = async (id: number) => {
    setWatchlists((prev) => prev.filter((w) => w.id !== id));
    await fetch(`/api/watchlists/${id}`, { method: "DELETE" });
  };

  const updateWatchlist = async (id: number) => {
    if (!editName.trim()) return;
    setWatchlists((prev) =>
      prev.map((w) => (w.id === id ? { ...w, name: editName } : w))
    );
    setEditingId(null);
    await fetch(`/api/watchlists/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName }),
    });
  };

  const addStock = async (watchlistId: number, stockId: number) => {
    await fetch(`/api/watchlists/${watchlistId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stockId }),
    });
    setShowAddStock(null);
    fetchWatchlists();
  };

  const removeItem = async (watchlistId: number, itemId: number) => {
    setWatchlists((prev) =>
      prev.map((w) =>
        w.id === watchlistId
          ? { ...w, items: w.items.filter((i) => i.id !== itemId) }
          : w
      )
    );
    await fetch(`/api/watchlists/${watchlistId}/items?itemId=${itemId}`, {
      method: "DELETE",
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white">⭐ Watchlist</h1>
          <p className="text-slate-400 mt-1">
            Kelola daftar saham yang Anda pantau
          </p>
        </div>
      </div>

      {/* Create New */}
      <Card>
        <CardBody className="p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createWatchlist()}
              placeholder="Nama watchlist baru..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder-slate-500"
            />
            <button
              onClick={createWatchlist}
              disabled={creating || !newName.trim()}
              className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-medium hover:bg-brand-500 transition disabled:opacity-50 text-sm"
            >
              {creating ? "..." : "+ Buat"}
            </button>
          </div>
        </CardBody>
      </Card>

      {/* Watchlists */}
      {watchlists.length === 0 ? (
        <EmptyState
          icon={<span className="text-3xl">⭐</span>}
          title="Belum ada watchlist"
          description="Buat watchlist pertama Anda untuk mulai memantau saham favorit."
        />
      ) : (
        <div className="space-y-6">
          {watchlists.map((wl) => (
            <Card key={wl.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  {editingId === wl.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && updateWatchlist(wl.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        autoFocus
                      />
                      <button
                        onClick={() => updateWatchlist(wl.id)}
                        className="text-brand-400 text-sm hover:text-brand-300"
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-slate-400 text-sm hover:text-white"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-semibold text-white">{wl.name}</h2>
                      <Badge variant="default">{wl.items.length} saham</Badge>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAddStock(showAddStock === wl.id ? null : wl.id)}
                      className="px-3 py-1.5 rounded-lg text-xs bg-brand-500/10 text-brand-400 hover:bg-brand-500/20 transition"
                    >
                      + Tambah
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(wl.id);
                        setEditName(wl.name);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-700/50 transition"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteWatchlist(wl.id)}
                      className="px-3 py-1.5 rounded-lg text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Add stock dropdown */}
                {showAddStock === wl.id && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-slate-900/50 rounded-xl">
                    {stocks
                      .filter(
                        (s) => !wl.items.some((i) => i.stockId === s.id)
                      )
                      .map((s) => (
                        <button
                          key={s.id}
                          onClick={() => addStock(wl.id, s.id)}
                          className="px-3 py-2 rounded-lg text-left text-sm bg-slate-800/50 hover:bg-brand-500/10 hover:text-brand-400 transition border border-slate-700/50"
                        >
                          <span className="font-medium text-white">{s.symbol}</span>
                        </button>
                      ))}
                  </div>
                )}
              </CardHeader>

              {wl.items.length === 0 ? (
                <CardBody>
                  <div className="text-center py-6">
                    <p className="text-sm text-slate-500">
                      Watchlist kosong. Tambahkan saham untuk memantau.
                    </p>
                  </div>
                </CardBody>
              ) : (
                <div className="divide-y divide-slate-700/30">
                  {wl.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between px-6 py-4 hover:bg-slate-700/20 transition group"
                    >
                      <a
                        href={`/stocks/${item.stockId}`}
                        className="flex items-center gap-4 flex-1"
                      >
                        <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-xs">
                          {item.symbol.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-white text-sm">
                            {item.symbol}
                          </div>
                          <div className="text-xs text-slate-400">{item.sector}</div>
                        </div>
                      </a>
                      <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                          <div className="text-white text-sm font-medium">
                            Rp {item.lastPrice.toLocaleString()}
                          </div>
                          <PriceChange
                            change={item.change}
                            changePercent={item.changePercent}
                          />
                        </div>
                        <div className="hidden md:block">
                          {item.signal && <SignalBadge signal={item.signal} />}
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            removeItem(wl.id, item.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
