import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { z } from 'zod';
import { searchWithSerpApi } from '@lib/search';
import { htmlToVisibleText, extractFieldsFromText } from '@lib/extract';

export const dynamic = 'force-dynamic';

const FieldSchema = z.object({
  name: z.string().min(1),
  pattern: z.string().optional().default(''),
  flags: z.string().optional().default('i'),
});

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    const provider = String(form.get('provider') || 'serpapi');
    const numResults = Number(form.get('numResults') || 5);
    const fieldsJson = String(form.get('fields') || '[]');
    const fields = z.array(FieldSchema).parse(JSON.parse(fieldsJson));

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing file' }, { status: 400 });
    }
    if (provider !== 'serpapi') {
      return NextResponse.json({ error: 'Unsupported provider' }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const wb = XLSX.read(buf, { type: 'buffer' });
    const sheetName = wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    const rows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Spreadsheet empty' }, { status: 400 });
    }
    if (!('query' in rows[0])) {
      return NextResponse.json({ error: "First sheet must include a 'query' column" }, { status: 400 });
    }

    const updatedRows: any[] = [];

    for (const row of rows) {
      const query = String(row['query']).trim();
      const accumulator: Record<string, string | null> = Object.fromEntries(fields.map((f) => [f.name, null]));

      if (!query) { updatedRows.push({ ...row, ...accumulator }); continue; }

      try {
        const results = await searchWithSerpApi(query, numResults);
        for (const r of results) {
          try {
            const resp = await fetch(r.url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AgenticExcelFiller/1.0; +https://vercel.com)' } });
            if (!resp.ok) continue;
            const html = await resp.text();
            const text = htmlToVisibleText(html);
            const extracted = extractFieldsFromText(text, fields);

            // Merge only if not already set
            for (const f of fields) {
              if (!accumulator[f.name] && extracted[f.name]) {
                accumulator[f.name] = extracted[f.name];
              }
            }

            // Early exit if all filled
            if (Object.values(accumulator).every((v) => v !== null)) {
              break;
            }
          } catch {}
        }
      } catch (e) {
        // If search fails, continue with empty values
      }

      updatedRows.push({ ...row, ...accumulator });
    }

    const outWb = XLSX.utils.book_new();
    const outWs = XLSX.utils.json_to_sheet(updatedRows);
    XLSX.utils.book_append_sheet(outWb, outWs, 'Results');
    const outBuf = XLSX.write(outWb, { type: 'buffer', bookType: 'xlsx' });

    const res = new NextResponse(outBuf);
    res.headers.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.headers.set('Content-Disposition', 'attachment; filename="filled.xlsx"');
    return res;
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Unknown error' }, { status: 500 });
  }
}
