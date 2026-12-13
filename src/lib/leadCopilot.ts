/** Client-safe facts for Varia. All totals use the CRM's existing calculations. */
import type { Activity, Contract, VariableRequest } from '../types/crm';
import { findGaps, costDrivers } from './surveyAi';
import { g3, nextBestAction, requestCost, requestMargin, requestValue } from './vr';

export function leadContext(r: VariableRequest, contract?: Contract, activities: Activity[] = []) {
  return JSON.stringify({
    ref: r.ref, leadId: r.leadId, title: r.title, description: r.description,
    client: r.client, site: r.site, location: r.location, stage: r.stage,
    supervisor: r.supervisor, requestedBy: r.requestedBy, neededBy: r.neededBy,
    survey: { ...r.survey, photoFiles: undefined },
    surveyGaps: findGaps(r.survey.notes, r), costDrivers: costDrivers(r.survey.notes),
    pricing: r.pricing, calculated: { valueAED: requestValue(r), costAED: requestCost(r), marginOnCost: requestMargin(r) },
    approvals: r.approvals, quote: r.quote, po: r.po, jobCode: r.jobCode,
    budget: g3(r, contract), contract, nextAction: nextBestAction(r),
    activity: activities.filter((a) => a.dealId === r.id).map((a) => ({ type: a.type, summary: a.summary, timestamp: a.timestamp })),
  });
}
