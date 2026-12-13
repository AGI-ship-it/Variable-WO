/**
 * Simulations for demos: what other people and systems do outside this screen
 * (approvers in Teams, the client's PO email, Finance opening the job code, CAFM job updates).
 * Pure functions: each returns the record patch, the log entries and a toast. The screen applies them.
 */
import { placeholderPhotos } from './photos';
import { ITEM_MASTER, PEOPLE } from '../data/mockM365Data';
import type { ActivityType, Contract, PricingLine, VariableRequest } from '../types/crm';
import { formatAED } from './format';
import { g3, ids, marginOk, needsG2, requestCost, requestValue } from './vr';

export interface SimLog { summary: string; type: ActivityType; actor?: string }
export interface SimResult {
  patch: Partial<VariableRequest>;
  logs: SimLog[];
  contract?: { code: string; changes: Partial<Contract> };
  toast: string;
  body?: string;
}
export interface SimItem { id: string; label: string; run: () => SimResult }
export interface SimGroup { title: string; items: SimItem[] }

const now = () => new Date().toISOString();
const first = (s: string) => s.split(' · ')[0];

// ── Approvals ─────────────────────────────────────────────────────────────────
/** An approver answers in Teams. Once fully approved, Pricing sends the quote to the client (sendQuote). */
export function approverReply(r: VariableRequest, who: 'g1' | 'g2', status: 'Approved' | 'Queried'): SimResult {
  const t = now();
  const a = { ...r.approvals[who], status, decidedOn: t, query: status === 'Queried' ? 'Please confirm the crane permit for the service road.' : undefined };
  const approvals = { ...r.approvals, [who]: a };
  const name = first(a.approver);
  if (status === 'Queried') {
    return { patch: { approvals }, logs: [{ summary: `${name} raised a query on ${r.quote.number}: "${a.query}"`, type: 'Teams Message', actor: name }], toast: `${name} raised a query`, body: a.query };
  }
  const g2Next = who === 'g1' && needsG2(r);
  if (g2Next) approvals.g2 = { ...approvals.g2, status: 'Pending', requestedOn: t };
  const done = approvals.g1.status === 'Approved' && (!needsG2(r) || approvals.g2.status === 'Approved');
  if (done) {
    return {
      patch: { approvals },
      logs: [{ summary: `${name} approved ${r.quote.number} in Teams. Ready to send to the client.`, type: 'Teams Message', actor: name }],
      toast: 'Quote approved',
      body: 'Send it to the client.',
    };
  }
  return {
    patch: { approvals },
    logs: [{ summary: `${name} approved ${r.quote.number} in Teams.${g2Next ? ` Sent to ${first(r.approvals.g2.approver)} (Commercial) to approve.` : ''}`, type: 'Teams Message', actor: name }],
    toast: `${name} approved`,
    body: g2Next ? 'Waiting for Commercial' : undefined,
  };
}

/** The approved quote goes to the client by email; the lead moves to the PO step. */
export function sendQuote(r: VariableRequest): SimResult {
  const t = now();
  return {
    patch: { quote: { ...r.quote, sentOn: t }, stage: 'PO & Job Code', stageEnteredOn: t },
    logs: [{ summary: `Quote ${r.quote.number} sent to ${PEOPLE.client.name} by email (${formatAED(requestValue(r))} before VAT), valid for ${r.quote.validDays} days. PO reminder on day ${r.quote.validDays - 2}.`, type: 'Outlook Email' }],
    toast: 'Quote sent',
    body: `${r.quote.number} is with the client. Next: PO & Job Code.`,
  };
}

// ── Client PO and job code ────────────────────────────────────────────────────
/**
 * The client's PO lands (email attachment captured into D365). Finance then opens the variation job code
 * in Finance & Operations. Any value difference is handled by Commercial in the background, not shown to the user.
 */
export function receivePo(r: VariableRequest, contract: Contract | undefined, po: { number: string; value: number; type?: 'single' | 'monthly' }, via: 'email' | 'manual'): SimResult {
  const t = now();
  const logs: SimLog[] = [
    {
      summary: via === 'email'
        ? `Client PO ${po.number} received by email from the client (${PEOPLE.client.name}) and attached to ${r.ref} (PO ${po.number}.pdf).`
        : `Client PO ${po.number} recorded and attached (PO ${po.number}.pdf).`,
      type: via === 'email' ? 'Outlook Email' : 'SharePoint Doc',
      actor: via === 'email' ? 'Power Automate' : undefined,
    },
  ];
  const diff = Math.round(po.value - requestValue(r));
  if (Math.abs(diff) >= 1) {
    logs.push({ summary: `PO value differs from ${r.quote.number} by ${formatAED(Math.abs(diff))}. Commercial confirmed it with the client.`, type: 'Note', actor: PEOPLE.commercial.name });
  }
  const patch: Partial<VariableRequest> = { po: { ...r.po, type: po.type ?? 'single', number: po.number, value: po.value, attached: true, receivedOn: t } };
  let contractChange: SimResult['contract'];
  if (contract) {
    const chk = g3({ ...r, po: { ...r.po, value: po.value } }, contract);
    const method = chk.covered ? 'covered' : chk.exists ? 'topup-difference' : 'created';
    const newBudget = chk.exists ? contract.varBudget + chk.short : po.value;
    // Each variation gets its own job code under the contract: …-V01, -V02 …
    const n = (contract.variations ?? contract.billed?.count ?? 0) + 1;
    const code = `${contract.code}-V${String(n).padStart(2, '0')}`;
    contractChange = { code: contract.code, changes: { varExists: true, varBudget: newBudget, varUsed: (chk.exists ? contract.varUsed : 0) + po.value, variations: n } };
    patch.jobCode = { checked: true, code, method, budgetAfter: newBudget, topUp: method === 'topup-difference' ? chk.short : undefined, checkedOn: t };
    logs.push({
      summary: method === 'covered'
        ? `Job code ${code} created for PO ${po.number}. Job code active.`
        : method === 'created'
          ? `Finance created job code ${code} for PO ${po.number}. Job code active.`
          : `Job code ${code} created for PO ${po.number}. Job code active.`,
      type: 'Note',
      actor: PEOPLE.billing.name,
    });
  }
  return { patch, logs, contract: contractChange, toast: 'PO received', body: patch.jobCode?.code ? `Job code ${patch.jobCode.code} is active` : undefined };
}

// ── CAFM job status (shown on the dashboard; the lead flow ends at the job code) ──
export type CafmStatus = 'Not started' | 'In progress' | 'Needs invoice' | 'Done';
export const cafmStatus = (r: VariableRequest): CafmStatus =>
  r.invoice.number ? 'Done' : r.workOrder.completedOn ? 'Needs invoice' : r.workOrder.number ? 'In progress' : 'Not started';

export function cafmNext(r: VariableRequest): SimResult | null {
  const t = now();
  const n = ids(r);
  switch (cafmStatus(r)) {
    case 'Not started':
      return { patch: { workOrder: { ...r.workOrder, number: n.wo, createdOn: t, progress: 10 } }, logs: [{ summary: `CAFM: work order ${n.wo} created and started.`, type: 'Note', actor: 'CAFM' }], toast: 'CAFM: work in progress', body: n.wo };
    case 'In progress':
      return { patch: { workOrder: { ...r.workOrder, progress: 100, completedOn: t, clientSignOff: true } }, logs: [{ summary: `CAFM: work order ${r.workOrder.number} completed and signed off by the client.`, type: 'Note', actor: 'CAFM' }], toast: 'CAFM: work done, needs invoice', body: r.workOrder.number };
    case 'Needs invoice':
      return { patch: { invoice: { number: n.inv, raisedOn: t, amount: r.po.value ?? requestValue(r), status: 'Raised' } }, logs: [{ summary: `Invoice ${n.inv} raised for ${formatAED(r.po.value ?? requestValue(r))}.`, type: 'Note', actor: PEOPLE.billing.name }], toast: 'Invoice raised', body: n.inv };
    default:
      return null;
  }
}

/** Budget used so far on this job: cost charged as the CAFM work progresses. */
export const consumed = (r: VariableRequest) => Math.round(requestCost(r) * (r.workOrder.progress / 100));

// ── Faster demos: other people's steps ────────────────────────────────────────
function surveyDone(r: VariableRequest): SimResult {
  return {
    patch: { survey: { ...r.survey, notes: r.survey.notes || 'Measured on site. Access is clear; no permit needed.', photos: Math.max(r.survey.photos, 4), photoFiles: r.survey.photoFiles?.length ? r.survey.photoFiles : placeholderPhotos(r.title, 4, now()), completed: true, date: now(), surveyor: r.supervisor, report: `Survey report ${r.ref}.pdf` } },
    logs: [{ summary: `${r.supervisor} recorded the site survey with ${Math.max(r.survey.photos, 4)} photos and the survey report.`, type: 'SharePoint Doc', actor: r.supervisor }],
    toast: 'Site survey recorded',
  };
}

function samplePricing(r: VariableRequest): SimResult {
  const pick = (code: string, qty: number): PricingLine => {
    const m = ITEM_MASTER.find((x) => x.code === code)!;
    return { id: `pl-${code}-${Date.now().toString(36)}`, cat: m.cat, code: m.code, name: m.name, desc: m.desc, qty, unit: m.unit, cost: m.cost, sell: m.sell };
  };
  const lines = [pick('SRV-1001', 16), pick('SRV-1002', 16), pick(ITEM_MASTER.find((x) => x.cat === 'Materials')!.code, 1)];
  const ps = r.pricing.proposals ?? [];
  const open = ps.find((x) => x.id === r.pricing.activeId && !x.archived);
  const no = ps.reduce((n, x) => Math.max(n, x.no), 0) + 1;
  const proposals = open
    ? ps.map((x) => (x.id === open.id ? { ...x, lines } : x))
    : [...ps, { id: `P${no}-${Date.now().toString(36)}`, no, name: `Draft ${no}`, lines, createdOn: now() }];
  const activeId = open ? open.id : proposals[proposals.length - 1].id;
  return { patch: { pricing: { ...r.pricing, lines, proposals, activeId } }, logs: [{ summary: `Pricing filled from the item master: ${lines.map((l) => l.code).join(', ')}.`, type: 'Note', actor: PEOPLE.pricing.name }], toast: 'Pricing filled', body: `${lines.length} lines` };
}

/** What can be simulated for this lead right now. */
export function simGroups(r: VariableRequest, contract: Contract | undefined): SimGroup[] {
  const out: SimGroup[] = [];
  if (r.stage === 'Survey & Qualify' && !r.survey.completed) {
    out.push({ title: 'Site team', items: [{ id: 'survey', label: 'Supervisor records the site survey', run: () => surveyDone(r) }] });
  }
  if (r.stage === 'Pricing & Quotation') {
    if (!r.pricing.lines.length) out.push({ title: 'Pricing', items: [{ id: 'price', label: 'Fill pricing from the item master', run: () => samplePricing(r) }] });
    const items: SimItem[] = [];
    if (r.approvals.g1.status === 'Pending') {
      items.push({ id: 'g1-ok', label: `${first(r.approvals.g1.approver)} approves (site manager)`, run: () => approverReply(r, 'g1', 'Approved') });
      items.push({ id: 'g1-q', label: `${first(r.approvals.g1.approver)} raises a query`, run: () => approverReply(r, 'g1', 'Queried') });
    } else if (r.approvals.g1.status === 'Approved' && needsG2(r) && r.approvals.g2.status === 'Pending') {
      items.push({ id: 'g2-ok', label: `${first(r.approvals.g2.approver)} approves (Commercial)`, run: () => approverReply(r, 'g2', 'Approved') });
      items.push({ id: 'g2-q', label: `${first(r.approvals.g2.approver)} raises a query`, run: () => approverReply(r, 'g2', 'Queried') });
    }
    if (items.length) out.push({ title: 'Approvers (Teams)', items });
  }
  if (r.stage === 'PO & Job Code' && !r.po.number) {
    const v = requestValue(r);
    const num = () => `45007${String(Math.floor(Math.random() * 1e5)).padStart(5, '0')}`;
    out.push({
      title: 'Client',
      items: [
        { id: 'po', label: 'Client emails the PO', run: () => receivePo(r, contract, { number: num(), value: v }, 'email') },
        { id: 'po-diff', label: 'Client emails a PO for a different value', run: () => receivePo(r, contract, { number: num(), value: Math.round(v * 0.97) }, 'email') },
        { id: 'po-month', label: 'Client emails a monthly PO', run: () => receivePo(r, contract, { number: num(), value: v, type: 'monthly' }, 'email') },
      ],
    });
  }
  if (r.jobCode.checked) {
    const next = cafmNext(r);
    const label = { 'Not started': 'CAFM: work order created', 'In progress': 'CAFM: work completed', 'Needs invoice': 'Finance raises the invoice', Done: '' }[cafmStatus(r)];
    if (next) out.push({ title: 'After the job code (dashboard status)', items: [{ id: 'cafm', label, run: () => next }] });
  }
  return out;
}

/** Pricing submits the quote for approval (the same as the Pricing screen's submit button). */
function submitQuote(r: VariableRequest): SimResult {
  const t = now();
  const quote = ids(r).quote;
  return {
    patch: {
      quote: { ...r.quote, number: quote, generatedOn: t, validDays: 14 },
      pricing: { ...r.pricing, submittedBy: PEOPLE.pricing.name, belowFloorReason: marginOk(r) ? undefined : r.pricing.belowFloorReason || 'Agreed rate with the client' },
      approvals: { g1: { ...r.approvals.g1, status: 'Pending', requestedOn: t }, g2: needsG2(r) ? { ...r.approvals.g2, status: 'Pending', requestedOn: t } : r.approvals.g2 },
    },
    logs: [{ summary: `${PEOPLE.pricing.name} submitted quote ${quote} for approval at ${formatAED(requestValue(r))} before VAT.`, type: 'Teams Message', actor: PEOPLE.pricing.name }],
    toast: 'Quote generated and submitted for approval',
    body: quote,
  };
}

/** The simulation for one open checklist item, when someone or something else can complete it. */
export function gateSim(r: VariableRequest, contract: Contract | undefined, itemId: string): SimItem | null {
  const g1 = r.approvals.g1.status;
  const g2 = r.approvals.g2.status;
  switch (itemId) {
    case 'survey':
      return r.survey.completed ? null : { id: itemId, label: 'Supervisor records it', run: () => surveyDone(r) };
    case 'lines':
      return r.pricing.lines.length ? null : { id: itemId, label: 'Fill from item master', run: () => samplePricing(r) };
    case 'margin':
      return r.pricing.lines.length && !marginOk(r) && !r.pricing.belowFloorReason
        ? { id: itemId, label: 'Give a reason', run: () => ({ patch: { pricing: { ...r.pricing, belowFloorReason: 'Agreed rate with the client' } }, logs: [{ summary: 'Reason for pricing below the margin floor: agreed rate with the client.', type: 'Note' }], toast: 'Reason added' }) }
        : null;
    case 'submitted':
      return r.pricing.lines.length && !r.quote.number ? { id: itemId, label: 'Pricing submits it', run: () => submitQuote(r) } : null;
    case 'g1':
      return g1 === 'Pending' ? { id: itemId, label: `${first(r.approvals.g1.approver)} approves`, run: () => approverReply(r, 'g1', 'Approved') } : null;
    case 'g2':
      return g1 === 'Approved' && g2 === 'Pending' ? { id: itemId, label: `${first(r.approvals.g2.approver)} approves`, run: () => approverReply(r, 'g2', 'Approved') } : null;
    case 'ponum':
      return r.po.number ? null : { id: itemId, label: 'Client emails the PO', run: () => receivePo(r, contract, { number: `45007${String(Math.floor(Math.random() * 1e5)).padStart(5, '0')}`, value: requestValue(r) }, 'email') };
    default:
      return null;
  }
}
