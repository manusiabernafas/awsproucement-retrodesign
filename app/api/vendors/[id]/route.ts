import { NextRequest, NextResponse } from 'next/server';
import { getAllVendors, getDb } from '@/lib/db';
import { cleanText, isValidCategory, isValidId } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidId(id)) {
      return NextResponse.json(
        { error: 'ID vendor tidak valid.' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const name = cleanText(body?.name, 150);
    const contact = cleanText(body?.contact, 200) || '-';
    const sla = cleanText(body?.sla, 80) || '3 Hari Kerja';

    if (!name || !isValidCategory(body?.category)) {
      return NextResponse.json(
        { error: 'Nama vendor dan kategori wajib diisi dengan benar.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db
      .prepare(
        `UPDATE vendors SET name = ?, category = ?, contact = ?, sla = ? WHERE id = ?`
      )
      .run(name, body.category, contact, sla, id);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Vendor tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ vendors: getAllVendors() });
  } catch (err) {
    console.error('SQLite PUT /api/vendors/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui vendor di SQLite.' },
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
        { error: 'ID vendor tidak valid.' },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare(`DELETE FROM vendors WHERE id = ?`).run(id);
    return NextResponse.json({ vendors: getAllVendors() });
  } catch (err) {
    console.error('SQLite DELETE /api/vendors/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal menghapus vendor dari SQLite.' },
      { status: 500 }
    );
  }
}
