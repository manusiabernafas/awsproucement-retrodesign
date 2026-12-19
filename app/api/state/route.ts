import { NextResponse } from 'next/server';
import {
  getAllBudgets,
  getAllCatalogItems,
  getAllPRs,
  getAllVendors,
  getDatabaseFileName,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({
      prs: getAllPRs(),
      vendors: getAllVendors(),
      catalog: getAllCatalogItems(),
      budgets: getAllBudgets(),
      database: getDatabaseFileName(),
    });
  } catch (err) {
    console.error('SQLite GET /api/state error:', err);
    return NextResponse.json(
      { error: 'Gagal membaca data dari database SQLite.' },
      { status: 500 }
    );
  }
}
