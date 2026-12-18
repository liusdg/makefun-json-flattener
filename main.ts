import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Fastest Nested JSON Flattener to Dotted CSV.
const VERSION = '1.1.0';

function needsQuote(s: string): boolean {
  return /[",\n\r]/.test(s);
}

function isPlainObject(v: unknown): boolean {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function flatten(obj: Record<string, unknown>, prefix: string, out: Record<string, unknown>): void {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? prefix + '.' + k : k;
    if (isPlainObject(v)) flatten(v as Record<string, unknown>, key, out);
    else out[key] = v;
  }
}

function cell(v: unknown): string {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  return needsQuote(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function build(text: string): string {
  const rows: Record<string, unknown>[] = JSON.parse(text);
  const flat = rows.map((r) => { const o: Record<string, unknown> = {}; flatten(r, '', o); return o; });
  const cols = [...new Set(flat.flatMap((o) => Object.keys(o)))].sort();
  const lines = [cols.join(',')];
  for (const o of flat) lines.push(cols.map((c) => cell(o[c])).join(','));
  return lines.join('\n') + '\n';
}

function outputName(name: string): string {
  return name.replace(/\.in$/, '.out');
}

function main(): void {
  const dir = '/input';
  const name = readdirSync(dir).find((f) => !f.startsWith('.'));
  if (!name) return;
  const text = readFileSync(join(dir, name), 'utf8');
  writeFileSync(join('/output', outputName(name)), build(text));
}

main();
