import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

export const dynamic = 'force-dynamic';

export async function GET() {
  const wb = XLSX.utils.book_new();
  const headers = ['query', ...Array.from({ length: 38 }).map((_, i) => `field${i + 1}`)];
  const ws = XLSX.utils.aoa_to_sheet([headers, ['Acme Corp', ...Array(38).fill('')]]);
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  const res = new NextResponse(buf);
  res.headers.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.headers.set('Content-Disposition', 'attachment; filename="template.xlsx"');
  return res;
}
