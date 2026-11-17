import type {
  Activity,
  Contact,
  CurrentUser,
  Deal,
  DealStage,
  EmailThread,
  Contract,
  PricingLine,
  SharePointFile,
  VariableRequest,
} from '../types/crm';

export const CURRENT_USER: CurrentUser = {
  name: 'Sarah Jenkins',
  email: 'sarah.jenkins@contoso.com',
  title: 'Senior Account Executive',
};

export const TEAMS_CHANNEL = '#enterprise-sales';

/** Win probability per stage, used for the weighted forecast. */
export const STAGE_PROBABILITY: Record<DealStage, number> = {
  'New Lead': 0.1,
  Qualified: 0.25,
  'Proposal Sent': 0.5,
  Negotiation: 0.75,
  'Closed Won': 1,
};

export const SEED_DEALS: Deal[] = [
  {
    id: 'deal-001',
    title: 'Supply Chain Visibility Rollout',
    company: 'Northwind Traders',
    contactName: 'Marcus Chen',
    contactEmail: 'marcus.chen@northwindtraders.com',
    value: 86500,
    stage: 'Negotiation',
    closeDate: '2026-12-12',
    owner: 'Sarah Jenkins',
    lastActivity: '2026-11-16T09:42:00',
  },
  {
    id: 'deal-002',
    title: 'Teams Phone Migration (450 seats)',
    company: 'Tailspin Toys',
    contactName: 'Priya Raman',
    contactEmail: 'priya.raman@tailspintoys.com',
    value: 42000,
    stage: 'Proposal Sent',
    closeDate: '2026-12-19',
    owner: 'Sarah Jenkins',
    lastActivity: '2026-11-14T15:10:00',
  },
  {
    id: 'deal-003',
    title: 'Copilot Enterprise Pilot',
    company: 'Fabrikam Cloud',
    contactName: 'Daniel Okafor',
    contactEmail: 'daniel.okafor@fabrikamcloud.com',
    value: 145000,
    stage: 'Qualified',
    closeDate: '2027-01-30',
    owner: 'Sarah Jenkins',
    lastActivity: '2026-11-15T11:25:00',
  },
  {
    id: 'deal-004',
    title: 'Compliance Archive & eDiscovery',
    company: 'Woodgrove Bank',
    contactName: 'Elena Rossi',
    contactEmail: 'elena.rossi@woodgrovebank.com',
    value: 118000,
    stage: 'Proposal Sent',
    closeDate: '2027-01-15',
    owner: 'Sarah Jenkins',
    lastActivity: '2026-11-13T10:05:00',
  },
  {
    id: 'deal-005',
    title: 'Field Sales Mobile CRM',
    company: 'Adventure Works',
    contactName: 'Tom Becker',
    contactEmail: 'tom.becker@adventure-works.com',
    value: 28750,
    stage: 'Closed Won',
    closeDate: '2026-11-04',
    owner: 'Sarah Jenkins',
    lastActivity: '2026-11-04T16:30:00',
  },
  {
    id: 'deal-006',
    title: 'Seasonal Workforce Licensing',
    company: 'Alpine Ski House',
    contactName: 'Hannah Lindqvist',
    contactEmail: 'hannah.lindqvist@alpineskihouse.com',
    value: 12000,
    stage: 'New Lead',
    closeDate: '2027-02-26',
    owner: 'Megan Bowen',
    lastActivity: '2026-11-11T13:00:00',
  },
  {
    id: 'deal-007',
    title: 'Power BI Analytics Expansion',
    company: 'Litware Inc.',
    contactName: 'Raj Patel',
    contactEmail: 'raj.patel@litware.com',
    value: 64200,
    stage: 'Qualified',
    closeDate: '2027-01-08',
    owner: 'Sarah Jenkins',
    lastActivity: '2026-11-12T09:15:00',
  },
  {
    id: 'deal-008',
    title: 'SharePoint Intranet Modernization',
    company: 'Proseware',
    contactName: 'Grace Kim',
    contactEmail: 'grace.kim@proseware.com',
    value: 37500,
    stage: 'New Lead',
    closeDate: '2027-03-15',
    owner: 'Alex Wilber',
    lastActivity: '2026-11-10T14:45:00',
  },
];

export const SEED_CONTACTS: Contact[] = [
  { id: 'con-001', name: 'Marcus Chen', role: 'VP of Operations', company: 'Northwind Traders', email: 'marcus.chen@northwindtraders.com', phone: '+1 (206) 555-0142', status: 'Champion', avatarColor: 'royal-blue' },
  { id: 'con-002', name: 'Priya Raman', role: 'IT Director', company: 'Tailspin Toys', email: 'priya.raman@tailspintoys.com', phone: '+1 (312) 555-0187', status: 'Active', avatarColor: 'cranberry' },
  { id: 'con-003', name: 'Daniel Okafor', role: 'Chief Technology Officer', company: 'Fabrikam Cloud', email: 'daniel.okafor@fabrikamcloud.com', phone: '+1 (415) 555-0110', status: 'Champion', avatarColor: 'forest' },
  { id: 'con-004', name: 'Aisha Mensah', role: 'Procurement Manager', company: 'Fabrikam Cloud', email: 'aisha.mensah@fabrikamcloud.com', phone: '+1 (415) 555-0133', status: 'Active', avatarColor: 'marigold' },
  { id: 'con-005', name: 'Elena Rossi', role: 'Chief Risk Officer', company: 'Woodgrove Bank', email: 'elena.rossi@woodgrovebank.com', phone: '+1 (646) 555-0199', status: 'Active', avatarColor: 'purple' },
  { id: 'con-006', name: 'James Whitfield', role: 'Head of Vendor Management', company: 'Woodgrove Bank', email: 'james.whitfield@woodgrovebank.com', phone: '+1 (646) 555-0124', status: 'Lead', avatarColor: 'steel' },
  { id: 'con-007', name: 'Tom Becker', role: 'Sales Operations Manager', company: 'Adventure Works', email: 'tom.becker@adventure-works.com', phone: '+1 (503) 555-0161', status: 'Champion', avatarColor: 'pumpkin' },
  { id: 'con-008', name: 'Hannah Lindqvist', role: 'HR Director', company: 'Alpine Ski House', email: 'hannah.lindqvist@alpineskihouse.com', phone: '+1 (303) 555-0178', status: 'Lead', avatarColor: 'teal' },
  { id: 'con-009', name: 'Raj Patel', role: 'Head of Data & Analytics', company: 'Litware Inc.', email: 'raj.patel@litware.com', phone: '+1 (512) 555-0156', status: 'Active', avatarColor: 'grape' },
  { id: 'con-010', name: 'Grace Kim', role: 'Internal Communications Lead', company: 'Proseware', email: 'grace.kim@proseware.com', phone: '+1 (617) 555-0105', status: 'Lead', avatarColor: 'magenta' },
];

export const SEED_ACTIVITIES: Activity[] = [
  { id: 'act-001', dealId: 'deal-001', type: 'Outlook Email', summary: 'Marcus sent redlines on the MSA, asking for net-45 payment terms.', timestamp: '2026-11-16T09:42:00', actor: 'Marcus Chen' },
  { id: 'act-002', dealId: 'deal-003', type: 'Teams Call', summary: 'Copilot pilot scoping call with Daniel and Aisha (42 min). Agreed on 200-seat pilot.', timestamp: '2026-11-15T11:25:00', actor: 'Sarah Jenkins' },
  { id: 'act-003', dealId: 'deal-002', type: 'SharePoint Doc', summary: 'Proposal_v2.docx shared with Priya Raman (view access).', timestamp: '2026-11-14T15:10:00', actor: 'Sarah Jenkins' },
  { id: 'act-004', dealId: 'deal-001', type: 'Teams Call', summary: 'Pricing review with Northwind finance team. Discount approval pending.', timestamp: '2026-11-14T10:00:00', actor: 'Sarah Jenkins' },
  { id: 'act-005', dealId: 'deal-004', type: 'Outlook Email', summary: 'Elena confirmed the security questionnaire is with InfoSec for review.', timestamp: '2026-11-13T10:05:00', actor: 'Elena Rossi' },
  { id: 'act-006', dealId: 'deal-007', type: 'Note', summary: 'Raj wants a usage dashboard demo for the CFO before the January budget cycle.', timestamp: '2026-11-12T09:15:00', actor: 'Sarah Jenkins' },
  { id: 'act-007', dealId: 'deal-006', type: 'Outlook Email', summary: 'Inbound inquiry about 300 seasonal frontline licenses for the ski season.', timestamp: '2026-11-11T13:00:00', actor: 'Hannah Lindqvist' },
  { id: 'act-008', dealId: 'deal-008', type: 'Teams Call', summary: 'Discovery call: current intranet is on-prem SharePoint 2016, 1,800 employees.', timestamp: '2026-11-10T14:45:00', actor: 'Alex Wilber' },
  { id: 'act-009', dealId: 'deal-004', type: 'SharePoint Doc', summary: 'MSA_Draft.pdf uploaded to the Woodgrove Bank deal folder.', timestamp: '2026-11-09T16:20:00', actor: 'Sarah Jenkins' },
  { id: 'act-010', dealId: 'deal-003', type: 'Note', summary: 'Daniel is the exec sponsor. Procurement (Aisha) needs a quote by end of month.', timestamp: '2026-11-07T08:50:00', actor: 'Sarah Jenkins' },
  { id: 'act-011', dealId: 'deal-005', type: 'Teams Message', summary: 'Posted "Closed Won 🎉 Adventure Works, $28,750" to #enterprise-sales.', timestamp: '2026-11-04T16:30:00', actor: 'Sarah Jenkins' },
  { id: 'act-012', dealId: 'deal-005', type: 'SharePoint Doc', summary: 'Signed order form countersigned and stored in Adventure Works folder.', timestamp: '2026-11-04T15:55:00', actor: 'Tom Becker' },
];

export const SHAREPOINT_FILES: SharePointFile[] = [
  { name: 'Proposal_v2.docx', kind: 'word', modifiedBy: 'Sarah Jenkins', modifiedAt: '2026-11-14T15:02:00', size: '248 KB' },
  { name: 'MSA_Draft.pdf', kind: 'pdf', modifiedBy: 'Legal (Contoso)', modifiedAt: '2026-11-09T16:20:00', size: '1.2 MB' },
  { name: 'Pricing_Sheet.xlsx', kind: 'excel', modifiedBy: 'Megan Bowen', modifiedAt: '2026-11-12T11:47:00', size: '86 KB' },
];

const STAGE_EMAIL_CONTEXT: Record<DealStage, { subject: string; client: string; reply: string; followUp: string }> = {
  'New Lead': {
    subject: 'Intro: exploring options',
    client: 'Thanks for reaching out. We are starting to evaluate options for next fiscal year and would like to understand licensing tiers and typical rollout timelines. Do you have 30 minutes next week?',
    reply: 'Great to hear from you! I have attached a short overview deck. Tuesday at 10am or Thursday at 2pm both work on my side. I will send a Teams invite for whichever suits you.',
    followUp: 'Thursday at 2pm works. I will bring our IT lead along as well.',
  },
  Qualified: {
    subject: 'Requirements & next steps',
    client: 'Following our call, I have shared the requirements with our steering group. Budget is confirmed for Q1. The main questions are around data residency and admin controls.',
    reply: 'Thank you. Both are well covered. I will loop in our solutions architect to walk through the admin center and EU data boundary options. Could we schedule a technical deep-dive?',
    followUp: 'Yes please. Our security architect will join. Can you also send a reference customer in our industry?',
  },
  'Proposal Sent': {
    subject: 'Proposal review',
    client: 'We have reviewed Proposal v2. Overall it looks good. Our finance team would like to see a 3-year option and clarity on the onboarding services included.',
    reply: 'Happy to help. I will prepare a 3-year pricing scenario in the pricing sheet and add a services breakdown. You should have it by Friday.',
    followUp: 'Perfect, thank you. If the numbers land, we can move to legal review before the holidays.',
  },
  Negotiation: {
    subject: 'MSA redlines & payment terms',
    client: 'Attached are our redlines on the MSA. The key asks are net-45 payment terms and a cap on annual price increases. Legal is otherwise comfortable.',
    reply: 'Thanks for the quick turnaround. I have shared the redlines with our deal desk. Net-45 should be fine; I am confirming the price-cap language and will revert by Wednesday.',
    followUp: 'Sounds good. Our target is to sign before the 12th so we can kick off in January.',
  },
  'Closed Won': {
    subject: 'Signed order form & kickoff',
    client: 'Signed order form attached. The team is excited to get started! Who will be our onboarding contact?',
    reply: 'Fantastic news, and thank you for the partnership! I am introducing you to our Customer Success Manager, who will schedule the kickoff for next week.',
    followUp: 'Great. Looking forward to the kickoff.',
  },
};

/** Build a realistic mock Outlook thread for a deal. */
export type EmailContext = Pick<Deal, 'company' | 'contactName' | 'contactEmail' | 'stage'>;

export function getMockEmailThread(deal: EmailContext): EmailThread {
  const ctx = STAGE_EMAIL_CONTEXT[deal.stage];
  const firstName = deal.contactName.split(' ')[0];
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600_000).toISOString();
  const signature = `\n\n${deal.contactName}\n${deal.company}`;
  const mySignature = `\n\nBest,\nSarah Jenkins\nSenior Account Executive | Contoso`;
  return {
    subject: `RE: ${deal.company} – ${ctx.subject}`,
    messages: [
      { from: deal.contactName, fromEmail: deal.contactEmail, to: CURRENT_USER.email, sentAt: hoursAgo(52), body: `Hi Sarah,\n\n${ctx.client}${signature}` },
      { from: CURRENT_USER.name, fromEmail: CURRENT_USER.email, to: deal.contactEmail, sentAt: hoursAgo(28), body: `Hi ${firstName},\n\n${ctx.reply}${mySignature}` },
      { from: deal.contactName, fromEmail: deal.contactEmail, to: CURRENT_USER.email, sentAt: hoursAgo(3), body: `Thanks Sarah,\n\n${ctx.followUp}${signature}` },
    ],
  };
}
/** Sales team members a record can be assigned to. */
export const OWNERS = [
  { name: 'Sarah Jenkins', title: 'Senior Account Executive' },
  { name: 'Megan Bowen', title: 'Account Executive' },
  { name: 'Alex Wilber', title: 'Sales Development Rep' },
];


// ── AGFS variable work orders · sample data from the Workshop 2 concept demo ──
// All names, prices, IDs and figures are fictional samples.

export const PEOPLE = {
  client: { name: 'Khalid Al Suwaidi', title: 'Facilities manager, Al Ghurair Properties' },
  pricing: { name: 'Arjun Menon', title: 'Pricing, Operations' },
  siteManager: { name: 'Omar Al Falasi', title: 'Site manager (G1)' },
  commercial: { name: 'Mariam Al Shamsi', title: 'Commercial manager, BD and bidding (G2)' },
  billing: { name: 'Rashid Al Nuaimi', title: 'Billing, Finance' },
};

export const SITE_SUPERVISORS = [
  { name: 'Faisal Al Marzooqi', title: 'Site supervisor, Al Ghurair Centre' },
  { name: 'Sanjay Pillai', title: 'Site supervisor, BurJuman Centre' },
  { name: 'Hamad Al Ketbi', title: 'Site supervisor, Swissôtel Al Ghurair' },
  { name: 'Noura Al Hammadi', title: 'Site supervisor, The Weave and Dar Al Marefa' },
];

export const APPROVERS = {
  g1: `${PEOPLE.siteManager.name} · Site manager`,
  g2: `${PEOPLE.commercial.name} · Commercial manager`,
};

export const MARGIN_FLOOR = 0.15;
export const QUOTE_DAYS = 30;

export const SEED_CONTRACTS: Contract[] = [
  { code: 'AGC-IFM-2024', name: 'Al Ghurair Centre integrated FM (fixed fee)', client: 'Al Ghurair Properties LLC', clientCode: 'CUST-00142', site: 'Al Ghurair Centre, Deira', end: '2027-12-31', parentJob: 'AGC-IFM-2024-01', varJob: 'AGC-IFM-2024-VAR', varBudget: 200000, varUsed: 152400, varExists: true },
  { code: 'BJC-IFM-2025', name: 'BurJuman Centre integrated FM', client: 'Al Ghurair Properties LLC', clientCode: 'CUST-00142', site: 'BurJuman Centre', end: '2028-06-30', parentJob: 'BJC-IFM-2025-01', varJob: 'BJC-IFM-2025-VAR', varBudget: 150000, varUsed: 61200, varExists: true },
  { code: 'SWA-HFM-2025', name: 'Swissôtel Al Ghurair hard FM', client: 'Al Ghurair Properties LLC', clientCode: 'CUST-00142', site: 'Swissôtel Al Ghurair', end: '2027-03-31', parentJob: 'SWA-HFM-2025-01', varJob: 'SWA-HFM-2025-VAR', varBudget: 80000, varUsed: 74500, varExists: true },
  { code: 'TWV-IFM-2026', name: 'The Weave integrated FM', client: 'Al Ghurair Properties LLC', clientCode: 'CUST-00142', site: 'The Weave, JVC', end: '2029-01-31', parentJob: 'TWV-IFM-2026-01', varJob: 'TWV-IFM-2026-VAR', varBudget: 60000, varUsed: 9800, varExists: true },
  { code: 'DAM-FM-2025', name: 'Dar Al Marefa School FM', client: 'Dar Al Marefa Private School', clientCode: 'CUST-00388', site: 'Dar Al Marefa School', end: '2026-12-31', parentJob: 'DAM-FM-2025-01', varJob: 'DAM-FM-2025-VAR', varBudget: 0, varUsed: 0, varExists: false },
];

/** Price book for adding lines: schedule of rates 2026 (cost and price) and the D365 item master (last PO price + markup). */
export const PRICE_BOOK: Omit<PricingLine, 'id' | 'qty'>[] = [
  { src: 'sor', cat: 'Labour', desc: 'HVAC technician, normal hours', unit: 'hr', cost: 62, sell: 105, ref: 'Schedule of rates 2026 · LAB-H-003' },
  { src: 'sor', cat: 'Labour', desc: 'Helper, normal hours', unit: 'hr', cost: 27, sell: 45, ref: 'Schedule of rates 2026 · LAB-H-001' },
  { src: 'sor', cat: 'Labour', desc: 'Supervision', unit: 'hr', cost: 88, sell: 140, ref: 'Schedule of rates 2026 · LAB-S-001' },
  { src: 'sor', cat: 'Labour', desc: 'Electrician, normal hours', unit: 'hr', cost: 60, sell: 100, ref: 'Schedule of rates 2026 · LAB-E-002' },
  { src: 'sor', cat: 'Labour', desc: 'Painter, normal hours', unit: 'hr', cost: 40, sell: 70, ref: 'Schedule of rates 2026 · LAB-P-004' },
  { src: 'sor', cat: 'Services', desc: 'Remove and dispose of the old units', unit: 'lot', cost: 1400, sell: 2300, ref: 'Schedule of rates 2026 · ENV-D-006' },
  { src: 'sor', cat: 'Services', desc: 'Test and commission', unit: 'lot', cost: 900, sell: 1500, ref: 'Schedule of rates 2026 · TC-M-002' },
  { src: 'sor', cat: 'Services', desc: 'Roof drain clearing and flush', unit: 'nr', cost: 120, sell: 210, ref: 'Schedule of rates 2026 · CIV-R-011' },
  { src: 'sor', cat: 'Equipment', desc: 'Scaffold tower, mobile', unit: 'day', cost: 380, sell: 620, ref: 'Schedule of rates 2026 · ACC-S-003' },
  { src: 'im', cat: 'Materials', desc: 'Duct connections, flexible joints and insulation', unit: 'lot', cost: 6200, markup: 0.15, ref: 'D365 item master · last PO price' },
  { src: 'im', cat: 'Materials', desc: 'Isolator, cabling and controls wiring', unit: 'lot', cost: 2350, markup: 0.15, ref: 'D365 item master' },
  { src: 'im', cat: 'Materials', desc: 'Emulsion paint, 18 L drum', unit: 'nr', cost: 210, markup: 0.15, ref: 'D365 item master · IM-51002' },
  { src: 'im', cat: 'Materials', desc: 'LED panel 600 × 600, 40 W', unit: 'nr', cost: 145, markup: 0.2, ref: 'D365 item master · IM-22040' },
  { src: 'im', cat: 'Materials', desc: 'CHW butterfly valve DN150', unit: 'nr', cost: 3100, markup: 0.15, ref: 'D365 item master · IM-61120' },
  { src: 'im', cat: 'Materials', desc: 'Wayfinding sign bracket set', unit: 'nr', cost: 380, markup: 0.18, ref: 'D365 item master · IM-70310' },
  { src: 'im', cat: 'Materials', desc: 'CCTV dome camera, 4 MP', unit: 'nr', cost: 1250, markup: 0.18, ref: 'D365 item master · IM-44108' },
  { src: 'im', cat: 'Materials', desc: 'AHU fan motor, 7.5 kW', unit: 'nr', cost: 6400, markup: 0.15, ref: 'D365 item master · IM-38105' },
];

const book = (desc: string, qty: number, i: number): PricingLine => {
  const item = PRICE_BOOK.find((p) => p.desc === desc)!;
  return { ...item, id: `L${i}`, qty };
};
const lines = (...items: ([string, number] | PricingLine)[]) =>
  items.map((x, i) => (Array.isArray(x) ? book(x[0], x[1], i + 1) : { ...x, id: `L${i + 1}` }));
const vendor = (cat: PricingLine['cat'], desc: string, qty: number, unit: string, cost: number, markup: number, ref: string): PricingLine => ({ id: '', src: 'ven', cat, desc, qty, unit, cost, markup, ref });
export const unitPrice = (l: PricingLine) => (l.sell != null ? l.sell : Math.round(l.cost * (1 + (l.markup ?? 0)) * 100) / 100);
const total = (ls: PricingLine[]) => Math.round(ls.reduce((n, l) => n + l.qty * unitPrice(l), 0) * 100) / 100;

const ago = (days: number, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 3600_000).toISOString();
const ahead = (days: number) => new Date(Date.now() + days * 86400_000).toISOString();

type Seed = Partial<VariableRequest> & Pick<VariableRequest, 'ref' | 'title' | 'client' | 'site' | 'contract' | 'channel' | 'requestType' | 'requestedBy' | 'supervisor' | 'stage'> & { age: number };

function makeRequest(s: Seed): VariableRequest {
  const { age, ...rest } = s;
  const createdOn = ago(age);
  return {
    id: `vr-${s.ref.slice(-5)}`,
    description: '',
    createdOn,
    assignedOn: ago(age, -1),
    lastActivity: createdOn,
    contractMatched: true,
    survey: { notes: '', photos: 0, completed: false },
    pricing: { lines: [] },
    approvals: { g1: { status: 'Not requested', approver: APPROVERS.g1 }, g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { validDays: QUOTE_DAYS },
    po: { type: 'single', attached: false },
    jobCode: { checked: false },
    workOrder: { progress: 0, photos: 0, clientSignOff: false },
    invoice: { status: 'Not raised' },
    followUps: { count: 0 },
    ...rest,
  };
}
const approved = (who: string, days: number) => ({ status: 'Approved' as const, approver: who, requestedOn: ago(days + 1), decidedOn: ago(days) });
const surveyed = (days: number, by: string, photos: number, notes: string) => ({ date: ago(days), surveyor: by, notes, photos, completed: true });

const L431 = lines(
  vendor('Equipment', 'Rooftop package AC unit, 15 TR, R410A', 2, 'nr', 38500, 0.18, 'New item · Vendor quote VQ-8812 (Gulf Cooling), valid 45 days'),
  ['Duct connections, flexible joints and insulation', 1],
  ['Isolator, cabling and controls wiring', 1],
  vendor('Equipment', 'Mobile crane 50 t with rigging, 1 day', 1, 'day', 4800, 0.15, 'Vendor quote VQ-8815 (framework hire)'),
  ['HVAC technician, normal hours', 64],
  ['Helper, normal hours', 64],
  ['Supervision', 12],
  ['Remove and dispose of the old units', 1],
  ['Test and commission', 1],
);
const L412 = lines(['Painter, normal hours', 96], ['Helper, normal hours', 48], ['Emulsion paint, 18 L drum', 14], ['Scaffold tower, mobile', 4], ['Supervision', 6]);
const L398 = lines(['CHW butterfly valve DN150', 1], ['HVAC technician, normal hours', 16], ['Helper, normal hours', 16], ['Test and commission', 1]);
const L402 = lines(['Wayfinding sign bracket set', 14], ['Electrician, normal hours', 20], ['Helper, normal hours', 20], ['Scaffold tower, mobile', 2]);
const L388 = lines(['LED panel 600 × 600, 40 W', 48], ['Electrician, normal hours', 30], ['Helper, normal hours', 30]);
const L427 = lines(['CCTV dome camera, 4 MP', 8], ['Isolator, cabling and controls wiring', 1], ['Electrician, normal hours', 24]);
const L420 = lines(['AHU fan motor, 7.5 kW', 1], ['HVAC technician, normal hours', 12], ['Helper, normal hours', 12], ['Test and commission', 1]);
const L435 = lines(
  vendor('Equipment', 'Barrier arm, 4 m aluminium with LED strip', 1, 'nr', 3900, 0.08, 'New item · Vendor quote VQ-8840 (Gate Systems ME)'),
  ['Electrician, normal hours', 6],
  ['Helper, normal hours', 6],
);
const L416 = lines(['LED panel 600 × 600, 40 W', 120], ['Electrician, normal hours', 56], ['Helper, normal hours', 56], ['Scaffold tower, mobile', 3]);

export const SEED_REQUESTS: VariableRequest[] = [
  makeRequest({
    ref: 'REQ-26-00431', leadId: 'LEAD-26-00417', age: 6, stage: 'Approved', stageEnteredOn: ago(3),
    title: 'Replace two rooftop package AC units, Block B retail corridor',
    description: 'Please quote to replace the two rooftop package AC units serving the Block B retail corridor. Both units trip daily.',
    client: 'Al Ghurair Properties LLC', site: 'Al Ghurair Centre, Deira', location: 'roof, Block B', contract: 'AGC-IFM-2024',
    channel: 'Client form', requestType: 'Full project', requestedBy: 'Khalid Al Suwaidi · Facilities manager', neededBy: '2026-12-15', supervisor: 'Faisal Al Marzooqi',
    duplicateOfRef: 'REQ-26-00433', duplicateFlaggedOn: ago(1),
    survey: surveyed(5, 'Faisal Al Marzooqi', 6, 'Unit size 15 TR each. Crane access from the service road. Old units to be removed. Units are not in the item master, so a vendor quote is needed (new item).'),
    pricing: { lines: L431, submittedBy: PEOPLE.pricing.name },
    quote: { number: 'QUO-26-00352', generatedOn: ago(3), validDays: QUOTE_DAYS },
    approvals: { g1: approved(APPROVERS.g1, 2), g2: { status: 'Pending', approver: APPROVERS.g2, requestedOn: ago(2) } },
  }),
  makeRequest({
    ref: 'REQ-26-00433', leadId: 'LEAD-26-00421', age: 1, stage: 'New',
    title: 'Block B rooftop AC units tripping daily',
    description: 'Client FM asked for both rooftop AC units on Block B to be replaced. Units are 14 years old and failing.',
    client: 'Al Ghurair Properties LLC', site: 'Al Ghurair Centre, Deira', location: 'roof, Block B', contract: 'AGC-IFM-2024',
    channel: 'Site app', requestType: 'Full project', requestedBy: 'Faisal Al Marzooqi · Site supervisor', supervisor: 'Faisal Al Marzooqi',
    duplicateOfRef: 'REQ-26-00431', duplicateFlaggedOn: ago(1),
  }),
  makeRequest({
    ref: 'REQ-26-00412', leadId: 'LEAD-26-00415', age: 26, stage: 'Quote sent', stageEnteredOn: ago(21),
    title: 'Repaint stair core 3', description: 'Repaint walls and handrails in stair core 3, ground to level 4, after the water ingress repair.',
    client: 'Al Ghurair Properties LLC', site: 'BurJuman Centre', location: 'stair core 3', contract: 'BJC-IFM-2025',
    channel: 'Site app', requestType: 'Additional service', requestedBy: 'Sanjay Pillai · Site supervisor', supervisor: 'Sanjay Pillai',
    survey: surveyed(25, 'Sanjay Pillai', 8, '5 levels, approx. 640 m² of wall. Handrails need rust treatment.'),
    pricing: { lines: L412, submittedBy: PEOPLE.pricing.name },
    approvals: { g1: approved(APPROVERS.g1, 21), g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { number: 'QUO-26-00340', generatedOn: ago(22), sentOn: ago(21), validDays: QUOTE_DAYS },
  }),
  makeRequest({
    ref: 'REQ-26-00427', leadId: 'LEAD-26-00410', age: 19, stage: 'PO received', stageEnteredOn: ago(2),
    title: 'Add CCTV cameras, car park P2', description: 'Security asked for 8 more cameras covering the P2 ramps and pay stations.',
    client: 'Al Ghurair Properties LLC', site: 'BurJuman Centre', location: 'car park P2', contract: 'BJC-IFM-2025',
    channel: 'Client form', requestType: 'Additional service', requestedBy: 'Khalid Al Suwaidi · Facilities manager', supervisor: 'Sanjay Pillai',
    survey: surveyed(17, 'Sanjay Pillai', 5, '8 positions agreed with security. Existing NVR has spare channels.'),
    pricing: { lines: L427, submittedBy: PEOPLE.pricing.name },
    approvals: { g1: approved(APPROVERS.g1, 13), g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { number: 'QUO-26-00345', generatedOn: ago(14), sentOn: ago(13), validDays: QUOTE_DAYS },
    po: { type: 'single', number: '4500770652', value: total(L427) - 1250, receivedOn: ago(2), attached: true },
  }),
  makeRequest({
    ref: 'REQ-26-00420', leadId: 'LEAD-26-00405', age: 22, stage: 'Job code', stageEnteredOn: ago(1),
    title: 'Replace AHU fan motor, Level 3', description: 'AHU-3-02 fan motor burnt out. Temporary cooling from AHU-3-01.',
    client: 'Al Ghurair Properties LLC', site: 'Swissôtel Al Ghurair', location: 'Level 3 plant room', contract: 'SWA-HFM-2025',
    channel: 'Site app', requestType: 'Additional service', requestedBy: 'Hamad Al Ketbi · Site supervisor', supervisor: 'Hamad Al Ketbi',
    survey: surveyed(21, 'Hamad Al Ketbi', 4, 'Motor 7.5 kW, same frame. Bearings on fan shaft OK.'),
    pricing: { lines: L420, submittedBy: PEOPLE.pricing.name },
    approvals: { g1: approved(APPROVERS.g1, 17), g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { number: 'QUO-26-00343', generatedOn: ago(17), sentOn: ago(16), validDays: QUOTE_DAYS },
    po: { type: 'monthly', number: '4500771002', value: total(L420), receivedOn: ago(2), attached: true },
  }),
  makeRequest({
    ref: 'REQ-26-00416', leadId: 'LEAD-26-00412', age: 30, stage: 'In progress', stageEnteredOn: ago(8),
    title: 'Replace corridor LED panels, Level 2', description: 'Replace 120 failed fluorescent fittings in the Level 2 service corridors with LED panels.',
    client: 'Al Ghurair Properties LLC', site: 'Al Ghurair Centre, Deira', location: 'Level 2 service corridors', contract: 'AGC-IFM-2024',
    channel: 'Client form', requestType: 'Additional service', requestedBy: 'Khalid Al Suwaidi · Facilities manager', supervisor: 'Faisal Al Marzooqi',
    survey: surveyed(28, 'Faisal Al Marzooqi', 9, '120 fittings, ceiling height 3 m.'),
    pricing: { lines: L416, submittedBy: PEOPLE.pricing.name },
    approvals: { g1: approved(APPROVERS.g1, 24), g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { number: 'QUO-26-00338', generatedOn: ago(24), sentOn: ago(24), validDays: QUOTE_DAYS },
    po: { type: 'single', number: '4500769140', value: total(L416), receivedOn: ago(12), attached: true },
    jobCode: { checked: true, method: 'covered', checkedOn: ago(9) },
    workOrder: { number: 'WO-26-05530', createdOn: ago(9), progress: 60, photos: 12, clientSignOff: false },
  }),
  makeRequest({
    ref: 'REQ-26-00398', leadId: 'LEAD-26-00409', age: 40, stage: 'In progress', stageEnteredOn: ago(15),
    title: 'Replace corroded CHW valve, L2',
    description: 'Corroded DN150 isolation valve on the L2 chilled water riser. Work started on the client\'s email approval before a PO was issued (P6).',
    client: 'Al Ghurair Properties LLC', site: 'Swissôtel Al Ghurair', location: 'L2 CHW riser', contract: 'SWA-HFM-2025',
    channel: 'Client form', requestType: 'Additional service', requestedBy: 'Khalid Al Suwaidi · Facilities manager', supervisor: 'Hamad Al Ketbi',
    survey: surveyed(38, 'Hamad Al Ketbi', 3, 'Valve body corroded, flanges OK.'),
    pricing: { lines: L398, submittedBy: PEOPLE.pricing.name },
    approvals: { g1: approved(APPROVERS.g1, 33), g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { number: 'QUO-26-00331', generatedOn: ago(33), sentOn: ago(32), validDays: QUOTE_DAYS },
    workOrder: { number: 'WO-26-05498', createdOn: ago(15), progress: 100, completedOn: ago(7), photos: 6, clientSignOff: true },
    followUps: { count: 2, lastOn: ago(2) },
  }),
  makeRequest({
    ref: 'REQ-26-00402', leadId: 'LEAD-26-00402', age: 35, stage: 'In progress', stageEnteredOn: ago(18),
    title: 'Relocate wayfinding signage', description: 'Move 14 wayfinding signs for the new tenant layout on the ground floor.',
    client: 'Al Ghurair Properties LLC', site: 'The Weave, JVC', location: 'ground floor', contract: 'TWV-IFM-2026',
    channel: 'Client form', requestType: 'Additional service', requestedBy: 'Khalid Al Suwaidi · Facilities manager', supervisor: 'Noura Al Hammadi',
    survey: surveyed(33, 'Noura Al Hammadi', 7, '14 signs. New brackets needed on 6 positions.'),
    pricing: { lines: L402, submittedBy: PEOPLE.pricing.name },
    approvals: { g1: approved(APPROVERS.g1, 29), g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { number: 'QUO-26-00334', generatedOn: ago(29), sentOn: ago(28), validDays: QUOTE_DAYS },
    po: { type: 'single', number: '4500769980', value: total(L402), receivedOn: ago(20), attached: true },
    jobCode: { checked: true, method: 'covered', checkedOn: ago(19) },
    workOrder: { number: 'WO-26-05472', createdOn: ago(18), progress: 100, completedOn: ago(10), photos: 14, clientSignOff: true },
    followUps: { count: 1, lastOn: ago(5) },
  }),
  makeRequest({
    ref: 'REQ-26-00405', leadId: 'LEAD-26-00398', age: 4, stage: 'Consolidated', stageEnteredOn: ago(3),
    title: 'Clear roof drains before rains', description: 'Clear and flush all roof drains on blocks A to C before the rainy season.',
    client: 'Dar Al Marefa Private School', site: 'Dar Al Marefa School', location: 'roofs, blocks A to C', contract: 'DAM-FM-2025',
    channel: 'Site app', requestType: 'Additional service', requestedBy: 'Noura Al Hammadi · Site supervisor', supervisor: 'Noura Al Hammadi',
    survey: { booked: ahead(2), notes: '', photos: 0, completed: false },
  }),
  makeRequest({
    ref: 'REQ-26-00435', leadId: 'LEAD-26-00419', age: 3, stage: 'Priced', stageEnteredOn: ago(1),
    title: 'Repair car park barrier arm, entry 2', description: 'Barrier arm at car park entry 2 was hit by a vehicle and is bent.',
    client: 'Al Ghurair Properties LLC', site: 'The Weave, JVC', location: 'car park entry 2', contract: 'TWV-IFM-2026',
    channel: 'Site app', requestType: 'Additional service', requestedBy: 'Noura Al Hammadi · Site supervisor', supervisor: 'Noura Al Hammadi',
    survey: surveyed(2, 'Noura Al Hammadi', 3, 'Arm bent beyond repair. Motor and controller OK.'),
    pricing: { lines: L435 },
  }),
  makeRequest({
    ref: 'REQ-26-00388', leadId: 'LEAD-26-00381', age: 55, stage: 'Invoiced', stageEnteredOn: ago(14),
    title: 'Replace lift lobby lighting', description: 'Replace lift lobby downlights on levels 1 to 4 with LED panels.',
    client: 'Al Ghurair Properties LLC', site: 'Al Ghurair Centre, Deira', location: 'lift lobbies L1 to L4', contract: 'AGC-IFM-2024',
    channel: 'Client form', requestType: 'Additional service', requestedBy: 'Khalid Al Suwaidi · Facilities manager', supervisor: 'Faisal Al Marzooqi',
    survey: surveyed(53, 'Faisal Al Marzooqi', 6, '48 fittings across 4 lobbies.'),
    pricing: { lines: L388, submittedBy: PEOPLE.pricing.name },
    approvals: { g1: approved(APPROVERS.g1, 49), g2: { status: 'Not requested', approver: APPROVERS.g2 } },
    quote: { number: 'QUO-26-00318', generatedOn: ago(49), sentOn: ago(48), validDays: QUOTE_DAYS },
    po: { type: 'single', number: '4500767311', value: total(L388), receivedOn: ago(40), attached: true },
    jobCode: { checked: true, method: 'covered', checkedOn: ago(39) },
    workOrder: { number: 'WO-26-05391', createdOn: ago(38), progress: 100, completedOn: ago(20), photos: 10, clientSignOff: true },
    invoice: { number: 'INV-26-01802', raisedOn: ago(14), amount: total(L388), status: 'Posted', postedBy: PEOPLE.billing.name },
  }),
];

/** Audit trail entries. The REQ-26-00431 entries follow the concept demo's timeline. */
export const SEED_REQUEST_ACTIVITIES: Activity[] = [
  { id: 'act-v01', dealId: 'vr-00431', type: 'Note', summary: 'Request REQ-26-00431 raised through the client request form by Khalid Al Suwaidi.', timestamp: ago(6), actor: 'Client request form' },
  { id: 'act-v02', dealId: 'vr-00431', type: 'Note', summary: 'Lead LEAD-26-00417 created in D365, pre-filled from REQ-26-00431. Client code CUST-00142 and contract AGC-IFM-2024 matched.', timestamp: ago(6, -0.02), actor: 'Power Automate' },
  { id: 'act-v03', dealId: 'vr-00431', type: 'SharePoint Doc', summary: 'Faisal Al Marzooqi recorded the site survey with 6 photos.', timestamp: ago(5), actor: 'Faisal Al Marzooqi' },
  { id: 'act-v04', dealId: 'vr-00431', type: 'Note', summary: 'Lead LEAD-26-00417 sent to pricing.', timestamp: ago(5, -0.2), actor: 'Sarah Jenkins' },
  { id: 'act-v05', dealId: 'vr-00431', type: 'Note', summary: 'Arjun Menon submitted quote QUO-26-00352 for approval. Above AED 100,000, so G2 is required.', timestamp: ago(3), actor: 'Arjun Menon' },
  { id: 'act-v06', dealId: 'vr-00431', type: 'Teams Message', summary: 'Omar Al Falasi approved QUO-26-00352 (G1). Quote routed to Mariam Al Shamsi for G2.', timestamp: ago(2), actor: 'Omar Al Falasi' },
  { id: 'act-v07', dealId: 'vr-00431', type: 'Note', summary: 'Possible duplicate flagged: REQ-26-00433 raised from the site team app at the same site.', timestamp: ago(1), actor: 'Duplicate check' },
  { id: 'act-v08', dealId: 'vr-00433', type: 'Note', summary: 'Request raised from the site team app by Faisal Al Marzooqi.', timestamp: ago(1), actor: 'Site team app' },
  { id: 'act-v08b', dealId: 'vr-00433', type: 'Note', summary: 'Lead LEAD-26-00421 created in D365, pre-filled from REQ-26-00433. Client code CUST-00142 and contract AGC-IFM-2024 matched.', timestamp: ago(1, -0.02), actor: 'Power Automate' },
  { id: 'act-v09', dealId: 'vr-00412', type: 'Outlook Email', summary: 'Quote QUO-26-00340 sent to the client. Validity 30 days; PO reminder scheduled for day 28.', timestamp: ago(21), actor: 'Power Automate' },
  { id: 'act-v10', dealId: 'vr-00427', type: 'SharePoint Doc', summary: 'PO 4500770652 received from the client system. Value is AED 1,250 below the quote.', timestamp: ago(2), actor: 'Sarah Jenkins' },
  { id: 'act-v11', dealId: 'vr-00398', type: 'Outlook Email', summary: 'Follow-up 2 sent to the client: work completed, PO still missing. Escalates to the site manager after this one.', timestamp: ago(2), actor: 'Power Automate' },
  { id: 'act-v12', dealId: 'vr-00402', type: 'Teams Message', summary: 'Follow-up 1: site team reminded to raise the invoice in the Billing Power App.', timestamp: ago(5), actor: 'Power Automate' },
  { id: 'act-v13', dealId: 'vr-00388', type: 'Note', summary: 'Invoice INV-26-01802 raised for the PO value and posted by Rashid Al Nuaimi in D365 Finance.', timestamp: ago(14), actor: 'Rashid Al Nuaimi' },
];
