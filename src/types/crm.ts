export const DEAL_STAGES = [
  'New Lead',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Closed Won',
] as const;

export type DealStage = (typeof DEAL_STAGES)[number];

export interface Deal {
  id: string;
  title: string;
  company: string;
  contactName: string;
  contactEmail: string;
  value: number;
  stage: DealStage;
  /** ISO date (YYYY-MM-DD) */
  closeDate: string;
  owner: string;
  /** ISO timestamp of the most recent activity on the deal */
  lastActivity: string;
}

export type ContactStatus = 'Active' | 'Lead' | 'Champion';

/** Fluent UI Avatar named colors */
export type AvatarColor =
  | 'dark-red' | 'cranberry' | 'red' | 'pumpkin' | 'peach' | 'marigold' | 'gold'
  | 'brass' | 'brown' | 'forest' | 'seafoam' | 'dark-green' | 'light-teal' | 'teal'
  | 'steel' | 'blue' | 'royal-blue' | 'cornflower' | 'navy' | 'lavender' | 'purple'
  | 'grape' | 'lilac' | 'pink' | 'magenta' | 'plum' | 'beige' | 'mink' | 'platinum'
  | 'anchor';

export interface Contact {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  status: ContactStatus;
  avatarColor: AvatarColor;
}

/**
 * 'Teams Message' extends the original four types so that the
 * "Ping Sales Channel in Teams" action has an accurate badge.
 */
export type ActivityType = 'Outlook Email' | 'Teams Call' | 'Teams Message' | 'SharePoint Doc' | 'Note';

export interface Activity {
  id: string;
  /** The record this activity belongs to: a deal or a variable request. */
  dealId: string;
  type: ActivityType;
  summary: string;
  /** ISO timestamp */
  timestamp: string;
  actor: string;
}

export interface CurrentUser {
  name: string;
  email: string;
  title: string;
}

export interface EmailMessage {
  from: string;
  fromEmail: string;
  to: string;
  sentAt: string;
  body: string;
}

export interface EmailThread {
  subject: string;
  messages: EmailMessage[];
}

export interface SharePointFile {
  name: string;
  kind: 'word' | 'pdf' | 'excel';
  modifiedBy: string;
  modifiedAt: string;
  size: string;
}


// ── AGFS variable work orders (agreed to-be process, Workshop 2, 12 Nov 2026) ─

/** The variable WO process: four steps, ending when the job code is active. */
export const VR_STAGES = [
  'New',
  'Survey & Qualify',
  'Pricing & Quotation',
  'PO & Job Code',
] as const;
export type VRStage = (typeof VR_STAGES)[number];

export type VRChannel = 'Client form' | 'Site app';
export type VRRequestType = 'Full project' | 'Additional service';
/** How fast the client needs a quote. */
export const VR_PRIORITIES = [
  { id: 'Urgent', hint: '24-hour quote SLA' },
  { id: 'High', hint: '48-hour quote SLA' },
  { id: 'Normal', hint: '3-day quote SLA' },
  { id: 'Low', hint: '5-day quote SLA' },
] as const;
export type VRPriority = (typeof VR_PRIORITIES)[number]['id'];
export type ApprovalStatus = 'Not requested' | 'Pending' | 'Queried' | 'Approved';

export interface Approval {
  status: ApprovalStatus;
  approver: string;
  requestedOn?: string;
  decidedOn?: string;
  query?: string;
}

export type PriceCategory = 'Services' | 'Materials' | 'Subcontractor';

/** A survey report Varia wrote that is waiting for a person to accept, edit or reject it. */
export interface SurveyReportDraft { text: string; draftedOn: string; edited?: boolean }
/** Who accepted a Varia-drafted survey report, and whether they changed it first. */
export interface SurveyReportReview { by: string; on: string; edited: boolean }

/** A site survey photo, resized in the browser and kept with the request. */
export interface SurveyPhoto {
  id: string;
  name: string;
  /** data: URL (JPEG or SVG placeholder) */
  url: string;
  addedOn: string;
}

/** A pricing option for the request. Several drafts can exist; one is quoted. */
export interface Proposal {
  id: string;
  /** Running number on the request: Proposal 01, 02… */
  no: number;
  name: string;
  note?: string;
  lines: PricingLine[];
  createdOn: string;
  /** When its lines last changed */
  updatedOn?: string;
  archived?: boolean;
}

/** One quote line, picked by item code from the D365 item master. */
/** Where a line's price comes from, as on the AGFS estimate */
export type LineSource = 'Item master' | 'Rate card' | 'Off rate card' | 'Framework hire';

export interface PricingLine {
  id: string;
  cat: PriceCategory;
  /** Item code in the D365 item master, e.g. SRV-1001 */
  code: string;
  /** Item name, filled in from the item code */
  name: string;
  /** Item description, filled in from the item code */
  desc: string;
  qty: number;
  unit: string;
  /** Unit cost price (AED) */
  cost: number;
  /** Unit selling price (AED) */
  sell: number;
  /** Price source; older saved lines fall back to the item master entry */
  source?: LineSource;
  /** Short reference for the source, e.g. "AGFS rate card 2026 v2" */
  sourceNote?: string;
}

/** A client contract with its variation job code in D365 Project Operations. */
export interface Contract {
  code: string;
  name: string;
  client: string;
  clientCode: string;
  site: string;
  end: string;
  parentJob: string;
  varJob: string;
  /** Variation job code budget (AED). 0 and no code = not created yet. */
  varBudget: number;
  varUsed: number;
  varExists: boolean;
  /** Earlier variations, each on its own job code (…-V01 to -Vnn), closed and billed */
  billed: { count: number; value: number };
  /** Variation job codes issued so far (billed and active); the next PO opens the next one. Defaults to billed.count */
  variations?: number;
}

export type G3Method = 'covered' | 'topup-difference' | 'topup-po' | 'created';

export interface VariableRequest {
  id: string;
  /** The one reference from request to invoice, e.g. REQ-26-00431 */
  ref: string;
  /** D365 Sales lead created pre-filled from the request, e.g. LEAD-26-00417 */
  leadId?: string;
  title: string;
  description: string;
  client: string;
  site: string;
  /** Exact location on site, e.g. "roof, Block B" */
  location?: string;
  contract: string;
  channel: VRChannel;
  requestType: VRRequestType;
  requestedBy: string;
  neededBy?: string;
  /** How fast the client needs a quote (Normal when not set) */
  priority?: VRPriority;
  /** Owner: the site supervisor */
  supervisor: string;
  createdOn: string;
  assignedOn: string;
  stage: VRStage;
  stageEnteredOn?: string;
  lastActivity: string;
  /** Contract and client code confirmed by the variation coordinator */
  contractMatched: boolean;
  /** When the project manager confirmed the request details (step 1). */
  confirmedOn?: string;
  /** Photos attached when the request was raised */
  attachments?: SurveyPhoto[];
  /** Extra scope raised from another request's work order */
  raisedFromRef?: string;
  /** photos is the count; photoFiles holds the uploaded images (resized data URLs) when there are any */
  survey: { booked?: string; date?: string; surveyor?: string; notes: string; photos: number; photoFiles?: SurveyPhoto[]; report?: string; reportDraft?: SurveyReportDraft; reportText?: string; reportReview?: SurveyReportReview; completed: boolean };
  /**
   * Pricing works in proposals: options for the same scope (e.g. repair vs replace). `lines` always mirrors the
   * open proposal (activeId), so totals, margin, gates and the quote read one place. One proposal becomes the quote.
   */
  pricing: { lines: PricingLine[]; submittedBy?: string; belowFloorReason?: string; proposals?: Proposal[]; activeId?: string };
  approvals: { g1: Approval; g2: Approval };
  quote: { number?: string; generatedOn?: string; sentOn?: string; validDays: number; reminderSentOn?: string };
  po: { type: 'single' | 'monthly'; number?: string; value?: number; receivedOn?: string; attached: boolean; mismatchRaised?: boolean };
  /** code: the variation's own job code, created when the PO is attached, e.g. AGC-IFM-2024-V07 */
  jobCode: { checked: boolean; code?: string; method?: G3Method; budgetAfter?: number; topUp?: number; checkedOn?: string };
  workOrder: { number?: string; createdOn?: string; progress: number; completedOn?: string; photos: number; clientSignOff: boolean; extraScopeRef?: string };
  invoice: { number?: string; raisedOn?: string; amount?: number; status: 'Not raised' | 'Raised' | 'Posted'; postedBy?: string };
  /** Follow-ups after completion until the invoice is raised: every 3 working days, escalating after 2 */
  followUps: { count: number; lastOn?: string };
}
