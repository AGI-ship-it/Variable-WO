/**
 * Checks shown on the PO & Job Code step before the PO is recorded.
 * They mirror what happens on recording (see receivePo in simulate.ts): a PO that differs
 * from the quote by AED 1 or more is confirmed by Commercial, and Finance covers, tops up
 * or creates the variation job code.
 */
import type { Contract, VariableRequest } from '../types/crm';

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
 * The email is sample text; Varia really reads it.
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
