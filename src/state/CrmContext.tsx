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
import { placeholderPhoto } from '../lib/photos';
import { VR_STAGES, type Activity, type ActivityType, type Contact, type Contract, type Deal, type DealStage, type SurveyPhoto, type VariableRequest } from '../types/crm';

/** v4: AGFS variable work orders (Workshop 2 process) with contracts. */
const STORAGE_KEY = 'm365-crm-prototype:v17';

interface CrmState {
  deals: Deal[];
  contacts: Contact[];
  activities: Activity[];
  requests: VariableRequest[];
  /** Record ids pinned to the sidebar */
  pinned: string[];
  contracts: Contract[];
}

type Action =
  | { type: 'addDeal'; deal: Deal; activity: Activity }
  | { type: 'updateDeal'; id: string; changes: Partial<Deal>; activity?: Activity }
  | { type: 'addRequest'; request: VariableRequest; activity: Activity }
  | { type: 'updateRequest'; id: string; changes: Partial<VariableRequest>; activity?: Activity }
  | { type: 'updateContract'; code: string; changes: Partial<Contract> }
  | { type: 'logActivity'; activity: Activity }
  | { type: 'deleteRequests'; ids: string[] }
  | { type: 'setPinned'; ids: string[]; pin: boolean }
  | { type: 'shiftClock'; days: number }
  | { type: 'reset' };

/** Every request gets its D365 lead automatically; fill in any that are missing. */
function withLeads(requests: VariableRequest[]): VariableRequest[] {
  let next = nextLeadNumber(requests);
  return requests.map((r) => (r.leadId && r.contractMatched ? r : { ...r, leadId: r.leadId ?? leadId(r.ref, next++), contractMatched: true }));
}

const seedState = (): CrmState => ({
  deals: structuredClone(SEED_DEALS),
  contacts: structuredClone(SEED_CONTACTS),
  activities: structuredClone([...SEED_ACTIVITIES, ...SEED_REQUEST_ACTIVITIES]),
  pinned: [...DEFAULT_PINNED],
  requests: withLeads(structuredClone(SEED_REQUESTS)),
  contracts: structuredClone(SEED_CONTRACTS),
});

/** Next free D365 lead number across all requests. */
const nextLeadNumber = (requests: VariableRequest[]) =>
  requests.reduce((m, r) => Math.max(m, Number(r.leadId?.split('-')[2] ?? 0)), 0) + 1;
const leadId = (ref: string, n: number) => `LEAD-${ref.split('-')[1]}-${String(n).padStart(5, '0')}`;

/** One sample lead pinned per stage, in stage order: New, Survey & Qualify, Pricing & Quotation, PO & Job Code. */
const DEFAULT_PINNED = ['vr-00438', 'vr-00405', 'vr-00431', 'vr-00448'];
const OLD_DEFAULT_PINNED = ['vr-00431', 'vr-00398'];

function loadState(): CrmState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CrmState>;
      // Stages renamed ("Site survey" → "Survey & Qualify", "PO & job code" → "PO & Job Code"): carry saved leads over.
      parsed.requests?.forEach((r) => { r.pricing?.proposals?.forEach((p) => { const m = /^Proposal 0*(\d+)$/.exec(p.name); if (m) p.name = `Draft ${Number(m[1])}`; }); if ((r.stage as string) === 'Site survey') r.stage = 'Survey & Qualify'; if ((r.stage as string) === 'PO & job code') r.stage = 'PO & Job Code'; });
      // Saved data from another prototype version (different stages or fields) is ignored, not loaded.
      const shapeOk = Array.isArray(parsed.requests) && parsed.requests.every((r) => VR_STAGES.includes(r.stage) && !!r.workOrder && !!r.invoice && !!r.survey && (r.pricing?.lines ?? []).every((l) => !!l.code && l.sell != null));
      if (shapeOk && [parsed.deals, parsed.contacts, parsed.activities, parsed.requests, parsed.contracts].every(Array.isArray)) {
        // Every request has a matched contract and its D365 lead, created automatically.
        const state = parsed as CrmState;
        state.requests = withLeads(state.requests);
        // Saved before the one-per-stage pins: if the pins were never changed, move to the new set.
        if (Array.isArray(state.pinned) && state.pinned.join() === OLD_DEFAULT_PINNED.join()) state.pinned = [...DEFAULT_PINNED];
        // Sample survey photos used to be drawn placeholders: swap them for the stock photos.
        state.requests.forEach((r) => {
          const files = r.survey.photoFiles;
          if (files?.some((f) => f.url.startsWith('data:image/svg'))) {
            r.survey.photoFiles = files.map((f, i) => (f.url.startsWith('data:image/svg') ? { ...placeholderPhoto(r.title, i, f.addedOn), id: f.id, name: f.name } : f));
          }
        });
        // Billed variations were added later: fill them in from the seed for contracts saved before.
        state.contracts = state.contracts.map((c) => (c.billed ? c : { ...c, billed: SEED_CONTRACTS.find((x) => x.code === c.code)?.billed ?? { count: 0, value: 0 } }));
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
    case 'deleteRequests': {
      const gone = new Set(action.ids);
      return {
        ...state,
        requests: state.requests.filter((r) => !gone.has(r.id)),
        activities: state.activities.filter((a) => !gone.has(a.dealId)),
        pinned: state.pinned.filter((id) => !gone.has(id)),
      };
    }
    case 'setPinned': {
      const rest = state.pinned.filter((id) => !action.ids.includes(id));
      return { ...state, pinned: action.pin ? [...rest, ...action.ids] : rest };
    }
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
    case 'shiftClock': {
      // Moving the clock forward = every stored date moves back by the same amount.
      const ms = action.days * 86400_000;
      const iso = /^\d{4}-\d{2}-\d{2}T/;
      const shift = <T,>(v: T): T => {
        if (typeof v === 'string') return (iso.test(v) ? new Date(new Date(v).getTime() - ms).toISOString() : v) as T;
        if (Array.isArray(v)) return v.map(shift) as T;
        if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shift(x)])) as T;
        return v;
      };
      return { ...state, requests: shift(state.requests), activities: shift(state.activities) };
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

export type NewRequestInput = Pick<VariableRequest, 'title' | 'description' | 'client' | 'site' | 'location' | 'contract' | 'channel' | 'requestType' | 'requestedBy' | 'neededBy' | 'priority' | 'supervisor' | 'raisedFromRef'> & {
  /** Who the site survey is assigned to (the owner when not set). */
  surveyor?: string;
  /** Photos attached on the client form or site app. */
  attachments?: SurveyPhoto[];
};

interface CrmApi extends CrmState {
  addDeal: (deal: Omit<Deal, 'id' | 'lastActivity'>) => Deal;
  updateDeal: (id: string, changes: Partial<Omit<Deal, 'id'>>) => void;
  moveStage: (id: string, stage: DealStage) => void;
  addRequest: (input: NewRequestInput) => VariableRequest;
  /** Update a request and append an audit-trail entry. */
  updateRequest: (id: string, changes: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType; actor?: string }) => void;
  updateContract: (code: string, changes: Partial<Contract>) => void;
  deleteRequests: (ids: string[]) => void;
  setPinned: (ids: string[], pin: boolean) => void;
  logActivity: (recordId: string, type: ActivityType, summary: string, actor?: string) => void;
  resetDemo: () => void;
  /** Simulation: move the prototype's clock forward by some days. */
  shiftClock: (days: number) => void;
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
    ({ attachments, surveyor, ...input }) => {
      const now = new Date().toISOString();
      const yy = String(new Date().getFullYear()).slice(-2);
      const max = state.requests.reduce((m, r) => Math.max(m, Number(r.ref.slice(-5)) || 0), 0);
      const ref = `REQ-${yy}-${String(max + 1).padStart(5, '0')}`;
      const request: VariableRequest = {
        ...input,
        attachments: attachments?.length ? attachments : undefined,
        id: `vr-${ref.slice(-5)}-${Math.random().toString(36).slice(2, 5)}`,
        ref,
        createdOn: now,
        assignedOn: now,
        lastActivity: now,
        stage: 'New',
        // The contract is matched and the D365 lead created automatically.
        contractMatched: true,
        leadId: leadId(ref, nextLeadNumber(state.requests)),
        survey: { notes: '', photos: 0, completed: false, surveyor },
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
          `Request ${ref} raised in D365 by ${input.requestedBy.split(' · ')[0]} and assigned to ${input.supervisor}.` +
            ` Lead created, contract ${input.contract} matched.` +
            (attachments?.length ? ` ${attachments.length} photo${attachments.length === 1 ? '' : 's'} attached.` : '') +
            (input.raisedFromRef ? ` Extra scope raised from ${input.raisedFromRef}.` : ''),
        ),
      });
      return request;
    },
    [state.requests],
  );

  const updateRequest = useCallback<CrmApi['updateRequest']>((id, changes, audit) => {
    const now = new Date().toISOString();
    const a = typeof audit === 'string' ? { summary: audit, type: 'Note' as ActivityType, actor: undefined } : audit;
    dispatch({ type: 'updateRequest', id, changes: { ...changes, lastActivity: now }, activity: a ? entry(id, a.summary, a.type, now, a.actor) : undefined });
  }, []);

  const deleteRequests = useCallback<CrmApi['deleteRequests']>((ids) => dispatch({ type: 'deleteRequests', ids }), []);
  const setPinned = useCallback<CrmApi['setPinned']>((ids, pin) => dispatch({ type: 'setPinned', ids, pin }), []);

  const logActivity = useCallback<CrmApi['logActivity']>((recordId, type, summary, actor = CURRENT_USER.name) => {
    dispatch({ type: 'logActivity', activity: entry(recordId, summary, type, new Date().toISOString(), actor) });
  }, []);

  const updateContract = useCallback<CrmApi['updateContract']>((code, changes) => dispatch({ type: 'updateContract', code, changes }), []);

  const resetDemo = useCallback(() => dispatch({ type: 'reset' }), []);
  const shiftClock = useCallback((days: number) => dispatch({ type: 'shiftClock', days }), []);

  const api = useMemo<CrmApi>(
    () => ({ ...state, addDeal, updateDeal, moveStage, addRequest, updateRequest, updateContract, deleteRequests, setPinned, logActivity, resetDemo, shiftClock }),
    [state, addDeal, updateDeal, moveStage, addRequest, updateRequest, updateContract, deleteRequests, setPinned, logActivity, resetDemo, shiftClock],
  );

  return <CrmContext.Provider value={api}>{children}</CrmContext.Provider>;
}

export function useCrm(): CrmApi {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used within CrmProvider');
  return ctx;
}
