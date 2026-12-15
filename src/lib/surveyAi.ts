/**
 * Varia help for site survey findings. Simulated: simple rules on the text,
 * no model is called. A real build would send the findings, the request and
 * the photo captions to Azure OpenAI and return the same shapes.
 */
import { formatDate } from './format';
import type { VariableRequest } from '../types/crm';

export const SECTIONS = ['Measurements', 'Quantities', 'Access', 'Permits', 'Out-of-hours work', 'Safety', 'Condition'] as const;
export type Section = (typeof SECTIONS)[number];

const RULES: [Section, RegExp][] = [
  ['Permits', /\b(permit|ptw|noc|approval|civil defen[cs]e|authority)\b/i],
  ['Out-of-hours work', /\b(night|out[- ]of[- ]hours|after hours|weekend|ooh|friday)\b/i],
  ['Safety', /\b(harness|ppe|height|scaffold|isolat\w*|hazard\w*|asbestos|fall|lockout|barricad\w*)\b/i],
  ['Access', /\b(access|lift|hatch|ladder|stair\w*|route|loading bay|gate|key|escort)\b/i],
  ['Measurements', /(m²|m2|m³|\b\d+(\.\d+)?\s?(m|mm|cm|metres?|meters?|sqm|ft)\b|\blevels?\b|\bfloors?\b|\barea\b|\blength\b|\bwidth\b|\bheight\b)/i],
  ['Quantities', /\b\d+\s?(x\s)?([a-z]+\s)?(no\.?|nos|pcs|units?|[a-z]+s)\b/i],
];

const LABELLED = new RegExp(`^(${SECTIONS.join('|')})\\s*:\\s*`, 'i');

function classify(sentence: string): Section {
  for (const [section, re] of RULES) if (re.test(sentence)) return section;
  return 'Condition';
}

/** Split free text into sentences, keeping lines that already have a section label. */
export function sentences(text: string): { section: Section; text: string }[] {
  const out: { section: Section; text: string }[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(LABELLED);
    if (m) {
      const rest = line.slice(m[0].length).trim();
      if (rest) out.push({ section: SECTIONS.find((x) => x.toLowerCase() === m[1].toLowerCase()) ?? 'Condition', text: rest });
      continue;
    }
    const clean = line.replace(/\b(approx|approximately|abt)\.?\s*/gi, 'about ');
    for (const sentence of clean.split(/(?<!\bno\.)(?<=[.;!?])\s+(?=[A-Za-z0-9])/i)) {
      // Clauses in one sentence can belong to different sections ("service lift, night work only").
      // A clause with no clear section stays with the one before it.
      let prev: { section: Section; text: string } | null = null;
      for (const c of sentence.split(/,\s+/)) {
        const t = c.trim().replace(/[.;]$/, '');
        if (!t) continue;
        const sec = classify(t);
        if (prev && (sec === prev.section || sec === 'Condition')) prev.text += `, ${t}`;
        else { prev = { section: sec, text: t }; out.push(prev); }
      }
    }
  }
  return out;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const tidy = (s: string) => cap(s.replace(/\s+/g, ' ').trim());

/** Rewrite the findings as one line per section, in a fixed order. */
export function structureFindings(text: string): string {
  const groups = new Map<Section, string[]>();
  for (const s of sentences(text)) groups.set(s.section, [...(groups.get(s.section) ?? []), tidy(s.text)]);
  return SECTIONS.filter((x) => groups.has(x)).map((x) => `${x}: ${groups.get(x)!.join('. ')}.`).join('\n');
}

/** Sections that the findings do not cover yet, with a question for each. */
export function findGaps(text: string, r: Pick<VariableRequest, 'site' | 'location'>): { section: Section; ask: string }[] {
  const have = new Set(sentences(text).map((s) => s.section));
  const ask: Record<Exclude<Section, 'Condition'>, string> = {
    Measurements: 'Sizes, areas or lengths Pricing can measure from.',
    Quantities: 'How many items or units, with counts.',
    Access: `How the team reaches the work at ${r.site}${r.location ? `, ${r.location}` : ''}.`,
    Permits: 'Any permit to work, NOC or client approval needed.',
    'Out-of-hours work': 'Whether the work must be at night or at weekends.',
    Safety: 'Working at height, isolations or other hazards.',
  };
  return (Object.keys(ask) as (keyof typeof ask)[]).filter((x) => !have.has(x)).map((x) => ({ section: x, ask: ask[x] }));
}

/** A first draft from the request, for the supervisor to complete on site. */
export function draftFromRequest(r: Pick<VariableRequest, 'site' | 'location' | 'title' | 'description'>, photoCount: number): string {
  const where = `${r.site}${r.location ? `, ${r.location}` : ''}`;
  const lines = [
    `Condition: ${tidy(r.title)} at ${where}.${r.description ? ` ${tidy(r.description).replace(/\.?$/, '.')}` : ''}`,
    'Measurements: ',
    'Quantities: ',
    'Access: ',
    'Safety: ',
  ];
  if (photoCount) lines.push(`Condition: ${photoCount} photo${photoCount === 1 ? '' : 's'} taken, see Site photos.`);
  return lines.join('\n');
}

// ── Suggested findings from site photos ───────────────────────────────────────
// Simulated: a real build would send the photos to a vision model (Azure OpenAI)
// with the request's scope, and get back the same shape.

export interface PhotoSuggestion {
  id: string;
  section: Section | 'Other';
  text: string;
  /** 1-based photo numbers the suggestion is drawn from */
  photos: number[];
  confidence: 'high' | 'medium' | 'low';
  /** A question to confirm on site, when the photos can't settle it */
  ask?: string;
}

type Kind = { test: RegExp; condition: string; quantities: string; ask: string };
const KINDS: Kind[] = [
  { test: /drain/i, condition: 'Debris and silt at the drain grates; standing water next to two outlets.', quantities: 'About 6 roof drain outlets visible, 2 partly blocked.', ask: 'Count the drains on every roof, including any hidden by plant.' },
  { test: /paint|repaint/i, condition: 'Flaking and marked paint on walls, worst at handrail height.', quantities: 'Wall area in view roughly 60 to 80 m² per level.', ask: 'Measure wall and ceiling areas on each level.' },
  { test: /light|led|lamp/i, condition: 'Several fittings out or flickering; diffusers yellowed.', quantities: 'About 12 fittings in view; 600 × 600 recessed panels.', ask: 'Count fittings per area and note any emergency units.' },
  { test: /\bac\b|ahu|chiller|hvac|fan|package unit/i, condition: 'Unit casing corroded at the base; insulation damaged on the pipework.', quantities: '1 unit in view; nameplate shows model and capacity.', ask: 'Record the nameplate details and the refrigerant type.' },
  { test: /valve|leak|water|pipe/i, condition: 'Corrosion and staining around the joint; signs of an active leak.', quantities: '1 valve body visible, around DN150.', ask: 'Confirm the pipe size and whether the line can be isolated.' },
  { test: /barrier|bollard/i, condition: 'Impact damage; the arm or post is bent out of line.', quantities: '1 damaged unit; base fixings look intact.', ask: 'Check the motor and controller before pricing a new arm.' },
  { test: /cctv|camera/i, condition: 'Coverage gaps at the entry and corners of the car park.', quantities: 'Space for about 8 dome cameras on the soffits.', ask: 'Confirm the NVR has free channels and where it is.' },
  { test: /cladding|façade|facade/i, condition: 'One panel displaced; fixings missing on one edge.', quantities: '1 panel affected, about 1.2 × 2.4 m.', ask: 'Check neighbouring panels for loose fixings.' },
  { test: /floor|tile/i, condition: 'Floor tiles lifting and gaps at the joints.', quantities: 'Affected area roughly 20 m².', ask: 'Measure the full affected area and the tile type.' },
  { test: /fire stop|penetration|riser/i, condition: 'Open service penetrations with no fire-rated sealing.', quantities: 'About 4 to 5 open penetrations per level in view.', ask: 'Measure the penetrations on every level listed.' },
  { test: /ev charger|charger/i, condition: 'Visitor bays near the core; the nearest DB is about 30 m away.', quantities: '6 bays suitable; wall mounting possible.', ask: 'Check the spare capacity in the basement DB.' },
];

/** Findings suggested from the photos, for the supervisor to approve, edit or dismiss. */
export function suggestFromPhotos(r: Pick<VariableRequest, 'title' | 'description' | 'location'>, photoCount: number): PhotoSuggestion[] {
  if (!photoCount) return [];
  const all = Array.from({ length: photoCount }, (_, i) => i + 1);
  const first = all.slice(0, Math.min(2, photoCount));
  const last = photoCount > 2 ? [photoCount] : first;
  const k = KINDS.find((x) => x.test.test(`${r.title} ${r.description}`));
  const high = /roof|façade|facade|level [5-9]|riser|height|ceiling/i.test(`${r.title} ${r.location ?? ''}`);
  const out: PhotoSuggestion[] = [];
  if (k) {
    out.push({ id: 'cond', section: 'Condition', text: k.condition, photos: first, confidence: 'high' });
    out.push({ id: 'qty', section: 'Quantities', text: k.quantities, photos: all.slice(0, 3), confidence: 'medium', ask: k.ask });
  } else {
    out.push({ id: 'other', section: 'Other', text: 'The photos do not clearly show the work area, so no quantities can be read from them.', photos: first, confidence: 'high', ask: 'Add close-ups of the work area and the access route.' });
  }
  out.push({ id: 'access', section: 'Access', text: `Work area reached from ${r.location ? `the ${r.location}` : 'the main circulation route'}; no obstructions in view.`, photos: last, confidence: 'medium', ask: 'Confirm access times with the site team.' });
  if (high) out.push({ id: 'safety', section: 'Safety', text: 'Work at height: edge protection or harness points will be needed.', photos: first, confidence: 'medium' });
  return out;
}

// ── Cost drivers for Pricing ──────────────────────────────────────────────────
// Simulated: read from the same section rules as above. A real build would ask the
// model what in the findings changes the price.

export interface CostDriver {
  id: string;
  tone: 'warn' | 'info';
  label: string;
  hint: string;
}

const NEGATED = /\b(no|none|not needed|not required|n\/a)\b/i;

/** Things in the findings that change the price, for the supervisor to check before recording. */
export function costDrivers(text: string): CostDriver[] {
  if (!text.trim()) return [];
  const found = sentences(text);
  const has = (section: Section) => found.some((x) => x.section === section && !NEGATED.test(x.text));
  const out: CostDriver[] = [];
  if (has('Safety')) out.push({ id: 'safety', tone: 'warn', label: 'Safety measures', hint: 'Allow for access equipment, isolations or a safety supervisor.' });
  if (has('Out-of-hours work')) out.push({ id: 'ooh', tone: 'warn', label: 'Out-of-hours work', hint: 'Price the labour at out-of-hours rates.' });
  if (has('Permits')) out.push({ id: 'permit', tone: 'warn', label: 'Permit or approval', hint: 'Allow lead time for the permit before the start date.' });
  if (has('Access')) out.push({ id: 'access', tone: 'info', label: 'Access to plan', hint: 'Allow time to move people and materials to the work area.' });
  if (!found.some((x) => x.section === 'Measurements' || x.section === 'Quantities')) {
    out.push({ id: 'size', tone: 'warn', label: 'No sizes or counts yet', hint: 'Pricing cannot size the labour and materials without them.' });
  }
  return out;
}

/** The survey report Varia drafts from the findings: used on the survey screen and in Ask Varia. */
export function surveyReportText(
  r: { ref: string; title: string; client: string; site: string; location?: string },
  sv: { surveyor: string; date?: string; notes: string; photos: number },
): string {
  const findings = sv.notes.split('\n').map((l) => l.trim()).filter(Boolean);
  const on = formatDate(sv.date ?? new Date().toISOString());
  return [
    `Site survey report · ${r.ref}`,
    r.title,
    `Client: ${r.client}`,
    `Site: ${r.site}${r.location ? `, ${r.location}` : ''}`,
    `Surveyed by ${sv.surveyor} on ${on}`,
    '',
    'Findings',
    ...findings.map((l) => `• ${l}`),
    '',
    'Photos',
    sv.photos ? `${sv.photos} photo${sv.photos === 1 ? '' : 's'} attached to ${r.ref}.` : 'No photos attached.',
    '',
    'Next step',
    'Pricing & Quotation prices the work from these findings.',
  ].join('\n');
}
