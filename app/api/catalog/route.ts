import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getAllCatalogItems, getDb } from '@/lib/db';
import { cleanText, isValidCategory, toSafeInt } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ catalog: getAllCatalogItems() });
  } catch (err) {
    console.error('SQLite GET /api/catalog error:', err);
    return NextResponse.json(
      { error: 'Gagal mengambil katalog dari SQLite.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = cleanText(body?.name, 200);
    const defaultVendor = cleanText(body?.defaultVendor, 150) || 'Vendor Umum';
    const unit = cleanText(body?.unit, 50) || 'Unit';
    const estimatedPrice = toSafeInt(body?.estimatedPrice, 0, 100_000_000_000);

    if (!name || estimatedPrice === null || !isValidCategory(body?.category)) {
      return NextResponse.json(
        { error: 'Data item katalog tidak valid.' },
        { status: 400 }
      );
    }

    const id = `cat-${crypto.randomUUID().slice(0, 10)}`;
    const db = getDb();
    db.prepare(
      `INSERT INTO catalog_items (id, name, category, estimated_price, default_vendor, unit)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, name, body.category, estimatedPrice, defaultVendor, unit);

    return NextResponse.json(
      { id, catalog: getAllCatalogItems() },
      { status: 201 }
    );
  } catch (err) {
    console.error('SQLite POST /api/catalog error:', err);
    return NextResponse.json(
      { error: 'Gagal menambahkan item katalog ke SQLite.' },
      { status: 500 }
    );
  }
}
