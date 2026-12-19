-- Awsproucement SQLite Database Schema
-- File default: data/awsproucement.db

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS procurement_requests (
  id TEXT PRIMARY KEY,
  pr_number TEXT NOT NULL,
  date TEXT NOT NULL,
  requester TEXT NOT NULL,
  division TEXT NOT NULL,
  category TEXT NOT NULL,
  item_name TEXT NOT NULL,
  vendor TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty >= 1),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_prs_division ON procurement_requests (division);
CREATE INDEX IF NOT EXISTS idx_prs_status ON procurement_requests (status);
CREATE INDEX IF NOT EXISTS idx_prs_date ON procurement_requests (date DESC);

CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '-',
  sla TEXT NOT NULL DEFAULT '3 Hari Kerja',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS catalog_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  estimated_price INTEGER NOT NULL CHECK (estimated_price >= 0),
  default_vendor TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'Unit',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS division_budgets (
  division TEXT PRIMARY KEY,
  budget_limit INTEGER NOT NULL CHECK (budget_limit >= 0),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
