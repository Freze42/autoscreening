import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  real,
  integer,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const stocks = pgTable("stocks", {
  id: serial("id").primaryKey(),
  symbol: varchar("symbol", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  sector: varchar("sector", { length: 100 }),
  exchange: varchar("exchange", { length: 50 }).default("IDX"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const priceHistory = pgTable("price_history", {
  id: serial("id").primaryKey(),
  stockId: integer("stock_id").notNull().references(() => stocks.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  open: real("open").notNull(),
  high: real("high").notNull(),
  low: real("low").notNull(),
  close: real("close").notNull(),
  volume: integer("volume").notNull(),
});

export const supportResistance = pgTable("support_resistance", {
  id: serial("id").primaryKey(),
  stockId: integer("stock_id").notNull().references(() => stocks.id, { onDelete: "cascade" }),
  level: real("level").notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'support' | 'resistance'
  strength: real("strength").notNull(), // 0-100
  touchCount: integer("touch_count").notNull().default(0),
  lastTouched: timestamp("last_touched"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const technicalScores = pgTable("technical_scores", {
  id: serial("id").primaryKey(),
  stockId: integer("stock_id").notNull().references(() => stocks.id, { onDelete: "cascade" }),
  trendScore: real("trend_score").notNull(), // -100 to 100
  momentumScore: real("momentum_score").notNull(),
  volumeScore: real("volume_score").notNull(),
  patternScore: real("pattern_score").notNull(),
  compositeScore: real("composite_score").notNull(),
  signal: varchar("signal", { length: 20 }).notNull(), // 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL'
  rsi: real("rsi"),
  macd: real("macd"),
  macdSignal: real("macd_signal"),
  sma20: real("sma20"),
  sma50: real("sma50"),
  ema12: real("ema12"),
  ema26: real("ema26"),
  bollingerUpper: real("bollinger_upper"),
  bollingerLower: real("bollinger_lower"),
  atr: real("atr"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const patterns = pgTable("patterns", {
  id: serial("id").primaryKey(),
  stockId: integer("stock_id").notNull().references(() => stocks.id, { onDelete: "cascade" }),
  patternName: varchar("pattern_name", { length: 100 }).notNull(),
  patternType: varchar("pattern_type", { length: 20 }).notNull(), // 'bullish' | 'bearish' | 'neutral'
  confidence: real("confidence").notNull(), // 0-100
  description: text("description"),
  detectedAt: timestamp("detected_at").defaultNow().notNull(),
});

export const watchlists = pgTable("watchlists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const watchlistItems = pgTable("watchlist_items", {
  id: serial("id").primaryKey(),
  watchlistId: integer("watchlist_id").notNull().references(() => watchlists.id, { onDelete: "cascade" }),
  stockId: integer("stock_id").notNull().references(() => stocks.id, { onDelete: "cascade" }),
  addedAt: timestamp("added_at").defaultNow().notNull(),
});

export const screeningResults = pgTable("screening_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  criteria: jsonb("criteria").notNull(),
  resultCount: integer("result_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const simulationSessions = pgTable("simulation_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  stockId: integer("stock_id").notNull().references(() => stocks.id, { onDelete: "cascade" }),
  startPrice: real("start_price").notNull(),
  currentPrice: real("current_price").notNull(),
  profitLoss: real("profit_loss").notNull().default(0),
  daysSimulated: integer("days_simulated").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  simulationData: jsonb("simulation_data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
