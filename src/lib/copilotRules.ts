/**
 * Varia without AI: simple rules on the text and numbers the screens send, returning
 * the same shapes as the Claude version (server/copilot.ts). Used when no Claude API key
 * is set up, so every Varia button still gives a useful answer. Nothing here can look
 * at photos or documents; those answers say so.
 */
import type {
  AiResult, Brief, CommsDraft, TaskHelp, MarginAdvice, PhotoReading, PoChance, PoReading, PriceSuggestion, SurveyAnswer, Topic, VoiceNote,
  commsSchema, taskHelpSchema, leadChatSchema, marginSchema, photoReadSchema, poChanceSchema, poReadSchema, priceLinesSchema, surveyAskSchema, voiceSchema,
} from './copilot.types';
import type { z } from 'zod';
import { draftFromRequest, findGaps, sentences, structureFindings, suggestFromPhotos, surveyReportText } from './surveyAi';

const ok = <T,>(data: T): AiResult<T> => ({ ok: true, data });
const aed = (n: number) => `AED ${Math.round(n).toLocaleString('en-US')}`;
const pc = (n: number) => `${Math.round(n * 100)}%`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const gapsOf = (findings: string, b: Brief) => findGaps(findings, b).filter((g): g is { section: Topic; ask: string } => g.section !== 'Condition');

// ── Site survey: questions ────────────────────────────────────────────────────

export function surveyAsk(d: z.infer<typeof surveyAskSchema>): AiResult<SurveyAnswer> {
  const q = d.question.toLowerCase();
  const has = d.findings.trim().length > 0;
  if (/\b(draft|start|template|outline)\b/.test(q) || (!has && /\b(write|tidy|rewrite)\b/.test(q))) {
    return ok({ title: 'First draft of the findings', reply: `${d.photos.length || /photo|picture|image/.test(q) ? 'Without AI the photos are not read, so this' : 'This'} is a first draft from the request. Fill in each blank section on site.`, findings: draftFromRequest(d.brief, d.photos.length), missing: [] });
  }
  if (/\b(tidy|tidied|rewrite|clean|structure|organi[sz]e|format|sort)\b/.test(q)) {
    if (!has) return ok({ title: 'Nothing to tidy yet', reply: 'The findings box is empty. Ask for a first draft, or write what you saw first.', findings: null, missing: gapsOf('', d.brief) });
    return ok({ title: 'Findings tidied', reply: 'Your findings are sorted into one line per section. Nothing was added or removed.', findings: structureFindings(d.findings), missing: [] });
  }
  const missing = gapsOf(d.findings, d.brief);
  const covered = [...new Set(sentences(d.findings).map((x) => x.section))];
  const reply = !has
    ? 'No findings written yet. Start with sizes and counts, then access, permits and safety.'
    : missing.length
      ? `The findings cover ${covered.join(', ').toLowerCase()}. Still missing: ${missing.map((m) => m.section.toLowerCase()).join(', ')}.`
      : 'The findings cover every section Pricing needs. Check the numbers before you complete the survey.';
  return ok({ title: missing.length ? 'What is still missing' : 'Findings look complete', reply, findings: null, missing });
}

// ── Site survey: photos ───────────────────────────────────────────────────────

export function readPhotos(d: z.infer<typeof photoReadSchema>): AiResult<PhotoReading> {
  const tips = suggestFromPhotos(d.brief, d.photos.length);
  return ok({
    summary: 'Without AI the photos are not looked at. These are the usual points for this kind of job: check each one against your photos.',
    findings: tips.map((t) => ({ section: t.section === 'Other' ? 'Condition' : t.section as Topic | 'Condition', text: t.text, photos: t.photos, confidence: 'low', ask: t.ask ?? null })),
  });
}

export const voiceNote = (_d: z.infer<typeof voiceSchema>): AiResult<VoiceNote> =>
  ({ ok: false, error: 'Voice notes need AI to turn speech into text. Type the findings instead, then ask Varia to tidy them.' });

// ── Pricing: quote lines ──────────────────────────────────────────────────────

type Catalog = z.infer<typeof priceLinesSchema>['catalog'];

/** The first number written before one of the words, e.g. "12 LED fittings" → 12. */
function countOf(text: string, words: string): number | undefined {
  const m = new RegExp(`(\\d+)\\s*(?:x\\s*|no\\.?\\s*|nos\\s*)?(?:[a-z0-9×-]+\\s+){0,2}?(?:${words})`, 'i').exec(text);
  return m ? Number(m[1]) : undefined;
}
/** The total area written in m², e.g. "about 60 m²" → 60. */
function areaOf(text: string): number | undefined {
  const all = [...text.matchAll(/(\d+(?:\.\d+)?)\s?(?:m²|m2|sqm|sq\.? ?m)\b/gi)].map((m) => Number(m[1]));
  return all.length ? all.reduce((a, b) => a + b, 0) : undefined;
}

interface Job { when: RegExp; build: (t: string, add: Add, assume: (s: string) => void) => void }
type Add = (name: RegExp, qty: number, reason: string) => void;

const JOBS: Job[] = [
  { when: /drain/i, build: (t, add, assume) => {
    const n = countOf(t, 'drains?|outlets?|gull(?:y|ies)') ?? (assume('No drain count found; 6 outlets assumed.'), 6);
    add(/roof drain/i, n, `${plural(n, 'drain outlet')} to clear and flush.`);
  } },
  { when: /paint|repaint|emulsion/i, build: (t, add, assume) => {
    const area = areaOf(t) ?? (assume('No wall area found; 100 m² assumed.'), 100);
    add(/emulsion paint/i, Math.max(1, Math.ceil((area * 2) / 10 / 18)), `Two coats over ${area} m² at about 10 m² per litre, in 18 L drums.`);
    add(/^painter$/i, Math.max(4, Math.ceil(area / 10)), `About 10 m² an hour for two coats over ${area} m².`);
  } },
  { when: /\bled\b|light|lamp|fitting/i, build: (t, add, assume) => {
    const n = countOf(t, 'fittings?|lights?|panels?|lamps?|luminaires?') ?? (assume('No fitting count found; 10 assumed.'), 10);
    add(/led panel/i, n, `${plural(n, 'fitting')} to replace.`);
    add(/electrician/i, Math.ceil(n * 0.75), `About 45 minutes a fitting for ${plural(n, 'fitting')}.`);
  } },
  { when: /cctv|camera/i, build: (t, add, assume) => {
    const n = countOf(t, 'cameras?|domes?') ?? (assume('No camera count found; 4 assumed.'), 4);
    add(/cctv/i, n, `${plural(n, 'camera')} from the findings.`);
    add(/electrician/i, n * 3, `About 3 hours a camera to fix, cable and set up.`);
  } },
  { when: /valve/i, build: (t, add) => {
    const n = countOf(t, 'valves?') ?? 1;
    add(/butterfly valve/i, n, `${plural(n, 'valve')} to replace.`);
    add(/hvac technician/i, n * 8, 'A day a valve, including drain-down and refill.');
    add(/helper/i, n * 8, 'A helper with the technician for the same time.');
  } },
  { when: /\bahu\b|fan motor/i, build: (t, add) => {
    const n = countOf(t, 'motors?|ahus?|units?') ?? 1;
    add(/fan motor/i, n, `${plural(n, 'fan motor')} to replace.`);
    add(/hvac technician/i, n * 8, 'A day a motor to change and align.');
    add(/test and commission/i, 1, 'Test and commission after the change.');
  } },
  { when: /package (?:ac )?unit|rooftop (?:package|ac)|\bac unit/i, build: (t, add) => {
    const n = countOf(t, 'package units?|ac units?|units?') ?? 1;
    add(/package ac unit/i, n, `${plural(n, 'unit')} to replace.`);
    add(/crane/i, 1, 'A crane day to lift the old and new units on the roof.');
    add(/removal and disposal/i, 1, 'Remove and dispose of the old unit.');
    add(/duct connections/i, 1, 'New duct connections to the new unit.');
    add(/isolator/i, 1, 'Isolator and controls wiring for the new unit.');
    add(/hvac technician/i, n * 24, 'Three days a unit to install.');
    add(/test and commission/i, 1, 'Test and commission the new unit.');
  } },
  { when: /chiller/i, build: (_t, add) => add(/chiller specialist/i, 1, 'An OEM specialist visit for the chiller.') },
  { when: /barrier|boom arm/i, build: (t, add) => {
    const n = countOf(t, 'barriers?|arms?') ?? 1;
    add(/barrier arm/i, n, `${plural(n, 'barrier arm')} to replace.`);
    add(/electrician/i, n * 3, 'About 3 hours an arm to fit and set up.');
  } },
  { when: /fire ?stop|penetration/i, build: (t, add, assume) => {
    const area = areaOf(t);
    const n = countOf(t, 'penetrations?|openings?');
    const qty = area ?? (n ? Math.max(1, Math.ceil(n * 0.25)) : (assume('No size or count of penetrations found; 5 m² assumed.'), 5));
    add(/fire stopping/i, qty, area ? `${area} m² from the findings.` : n ? `${plural(n, 'penetration')} at about 0.25 m² each.` : 'Assumed area, to be measured.');
  } },
  { when: /wayfinding|sign/i, build: (t, add) => {
    const n = countOf(t, 'signs?|brackets?') ?? 4;
    add(/sign bracket/i, n, `${plural(n, 'sign bracket set')}.`);
    add(/helper/i, Math.ceil(n * 1.5), 'About 1.5 hours a sign to fix.');
  } },
];

export function priceLines(d: z.infer<typeof priceLinesSchema>): AiResult<PriceSuggestion> {
  const t = `${d.brief.title}. ${d.brief.description}. ${d.findings}`;
  const lines = new Map<string, { code: string; qty: number; reason: string }>();
  const assumptions: string[] = [];
  const notCovered: string[] = [];
  const find = (catalog: Catalog, name: RegExp) => catalog.find((i) => name.test(i.name) || name.test(i.desc));
  const add: Add = (name, qty, reason) => {
    const item = find(d.catalog, name);
    if (!item || qty <= 0) return;
    const had = lines.get(item.code);
    lines.set(item.code, had ? { ...had, qty: had.qty + qty, reason: `${had.reason} ${reason}` } : { code: item.code, qty, reason });
  };
  const assume = (s: string) => { assumptions.push(s); };

  for (const job of JOBS) if (job.when.test(t)) job.build(t, add, assume);

  const high = /height|scaffold|ladder|ceiling|roof edge|façade|facade|level [5-9]/i.test(t);
  if (/scaffold(?:ing)? (?:subcontract|erect)|full scaffold|façade|facade/i.test(t)) add(/scaffolding subcontract/i, 1, 'Access scaffold for work on the façade.');
  else if (high) add(/scaffold tower/i, 2, 'Work at height noted; a mobile tower for 2 days.');
  const disposal = find(d.catalog, /removal and disposal/i);
  if (/\b(replace|remove|strip out|dispose)\b/i.test(t) && lines.size && !(disposal && lines.has(disposal.code))) {
    add(/removal and disposal/i, 1, 'Remove and dispose of what is taken out.');
  }

  const hours = [...lines.values()].reduce((n, l) => n + (d.catalog.find((i) => i.code === l.code)?.unit === 'hr' ? l.qty : 0), 0);
  const ooh = sentences(d.findings).some((x) => x.section === 'Out-of-hours work' && !/\b(no|not)\b/i.test(x.text));
  if (hours >= 16 || high || ooh) add(/supervision/i, Math.max(2, Math.ceil(hours * 0.1)), 'About a tenth of the labour hours for supervision.');

  if (!lines.size) {
    notCovered.push('No item in the item list matched the work described. Add lines by hand.');
  } else if (!hours) {
    add(/helper/i, 4, 'Half a day of helper time to move materials.');
  }
  if (ooh) notCovered.push('Out-of-hours work: the item list has normal-hours rates only, so add an uplift.');
  if (/permit|noc\b|approval/i.test(d.findings)) assumptions.push('A permit is noted; its fee is not in the item list.');
  if (!d.findings.trim()) assumptions.push('No survey findings yet, so the lines come from the request title alone.');

  return ok({ lines: [...lines.values()].map((l) => ({ ...l, qty: Math.round(l.qty * 100) / 100 })), assumptions: assumptions.slice(0, 4), notCovered });
}

// ── PO: reading the client's email ────────────────────────────────────────────

export function readPo(d: z.infer<typeof poReadSchema>): AiResult<PoReading> {
  if (!d.email?.trim()) {
    return { ok: false, error: 'Reading a PO document needs AI. Paste the text of the client\'s email instead, or type the PO details by hand.' };
  }
  const t = d.email;
  const isPo = /purchase order|\bP\.?O\.?\b|order number/i.test(t);
  const poNumber = /(?:purchase order|\bP\.?O\.?)\s*(?:number|no\.?|#|ref(?:erence)?)?\s*(?:is|:|#|-)?\s*([A-Z0-9][A-Z0-9/-]{3,})/i.exec(t)?.[1] ?? null;
  const amount = /(?:AED|Dhs?\.?)\s*([\d,]+(?:\.\d+)?)/i.exec(t)?.[1];
  const raw = amount ? Number(amount.replace(/,/g, '')) : null;
  const withVat = /(incl(?:uding|usive|\.)?\s*(?:of\s*)?(?:5\s*%\s*)?vat)|(vat\s*incl)/i.test(t);
  const value = raw == null ? null : withVat ? Math.round((raw / 1.05) * 100) / 100 : raw;
  const quoteRef = /\b(QUO-[A-Z0-9-]+)/i.exec(t)?.[1]?.replace(/[.,]$/, '') ?? null;
  const iso = /\b(\d{4}-\d{2}-\d{2})\b/.exec(t)?.[1];
  const dmy = /\b(\d{1,2})[/.](\d{1,2})[/.](\d{4})\b/.exec(t);
  const date = iso ?? (dmy ? `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}` : null);

  const notes: string[] = [];
  if (withVat && raw != null) notes.push(`The email shows ${aed(raw)} including VAT; the value before VAT is ${aed(value!)}.`);
  if (quoteRef && d.quoteNumber && quoteRef.toUpperCase() !== d.quoteNumber.toUpperCase()) notes.push(`The email quotes ${quoteRef}, but our quote is ${d.quoteNumber}.`);
  if (value != null && Math.abs(value - d.quoteValue) > Math.max(1, d.quoteValue * 0.005)) notes.push(`The PO value ${aed(value)} differs from our quote, ${aed(d.quoteValue)}.`);
  if (!poNumber) notes.push('No PO number found in the email.');
  if (raw == null) notes.push('No amount found in the email.');
  const firstWord = d.client.split(/\s+/)[0];
  if (firstWord && !new RegExp(firstWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(t)) notes.push(`The email does not mention ${d.client}; check who sent it.`);
  return ok({ isPo, poNumber, value, quoteRef, date, notes });
}

// ── PO: chance of getting it ──────────────────────────────────────────────────

export function poChance(d: z.infer<typeof poChanceSchema>): AiResult<PoChance> {
  const reasons: PoChance['reasons'] = [];
  let chance = 60;
  const used = d.validDays ? d.daysElapsed / d.validDays : 0;
  const left = Math.max(0, d.validDays - d.daysElapsed);

  if (d.expired) { chance = 10; reasons.push({ effect: 'lowers', text: 'The quote has expired, so it needs reissuing before a PO can come.' }); }
  else if (used >= 0.8) { chance -= 20; reasons.push({ effect: 'lowers', text: `Only ${plural(left, 'day')} of validity left.` }); }
  else if (used >= 0.5) { chance -= 8; reasons.push({ effect: 'lowers', text: `Over half the validity used (day ${d.daysElapsed} of ${d.validDays}).` }); }
  else { chance += 5; reasons.push({ effect: 'raises', text: `Early in the validity: day ${d.daysElapsed} of ${d.validDays}.` }); }

  if (d.reminderSent) { chance += 5; reasons.push({ effect: 'raises', text: 'A PO reminder has already gone out.' }); }
  else if (used >= 0.3 && !d.expired) { chance -= 5; reasons.push({ effect: 'lowers', text: 'No PO reminder sent yet.' }); }

  const won = d.history.filter((h) => /po received/i.test(h.outcome));
  const lost = d.history.filter((h) => /expired/i.test(h.outcome));
  if (won.length + lost.length >= 2) {
    const rate = won.length / (won.length + lost.length);
    chance += Math.round((rate - 0.5) * 30);
    const days = won.map((h) => h.daysToPo).filter((x): x is number => x != null);
    const avg = days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : null;
    reasons.push({ effect: rate >= 0.5 ? 'raises' : 'lowers', text: `${d.brief.client} raised a PO on ${won.length} of ${won.length + lost.length} earlier quotes${avg != null ? `, after about ${plural(avg, 'day')}` : ''}.` });
  }
  if (d.value >= 100_000) { chance -= 10; reasons.push({ effect: 'lowers', text: `A high value (${aed(d.value)}) usually needs more sign-off at the client.` }); }
  else if (d.value <= 10_000) { chance += 5; reasons.push({ effect: 'raises', text: `A small value (${aed(d.value)}) is quick for the client to approve.` }); }

  chance = Math.max(0, Math.min(100, chance));
  const level: PoChance['level'] = chance >= 65 ? 'likely' : chance >= 35 ? 'uncertain' : 'at risk';
  const contact = d.contact.split(' · ')[0] || 'team';
  const nextStep = d.expired ? `Reissue ${d.quoteNumber} with new validity and send it to ${contact}.`
    : !d.reminderSent && used >= 0.3 ? `Send ${contact} a PO reminder now.`
    : used >= 0.8 ? `Call ${contact} before the quote expires in ${plural(left, 'day')}.`
    : 'Wait for the PO; send a reminder at the halfway point.';
  const expiry = d.expired ? 'has now expired' : `is valid for ${plural(left, 'more day')}`;
  return ok({
    chance, level, nextStep, reasons: reasons.slice(0, 4),
    headline: `${level === 'likely' ? 'A PO looks likely' : level === 'uncertain' ? 'The PO is uncertain' : 'The PO is at risk'}: ${chance}% by these rules.`,
    email: {
      subject: `Purchase order for ${d.quoteNumber} – ${d.brief.title}`,
      body: `Dear ${contact},\n\nI hope you are well. We sent quotation ${d.quoteNumber} for ${d.brief.title} at ${d.brief.site}, at ${aed(d.value)} before VAT. The quotation ${expiry}.\n\nCould you let us know when we can expect the purchase order, so we can plan the work? We are happy to answer any questions on the scope.\n\nKind regards,\nAGFS Commercial team`,
    },
  });
}

// ── Pricing: margin against past jobs ─────────────────────────────────────────

const words = (s: string) => new Set(s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3));

export function marginAdvice(d: z.infer<typeof marginSchema>): AiResult<MarginAdvice> {
  const mine = words(`${d.brief.title} ${d.brief.description}`);
  const close = d.similar.filter((x) => [...words(x.title)].some((w) => mine.has(w)));
  const pool = close.length >= 2 ? close : d.similar;
  const margins = pool.map((x) => x.margin).sort((a, b) => a - b);
  const at = (p: number) => margins[Math.min(margins.length - 1, Math.max(0, Math.round(p * (margins.length - 1))))];
  const low = margins.length ? at(0.25) : d.floor;
  const high = margins.length ? Math.max(at(0.75), low) : d.floor + 0.1;
  const verdict: MarginAdvice['verdict'] = d.margin < low - 0.01 ? 'below similar jobs' : d.margin > high + 0.01 ? 'above similar jobs' : 'in line';

  const points: string[] = [];
  points.push(pool.length
    ? `${close.length >= 2 ? `${plural(close.length, 'similar past job')}` : `No close matches, so all ${plural(pool.length, 'past job')}`} sit between ${pc(low)} and ${pc(high)}.`
    : 'There are no past jobs to compare with, so only the margin floor is used.');
  const under = d.lines.filter((l) => l.cost > 0 && (l.sell - l.cost) / l.cost < d.floor);
  if (under.length) points.push(`${under.map((l) => l.name).slice(0, 3).join(', ')} ${under.length === 1 ? 'is' : 'are'} priced under the ${pc(d.floor)} floor.`);
  const labour = d.lines.filter((l) => l.unit === 'hr').reduce((n, l) => n + l.qty * l.cost, 0);
  if (d.cost && labour / d.cost >= 0.5) points.push(`Labour is ${pc(labour / d.cost)} of the cost, so the hours drive the price.`);
  const big = [...d.lines].sort((a, b) => b.qty * b.cost - a.qty * a.cost)[0];
  if (big && d.cost) points.push(`${big.name} is the biggest cost, ${pc((big.qty * big.cost) / d.cost)} of the total.`);

  const target = Math.max(low, d.floor);
  const suggestion = verdict === 'below similar jobs'
    ? `Raise the price to about ${aed(d.cost * (1 + target))} for a ${pc(target)} margin, in line with similar jobs.`
    : verdict === 'above similar jobs'
      ? 'The margin is above similar jobs. Keep it if the client accepts it; trim it only if the PO is at risk.'
      : 'Leave the price as it is.';
  return ok({
    verdict, typicalLow: low, typicalHigh: high, points: points.slice(0, 4), suggestion,
    headline: `This quote's ${pc(d.margin)} margin is ${verdict === 'in line' ? 'in line with' : verdict === 'below similar jobs' ? 'below' : 'above'} similar jobs.`,
  });
}

// ── Varia chat ────────────────────────────────────────────────────────
// Answers the common questions from the lead record (leadCopilot.ts) with fixed templates.

interface LeadLine { name: string; code: string; qty: number; unit: string; cost: number; sell: number }
interface LeadRecord {
  ref: string; leadId?: string; title: string; description: string; client: string; site: string; location?: string; stage: string;
  supervisor: string; requestedBy: string; neededBy?: string;
  survey: { notes: string; completed: boolean; date?: string; surveyor?: string; photos: number; booked?: string };
  surveyGaps: { section: string; ask: string }[];
  costDrivers: { label: string; hint: string }[];
  pricing: { lines: LeadLine[]; proposals?: { name: string; lines: LeadLine[]; archived?: boolean; id: string }[]; activeId?: string };
  calculated: { valueAED: number; costAED: number; marginOnCost: number };
  approvals: Record<string, { status: string; approver: string }>;
  quote: { number?: string; sentOn?: string; validDays: number; reminderSentOn?: string };
  po: { number?: string; value?: number };
  jobCode: { checked: boolean };
  budget: { exists: boolean; available: number; short: number; covered: boolean };
  contract?: { name: string; code: string };
  nextAction: { title: string; reason: string };
}

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const who = (s: string) => s.split(' · ')[0];
const sentencesAbout = (notes: string, re: RegExp) => notes.split(/(?<=[.;])\s+|\n/).map((x) => x.trim()).filter((x) => x && re.test(x));
const quoteEnds = (r: LeadRecord) => (r.quote.sentOn ? new Date(new Date(r.quote.sentOn).getTime() + r.quote.validDays * 86400_000) : undefined);

function recap(r: LeadRecord) {
  const lines = [
    `**${r.title}** for ${r.client} at ${r.site}${r.location ? `, ${r.location}` : ''}.`,
    '',
    `- **Stage:** ${r.stage} · owner ${r.supervisor}${r.neededBy ? ` · needed by ${day(r.neededBy)}` : ''}`,
    `- **Survey:** ${r.survey.completed ? `recorded${r.survey.surveyor ? ` by ${r.survey.surveyor}` : ''}${r.survey.date ? ` on ${day(r.survey.date)}` : ''}, ${plural(r.survey.photos, 'photo')}` : r.survey.booked ? `booked for ${day(r.survey.booked)}` : 'not done yet'}`,
    `- **Pricing:** ${r.pricing.lines.length ? `${aed(r.calculated.valueAED)} before VAT, ${pc(r.calculated.marginOnCost)} margin on cost, ${plural(r.pricing.lines.length, 'line')}` : 'no lines yet'}`,
    `- **Quote:** ${r.quote.number ? `${r.quote.number}${r.quote.sentOn ? `, sent ${day(r.quote.sentOn)}` : ', not sent yet'}` : 'not generated yet'}`,
    `- **PO:** ${r.po.number ? `${r.po.number}${r.po.value ? ` for ${aed(r.po.value)}` : ''}` : 'not received'}`,
    '',
    `**Next step:** ${r.nextAction.title}. ${r.nextAction.reason}`,
  ];
  return lines.join('\n');
}

function delays(r: LeadRecord) {
  const out: string[] = [];
  for (const g of r.surveyGaps.slice(0, 3)) out.push(`Survey has nothing on **${g.section.toLowerCase()}**: ${g.ask}`);
  for (const d of r.costDrivers) out.push(`**${d.label}:** ${d.hint}`);
  for (const [k, a] of Object.entries(r.approvals)) if (a.status === 'Pending' || a.status === 'Queried') out.push(`Approval ${k.toUpperCase()} is **${a.status.toLowerCase()}** with ${a.approver}.`);
  const ends = quoteEnds(r);
  if (ends && !r.po.number) {
    const left = Math.ceil((ends.getTime() - Date.now()) / 86400_000);
    out.push(left < 0 ? `The quote **expired** on ${day(ends.toISOString())}; it needs reissuing.` : `The quote expires in **${plural(left, 'day')}** and there is no PO yet.`);
  }
  if (!r.budget.covered && r.pricing.lines.length) out.push(r.budget.exists ? `The variation budget is short by **${aed(r.budget.short)}**; Finance must top it up before the job code opens.` : 'There is **no variation job code** on this contract yet.');
  return out.length ? `Things that could delay this job:\n\n${out.map((x) => `- ${x}`).join('\n')}` : 'Nothing in the record points to a delay right now.';
}

function checklist(r: LeadRecord) {
  const missing = new Set(r.surveyGaps.map((g) => g.section));
  const items: [string, string][] = [
    ['Measurements', 'Sizes, areas or lengths of the work area'],
    ['Quantities', `Counts of what is being ${/replace|install|repair/i.test(r.title) ? 'replaced, installed or repaired' : 'worked on'}`],
    ['Access', `Route to the work at ${r.site}${r.location ? `, ${r.location}` : ''}, lifts, keys and escorts`],
    ['Permits', 'Permit to work, NOC or client approval'],
    ['Out-of-hours work', 'Whether the work must be at night or at weekends'],
    ['Safety', 'Work at height, isolations and other hazards'],
  ];
  return `Site survey checklist for **${r.title}**:\n\n${items.map(([k, t]) => `- [${missing.has(k) ? ' ' : 'x'}] **${k}:** ${t}`).join('\n')}\n- [${r.survey.photos ? 'x' : ' '}] **Photos:** overview, close-ups and the access route\n\nTicked items already have details in the findings.`;
}

function pricingReview(r: LeadRecord) {
  if (!r.pricing.lines.length) return 'No pricing lines are recorded yet. Pricing needs the survey findings first: sizes, counts, access and any out-of-hours or safety needs.';
  const big = [...r.pricing.lines].sort((a, b) => b.qty * b.cost - a.qty * a.cost)[0];
  const under = r.pricing.lines.filter((l) => l.cost > 0 && (l.sell - l.cost) / l.cost < 0.15);
  return [
    `**${aed(r.calculated.valueAED)}** before VAT, cost ${aed(r.calculated.costAED)}, margin on cost **${pc(r.calculated.marginOnCost)}** (floor 15%).`,
    '',
    `- Biggest cost: **${big.name}**, ${pc((big.qty * big.cost) / (r.calculated.costAED || 1))} of the total.`,
    under.length ? `- Under the 15% floor: ${under.map((l) => l.name).join(', ')}.` : '- Every line is at or above the margin floor.',
    r.calculated.marginOnCost < 0.15 ? '- The overall margin is **below the floor**, so it needs a reason before approval.' : '',
  ].filter(Boolean).join('\n');
}

function compare(r: LeadRecord) {
  const props = (r.pricing.proposals ?? []).filter((p) => !p.archived);
  if (props.length < 2) return 'There is only one pricing draft on this lead, so there is nothing to compare yet. Add another draft (for example repair vs replace) to compare.';
  const rows = props.map((p) => {
    const value = p.lines.reduce((n, l) => n + l.qty * l.sell, 0);
    const cost = p.lines.reduce((n, l) => n + l.qty * l.cost, 0);
    return `| ${p.name}${p.id === r.pricing.activeId ? ' (active)' : ''} | ${aed(value)} | ${cost ? pc((value - cost) / cost) : 'n/a'} | ${p.lines.length} |`;
  });
  return `| Draft | Price before VAT | Margin | Lines |\n|---|---|---|---|\n${rows.join('\n')}`;
}

function missedCosts(r: LeadRecord) {
  const has = (re: RegExp) => r.pricing.lines.some((l) => re.test(l.name));
  const t = `${r.title} ${r.survey.notes}`;
  const out: string[] = [];
  if (!has(/supervision/i)) out.push('**Supervision:** no supervision hours are priced.');
  if (/height|roof|ceiling|façade|facade|scaffold/i.test(t) && !has(/scaffold|crane/i)) out.push('**Access equipment:** the work is at height but no scaffold or lift is priced.');
  if (/replace|remove|old/i.test(t) && !has(/removal|disposal/i)) out.push('**Removal and disposal** of the old items.');
  if (/unit|ac|ahu|chiller|motor|valve|pump/i.test(t) && !has(/test and commission/i)) out.push('**Test and commission** after the work.');
  if (/night|out of hours|weekend/i.test(r.survey.notes)) out.push('**Out-of-hours uplift:** the survey mentions night or weekend work, and the item rates are normal hours.');
  if (/permit|noc|civil defen/i.test(r.survey.notes)) out.push('**Permit fees** or authority inspections.');
  return out.length ? `Costs that may be missing:\n\n${out.map((x) => `- ${x}`).join('\n')}` : 'Nothing obvious is missing from the pricing for this kind of job.';
}

function email(r: LeadRecord, kind: 'update' | 'po' | 'finance') {
  const to = who(r.requestedBy);
  if (kind === 'finance') {
    return `**Handover to Finance: ${r.ref}${r.leadId ? ` · ${r.leadId}` : ''}**\n\n- Client: ${r.client}, ${r.site}\n- Work: ${r.title}\n- Contract: ${r.contract ? `${r.contract.name} (${r.contract.code})` : 'not matched'}\n- Quote: ${r.quote.number ?? 'not generated'} · ${aed(r.calculated.valueAED)} before VAT\n- Client PO: ${r.po.number ?? 'not received yet'}${r.po.value ? ` · ${aed(r.po.value)}` : ''}\n- Variation budget: ${r.budget.exists ? (r.budget.covered ? `covered (${aed(r.budget.available)} available)` : `short by ${aed(r.budget.short)}`) : 'no job code yet'}\n\nPlease ${r.budget.covered ? 'open the job code' : r.budget.exists ? 'top up the variation budget and open the job code' : 'set up the variation job code'} so the work can start.`;
  }
  const subject = kind === 'po' ? `Purchase order for ${r.quote.number ?? 'our quotation'} – ${r.title}` : `Update on ${r.title} – ${r.site}`;
  const body = kind === 'po'
    ? `We sent quotation ${r.quote.number ?? ''} for ${r.title} at ${r.site}, at ${aed(r.calculated.valueAED)} before VAT${quoteEnds(r) ? `, valid until ${day(quoteEnds(r)!.toISOString())}` : ''}.\n\nCould you let us know when we can expect the purchase order, so we can book the team?`
    : `A quick update on ${r.title} at ${r.site}${r.location ? `, ${r.location}` : ''}. The request is now at the **${r.stage}** stage${r.survey.completed ? ', and the site survey is complete' : ''}${r.quote.number ? `. Our quotation is ${r.quote.number}` : ''}.\n\nNext, ${r.nextAction.title.charAt(0).toLowerCase()}${r.nextAction.title.slice(1)}. We will keep you posted.`;
  return `**Subject:** ${subject}\n\nDear ${to},\n\n${body}\n\nKind regards,  \n${r.supervisor}  \nAGFS`;
}

export function leadChat(d: z.infer<typeof leadChatSchema>): AiResult<string> {
  let r: LeadRecord;
  try { r = JSON.parse(d.context) as LeadRecord; } catch { return { ok: false, error: 'Varia could not read this lead.' }; }
  const q = d.messages[d.messages.length - 1].content.toLowerCase();
  if (d.photos?.length) {
    // Without AI the photos are not looked at: give the usual checks for this job, numbered against the photos.
    const tips = suggestFromPhotos({ title: r.title, description: r.description, location: r.location }, d.photos.length);
    return ok(`Without AI I can't look at the ${d.photos.length} photo${d.photos.length === 1 ? '' : 's'}. Check ${d.photos.length === 1 ? 'it' : 'them'} for these points, then write what you see in the survey findings:\n\n` +
      tips.map((t) => `- **${t.section}:** ${t.text}${t.photos.length ? ` _(photo ${t.photos.join(', ')})_` : ''}${t.ask ? ` ${t.ask}` : ''}`).join('\n') +
      '\n\nUse **Save to site survey** to add the photos to this lead.');
  }
  const reply =
    /draft from the request|draft.*findings/.test(q) ? `A first draft of the findings from the request. Copy it into **Findings** on the survey screen, then fill in each blank on site.\n\n${draftFromRequest(r, r.survey.photos).split('\n').map((l) => `- ${l}`).join('\n')}`
    : /survey report/.test(q) ? (r.survey.notes.trim()
        ? `A draft survey report from the findings. Check it, then attach it to the site survey or download it.\n\n\`\`\`\n${surveyReportText(r, { surveyor: r.survey.surveyor ?? r.supervisor, date: r.survey.date, notes: r.survey.notes, photos: r.survey.photos })}\n\`\`\``
        : 'There are no findings yet, so there is nothing to put in a report. **Record the survey** on Survey & Qualify first, then ask again.')
    : /handover|finance/.test(q) ? email(r, 'finance')
    : /request for the po|\bpo\b.*(draft|email|request)|chase/.test(q) ? email(r, 'po')
    : /update|message|email|draft a client/.test(q) ? email(r, 'update')
    : /checklist/.test(q) ? checklist(r)
    : /still need|missing.*survey|survey.*missing|gaps?/.test(q) ? (r.surveyGaps.length ? `The survey says nothing yet about:\n\n${r.surveyGaps.map((g) => `- **${g.section}:** ${g.ask}`).join('\n')}\n\n${r.survey.completed ? '**Re-record the survey** with these details on Survey & Qualify, so Pricing can price from it.' : 'Add these when you **record the survey** on Survey & Qualify.'}` : 'Every topic Pricing needs has details in the survey.')
    : /access|safety|risk/.test(q) ? (() => {
        const found = sentencesAbout(r.survey.notes, /access|lift|ladder|crane|road|height|harness|isolat|permit|night|safety/i);
        return `${found.length ? `From the survey:\n\n${found.map((x) => `- ${x}`).join('\n')}` : 'The survey says nothing about access or safety yet.'}${r.costDrivers.length ? `\n\nTo plan for:\n\n${r.costDrivers.map((c) => `- **${c.label}:** ${c.hint}`).join('\n')}` : ''}`;
      })()
    : /compare|proposal|draft|option/.test(q) ? compare(r)
    : /missed|missing cost|forgot/.test(q) ? missedCosts(r)
    : /pric|margin|cost/.test(q) ? pricingReview(r)
    : /delay|risk|block/.test(q) ? delays(r)
    : /next|do now|should i/.test(q) ? `**${r.nextAction.title}.** ${r.nextAction.reason}`
    : /recap|summar|status|overview/.test(q) ? recap(r)
    : `Without AI I can answer set questions about this lead: a recap, the next step, what could delay it, survey gaps, a survey checklist, a pricing review, missing costs, a draft comparison, or drafts for a client update, a PO request and a Finance handover.\n\n${recap(r)}`;
  return ok(reply);
}

// ── Varia Comms: message drafts ───────────────────────────────────────
// English templates. Only the facts the user kept as chips go in.

export function draftMessage(d: z.infer<typeof commsSchema>): AiResult<CommsDraft> {
  let r: LeadRecord;
  try { r = JSON.parse(d.context) as LeadRecord; } catch { return { ok: false, error: 'Varia could not read this lead.' }; }
  const fact = (key: string) => d.facts.find((f) => f.key === key)?.value;
  const wa = d.channel === 'whatsapp';
  const contact = fact('contact');
  const site = fact('site');
  const quote = fact('quote');
  const stage = fact('stage');
  const po = fact('po');
  const next = fact('next');
  const ends = quoteEnds(r);
  const value = aed(r.calculated.valueAED);
  const extra = d.extra.map((x) => x.trim().replace(/\.?$/, '.'));
  const sign = `${r.supervisor} — AGFS`;

  if (d.purpose === 'finance') {
    const rows = [`Request: ${r.ref}`, `Work: ${r.title}`, site && `Site: ${site}`, quote && `Quote: ${quote}`, po && `Client PO: ${po}`,
      `Variation budget: ${r.budget.exists ? (r.budget.covered ? `covered, ${aed(r.budget.available)} available` : `short by ${aed(r.budget.short)}`) : 'no job code yet'}`];
    const ask = r.budget.covered ? 'Please open the job code so the work can start.' : r.budget.exists ? 'Please top up the budget and open the job code.' : 'Please set up the variation job code.';
    const body = `${wa ? 'Hi Finance team,' : 'Dear Finance team,'}\n\n${rows.filter(Boolean).map((x) => `• ${x}`).join('\n')}\n\n${[ask, ...extra].join(' ')}\n\nThanks,\n${sign}`;
    return ok({ subject: wa ? null : `Handover to Finance: ${r.ref} – ${r.title}`, body });
  }

  const name = contact ?? 'there';
  const hello = wa ? `Hi ${name},` : `Dear ${name},`;
  let main: string;
  let subject: string;
  if (d.purpose === 'po') {
    main = `We sent ${quote ? `quotation ${quote.split(' · ')[0]}` : 'our quotation'} for ${r.title}${site ? ` at ${site}` : ''}, at ${value} before VAT${ends ? `, valid until ${day(ends.toISOString())}` : ''}. Could you let us know when we can expect the purchase order, so we can book the team?`;
    subject = `Purchase order for ${quote?.split(' · ')[0] ?? 'our quotation'} – ${r.title}`;
  } else {
    main = `A quick update on ${r.title}${site ? ` at ${site}` : ''}.${stage ? ` It is now at the ${stage} stage` : ''}${r.survey.completed ? ', and the site survey is complete' : ''}${quote ? `. Our quotation is ${quote.split(' · ')[0]}` : ''}.${po ? ` Thank you for PO ${po}.` : ''}\n\n${next ? `Next: ${next.charAt(0).toLowerCase()}${next.slice(1)}. ` : ''}We will keep you posted.`;
    subject = `Update on ${r.title}${site ? ` – ${site}` : ''}`;
  }
  if (wa) main = main.replace(/\n\n/g, '\n');
  const body = [hello, '', main, ...(extra.length ? ['', extra.join(' ')] : []), '', wa ? 'Thanks,' : 'Kind regards,', sign].join('\n');
  return ok({ subject: wa ? null : subject, body });
}

// ── Dashboard: Varia on one Due today item ───────────────────────────────────

const FLOOR = 0.15;
const first = (name: string) => name.split(/\s+/)[0];

export function taskHelp(d: z.infer<typeof taskHelpSchema>): AiResult<TaskHelp> {
  let r: LeadRecord;
  try { r = JSON.parse(d.context) as LeadRecord; } catch { return { ok: false, error: 'Varia could not read this lead.' }; }
  const value = aed(r.calculated.valueAED);
  const margin = pc(r.calculated.marginOnCost);
  const job = `${r.title} at ${r.site}`;
  const sign = `Thanks,\n${r.supervisor}`;

  if (d.kind === 'quote-sla') {
    const steps: string[] = [];
    if (!r.survey.completed) steps.push(r.survey.booked ? `Finish the site survey booked for ${day(r.survey.booked)}.` : 'Book and finish the site survey.');
    r.surveyGaps.slice(0, 2).forEach((g) => steps.push(`Survey gap, ${g.section.toLowerCase()}: ${g.ask}`));
    if (!r.pricing.lines.length) steps.push('Price the work: the draft has no items yet. Suggested items can fill it from the survey.');
    else if (r.calculated.marginOnCost < FLOOR) steps.push(`Margin is ${margin}, under the 15% floor: raise prices or give a reason.`);
    if (r.pricing.lines.length && !r.quote.number) steps.push('Submit a draft as the quotation.');
    Object.values(r.approvals).filter((a) => a.status === 'Pending').forEach((a) => steps.push(`Waiting for ${a.approver} to approve.`));
    if (r.quote.number && !steps.length) steps.push(`Send quote ${r.quote.number} to the client.`);
    return ok({ summary: `The quote for ${job} is ${d.due}. ${steps.length ? `${plural(steps.length, 'step')} left before it can go out.` : 'Nothing is blocking it.'}`, steps, draft: null });
  }

  if (d.kind === 'quote') {
    // Requests raised by our own supervisor go to the client's team instead
    const raisedByUs = who(r.requestedBy) === r.supervisor;
    const name = raisedByUs ? `${r.client} team` : who(r.requestedBy);
    const ends = quoteEnds(r);
    return ok({
      summary: `Quote ${r.quote.number ?? ''} for ${value} expired${ends ? ` on ${day(ends.toISOString())}` : ''} with no PO.`.replace('  ', ' '),
      steps: ['Ask the client if the work is still needed.', 'If yes, submit a draft as a new quotation; if not, close the lead.'],
      draft: {
        channel: 'Outlook', to: name, subject: `${r.title}: is the work still needed?`,
        body: `Dear ${raisedByUs ? name : first(name)},\n\nOur quotation ${r.quote.number ?? ''} for ${job} (${value} before VAT) has now passed its validity without a purchase order.\n\nIs the work still needed? If so, we will send an updated quotation straight away. If not, we will close the request on our side.\n\nKind regards,\n${r.supervisor}\nAGFS`.replace('  ', ' '),
      },
    });
  }

  if (d.kind === 'g1' || d.kind === 'g2') {
    const a = r.approvals[d.kind];
    const approver = a?.approver ? who(a.approver) : (d.kind === 'g1' ? 'the site manager' : 'Commercial');
    return ok({
      summary: `${approver} has not approved quote ${r.quote.number ?? ''} yet; it is ${d.due}.`.replace('  ', ' '),
      steps: r.calculated.marginOnCost < FLOOR ? [`Margin is ${margin}, under the 15% floor: the reason given will be checked.`] : [],
      draft: {
        channel: 'Teams', to: approver, subject: null,
        body: `Hi ${first(approver)}, could you approve quote ${r.quote.number ?? ''} for ${job}? It is ${value} before VAT at a ${margin} margin${r.survey.completed ? ', and the site survey is complete' : ''}. The approval is ${d.due}. ${sign}`.replace('  ', ' '),
      },
    });
  }

  if (d.kind === 'po-mismatch') {
    return ok({
      summary: `Client PO ${r.po.number ?? ''} (${aed(r.po.value ?? 0)}) does not match quote ${r.quote.number ?? ''} (${value}).`,
      steps: ['Agree a revised PO or a revised quote with the client before the job code is opened.'],
      draft: { channel: 'Teams', to: 'Commercial', subject: null, body: `Hi team, PO ${r.po.number ?? ''} for ${job} is ${aed(r.po.value ?? 0)} but quote ${r.quote.number ?? ''} is ${value}. Can you agree a revised PO or quote with the client? ${sign}` },
    });
  }

  return ok({
    summary: `The job code check for ${job} is ${d.due}.`,
    steps: ['Confirm the client PO and open the variation job code.'],
    draft: { channel: 'Teams', to: 'Finance', subject: null, body: `Hi Finance, PO ${r.po.number ?? ''} is in for ${job} (${value} before VAT, quote ${r.quote.number ?? ''}). Please open the variation job code so the work can start. ${sign}` },
  });
}
