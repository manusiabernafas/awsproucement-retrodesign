import { NextRequest, NextResponse } from 'next/server';
import { getAllPRs, getDb } from '@/lib/db';
import {
  cleanText,
  isValidCategory,
  isValidDivision,
  isValidId,
  isValidPRStatus,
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
      return NextResponse.json({ error: 'ID PR tidak valid.' }, { status: 400 });
    }

    const body = await req.json();
    const prNumber = cleanText(body?.prNumber, 60);
    const date = cleanText(body?.date, 20);
    const requester = cleanText(body?.requester, 120);
    const itemName = cleanText(body?.itemName, 200);
    const vendor = cleanText(body?.vendor, 150);
    const notes = cleanText(body?.notes, 1000);
    const qty = toSafeInt(body?.qty, 1, 100_000);
    const unitPrice = toSafeInt(body?.unitPrice, 0, 100_000_000_000);

    if (
      !prNumber ||
      !date ||
      !requester ||
      !itemName ||
      !vendor ||
      qty === null ||
      unitPrice === null ||
      !isValidDivision(body?.division) ||
      !isValidCategory(body?.category) ||
      !isValidPRStatus(body?.status)
    ) {
      return NextResponse.json(
        { error: 'Data perubahan PR tidak valid.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db
      .prepare(
        `UPDATE procurement_requests
         SET pr_number = ?, date = ?, requester = ?, division = ?, category = ?,
             item_name = ?, vendor = ?, qty = ?, unit_price = ?, notes = ?, status = ?
         WHERE id = ?`
      )
      .run(
        prNumber,
        date,
        requester,
        body.division,
        body.category,
        itemName,
        vendor,
        qty,
        unitPrice,
        notes,
        body.status,
        id
      );

    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Data PR tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ prs: getAllPRs() });
  } catch (err) {
    console.error('SQLite PUT /api/prs/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui data PR di SQLite.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'ID PR tidak valid.' }, { status: 400 });
    }

    const body = await req.json();
    if (!isValidPRStatus(body?.status)) {
      return NextResponse.json(
        { error: 'Status pengajuan tidak valid.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = db
      .prepare(`UPDATE procurement_requests SET status = ? WHERE id = ?`)
      .run(body.status, id);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Data PR tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ prs: getAllPRs() });
  } catch (err) {
    console.error('SQLite PATCH /api/prs/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui status PR di SQLite.' },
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
      return NextResponse.json({ error: 'ID PR tidak valid.' }, { status: 400 });
    }

    const db = getDb();
    db.prepare(`DELETE FROM procurement_requests WHERE id = ?`).run(id);
    return NextResponse.json({ prs: getAllPRs() });
  } catch (err) {
    console.error('SQLite DELETE /api/prs/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal menghapus data PR dari SQLite.' },
      { status: 500 }
    );
  }
}
