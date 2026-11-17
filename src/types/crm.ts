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

/** The 9-stage variable WO process. G1 and G2 sit under "Approved"; G3 is the job code check. */
export const VR_STAGES = [
  'New',
  'Consolidated',
  'Priced',
  'Approved',
  'Quote sent',
  'PO received',
  'Job code',
  'In progress',
  'Invoiced',
] as const;
export type VRStage = (typeof VR_STAGES)[number];

export type VRChannel = 'Client form' | 'Site app';
export type VRRequestType = 'Full project' | 'Additional service';
export type ApprovalStatus = 'Not requested' | 'Pending' | 'Queried' | 'Approved';

export interface Approval {
  status: ApprovalStatus;
  approver: string;
  requestedOn?: string;
  decidedOn?: string;
  query?: string;
}

/** Where a price comes from: schedule of rates, D365 item master, or an attached vendor quote (new item). */
export type PriceSource = 'sor' | 'im' | 'ven';
export type PriceCategory = 'Equipment' | 'Materials' | 'Labour' | 'Services';

export interface PricingLine {
  id: string;
  cat: PriceCategory;
  desc: string;
  qty: number;
  unit: string;
  /** AGFS unit cost */
  cost: number;
  /** Unit price from the schedule of rates; otherwise cost × (1 + markup) */
  sell?: number;
  markup?: number;
  src: PriceSource;
  /** e.g. "Schedule of rates 2026 · LAB-H-003" or "Vendor quote VQ-8812 (Gulf Cooling)" */
  ref: string;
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
  /** Owner: the site supervisor */
  supervisor: string;
  createdOn: string;
  assignedOn: string;
  stage: VRStage;
  stageEnteredOn?: string;
  lastActivity: string;
  /** Contract and client code confirmed by the variation coordinator */
  contractMatched: boolean;
  duplicateOfRef?: string;
  duplicateFlaggedOn?: string;
  consolidatedInto?: string;
  /** Extra scope raised from another request's work order */
  raisedFromRef?: string;
  survey: { booked?: string; date?: string; surveyor?: string; notes: string; photos: number; completed: boolean };
  pricing: { lines: PricingLine[]; submittedBy?: string; belowFloorReason?: string };
  approvals: { g1: Approval; g2: Approval };
  quote: { number?: string; generatedOn?: string; sentOn?: string; validDays: number; reminderSentOn?: string };
  po: { type: 'single' | 'monthly'; number?: string; value?: number; receivedOn?: string; attached: boolean; mismatchRaised?: boolean };
  jobCode: { checked: boolean; method?: G3Method; budgetAfter?: number; checkedOn?: string };
  workOrder: { number?: string; createdOn?: string; progress: number; completedOn?: string; photos: number; clientSignOff: boolean; extraScopeRef?: string };
  invoice: { number?: string; raisedOn?: string; amount?: number; status: 'Not raised' | 'Raised' | 'Posted'; postedBy?: string };
  /** Follow-ups after completion until the invoice is raised: every 3 working days, escalating after 2 */
  followUps: { count: number; lastOn?: string };
}
