import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_BUDGETS,
  INITIAL_CATALOG,
  INITIAL_PRS,
  INITIAL_VENDORS,
} from './seed-data';
import type {
  CatalogItem,
  Division,
  DivisionBudget,
  PRStatus,
  ProcurementRequest,
  VendorItem,
  Category,
} from './types';

function resolveDatabasePath(): string {
  const baseDir = path.resolve(process.cwd());
  const requested = (process.env.SQLITE_DB_PATH || 'data/awsproucement.db').trim();
  const resolved = path.resolve(baseDir, requested);

  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('SQLITE_DB_PATH harus berada di dalam direktori proyek.');
  }
  return resolved;
}

const SCHEMA_SQL = `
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
`;

function seedDatabase(db: Database.Database) {
  const insertPR = db.prepare(`
    INSERT INTO procurement_requests
      (id, pr_number, date, requester, division, category, item_name, vendor, qty, unit_price, notes, status)
    VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertVendor = db.prepare(`
    INSERT INTO vendors (id, name, category, contact, sla)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertCatalog = db.prepare(`
    INSERT INTO catalog_items (id, name, category, estimated_price, default_vendor, unit)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertBudget = db.prepare(`
    INSERT INTO division_budgets (division, budget_limit)
    VALUES (?, ?)
  `);

  const tx = db.transaction(() => {
    for (const pr of INITIAL_PRS) {
      insertPR.run(
        pr.id,
        pr.prNumber,
        pr.date,
        pr.requester,
        pr.division,
        pr.category,
        pr.itemName,
        pr.vendor,
        pr.qty,
        pr.unitPrice,
        pr.notes || '',
        pr.status
      );
    }

    for (const v of INITIAL_VENDORS) {
      insertVendor.run(v.id, v.name, v.category, v.contact, v.sla);
    }

    for (const c of INITIAL_CATALOG) {
      insertCatalog.run(
        c.id,
        c.name,
        c.category,
        c.estimatedPrice,
        c.defaultVendor,
        c.unit
      );
    }

    for (const b of INITIAL_BUDGETS) {
      insertBudget.run(b.division, b.limit);
    }
  });

  tx();
}

const globalForDb = globalThis as unknown as {
  __awsproucementDb?: Database.Database;
};

export function getDb(): Database.Database {
  if (globalForDb.__awsproucementDb) {
    return globalForDb.__awsproucementDb;
  }

  const dbPath = resolveDatabasePath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA_SQL);

  // Seed initial sample data only if tables are completely empty
  const prCount = (
    db.prepare('SELECT COUNT(*) AS count FROM procurement_requests').get() as {
      count: number;
    }
  ).count;
  const vendorCount = (
    db.prepare('SELECT COUNT(*) AS count FROM vendors').get() as {
      count: number;
    }
  ).count;
  const budgetCount = (
    db.prepare('SELECT COUNT(*) AS count FROM division_budgets').get() as {
      count: number;
    }
  ).count;

  if (prCount === 0 && vendorCount === 0 && budgetCount === 0) {
    seedDatabase(db);
  }

  globalForDb.__awsproucementDb = db;
  return db;
}

export function getAllPRs(): ProcurementRequest[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, pr_number, date, requester, division, category, item_name, vendor, qty, unit_price, notes, status
       FROM procurement_requests
       ORDER BY date DESC, rowid DESC`
    )
    .all() as Array<{
    id: string;
    pr_number: string;
    date: string;
    requester: string;
    division: Division;
    category: Category;
    item_name: string;
    vendor: string;
    qty: number;
    unit_price: number;
    notes: string;
    status: PRStatus;
  }>;

  return rows.map((r) => ({
    id: r.id,
    prNumber: r.pr_number,
    date: r.date,
    requester: r.requester,
    division: r.division,
    category: r.category,
    itemName: r.item_name,
    vendor: r.vendor,
    qty: r.qty,
    unitPrice: r.unit_price,
    notes: r.notes,
    status: r.status,
  }));
}

export function getAllVendors(): VendorItem[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, name, category, contact, sla FROM vendors ORDER BY rowid ASC`
    )
    .all() as VendorItem[];
}

export function getAllCatalogItems(): CatalogItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, name, category, estimated_price, default_vendor, unit
       FROM catalog_items
       ORDER BY rowid ASC`
    )
    .all() as Array<{
    id: string;
    name: string;
    category: Category;
    estimated_price: number;
    default_vendor: string;
    unit: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    estimatedPrice: r.estimated_price,
    defaultVendor: r.default_vendor,
    unit: r.unit,
  }));
}

export function getAllBudgets(): DivisionBudget[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT division, budget_limit FROM division_budgets ORDER BY rowid ASC`
    )
    .all() as Array<{ division: Division; budget_limit: number }>;

  return rows.map((r) => ({
    division: r.division,
    limit: r.budget_limit,
  }));
}

export function getDatabaseFileName(): string {
  return path.relative(process.cwd(), resolveDatabasePath());
}

export function resetAllData() {
  const db = getDb();
  const clearAndSeed = db.transaction(() => {
    db.exec(`
      DELETE FROM procurement_requests;
      DELETE FROM vendors;
      DELETE FROM catalog_items;
      DELETE FROM division_budgets;
    `);
    seedDatabase(db);
  });
  clearAndSeed();
}
