/**
 * Copilot without AI: simple rules on the text and numbers the screens send, returning
 * the same shapes as the Claude version (server/copilot.ts). Used when no Claude API key
 * is set up, so every Copilot button still gives a useful answer. Nothing here can look
 * at photos or documents; those answers say so.
 */
import type {
  AiResult, Brief, BudgetWarning, MarginAdvice, PhotoReading, PoChance, PoReading, PriceSuggestion, SurveyAnswer, Topic, VoiceNote,
  budgetSchema, marginSchema, photoReadSchema, poChanceSchema, poReadSchema, priceLinesSchema, surveyAskSchema, voiceSchema,
} from './copilot.types';
import type { z } from 'zod';
import { draftFromRequest, findGaps, sentences, structureFindings, suggestFromPhotos } from './surveyAi';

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
  ({ ok: false, error: 'Voice notes need AI to turn speech into text. Type the findings instead, then ask Copilot to tidy them.' });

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

// ── Dashboard: variation budgets ──────────────────────────────────────────────

export function budgetWarning(d: z.infer<typeof budgetSchema>): AiResult<BudgetWarning> {
  const contracts = d.contracts.map((c) => {
    const left = Math.max(c.budget - c.used, 0);
    const waiting = c.awaitingPo.filter((q) => q.daysLeft >= 0).reduce((n, q) => n + q.value, 0);
    const pricing = c.inPricing.reduce((n, q) => n + q.value, 0);
    const site = c.name;
    if (!c.exists) {
      return { code: c.code, risk: 'high' as const, why: `${site} has no variation job code yet${waiting ? `, and ${aed(waiting)} of quotes are waiting for a PO` : ''}.`, action: 'Finance to set up the variation job code and budget.' };
    }
    if (waiting > left) {
      return { code: c.code, risk: 'high' as const, why: `${site}: ${aed(waiting)} of quotes are waiting for a PO, but only ${aed(left)} is left.`, action: `Finance to top up the budget by about ${aed(waiting - left)}.` };
    }
    const after = left - waiting - pricing;
    if (after < 0 || (c.budget > 0 && after < c.budget * 0.15)) {
      return { code: c.code, risk: 'medium' as const, why: `${site}: ${aed(left)} left; quotes waiting and work in pricing (${aed(waiting + pricing)}) would leave ${after < 0 ? `a gap of ${aed(-after)}` : `only ${aed(after)}`}.`, action: 'Commercial to warn Finance a top-up may be needed soon.' };
    }
    return { code: c.code, risk: 'low' as const, why: `${site}: ${aed(left)} left covers the ${aed(waiting + pricing)} in the pipeline.`, action: 'No action needed' };
  });
  const high = contracts.filter((c) => c.risk === 'high').length;
  const medium = contracts.filter((c) => c.risk === 'medium').length;
  const summary = high || medium
    ? `${high ? `${plural(high, 'contract')} at high risk` : ''}${high && medium ? ' and ' : ''}${medium ? `${plural(medium, 'contract')} to watch` : ''}. Act on the high ones before the next PO arrives.`
    : 'Every variation budget covers the quotes in the pipeline.';
  return ok({ summary, contracts });
}
