import { NextRequest, NextResponse } from 'next/server';
import { getAllBudgets, getDb } from '@/lib/db';
import { isValidDivision, toSafeInt } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ budgets: getAllBudgets() });
  } catch (err) {
    console.error('SQLite GET /api/budgets error:', err);
    return NextResponse.json(
      { error: 'Gagal mengambil pagu anggaran dari SQLite.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const limit = toSafeInt(body?.limit, 0, 1_000_000_000_000);

    if (!isValidDivision(body?.division) || limit === null) {
      return NextResponse.json(
        { error: 'Divisi atau nominal pagu anggaran tidak valid.' },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO division_budgets (division, budget_limit, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(division) DO UPDATE SET
         budget_limit = excluded.budget_limit,
         updated_at = datetime('now')`
    ).run(body.division, limit);

    return NextResponse.json({ budgets: getAllBudgets() });
  } catch (err) {
    console.error('SQLite PUT /api/budgets error:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui pagu anggaran di SQLite.' },
      { status: 500 }
    );
  }
}
