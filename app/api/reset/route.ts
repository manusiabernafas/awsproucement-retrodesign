import { NextResponse } from 'next/server';
import {
  getAllBudgets,
  getAllCatalogItems,
  getAllPRs,
  getAllVendors,
  resetAllData,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    resetAllData();
    return NextResponse.json({
      prs: getAllPRs(),
      vendors: getAllVendors(),
      catalog: getAllCatalogItems(),
      budgets: getAllBudgets(),
    });
  } catch (err) {
    console.error('SQLite POST /api/reset error:', err);
    return NextResponse.json(
      { error: 'Gagal mereset data contoh di SQLite.' },
      { status: 500 }
    );
  }
}
