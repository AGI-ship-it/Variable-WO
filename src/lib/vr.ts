/**
 * AGFS variable work order rules, following the to-be process agreed in Workshop 2 (12 Nov 2026):
 * stage gates (G1, G2, G3), margin floor, quote reminder at n − 2 days, follow-ups after completion,
 * status groups and next best action. Pure functions so every screen shares one source of truth.
 */
import { MARGIN_FLOOR, unitPrice } from '../data/mockM365Data';
import { VR_STAGES, type ActivityType, type Contract, type PricingLine, type VRStage, type VariableRequest } from '../types/crm';
import { formatAED, formatDate } from './format';

export const G2_THRESHOLD = 100_000;
export const VAT_RATE = 0.05;
const DAY = 86400_000;

export type TabKey = 'details' | 'survey' | 'pricing' | 'approvals' | 'po' | 'workorder' | 'invoice';

// ── Values and margin ─────────────────────────────────────────────────────────
export { unitPrice };
export const lineCost = (l: PricingLine) => l.qty * l.cost;
export const linePrice = (l: PricingLine) => l.qty * unitPrice(l);
export const lineMargin = (l: PricingLine) => (linePrice(l) ? (linePrice(l) - lineCost(l)) / linePrice(l) : 0);
const round2 = (n: number) => Math.round(n * 100) / 100;
/** Quote value before VAT */
export const requestValue = (r: VariableRequest) => round2(r.pricing.lines.reduce((n, l) => n + linePrice(l), 0));
export const requestCost = (r: VariableRequest) => round2(r.pricing.lines.reduce((n, l) => n + lineCost(l), 0));
export const requestMargin = (r: VariableRequest) => {
  const v = requestValue(r);
  return v ? (v - requestCost(r)) / v : 0;
};
export const marginOk = (r: VariableRequest) => requestMargin(r) >= MARGIN_FLOOR;
export const needsG2 = (r: VariableRequest) => requestValue(r) > G2_THRESHOLD;
export const stageIndex = (s: VRStage) => VR_STAGES.indexOf(s);
export const nextStage = (s: VRStage): VRStage | null => VR_STAGES[stageIndex(s) + 1] ?? null;
export const isClosed = (r: VariableRequest) => r.stage === 'Invoiced' && r.invoice.status === 'Posted';
export const poMatches = (r: VariableRequest) => !!r.po.number && Math.abs((r.po.value ?? 0) - requestValue(r)) < 0.5;

export function valueBand(v: number): string {
  if (v === 0) return 'Not priced';
  if (v <= 25_000) return 'A · up to AED 25k';
  if (v <= G2_THRESHOLD) return 'B · AED 25k–100k';
  return 'C · above AED 100k';
}
export const approvalRoute = (r: VariableRequest) => (needsG2(r) ? 'G1 site manager, then G2 BD or Commercial' : 'G1 site manager only');

export function poStatus(r: VariableRequest): string {
  if (r.po.number) return `${r.po.type === 'monthly' ? 'Monthly PO' : 'PO'} received · ${poMatches(r) ? 'matches quote' : 'value mismatch'}`;
  if (r.workOrder.completedOn) return 'Missing · work already completed';
  if (r.stage === 'Quote sent') return r.quote.reminderSentOn ? 'Awaiting · reminder sent' : 'Awaiting client PO';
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
export const quoteReminderOn = (r: VariableRequest) => (r.quote.sentOn ? addDays(r.quote.sentOn, r.quote.validDays - 2) : undefined);
export const quoteExpired = (r: VariableRequest) => {
  const e = quoteExpiry(r);
  return !!e && daysFromToday(e) < 0;
};
/** After completion: follow up every 3 working days until the invoice is raised; escalate after 2. */
export const followUpOn = (r: VariableRequest) =>
  r.workOrder.completedOn && !r.invoice.number ? addWorkingDays(r.followUps.lastOn ?? r.workOrder.completedOn, 3) : undefined;
export const followUpEscalated = (r: VariableRequest) => !!r.workOrder.completedOn && !r.invoice.number && r.followUps.count >= 2;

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
  const value = requestValue(r);
  const items: GateItem[] = (() => {
    switch (r.stage) {
      case 'New':
        return [
          {
            id: 'lead', label: 'Lead created in D365, pre-filled from the request', done: !!r.leadId,
            action: { label: 'Create lead', run: (x) => ({ patch: { leadId: ids(x).lead }, audit: `Lead ${ids(x).lead} created in D365, pre-filled from ${x.ref}.` }) },
          },
          {
            id: 'contract', label: 'Client code and contract matched', done: r.contractMatched,
            action: { label: 'Confirm match', run: (x) => ({ patch: { contractMatched: true }, audit: `Contract ${x.contract} and client code confirmed by the variation coordinator.` }) },
          },
        ];
      case 'Consolidated':
        return [
          { id: 'survey', label: 'Site survey recorded', done: r.survey.completed, tab: 'survey' },
          { id: 'lines', label: 'Priced from the schedule of rates, item master or vendor quotes', done: r.pricing.lines.length > 0, tab: 'pricing' },
          { id: 'margin', label: `Margin meets the ${MARGIN_FLOOR * 100}% floor, or a reason is given`, done: r.pricing.lines.length > 0 && (marginOk(r) || !!r.pricing.belowFloorReason), tab: 'pricing' },
        ];
      case 'Priced':
        return [
          { id: 'margin', label: `Margin meets the ${MARGIN_FLOOR * 100}% floor, or a reason is given`, done: marginOk(r) || !!r.pricing.belowFloorReason, tab: 'pricing' },
          { id: 'submitted', label: 'Quote generated and submitted for approval', done: !!r.quote.number && r.approvals.g1.status !== 'Not requested', tab: 'pricing' },
        ];
      case 'Approved':
        return [
          { id: 'g1', label: 'Site manager approval (G1)', done: r.approvals.g1.status === 'Approved', tab: 'approvals' },
          ...(needsG2(r) ? [{ id: 'g2', label: 'BD or Commercial approval (G2)', done: r.approvals.g2.status === 'Approved', tab: 'approvals' as TabKey }] : []),
          { id: 'quote', label: 'Quote generated from pricing', done: !!r.quote.number, tab: 'pricing' },
        ];
      case 'Quote sent':
        return [
          { id: 'ponum', label: 'Client PO recorded against the quote', done: !!r.po.number, tab: 'po' },
          { id: 'valid', label: 'Quote still within validity', done: !quoteExpired(r), tab: 'po' },
        ];
      case 'PO received':
        return [
          { id: 'attached', label: 'Client PO attached', done: r.po.attached, tab: 'po' },
          { id: 'match', label: `PO value matches the quote (${formatAED(value)})`, done: poMatches(r), tab: 'po' },
        ];
      case 'Job code':
        return [
          { id: 'g3', label: 'G3: variation job code has budget for the PO', done: r.jobCode.checked, tab: 'workorder' },
          { id: 'wo', label: 'Work order created in CAFM', done: !!r.workOrder.number, tab: 'workorder' },
        ];
      case 'In progress':
        return [
          { id: 'complete', label: 'Work completed with photos and client sign-off', done: !!r.workOrder.completedOn && r.workOrder.clientSignOff, tab: 'workorder' },
          { id: 'inv', label: 'Invoice raised for the PO value', done: !!r.invoice.number, tab: 'invoice' },
        ];
      case 'Invoiced':
        return [{ id: 'posted', label: 'Invoice posted by Finance in D365 Finance', done: r.invoice.status === 'Posted', tab: 'invoice' }];
    }
  })();
  return { next: nextStage(r.stage), items };
}

export const gateComplete = (r: VariableRequest) => gate(r).items.every((i) => i.done);

/** What each stage fixes, from the Workshop 2 pain points (P1–P12). */
export const STAGE_NOTES: Record<VRStage, string> = {
  New: 'Fixes P1: requests no longer typed into D365 by hand. The form or site app creates a pre-filled lead.',
  Consolidated: 'Fixes P2: one view of every variable lead, one reference, one owner. The survey is booked from the lead.',
  Priced: 'Fixes P3 and P10: prices from the schedule of rates, item master or vendor quotes, with margin on every line.',
  Approved: 'Fixes P4: G1 for every quote, G2 above AED 100,000, approved in one place instead of email and a bidding Excel.',
  'Quote sent': 'Fixes P5: the client gets a PO reminder at n − 2 days before the quote expires.',
  'PO received': 'Fixes P6: no work starts on a verbal or email approval. The PO number and value are checked first.',
  'Job code': 'Fixes P7, P8 and P11: G3 checks the variation job code has budget, instead of a long signature chain.',
  'In progress': 'Fixes P12: the PO value is visible on site, and extra scope goes back as a new request.',
  Invoiced: 'Fixes P9: the invoice is raised for the PO value in the Billing Power App and posted by Finance.',
};

/**
 * Patch for moving a request to any stage, forwards or backwards. Gates guide but do not block:
 * open checklist items are noted in the audit trail. Moving forward fills in the obvious dates.
 */
export function stagePatch(r: VariableRequest, target: VRStage): { patch: Partial<VariableRequest>; summary: string; type: ActivityType } | null {
  if (target === r.stage) return null;
  const now = new Date().toISOString();
  const forward = stageIndex(target) > stageIndex(r.stage);
  const open = gate(r).items.filter((i) => !i.done).length;
  const patch: Partial<VariableRequest> = { stage: target, stageEnteredOn: now };
  let type: ActivityType = 'Note';
  let summary = forward ? `Stage moved from ${r.stage} to ${target}.` : `Stage moved back from ${r.stage} to ${target}.`;
  if (forward && open) summary += ` ${open} checklist item${open === 1 ? ' was' : 's were'} still open at ${r.stage}.`;
  if (forward && stageIndex(target) >= stageIndex('Quote sent') && !r.quote.sentOn) {
    patch.quote = { ...r.quote, sentOn: now };
    if (target === 'Quote sent') {
      summary += r.quote.number ? ` Quote ${r.quote.number} sent to the client; PO reminder on day ${r.quote.validDays - 2}.` : '';
      type = 'Outlook Email';
    }
  }
  if (forward && stageIndex(target) >= stageIndex('PO received') && r.po.number && !r.po.receivedOn) patch.po = { ...r.po, receivedOn: now };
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
  if (next === 'Quote sent') {
    patch.quote = { ...r.quote, sentOn: now };
    summary = `Quote ${r.quote.number} sent to the client. Validity ${r.quote.validDays} days; PO reminder scheduled for day ${r.quote.validDays - 2}.`;
    type = 'Outlook Email';
  }
  if (next === 'PO received') patch.po = { ...r.po, receivedOn: r.po.receivedOn ?? now };
  return { patch, summary, type };
}

// ── Status view groups ────────────────────────────────────────────────────────
export const STATUS_GROUPS = ['Lead created', 'Quote sent', 'Work in progress', 'Work completed', 'Invoice to be raised', 'Invoiced'] as const;
export type StatusGroup = (typeof STATUS_GROUPS)[number];

/** Where the request sits in the status view, and whether it needs attention. */
export function statusGroup(r: VariableRequest): { index: number; label: StatusGroup; alert: boolean } {
  const g = (index: number, alert = false) => ({ index, label: STATUS_GROUPS[index], alert });
  if (r.invoice.number) return g(5);
  if (r.workOrder.completedOn) return r.po.number ? g(4, true) : g(3, true);
  if (stageIndex(r.stage) >= stageIndex('Job code')) return g(2);
  if (stageIndex(r.stage) >= stageIndex('Quote sent')) return g(1, quoteExpired(r) || (r.stage === 'PO received' && !poMatches(r)));
  return g(0);
}

// ── Reminders, SLA and next best action ───────────────────────────────────────
export type ReminderKind = 'duplicate' | 'triage' | 'g1' | 'g2' | 'quote' | 'po-mismatch' | 'g3' | 'followup-po' | 'followup-invoice' | 'post-invoice';

export interface Reminder {
  kind: ReminderKind;
  label: string;
  due: string;
  escalated?: boolean;
  /** Who owns it: Commercial for quote reminders, Operations after completion */
  owner: string;
}

export function reminders(r: VariableRequest): Reminder[] {
  if (r.consolidatedInto || isClosed(r)) return [];
  const out: Reminder[] = [];
  if (r.duplicateOfRef) out.push({ kind: 'duplicate', label: `Possible duplicate of ${r.duplicateOfRef}`, due: addWorkingDays(r.duplicateFlaggedOn ?? r.createdOn, 2), owner: 'Variation coordinator' });
  if (r.stage === 'New') out.push({ kind: 'triage', label: 'Consolidate the new lead', due: addWorkingDays(r.createdOn, 1), owner: 'Variation coordinator' });
  if (r.approvals.g1.status === 'Pending') out.push({ kind: 'g1', label: 'G1 approval pending (site manager)', due: addWorkingDays(r.approvals.g1.requestedOn ?? r.lastActivity, 1), owner: 'Site manager' });
  if (needsG2(r) && r.approvals.g2.status === 'Pending') out.push({ kind: 'g2', label: 'G2 approval pending (BD or Commercial)', due: addWorkingDays(r.approvals.g2.requestedOn ?? r.lastActivity, 2), owner: 'Commercial' });
  if (r.stage === 'Quote sent' && !r.po.number && !r.quote.reminderSentOn) {
    const rem = quoteReminderOn(r);
    if (rem) out.push({ kind: 'quote', label: quoteExpired(r) ? 'Quote expired with no PO' : `PO reminder, day ${r.quote.validDays - 2} of ${r.quote.validDays}`, due: rem, owner: 'Commercial' });
  }
  if (r.stage === 'PO received' && r.po.number && !poMatches(r) && !r.po.mismatchRaised) {
    out.push({ kind: 'po-mismatch', label: 'PO value does not match the quote', due: addWorkingDays(r.po.receivedOn ?? r.lastActivity, 1), owner: 'Commercial' });
  }
  if (r.stage === 'Job code' && !r.jobCode.checked) out.push({ kind: 'g3', label: 'G3 job code budget check', due: addWorkingDays(r.stageEnteredOn ?? r.lastActivity, 1), owner: 'Commercial' });
  const fu = followUpOn(r);
  if (fu) {
    const esc = followUpEscalated(r);
    out.push(r.po.number
      ? { kind: 'followup-invoice', label: esc ? 'Invoice not raised · escalate to site manager' : `Remind site team to raise invoice (follow-up ${r.followUps.count + 1})`, due: fu, escalated: esc, owner: 'Operations' }
      : { kind: 'followup-po', label: esc ? 'Completed without PO · escalate to site manager' : `Follow up client for missing PO (follow-up ${r.followUps.count + 1})`, due: fu, escalated: esc, owner: 'Operations' });
  }
  if (r.invoice.status === 'Raised' && r.invoice.raisedOn) out.push({ kind: 'post-invoice', label: 'Finance to post the invoice in D365 Finance', due: addWorkingDays(r.invoice.raisedOn, 2), owner: 'Finance' });
  return out.sort((a, b) => a.due.localeCompare(b.due));
}

export type SlaTone = 'good' | 'warn' | 'bad' | 'neutral';

export function slaState(r: VariableRequest): { label: string; tone: SlaTone } {
  if (r.consolidatedInto) return { label: 'Merged', tone: 'neutral' };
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
  duplicate: () => ({ title: 'Review possible duplicate', cta: 'Review duplicate', tab: 'details' }),
  triage: () => ({ title: 'Consolidate the new lead', cta: 'Go to checklist' }),
  g1: () => ({ title: 'Nudge the site manager for G1', cta: 'Send Teams nudge', channel: 'Teams' }),
  g2: () => ({ title: 'Nudge BD or Commercial for G2', cta: 'Send Teams nudge', channel: 'Teams' }),
  quote: (r) => (quoteExpired(r)
    ? { title: 'Quote expired: extend validity or chase the PO', cta: 'Open PO tab', tab: 'po' }
    : { title: 'Send PO reminder', cta: 'Send PO reminder', channel: 'Outlook' }),
  'po-mismatch': () => ({ title: 'Ask Commercial to resolve the PO mismatch', cta: 'Raise to Commercial', channel: 'Teams' }),
  g3: () => ({ title: 'Run the G3 job code budget check', cta: 'Open job code check', tab: 'workorder' }),
  'followup-po': (r) => (followUpEscalated(r)
    ? { title: 'Escalate missing PO to the site manager', cta: 'Escalate in Teams', channel: 'Teams' }
    : { title: 'Follow up the client for the PO', cta: 'Send follow-up', channel: 'Outlook' }),
  'followup-invoice': (r) => (followUpEscalated(r)
    ? { title: 'Escalate the missing invoice to the site manager', cta: 'Escalate in Teams', channel: 'Teams' }
    : { title: 'Remind site team to raise invoice', cta: 'Send Teams reminder', channel: 'Teams' }),
  'post-invoice': () => ({ title: 'Ask Finance to post the invoice', cta: 'Remind Finance', channel: 'Teams' }),
};

export function nextBestAction(r: VariableRequest): NextAction {
  if (isClosed(r)) return { title: 'Nothing to do', reason: 'Invoice posted. This request is closed.', cta: '', kind: 'done' };
  if (r.consolidatedInto) return { title: 'Nothing to do', reason: `Merged into ${r.consolidatedInto}.`, cta: '', kind: 'done' };
  const rs = reminders(r).filter((x) => x.kind !== 'triage');
  const top = rs.find((x) => x.escalated) ?? rs[0];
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
  const now = new Date().toISOString();
  const esc = followUpEscalated(r);
  const fu = { followUps: { count: r.followUps.count + 1, lastOn: now } };
  switch (kind) {
    case 'g1':
      return { type: 'Teams Message', summary: `Teams nudge sent to ${r.approvals.g1.approver} for G1 on ${r.quote.number}.`, toast: 'Teams nudge sent to the site manager' };
    case 'g2':
      return { type: 'Teams Message', summary: `Teams nudge sent to ${r.approvals.g2.approver} for G2 on ${r.quote.number}.`, toast: 'Teams nudge sent to Commercial' };
    case 'quote':
      return {
        patch: { quote: { ...r.quote, reminderSentOn: now } },
        type: 'Outlook Email',
        summary: `PO reminder sent to ${r.requestedBy.split(' · ')[0]}: ${r.quote.number} expires ${formatDate(quoteExpiry(r)!)}, please share the PO.`,
        toast: 'PO reminder sent to the client',
      };
    case 'po-mismatch':
      return {
        patch: { po: { ...r.po, mismatchRaised: true } },
        type: 'Teams Message',
        summary: `PO ${r.po.number} (${formatAED(r.po.value ?? 0)}) does not match ${r.quote.number} (${formatAED(requestValue(r))}). Commercial asked to agree a revised PO or quote with the client.`,
        toast: 'PO mismatch raised to Commercial',
      };
    case 'followup-po':
      return {
        patch: fu,
        type: esc ? 'Teams Message' : 'Outlook Email',
        summary: esc ? `Escalated to the site manager: ${r.workOrder.number} completed without a PO after ${r.followUps.count} follow-ups.` : `Follow-up ${r.followUps.count + 1} sent to the client: work completed, PO needed to raise the invoice.`,
        toast: esc ? 'Escalated to the site manager' : 'Follow-up sent to the client',
      };
    case 'followup-invoice':
      return {
        patch: fu,
        type: 'Teams Message',
        summary: esc ? `Escalated to the site manager: invoice for ${r.ref} not raised after ${r.followUps.count} follow-ups.` : `Follow-up ${r.followUps.count + 1}: ${r.supervisor} reminded to raise the invoice in the Billing Power App.`,
        toast: esc ? 'Escalated to the site manager' : 'Site team reminded to raise the invoice',
      };
    case 'post-invoice':
      return { type: 'Teams Message', summary: `Finance reminded to post ${r.invoice.number} in D365 Finance.`, toast: 'Finance reminded' };
    default:
      return null;
  }
}

/** Short initials for avatars, e.g. "Al Ghurair Properties LLC" → "AG". */
export const initials = (name: string) =>
  name.replace(/\b(LLC|Ltd\.?|Inc\.?)\b/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
