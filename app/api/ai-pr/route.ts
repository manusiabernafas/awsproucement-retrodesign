import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { CATEGORIES, DIVISIONS } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Kunci API Gemini belum dikonfigurasi pada server. Silakan periksa panel Settings > Secrets.',
        },
        { status: 500 }
      );
    }

    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const vendors = Array.isArray(body?.vendors) ? body.vendors.slice(0, 30) : [];
    const catalog = Array.isArray(body?.catalog) ? body.catalog.slice(0, 30) : [];

    if (!prompt) {
      return NextResponse.json(
        { error: 'Permintaan pengadaan tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const vendorContext = vendors
      .map(
        (v: { name?: string; category?: string; sla?: string }) =>
          `- ${v.name || 'Vendor'} (${v.category || 'Umum'}, SLA: ${v.sla || '-'})`
      )
      .join('\n');

    const catalogContext = catalog
      .map(
        (c: {
          name?: string;
          category?: string;
          estimatedPrice?: number;
          defaultVendor?: string;
        }) =>
          `- ${c.name || 'Item'} | Kategori: ${c.category || 'Umum'} | Estimasi: Rp ${c.estimatedPrice || 0} | Vendor: ${c.defaultVendor || '-'}`
      )
      .join('\n');

    const systemInstruction = [
      'Anda adalah asisten AI Procurement ahli untuk sistem Awsproucement berbahasa Indonesia.',
      'Tugas Anda adalah mengubah permintaan pengadaan bahasa Indonesia dari pengguna menjadi draf Purchase Requisition (PR) terstruktur.',
      'Jika pengguna meminta lebih dari satu barang/jasa dalam satu kalimat, pecah menjadi beberapa item terpisah di dalam array items.',
      'Gunakan estimasi harga satuan dalam Rupiah (IDR) yang realistis untuk pasar korporasi Indonesia, atau cocokkan dengan Katalog Standar yang tersedia bila sesuai.',
      'Pilih recommendedVendor dari daftar Vendor Aktif yang tersedia jika cocok; jika tidak ada yang cocok, rekomendasikan nama vendor Indonesia yang masuk akal.',
      'Divisi wajib salah satu dari: ' + DIVISIONS.join(', ') + '.',
      'Kategori wajib salah satu dari: ' + CATEGORIES.join(', ') + '.',
      'Seluruh teks output harus dalam bahasa Indonesia yang profesional, ringkas, dan jelas.',
    ].join('\n');

    const userInput = `Permintaan pengguna: "${prompt}"

Daftar Vendor Aktif:
${vendorContext || '(Belum ada vendor terdaftar)'}

Referensi Katalog Standar:
${catalogContext || '(Belum ada katalog terdaftar)'}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: userInput,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description:
                'Ringkasan singkat 1 kalimat dalam bahasa Indonesia mengenai draf PR yang dibuat.',
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  itemName: {
                    type: 'string',
                    description: 'Nama barang atau jasa yang spesifik dan rapi.',
                  },
                  division: {
                    type: 'string',
                    enum: [...DIVISIONS],
                    description: 'Divisi pemohon yang paling relevan.',
                  },
                  category: {
                    type: 'string',
                    enum: [...CATEGORIES],
                    description: 'Kategori pengadaan yang paling tepat.',
                  },
                  qty: {
                    type: 'integer',
                    description: 'Jumlah unit atau paket minimal 1.',
                  },
                  unitPrice: {
                    type: 'integer',
                    description: 'Estimasi harga satuan dalam IDR (angka bulat tanpa titik).',
                  },
                  recommendedVendor: {
                    type: 'string',
                    description: 'Nama vendor yang direkomendasikan.',
                  },
                  notes: {
                    type: 'string',
                    description: 'Catatan spesifikasi singkat atau kebutuhan pengiriman.',
                  },
                },
                required: [
                  'itemName',
                  'division',
                  'category',
                  'qty',
                  'unitPrice',
                  'recommendedVendor',
                  'notes',
                ],
              },
            },
          },
          required: ['summary', 'items'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Model AI tidak mengembalikan draf PR. Silakan coba lagi.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    const items = Array.isArray(parsed?.items) ? parsed.items : [];

    const normalizedItems = items.map((item: Record<string, unknown>) => ({
      itemName: String(item.itemName || 'Barang Pengadaan'),
      division: DIVISIONS.includes(item.division as (typeof DIVISIONS)[number])
        ? item.division
        : 'Operasional',
      category: CATEGORIES.includes(item.category as (typeof CATEGORIES)[number])
        ? item.category
        : 'ATK & Perlengkapan',
      qty: Math.max(1, Math.round(Number(item.qty) || 1)),
      unitPrice: Math.max(1000, Math.round(Number(item.unitPrice) || 100000)),
      recommendedVendor: String(
        item.recommendedVendor || vendors[0]?.name || 'PT Sinar Teknologi Nusantara'
      ),
      notes: String(item.notes || 'Dibuat otomatis dari AI Procurement Agent.'),
    }));

    return NextResponse.json({
      summary: String(
        parsed?.summary ||
          `Berhasil menyusun ${normalizedItems.length} draf item pengadaan.`
      ),
      items: normalizedItems,
    });
  } catch (err: unknown) {
    console.error('AI PR generation error:', err);
    const message =
      err instanceof Error
        ? err.message
        : 'Terjadi kesalahan saat memproses permintaan AI Procurement.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
