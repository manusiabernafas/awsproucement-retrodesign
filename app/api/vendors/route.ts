import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getAllVendors, getDb } from '@/lib/db';
import { cleanText, isValidCategory } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ vendors: getAllVendors() });
  } catch (err) {
    console.error('SQLite GET /api/vendors error:', err);
    return NextResponse.json(
      { error: 'Gagal mengambil daftar vendor dari SQLite.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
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

    const id = `vnd-${crypto.randomUUID().slice(0, 10)}`;
    const db = getDb();
    db.prepare(
      `INSERT INTO vendors (id, name, category, contact, sla) VALUES (?, ?, ?, ?, ?)`
    ).run(id, name, body.category, contact, sla);

    return NextResponse.json({ id, vendors: getAllVendors() }, { status: 201 });
  } catch (err) {
    console.error('SQLite POST /api/vendors error:', err);
    return NextResponse.json(
      { error: 'Gagal menambahkan vendor ke SQLite.' },
      { status: 500 }
    );
  }
}
