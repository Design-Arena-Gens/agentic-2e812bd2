import * as cheerio from 'cheerio';

export type FieldConfig = { name: string; pattern: string; flags?: string };

export function htmlToVisibleText(html: string): string {
  const $ = cheerio.load(html);
  // Remove script and style
  $('script, style, noscript').remove();
  const text = $('body').text();
  // Normalize whitespace
  return text.replace(/\s+/g, ' ').trim();
}

export function extractFieldsFromText(text: string, fields: FieldConfig[]): Record<string, string | null> {
  const results: Record<string, string | null> = {};
  for (const field of fields) {
    if (!field.name) continue;
    if (!field.pattern) {
      results[field.name] = null;
      continue;
    }
    let value: string | null = null;
    try {
      const re = new RegExp(field.pattern, field.flags || 'i');
      const m = text.match(re);
      if (m) {
        // Use first capturing group if present, else whole match
        value = m.length > 1 ? m[1] : m[0];
        if (value) value = value.trim();
      }
    } catch {
      value = null;
    }
    results[field.name] = value;
  }
  return results;
}
