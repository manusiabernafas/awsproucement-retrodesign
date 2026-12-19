import { NextRequest, NextResponse } from 'next/server';
import { getAllCatalogItems, getDb } from '@/lib/db';
import {
  cleanText,
  isValidCategory,
  isValidId,
  toSafeInt,
} from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidId(id)) {
      return NextResponse.json(
        { error: 'ID item katalog tidak valid.' },
        { status: 400 }
      );
    }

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

    const db = getDb();
    const result = db
      .prepare(
        `UPDATE catalog_items
         SET name = ?, category = ?, estimated_price = ?, default_vendor = ?, unit = ?
         WHERE id = ?`
      )
      .run(name, body.category, estimatedPrice, defaultVendor, unit, id);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Item katalog tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ catalog: getAllCatalogItems() });
  } catch (err) {
    console.error('SQLite PUT /api/catalog/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui item katalog di SQLite.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidId(id)) {
      return NextResponse.json(
        { error: 'ID item katalog tidak valid.' },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare(`DELETE FROM catalog_items WHERE id = ?`).run(id);
    return NextResponse.json({ catalog: getAllCatalogItems() });
  } catch (err) {
    console.error('SQLite DELETE /api/catalog/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal menghapus item katalog dari SQLite.' },
      { status: 500 }
    );
  }
}
