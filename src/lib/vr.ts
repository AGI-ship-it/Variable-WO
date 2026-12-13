/**
 * AGFS variable work order rules, following the to-be process agreed in Workshop 2 (12 Nov 2026):
 * stage gates, approvals, margin floor, quote reminder at n − 2 days, follow-ups after completion,
 * status groups and next best action. Pure functions so every screen shares one source of truth.
 */
import { ITEM_MASTER, MARGIN_FLOOR, unitPrice } from '../data/mockM365Data';
import { VR_PRIORITIES, VR_STAGES, type ActivityType, type LineSource, type VRPriority, type Contract, type PricingLine, type VRStage, type VariableRequest } from '../types/crm';
import { formatAED, formatDate } from './format';

export const G2_THRESHOLD = 100_000;
export const VAT_RATE = 0.05;
const DAY = 86400_000;

export type TabKey = 'details' | 'survey' | 'pricing' | 'po' | 'workorder' | 'invoice';

// ── Values and margin ─────────────────────────────────────────────────────────
export { unitPrice };
export const lineCost = (l: PricingLine) => l.qty * l.cost;
export const linePrice = (l: PricingLine) => l.qty * unitPrice(l);
/** Margin % = (total price − total cost) ÷ total cost */
export const lineMargin = (l: PricingLine) => (lineCost(l) ? (linePrice(l) - lineCost(l)) / lineCost(l) : 0);
const round2 = (n: number) => Math.round(n * 100) / 100;
/** Quote value before VAT */
export const requestValue = (r: VariableRequest) => round2(r.pricing.lines.reduce((n, l) => n + linePrice(l), 0));
export const requestCost = (r: VariableRequest) => round2(r.pricing.lines.reduce((n, l) => n + lineCost(l), 0));
/** Margin % = margin ÷ total cost */
export const requestMargin = (r: VariableRequest) => {
  const c = requestCost(r);
  return c ? (requestValue(r) - c) / c : 0;
};
export const marginOk = (r: VariableRequest) => requestMargin(r) >= MARGIN_FLOOR;
export const needsG2 = (r: VariableRequest) => requestValue(r) > G2_THRESHOLD;
export const stageIndex = (s: VRStage) => VR_STAGES.indexOf(s);
export const nextStage = (s: VRStage): VRStage | null => VR_STAGES[stageIndex(s) + 1] ?? null;
/** PO & Job Code is the last stage: complete once the client PO is in and Finance has the job code active. */
export const isClosed = (r: VariableRequest) => r.stage === 'PO & Job Code' && !!r.po.number && r.jobCode.checked;
export const poMatches = (r: VariableRequest) => !!r.po.number && Math.abs((r.po.value ?? 0) - requestValue(r)) < 0.5;

export function valueBand(v: number): string {
  if (v === 0) return 'Not priced';
  if (v <= 25_000) return 'A · up to \u20C3\u202F25k';
  if (v <= G2_THRESHOLD) return 'B · \u20C3\u202F25k–100k';
  return 'C · above \u20C3\u202F100k';
}

export function poStatus(r: VariableRequest): string {
  if (r.po.number) return `${r.po.type === 'monthly' ? 'Monthly PO' : 'PO'} received`;
  if (r.workOrder.completedOn) return 'Missing · work already completed';
  if (r.quote.sentOn) return r.quote.reminderSentOn ? 'Awaiting · reminder sent' : 'Awaiting client PO';
  return 'Not yet due';
}

/** Deterministic IDs that share the request's number, like the concept demo's one reference. */
export const ids = (r: VariableRequest) => {
  const [, yy, n] = r.ref.split('-');
  const num = Number(n);
  return {
    lead: `LEAD-${yy}-${String(num - 14).padStart(5, '0')}`,
    quote: `QUO-${yy}-${String(num - 79).padStart(5, '0')}`,
    wo: `WO-${yy}-${String(num + 5130).padStart(5, '0')}`,
    inv: `INV-${yy}-${String(num + 1442).padStart(5, '0')}`,
  };
};

// ── Dates (UAE working week: Monday to Friday) ────────────────────────────────
export const addDays = (iso: string, n: number) => new Date(new Date(iso).getTime() + n * DAY).toISOString();
export function addWorkingDays(iso: string, n: number): string {
  const d = new Date(iso);
  let added = 0;
  while (added < n) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return d.toISOString();
}
export const daysFromToday = (iso: string) =>
  Math.round((new Date(iso).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / DAY);

export const quoteExpiry = (r: VariableRequest) => (r.quote.sentOn ? addDays(r.quote.sentOn, r.quote.validDays) : undefined);
/** PO reminder: n − 2 days after the quote is sent, where n is the validity in days. */
export const quoteExpired = (r: VariableRequest) => {
  const e = quoteExpiry(r);
  return !!e && daysFromToday(e) < 0;
};
/** After completion: follow up every 3 working days until the invoice is raised; escalate after 2. */

// ── G3 job code budget check ──────────────────────────────────────────────────
export function g3(r: VariableRequest, c?: Contract) {
  const po = r.po.value ?? requestValue(r);
  const exists = !!c?.varExists;
  const available = c ? Math.max(c.varBudget - c.varUsed, 0) : 0;
  const short = exists ? Math.max(po - available, 0) : po;
  return { po, exists, available, short, covered: exists && short === 0 };
}

// ── Stage gates ───────────────────────────────────────────────────────────────
export interface GateItem {
  id: string;
  label: string;
  done: boolean;
  tab?: TabKey;
  /** One-click action from the checklist */
  action?: { label: string; run: (r: VariableRequest) => { patch: Partial<VariableRequest>; audit: string } };
}

export function gate(r: VariableRequest): { next: VRStage | null; items: GateItem[] } {
  const items: GateItem[] = (() => {
    switch (r.stage) {
      case 'New':
        return [
          // The D365 lead is created automatically with the request, so this step is always done.
          { id: 'lead', label: `Lead ${r.leadId ?? ids(r).lead} created in D365 automatically`, done: true },
          {
            id: 'confirm', label: 'Scope, location and owner confirmed', done: !!r.confirmedOn,
            action: { label: 'Confirm details', run: (x) => ({ patch: { confirmedOn: new Date().toISOString(), contractMatched: true }, audit: `Request details confirmed: ${x.title}, ${x.location || x.site}, owner ${x.supervisor}.` }) },
          },
        ];
      case 'Survey & Qualify':
        return [
          { id: 'survey', label: 'Site survey recorded', done: r.survey.completed, tab: 'survey' },
        ];
      case 'Pricing & Quotation':
        return [
          { id: 'lines', label: 'Services and materials priced from the item master', done: r.pricing.lines.length > 0, tab: 'pricing' },
          { id: 'margin', label: `Margin meets the ${MARGIN_FLOOR * 100}% floor, or a reason is given`, done: r.pricing.lines.length > 0 && (marginOk(r) || !!r.pricing.belowFloorReason), tab: 'pricing' },
          { id: 'submitted', label: 'Quote generated and submitted for approval', done: !!r.quote.number && r.approvals.g1.status !== 'Not requested', tab: 'pricing' },
          { id: 'g1', label: 'Site manager approval', done: r.approvals.g1.status === 'Approved', tab: 'pricing' },
          ...(needsG2(r) ? [{ id: 'g2', label: 'BD or Commercial approval', done: r.approvals.g2.status === 'Approved', tab: 'pricing' as TabKey }] : []),
          { id: 'sent', label: 'Approved quote sent to the client', done: !!r.quote.sentOn, tab: 'pricing' },
        ];
      case 'PO & Job Code':
        return [
          { id: 'ponum', label: 'Client PO received and attached', done: !!r.po.number && r.po.attached, tab: 'po' },
          { id: 'jobcode', label: 'Job code active (opened by Finance)', done: r.jobCode.checked, tab: 'po' },
        ];
    }
  })();
  return { next: nextStage(r.stage), items };
}

export const gateComplete = (r: VariableRequest) => gate(r).items.every((i) => i.done);

/** What each stage fixes, from the Workshop 2 pain points (P1–P12). */
/**
 * Patch for moving a request to any stage, forwards or backwards. Gates guide but do not block:
 * open checklist items are noted in the audit trail. Moving forward fills in the obvious dates.
 */
export function stagePatch(r: VariableRequest, target: VRStage): { patch: Partial<VariableRequest>; summary: string; type: ActivityType } | null {
  if (target === r.stage) return null;
  const now = new Date().toISOString();
  const forward = stageIndex(target) > stageIndex(r.stage);
  const patch: Partial<VariableRequest> = { stage: target, stageEnteredOn: now };
  let type: ActivityType = 'Note';
  let summary = forward ? `Stage moved from ${r.stage} to ${target}.` : `Stage moved back from ${r.stage} to ${target}.`;
  if (forward && stageIndex(target) >= stageIndex('PO & Job Code') && !r.quote.sentOn && r.quote.number) {
    patch.quote = { ...r.quote, sentOn: now };
    {
      summary += r.quote.number ? ` Quote ${r.quote.number} sent to the client; PO reminder on day ${r.quote.validDays - 2}.` : '';
      type = 'Outlook Email';
    }
  }
  if (forward && stageIndex(target) >= stageIndex('PO & Job Code') && r.po.number && !r.po.receivedOn) patch.po = { ...r.po, receivedOn: now };
  return { patch, summary, type };
}

/** Patch applied when a request moves to its next stage, with side effects per stage. */
export function advancePatch(r: VariableRequest): { patch: Partial<VariableRequest>; summary: string; type: ActivityType } | null {
  const next = nextStage(r.stage);
  if (!next || !gateComplete(r)) return null;
  const now = new Date().toISOString();
  const patch: Partial<VariableRequest> = { stage: next, stageEnteredOn: now };
  let summary = `Stage moved from ${r.stage} to ${next}.`;
  let type: ActivityType = 'Note';
  if (next === 'PO & Job Code' && !r.quote.sentOn) {
    patch.quote = { ...r.quote, sentOn: now };
    summary = `Quote ${r.quote.number} sent to the client. Validity ${r.quote.validDays} days; PO reminder scheduled for day ${r.quote.validDays - 2}.`;
    type = 'Outlook Email';
  }
  if (next === 'PO & Job Code') patch.po = { ...r.po, receivedOn: r.po.receivedOn ?? now };
  return { patch, summary, type };
}

// ── Status view groups ────────────────────────────────────────────────────────
/** The app's own flow, New to job code. Work on site and invoicing happen after handover (CAFM, Finance) and are not tracked here. */
export const STATUS_GROUPS = ['Lead created', 'Being priced', 'Quote sent', 'Job code issued'] as const;
export type StatusGroup = (typeof STATUS_GROUPS)[number];

/** Where the request sits in the status view, and whether it needs attention. */
export function statusGroup(r: VariableRequest): { index: number; label: StatusGroup; alert: boolean } {
  const g = (index: number, alert = false) => ({ index, label: STATUS_GROUPS[index], alert });
  if (r.jobCode.checked) return g(3);
  if (r.quote.sentOn) return g(2, quoteExpired(r));
  if (r.stage === 'Pricing & Quotation') return g(1);
  return g(0);
}

// ── Line source ────────────────────────────────────────────────────────────────
/** Where a line's price comes from and a one-line reference, e.g. "AGFS rate card 2026 v2 · SRV-1004".
 *  Lines off the rate card show their mark-up on cost, worked out from the line's own prices. */
export function lineSource(l: PricingLine): { source: LineSource; note: string } {
  const it = ITEM_MASTER.find((x) => x.code === l.code);
  const source = l.source ?? it?.source ?? 'Item master';
  if (source === 'Off rate card') {
    const up = l.cost ? Math.round(((l.sell - l.cost) / l.cost) * 100) : 0;
    return { source, note: `Not on rate card · cost + ${up}%` };
  }
  return { source, note: `${l.sourceNote ?? it?.sourceNote ?? 'D365 item master'} · ${l.code}` };
}

// ── Reminders, SLA and next best action ───────────────────────────────────────
export type ReminderKind = 'quote-sla' | 'g1' | 'g2' | 'quote' | 'po-mismatch' | 'g3';

export interface Reminder {
  kind: ReminderKind;
  label: string;
  due: string;
  escalated?: boolean;
  /** Who owns it */
  owner: string;
}

/** Quote SLA by priority, in days from when the request came in */
const QUOTE_SLA_DAYS: Record<VRPriority, number> = { Urgent: 1, High: 2, Normal: 3, Low: 5 };

export function reminders(r: VariableRequest): Reminder[] {
  if (isClosed(r)) return [];
  const out: Reminder[] = [];
  if (r.approvals.g1.status === 'Pending') out.push({ kind: 'g1', label: 'Site manager approval pending', due: addWorkingDays(r.approvals.g1.requestedOn ?? r.lastActivity, 1), owner: 'Site manager' });
  if (needsG2(r) && r.approvals.g2.status === 'Pending') out.push({ kind: 'g2', label: 'BD or Commercial approval pending', due: addWorkingDays(r.approvals.g2.requestedOn ?? r.lastActivity, 2), owner: 'Commercial' });
  // Quote SLA from the request's priority (24 hours to 5 days), until the quote is sent
  if (!r.quote.sentOn && r.stage !== 'PO & Job Code') {
    const p = VR_PRIORITIES.find((x) => x.id === (r.priority ?? 'Normal')) ?? VR_PRIORITIES[2];
    out.push({ kind: 'quote-sla', label: `Send the quote · ${p.hint}`, due: addDays(r.createdOn, QUOTE_SLA_DAYS[p.id]), owner: 'Commercial' });
  }
  // A sent quote that passed its validity with no PO
  if (r.stage === 'PO & Job Code' && r.quote.sentOn && !r.po.number && quoteExpired(r)) {
    out.push({ kind: 'quote', label: 'Quote past validity, no PO', due: quoteExpiry(r)!, owner: 'Commercial' });
  }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}

export type SlaTone = 'good' | 'warn' | 'bad' | 'neutral';

export function slaState(r: VariableRequest): { label: string; tone: SlaTone } {
  if (isClosed(r)) return { label: 'Met', tone: 'good' };
  const rs = reminders(r);
  if (rs.some((x) => x.escalated)) return { label: 'Escalated', tone: 'bad' };
  const soonest = rs[0];
  if (!soonest) return { label: 'On track', tone: 'good' };
  const d = daysFromToday(soonest.due);
  if (d < 0) return { label: 'Breached', tone: 'bad' };
  if (d === 0) return { label: 'Due today', tone: 'warn' };
  if (d <= 2) return { label: `${d}d left`, tone: 'warn' };
  return { label: 'On track', tone: 'good' };
}

export interface NextAction {
  title: string;
  reason: string;
  cta: string;
  kind: ReminderKind | 'gate' | 'advance' | 'done';
  channel?: 'Outlook' | 'Teams';
  tab?: TabKey;
  /** When the underlying reminder is due */
  due?: string;
  escalated?: boolean;
}

const ACTIONS: Record<ReminderKind, (r: VariableRequest) => Omit<NextAction, 'kind' | 'reason'>> = {
  g1: () => ({ title: 'Nudge the site manager to approve', cta: 'Send Teams nudge', channel: 'Teams' }),
  g2: () => ({ title: 'Nudge BD or Commercial to approve', cta: 'Send Teams nudge', channel: 'Teams' }),
  'quote-sla': () => ({ title: 'Price the work and send the quote', cta: 'Open Pricing', tab: 'pricing' }),
  quote: () => ({ title: 'Quote expired: ask the client, then requote or close', cta: 'Open PO tab', tab: 'po' }),
  'po-mismatch': () => ({ title: 'Ask Commercial to resolve the PO mismatch', cta: 'Raise to Commercial', channel: 'Teams' }),
  g3: () => ({ title: 'Job code budget check', cta: 'Open PO & Job Code', tab: 'po' }),
};

export function nextBestAction(r: VariableRequest): NextAction {
  if (isClosed(r)) return { title: 'Nothing to do', reason: 'PO received and the job code is active. This request is complete.', cta: '', kind: 'done' };
  const rs = reminders(r);
  const top = rs[0];
  if (top) {
    const d = daysFromToday(top.due);
    const when = d < 0 ? `${-d} day${d === -1 ? '' : 's'} overdue` : d === 0 ? 'due today' : `due ${formatDate(top.due)}`;
    return { ...ACTIONS[top.kind](r), kind: top.kind, reason: `${top.label}, ${when}. Owner: ${top.owner}.`, due: top.due, escalated: top.escalated };
  }
  const g = gate(r);
  const missing = g.items.find((i) => !i.done);
  if (missing) return { title: missing.label, reason: `Required to move to ${g.next ?? 'close'}.`, cta: missing.tab ? 'Go to step' : 'Go to checklist', kind: 'gate', tab: missing.tab };
  if (g.next) return { title: `Move to ${g.next}`, reason: 'All checks for this stage are complete.', cta: `Move to ${g.next}`, kind: 'advance' };
  return { title: 'Nothing to do', reason: 'All stages complete.', cta: '', kind: 'done' };
}

/** Execute a reminder-type action: returns the record patch, an audit entry and a toast. */
export function runReminder(r: VariableRequest, kind: ReminderKind): { patch?: Partial<VariableRequest>; type: ActivityType; summary: string; toast: string } | null {
  switch (kind) {
    case 'g1':
      return { type: 'Teams Message', summary: `Teams nudge sent to ${r.approvals.g1.approver} to approve ${r.quote.number}.`, toast: 'Teams nudge sent to the site manager' };
    case 'g2':
      return { type: 'Teams Message', summary: `Teams nudge sent to ${r.approvals.g2.approver} to approve ${r.quote.number}.`, toast: 'Teams nudge sent to Commercial' };
    case 'quote':
      // One PO reminder to the client while the quote is valid (no escalation)
      return {
        patch: { quote: { ...r.quote, reminderSentOn: new Date().toISOString() } },
        type: 'Outlook Email',
        summary: `PO reminder emailed to ${r.client} for ${r.quote.number} (${formatAED(requestValue(r))}).`,
        toast: 'PO reminder sent to the client',
      };
    case 'po-mismatch':
      return {
        patch: { po: { ...r.po, mismatchRaised: true } },
        type: 'Teams Message',
        summary: `PO ${r.po.number} (${formatAED(r.po.value ?? 0)}) does not match ${r.quote.number} (${formatAED(requestValue(r))}). Commercial asked to agree a revised PO or quote with the client.`,
        toast: 'PO mismatch raised to Commercial',
      };
    default:
      return null;
  }
}

/** Short initials for avatars, e.g. "Al Ghurair Properties LLC" → "AG". */
export const initials = (name: string) =>
  name.replace(/\b(LLC|Ltd\.?|Inc\.?)\b/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
