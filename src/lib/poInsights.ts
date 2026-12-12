/**
 * Checks shown on the PO & job code step before the PO is recorded.
 * They mirror what happens on recording (see receivePo in simulate.ts): a PO that differs
 * from the quote by AED 1 or more is confirmed by Commercial, and Finance covers, tops up
 * or creates the variation job code.
 */
import type { Contract, VariableRequest } from '../types/crm';
import { daysFromToday, quoteExpiry, requestValue } from './vr';

export type PoMatch =
  | { status: 'none' }
  | { status: 'match' }
  | { status: 'below' | 'above'; diff: number; pct: number };

/** Compare the PO value with the quote value, both before VAT. */
export function poMatch(quoteValue: number, poValue: number | undefined): PoMatch {
  if (!poValue || !quoteValue) return { status: 'none' };
  const diff = Math.round(poValue - quoteValue);
  if (Math.abs(diff) < 1) return { status: 'match' };
  return { status: diff < 0 ? 'below' : 'above', diff: Math.abs(diff), pct: Math.abs(diff) / quoteValue };
}

export interface BudgetForecast {
  /** covered: the budget has room · topup: Finance tops up the shortfall · create: no variation job code yet */
  outcome: 'covered' | 'topup' | 'create';
  budget: number;
  used: number;
  available: number;
  po: number;
  short: number;
  budgetAfter: number;
  usedAfter: number;
}

/** What recording a PO of this value does to the contract's variation job code budget. */
export function budgetForecast(c: Pick<Contract, 'varExists' | 'varBudget' | 'varUsed'>, po: number): BudgetForecast {
  const exists = c.varExists;
  const budget = exists ? c.varBudget : 0;
  const used = exists ? c.varUsed : 0;
  const available = Math.max(budget - used, 0);
  const short = exists ? Math.max(po - available, 0) : po;
  return {
    outcome: !exists ? 'create' : short === 0 ? 'covered' : 'topup',
    budget, used, available, po, short,
    budgetAfter: exists ? budget + short : po,
    usedAfter: used + po,
  };
}

/**
 * A made-up client email carrying a PO, for trying the PO reading without a real document.
 * The email is sample text; Copilot really reads it.
 */
export function samplePoEmail(r: VariableRequest, quoteValue: number): string {
  const digits = r.ref.replace(/\D/g, '').slice(-5).padStart(5, '0');
  const who = r.requestedBy.split(' · ')[0];
  const total = (quoteValue * 1.05).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return [
    `From: ${who}`,
    `Subject: PO for ${r.quote.number ?? 'your quotation'} - ${r.title}`,
    '',
    'Dear team,',
    '',
    `Please proceed with the works as per your quotation ${r.quote.number ?? ''}.`.replace(' .', '.'),
    `Our purchase order number is 45007${digits}, dated ${new Date().toISOString().slice(0, 10)}.`,
    `Order total: AED ${total} including 5% VAT.`,
    `Site: ${r.site}${r.location ? `, ${r.location}` : ''}. Please quote the PO number on your invoice.`,
    '',
    'Regards,',
    who,
    r.client,
  ].join('\n');
}

export interface BudgetOutlook {
  contract: Contract;
  /** What is left on the variation job code today */
  available: number;
  /** Quotes sent and waiting for a PO: each PO is charged to the budget when it is recorded */
  awaitingPo: { ref: string; title: string; value: number; daysLeft: number }[];
  /** Work still being priced or approved */
  inPricing: { ref: string; title: string; value: number }[];
  awaitingTotal: number;
  pricingTotal: number;
  /** Shortfall if every quote waiting for a PO comes in */
  shortBy: number;
  /** short: waiting quotes already exceed the budget · tight: work being priced would too · ok */
  level: 'short' | 'tight' | 'ok';
}

/** Which contracts will run short of variation budget, from the quotes already out and the work being priced. */
export function budgetOutlook(contracts: Contract[], requests: VariableRequest[]): BudgetOutlook[] {
  const rank = { short: 0, tight: 1, ok: 2 };
  return contracts.map((contract): BudgetOutlook => {
    const mine = requests.filter((r) => r.contract === contract.code && !r.po.number);
    const awaitingPo = mine.filter((r) => r.stage === 'PO & job code' && !!r.quote.sentOn)
      .map((r) => ({ ref: r.ref, title: r.title, value: requestValue(r), daysLeft: daysFromToday(quoteExpiry(r)!) }));
    const inPricing = mine.filter((r) => r.stage === 'Pricing & Quotation' && requestValue(r) > 0)
      .map((r) => ({ ref: r.ref, title: r.title, value: requestValue(r) }));
    const available = contract.varExists ? Math.max(contract.varBudget - contract.varUsed, 0) : 0;
    const awaitingTotal = awaitingPo.reduce((n, x) => n + x.value, 0);
    const pricingTotal = inPricing.reduce((n, x) => n + x.value, 0);
    const shortBy = Math.max(awaitingTotal - available, 0);
    const level = shortBy > 0 ? 'short' : awaitingTotal + pricingTotal > available ? 'tight' : 'ok';
    return { contract, available, awaitingPo, inPricing, awaitingTotal, pricingTotal, shortBy, level };
  }).sort((a, b) => rank[a.level] - rank[b.level] || b.shortBy - a.shortBy || (b.awaitingTotal + b.pricingTotal) - (a.awaitingTotal + a.pricingTotal));
}
