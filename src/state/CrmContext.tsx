import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import {
  CURRENT_USER,
  APPROVERS,
  QUOTE_DAYS,
  SEED_ACTIVITIES,
  SEED_CONTACTS,
  SEED_CONTRACTS,
  SEED_DEALS,
  SEED_REQUEST_ACTIVITIES,
  SEED_REQUESTS,
} from '../data/mockM365Data';
import { formatCurrency } from '../lib/format';
import type { Activity, ActivityType, Contact, Contract, Deal, DealStage, VariableRequest } from '../types/crm';

/** v3: AGFS variable work orders (Workshop 2 process) with contracts. */
const STORAGE_KEY = 'm365-crm-prototype:v3';

interface CrmState {
  deals: Deal[];
  contacts: Contact[];
  activities: Activity[];
  requests: VariableRequest[];
  contracts: Contract[];
}

type Action =
  | { type: 'addDeal'; deal: Deal; activity: Activity }
  | { type: 'updateDeal'; id: string; changes: Partial<Deal>; activity?: Activity }
  | { type: 'addRequest'; request: VariableRequest; activity: Activity }
  | { type: 'updateRequest'; id: string; changes: Partial<VariableRequest>; activity?: Activity }
  | { type: 'updateContract'; code: string; changes: Partial<Contract> }
  | { type: 'logActivity'; activity: Activity }
  | { type: 'reset' };

const seedState = (): CrmState => ({
  deals: structuredClone(SEED_DEALS),
  contacts: structuredClone(SEED_CONTACTS),
  activities: structuredClone([...SEED_ACTIVITIES, ...SEED_REQUEST_ACTIVITIES]),
  requests: structuredClone(SEED_REQUESTS),
  contracts: structuredClone(SEED_CONTRACTS),
});

/** Next free D365 lead number across all requests. */
const nextLeadNumber = (requests: VariableRequest[]) =>
  requests.reduce((m, r) => Math.max(m, Number(r.leadId?.split('-')[2] ?? 0)), 0) + 1;
const leadId = (ref: string, n: number) => `LEAD-${ref.split('-')[1]}-${String(n).padStart(5, '0')}`;

function loadState(): CrmState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CrmState>;
      if ([parsed.deals, parsed.contacts, parsed.activities, parsed.requests, parsed.contracts].every(Array.isArray)) {
        // Intake is automated: every request has its D365 lead and a matched contract.
        const state = parsed as CrmState;
        let next = nextLeadNumber(state.requests);
        state.requests = state.requests.map((r) =>
          r.leadId && r.contractMatched ? r : { ...r, leadId: r.leadId ?? leadId(r.ref, next++), contractMatched: true },
        );
        return state;
      }
    }
  } catch {
    /* storage unavailable or corrupt: fall back to seed */
  }
  return seedState();
}

function reducer(state: CrmState, action: Action): CrmState {
  switch (action.type) {
    case 'addDeal':
      return { ...state, deals: [action.deal, ...state.deals], activities: [action.activity, ...state.activities] };
    case 'updateDeal':
      return {
        ...state,
        deals: state.deals.map((d) => (d.id === action.id ? { ...d, ...action.changes } : d)),
        activities: action.activity ? [action.activity, ...state.activities] : state.activities,
      };
    case 'addRequest':
      return { ...state, requests: [action.request, ...state.requests], activities: [action.activity, ...state.activities] };
    case 'updateRequest':
      return {
        ...state,
        requests: state.requests.map((r) => (r.id === action.id ? { ...r, ...action.changes } : r)),
        activities: action.activity ? [action.activity, ...state.activities] : state.activities,
      };
    case 'updateContract':
      return { ...state, contracts: state.contracts.map((c) => (c.code === action.code ? { ...c, ...action.changes } : c)) };
    case 'logActivity': {
      const { dealId, timestamp } = action.activity;
      return {
        ...state,
        deals: state.deals.map((d) => (d.id === dealId ? { ...d, lastActivity: timestamp } : d)),
        requests: state.requests.map((r) => (r.id === dealId ? { ...r, lastActivity: timestamp } : r)),
        activities: [action.activity, ...state.activities],
      };
    }
    case 'reset':
      return seedState();
  }
}

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const entry = (recordId: string, summary: string, type: ActivityType = 'Note', timestamp = new Date().toISOString(), actor = CURRENT_USER.name): Activity => ({
  id: newId('act'),
  dealId: recordId,
  type,
  summary,
  timestamp,
  actor,
});

export type NewRequestInput = Pick<VariableRequest, 'title' | 'description' | 'client' | 'site' | 'location' | 'contract' | 'channel' | 'requestType' | 'requestedBy' | 'neededBy' | 'supervisor' | 'raisedFromRef'> & {
  /** Photos attached on the client form or site app. */
  attachments?: number;
};

interface CrmApi extends CrmState {
  addDeal: (deal: Omit<Deal, 'id' | 'lastActivity'>) => Deal;
  updateDeal: (id: string, changes: Partial<Omit<Deal, 'id'>>) => void;
  moveStage: (id: string, stage: DealStage) => void;
  addRequest: (input: NewRequestInput) => VariableRequest;
  /** Update a request and append an audit-trail entry. */
  updateRequest: (id: string, changes: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType }) => void;
  updateContract: (code: string, changes: Partial<Contract>) => void;
  logActivity: (recordId: string, type: ActivityType, summary: string, actor?: string) => void;
  resetDemo: () => void;
}

const CrmContext = createContext<CrmApi | null>(null);

export function CrmProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota / private mode errors */
    }
  }, [state]);

  const addDeal = useCallback<CrmApi['addDeal']>((input) => {
    const now = new Date().toISOString();
    const deal: Deal = { ...input, id: newId('deal'), lastActivity: now };
    dispatch({ type: 'addDeal', deal, activity: entry(deal.id, `Opportunity created in ${deal.stage} at ${formatCurrency(deal.value)}.`, 'Note', now) });
    return deal;
  }, []);

  const updateDeal = useCallback<CrmApi['updateDeal']>((id, changes) => {
    const now = new Date().toISOString();
    dispatch({ type: 'updateDeal', id, changes: { ...changes, lastActivity: now }, activity: entry(id, `Opportunity details updated (${Object.keys(changes).join(', ')}).`, 'Note', now) });
  }, []);

  const moveStage = useCallback<CrmApi['moveStage']>(
    (id, stage) => {
      const deal = state.deals.find((d) => d.id === id);
      if (!deal || deal.stage === stage) return;
      const now = new Date().toISOString();
      dispatch({ type: 'updateDeal', id, changes: { stage, lastActivity: now }, activity: entry(id, `Stage moved from ${deal.stage} → ${stage}.`, 'Note', now) });
    },
    [state.deals],
  );

  const addRequest = useCallback<CrmApi['addRequest']>(
    ({ attachments, ...input }) => {
      const now = new Date().toISOString();
      const yy = String(new Date().getFullYear()).slice(-2);
      const max = state.requests.reduce((m, r) => Math.max(m, Number(r.ref.slice(-5)) || 0), 0);
      const ref = `REQ-${yy}-${String(max + 1).padStart(5, '0')}`;
      // Flag a possible duplicate: another open request at the same site and location
      // (a client and a site team may raise the same job through the two channels).
      const norm = (s?: string) => (s ?? '').trim().toLowerCase();
      const dup = input.raisedFromRef
        ? undefined
        : state.requests.find((r) =>
            norm(r.site) === norm(input.site) &&
            (!input.location || !r.location || norm(r.location) === norm(input.location)) &&
            r.stage !== 'Invoiced' && !r.consolidatedInto);
      const request: VariableRequest = {
        ...input,
        id: `vr-${ref.slice(-5)}-${Math.random().toString(36).slice(2, 5)}`,
        ref,
        createdOn: now,
        assignedOn: now,
        lastActivity: now,
        stage: 'New',
        // Power Automate creates the D365 lead pre-filled from the request and matches the contract.
        leadId: leadId(ref, nextLeadNumber(state.requests)),
        contractMatched: true,
        duplicateOfRef: dup?.ref,
        duplicateFlaggedOn: dup ? now : undefined,
        survey: { notes: '', photos: 0, completed: false },
        pricing: { lines: [] },
        approvals: { g1: { status: 'Not requested', approver: APPROVERS.g1 }, g2: { status: 'Not requested', approver: APPROVERS.g2 } },
        quote: { validDays: QUOTE_DAYS },
        po: { type: 'single', attached: false },
        jobCode: { checked: false },
        workOrder: { progress: 0, photos: 0, clientSignOff: false },
        invoice: { status: 'Not raised' },
        followUps: { count: 0 },
      };
      dispatch({
        type: 'addRequest',
        request,
        activity: entry(
          request.id,
          `Request ${ref} raised through the ${input.channel === 'Site app' ? 'site team app' : 'client request form'} and assigned to ${input.supervisor}.` +
            ` Lead created in D365, pre-filled from the request; contract ${input.contract} matched.` +
            (attachments ? ` ${attachments} photo${attachments === 1 ? '' : 's'} attached.` : '') +
            (input.raisedFromRef ? ` Extra scope raised from ${input.raisedFromRef}.` : '') +
            (dup ? ` Possible duplicate of ${dup.ref}.` : ''),
        ),
      });
      return request;
    },
    [state.requests],
  );

  const updateRequest = useCallback<CrmApi['updateRequest']>((id, changes, audit) => {
    const now = new Date().toISOString();
    const a = typeof audit === 'string' ? { summary: audit, type: 'Note' as ActivityType } : audit;
    dispatch({ type: 'updateRequest', id, changes: { ...changes, lastActivity: now }, activity: a ? entry(id, a.summary, a.type, now) : undefined });
  }, []);

  const logActivity = useCallback<CrmApi['logActivity']>((recordId, type, summary, actor = CURRENT_USER.name) => {
    dispatch({ type: 'logActivity', activity: entry(recordId, summary, type, new Date().toISOString(), actor) });
  }, []);

  const updateContract = useCallback<CrmApi['updateContract']>((code, changes) => dispatch({ type: 'updateContract', code, changes }), []);

  const resetDemo = useCallback(() => dispatch({ type: 'reset' }), []);

  const api = useMemo<CrmApi>(
    () => ({ ...state, addDeal, updateDeal, moveStage, addRequest, updateRequest, updateContract, logActivity, resetDemo }),
    [state, addDeal, updateDeal, moveStage, addRequest, updateRequest, updateContract, logActivity, resetDemo],
  );

  return <CrmContext.Provider value={api}>{children}</CrmContext.Provider>;
}

export function useCrm(): CrmApi {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used within CrmProvider');
  return ctx;
}
