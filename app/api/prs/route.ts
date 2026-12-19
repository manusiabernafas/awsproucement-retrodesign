import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getAllPRs, getDb } from '@/lib/db';
import {
  cleanText,
  isValidCategory,
  isValidDivision,
  isValidPRStatus,
  toSafeInt,
} from '@/lib/validators';
import { getTodayISO } from '@/lib/seed-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ prs: getAllPRs() });
  } catch (err) {
    console.error('SQLite GET /api/prs error:', err);
    return NextResponse.json(
      { error: 'Gagal mengambil data PR dari SQLite.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawItems = Array.isArray(body?.items) ? body.items : [body];

    if (rawItems.length === 0 || rawItems.length > 50) {
      return NextResponse.json(
        { error: 'Jumlah item PR harus antara 1 sampai 50.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const insertStmt = db.prepare(`
      INSERT INTO procurement_requests
        (id, pr_number, date, requester, division, category, item_name, vendor, qty, unit_price, notes, status)
      VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const createdIds: string[] = [];

    const insertBatch = db.transaction(() => {
      for (const raw of rawItems) {
        const prNumber = cleanText(raw?.prNumber, 60);
        const date = cleanText(raw?.date, 20) || getTodayISO();
        const requester = cleanText(raw?.requester, 120);
        const itemName = cleanText(raw?.itemName, 200);
        const vendor = cleanText(raw?.vendor, 150);
        const notes = cleanText(raw?.notes, 1000);
        const qty = toSafeInt(raw?.qty, 1, 100_000);
        const unitPrice = toSafeInt(raw?.unitPrice, 0, 100_000_000_000);

        if (
          !prNumber ||
          !requester ||
          !itemName ||
          !vendor ||
          qty === null ||
          unitPrice === null ||
          !isValidDivision(raw?.division) ||
          !isValidCategory(raw?.category) ||
          !isValidPRStatus(raw?.status)
        ) {
          throw new Error('VALIDATION_FAILED');
        }

        const id = `pr-${crypto.randomUUID().slice(0, 12)}`;
        insertStmt.run(
          id,
          prNumber,
          date,
          requester,
          raw.division,
          raw.category,
          itemName,
          vendor,
          qty,
          unitPrice,
          notes,
          raw.status
        );
        createdIds.push(id);
      }
    });

    insertBatch();

    return NextResponse.json(
      { ids: createdIds, prs: getAllPRs() },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === 'VALIDATION_FAILED') {
      return NextResponse.json(
        { error: 'Data PR tidak lengkap atau tidak sesuai format.' },
        { status: 400 }
      );
    }
    console.error('SQLite POST /api/prs error:', err);
    return NextResponse.json(
      { error: 'Gagal menyimpan pengajuan PR ke SQLite.' },
      { status: 500 }
    );
  }
}
