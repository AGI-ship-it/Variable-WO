/**
 * Client quotation as a real PDF, written by hand (no library): A4, Helvetica, selling prices only
 * (no cost or margin). Expired quotes carry an EXPIRED watermark and a notice.
 */
import { PEOPLE } from '../data/mockM365Data';
import type { Contract, PriceCategory, VariableRequest } from '../types/crm';
import { formatDate } from './format';
import { addDays, linePrice, quoteExpired, quoteExpiry, requestValue, VAT_RATE } from './vr';

const W = 595.28;
const H = 841.89;
const M = 48; // margin

// Helvetica widths (per 1000 em) for the characters that matter for alignment; others use an average.
const WIDTHS: Record<string, number> = {
  ' ': 278, ',': 278, '.': 278, '-': 333, ':': 278, '%': 889, '/': 278, '(': 333, ')': 333,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556, '8': 556, '9': 556,
  i: 222, l: 222, j: 222, t: 278, f: 278, r: 333, I: 278, m: 833, w: 722, W: 944, M: 833,
};
const textWidth = (s: string, size: number, bold = false) =>
  ([...s].reduce((n, c) => n + (WIDTHS[c] ?? (c === c.toUpperCase() && /[A-Z]/.test(c) ? 667 : 530)), 0) * size * (bold ? 1.05 : 1)) / 1000;

/** Keep to WinAnsi: swap typographic characters, drop anything else outside Latin-1. */
const clean = (s: string) =>
  s.replace(/•/g, '\x95').replace(/[—–−]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/[^\x20-\xFF]/g, '?');
const esc = (s: string) => clean(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function wrap(s: string, max: number, size: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of clean(s).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (textWidth(next, size) > max && line) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
}

class Page {
  ops: string[] = [];
  text(s: string, x: number, y: number, size = 10, opts: { bold?: boolean; color?: [number, number, number]; align?: 'left' | 'right' } = {}) {
    const w = opts.align === 'right' ? textWidth(clean(s), size, opts.bold) : 0;
    const [r, g, b] = opts.color ?? [0.13, 0.13, 0.13];
    this.ops.push(`${r} ${g} ${b} rg BT /${opts.bold ? 'F2' : 'F1'} ${size} Tf ${(x - w).toFixed(2)} ${y.toFixed(2)} Td (${esc(s)}) Tj ET`);
  }
  rect(x: number, y: number, w: number, h: number, [r, g, b]: [number, number, number]) {
    this.ops.push(`${r} ${g} ${b} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }
  line(x1: number, y1: number, x2: number, y2: number, [r, g, b]: [number, number, number] = [0.85, 0.85, 0.85], width = 0.6) {
    this.ops.push(`${r} ${g} ${b} RG ${width} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  }
  /** Large diagonal watermark, drawn first so it sits behind the content. */
  watermark(s: string, rgb = '0.99 0.86 0.86') {
    const c = Math.cos(Math.PI / 6).toFixed(4);
    const sn = Math.sin(Math.PI / 6).toFixed(4);
    this.ops.unshift(`${rgb} rg BT /F2 110 Tf ${c} ${sn} -${sn} ${c} 120 250 Tm (${esc(s)}) Tj ET`);
  }
}

function serialise(pages: Page[]): Uint8Array {
  const objs: string[] = [];
  const add = (body: string) => { objs.push(body); return objs.length; };
  const catalog = add('');
  const pagesId = add('');
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids: number[] = [];
  for (const p of pages) {
    const stream = p.ops.join('\n');
    const content = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`));
  }
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;

  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets: number[] = [];
  objs.forEach((body, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return bytes;
}

export interface QuoteDoc { blob: Blob; fileName: string; expired: boolean; validUntil?: string }

export function buildQuotePdf(r: VariableRequest, contract?: Contract): QuoteDoc {
  const NAVY: [number, number, number] = [0.106, 0.141, 0.2];
  const GREY: [number, number, number] = [0.42, 0.42, 0.42];
  const RED: [number, number, number] = [0.77, 0.16, 0.16];
  const issued = r.quote.sentOn ?? r.quote.generatedOn ?? new Date().toISOString();
  const validUntil = quoteExpiry(r) ?? addDays(issued, r.quote.validDays);
  const expired = quoteExpired(r);
  const pages: Page[] = [];
  let p = new Page();
  pages.push(p);
  let y = H - M;

  // Header band
  p.rect(0, H - 86, W, 86, NAVY);
  p.text('Al Ghurair FM', M, H - 44, 18, { bold: true, color: [1, 1, 1] });
  p.text('Facilities management · Variable works', M, H - 62, 9, { color: [0.8, 0.84, 0.9] });
  p.text('QUOTATION', W - M, H - 46, 20, { bold: true, color: [1, 1, 1], align: 'right' });
  p.text(r.quote.number ?? 'Draft', W - M, H - 63, 10, { color: [0.8, 0.84, 0.9], align: 'right' });
  y = H - 120;

  // Parties and references
  const kv = (k: string, v: string, x: number, yy: number) => { p.text(k, x, yy, 8, { color: GREY }); p.text(v, x, yy - 13, 10, { bold: true }); };
  kv('QUOTE TO', r.client, M, y);
  p.text(`${r.site}${r.location ? ` · ${r.location}` : ''}`, M, y - 27, 9, { color: GREY });
  if (contract) p.text(`Client code ${contract.clientCode} · Contract ${contract.code}`, M, y - 40, 9, { color: GREY });
  kv('QUOTE DATE', formatDate(issued), 330, y);
  kv('VALID UNTIL', formatDate(validUntil), 450, y);
  kv('REQUEST', r.ref, 330, y - 34);
  kv('LEAD', r.leadId ?? '-', 450, y - 34);
  y -= 78;

  if (!r.quote.sentOn && !expired) {
    p.rect(M, y - 26, W - 2 * M, 30, [0.95, 0.95, 0.96]);
    p.text('Draft: waiting for internal approval. Not yet sent to the client.', M + 10, y - 15, 9.5, { bold: true, color: GREY });
    y -= 42;
  }
  if (expired) {
    p.rect(M, y - 26, W - 2 * M, 30, [0.99, 0.93, 0.93]);
    p.text(`This quotation expired on ${formatDate(validUntil)}. Please ask for a revised quotation before raising a PO.`, M + 10, y - 15, 9.5, { bold: true, color: RED });
    y -= 42;
  }

  // Scope
  p.text('SCOPE OF WORK', M, y, 8, { bold: true, color: GREY });
  y -= 15;
  p.text(r.title, M, y, 12, { bold: true });
  y -= 15;
  if (r.description && r.description !== r.title) {
    for (const l of wrap(r.description, W - 2 * M, 9.5)) { p.text(l, M, y, 9.5, { color: [0.3, 0.3, 0.3] }); y -= 13; }
  }
  y -= 10;

  // Lines by category: client sees selling prices only
  const cols = { code: M + 6, desc: M + 80, units: 380, unit: 465, amount: W - M - 6 };
  const newPageIfNeeded = (need: number) => {
    if (y - need > 110) return;
    p = new Page(); pages.push(p); y = H - M;
  };
  const cats: PriceCategory[] = ['Services', 'Materials', 'Subcontractor'];
  for (const cat of cats) {
    const lines = r.pricing.lines.filter((l) => l.cat === cat);
    if (!lines.length) continue;
    newPageIfNeeded(60);
    p.text(cat, M, y, 11, { bold: true, color: NAVY });
    y -= 10;
    p.rect(M, y - 16, W - 2 * M, 18, [0.95, 0.95, 0.96]);
    p.text('Item code', cols.code, y - 11, 8, { bold: true, color: GREY });
    p.text('Description', cols.desc, y - 11, 8, { bold: true, color: GREY });
    p.text('Units', cols.units, y - 11, 8, { bold: true, color: GREY, align: 'right' });
    p.text('Unit price', cols.unit, y - 11, 8, { bold: true, color: GREY, align: 'right' });
    p.text('Amount (AED)', cols.amount, y - 11, 8, { bold: true, color: GREY, align: 'right' });
    y -= 30;
    let sub = 0;
    for (const l of lines) {
      const desc = wrap(l.desc.toLowerCase().startsWith(l.name.toLowerCase()) ? l.desc : `${l.name} - ${l.desc}`, cols.units - cols.desc - 50, 9);
      newPageIfNeeded(14 * desc.length + 8);
      p.text(l.code, cols.code, y, 9, { color: [0.06, 0.42, 0.74] });
      desc.forEach((d, i) => p.text(d, cols.desc, y - i * 12, 9));
      p.text(`${l.qty} ${l.unit}`, cols.units, y, 9, { align: 'right' });
      p.text(money(l.sell), cols.unit, y, 9, { align: 'right' });
      p.text(money(linePrice(l)), cols.amount, y, 9, { align: 'right' });
      sub += linePrice(l);
      y -= 12 * desc.length + 6;
      p.line(M, y + 2, W - M, y + 2, [0.9, 0.9, 0.9]);
      y -= 8;
    }
    p.text(`${cat} subtotal`, cols.unit, y, 9, { bold: true, align: 'right' });
    p.text(money(sub), cols.amount, y, 9, { bold: true, align: 'right' });
    y -= 26;
  }

  // Totals
  newPageIfNeeded(90);
  const value = requestValue(r);
  const vat = value * VAT_RATE;
  const tx = 360;
  p.line(tx, y + 8, W - M, y + 8, [0.75, 0.75, 0.75]);
  p.text('Subtotal before VAT', tx, y - 6, 10);
  p.text(`AED ${money(value)}`, W - M, y - 6, 10, { align: 'right' });
  p.text('VAT 5%', tx, y - 22, 10);
  p.text(`AED ${money(vat)}`, W - M, y - 22, 10, { align: 'right' });
  p.rect(tx - 8, y - 50, W - M - tx + 8, 22, NAVY);
  p.text('Total incl. VAT', tx, y - 43, 11, { bold: true, color: [1, 1, 1] });
  p.text(`AED ${money(value + vat)}`, W - M - 6, y - 43, 11, { bold: true, color: [1, 1, 1], align: 'right' });
  y -= 80;

  // Terms
  newPageIfNeeded(80);
  p.text('TERMS', M, y, 8, { bold: true, color: GREY });
  y -= 14;
  const terms = [
    `This quotation is valid for ${r.quote.validDays} days, until ${formatDate(validUntil)}.`,
    'Prices are in UAE dirhams (AED). VAT is charged at 5%.',
    `Work starts once we receive your purchase order quoting ${r.quote.number ?? 'this quotation'}.`,
  ];
  for (const t of terms) { p.text(`•  ${t}`, M, y, 9, { color: expired && t.startsWith('This quotation') ? RED : [0.25, 0.25, 0.25] }); y -= 13; }
  y -= 14;
  p.text(`Prepared by ${r.pricing.submittedBy ?? PEOPLE.pricing.name}, Pricing · Owner ${r.supervisor}`, M, y, 9, { color: GREY });

  // Watermark and footers
  pages.forEach((pg, i) => {
    if (expired) pg.watermark('EXPIRED');
    else if (!r.quote.sentOn) pg.watermark('DRAFT', '0.92 0.92 0.92');
    pg.line(M, 40, W - M, 40);
    pg.text(`${r.quote.number ?? 'Draft quotation'} · ${r.ref}`, M, 28, 8, { color: GREY });
    pg.text(`Page ${i + 1} of ${pages.length}`, W - M, 28, 8, { color: GREY, align: 'right' });
  });

  return {
    blob: new Blob([serialise(pages) as BlobPart], { type: 'application/pdf' }),
    fileName: `${r.quote.number ?? r.ref}${expired ? '-EXPIRED' : ''}.pdf`,
    expired,
    validUntil,
  };
}
