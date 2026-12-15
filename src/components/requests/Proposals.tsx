import {
  Avatar,
  Button,
  Dialog,
  DialogBody,
  DialogSurface,
  DialogTitle,
  makeStyles,
  mergeClasses,
  tokens,
  Tooltip,
  Checkbox,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
} from '@fluentui/react-components';
import { Archive, ArchiveRestore, BadgeCheck, Clock3, LayoutGrid, List, MoreHorizontal, TrendingDown, TrendingUp, Check, Download, Eye, FilePlus2, RotateCw, Pencil, Plus, Send, ShieldCheck, SquareCheck, TriangleAlert, Stamp } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { MARGIN_FLOOR, PEOPLE } from '../../data/mockM365Data';
import { formatAED, formatDate, formatRelative } from '../../lib/format';
import { approverReply } from '../../lib/simulate';
import { addDays, marginOk, needsG2, quoteExpired, quoteExpiry, requestMargin, requestValue } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { Approval, Contract, PriceCategory, PricingLine, Proposal, VariableRequest } from '../../types/crm';
import { Mono } from '../ui';
import { approverNames, PILL, quoteState, validityText, type QuoteState } from './QuoteCard';
import { downloadQuote, QuotePreview } from './QuotePreview';
import { ds } from '../../design/colors';
import { SECONDARY } from '../../design/secondaryButton';
import { HEADING_FONT } from '../../design/type';
import { personInitial } from '../../lib/avatar';

type Update = (patch: Partial<VariableRequest>, audit?: string | { summary: string; type: import('../../types/crm').ActivityType }) => void;
type Notify = (title: string, body?: string) => void;

// Wave tints per draft: purple, magenta, orange, gold, green (light steps of the design system)
const WAVES: [string, string][] = [
  ['rgba(196,103,255,0.054)', 'rgba(196,103,255,0.036)'],
  ['rgba(222,0,144,0.036)', 'rgba(222,0,144,0.018)'],
  ['rgba(255,140,40,0.054)', 'rgba(255,140,40,0.030)'],
  ['rgba(240,190,30,0.066)', 'rgba(240,190,30,0.036)'],
  ['rgba(178,217,69,0.078)', 'rgba(178,217,69,0.042)'],
];
const CATS: PriceCategory[] = ['Services', 'Materials', 'Subcontractor'];
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

/** The request as it would read with this proposal's lines: used for totals, margin and the PDF. */
const asProposal = (r: VariableRequest, p: Proposal, quoted: boolean): VariableRequest => ({
  ...r,
  pricing: { ...r.pricing, lines: p.lines },
  quote: quoted ? r.quote : { validDays: r.quote.validDays },
  approvals: quoted ? r.approvals : { g1: { ...r.approvals.g1, status: 'Not requested' }, g2: { ...r.approvals.g2, status: 'Not requested' } },
});

/** Short validity for the draft card's quote row; the full text stays in its tooltip. */
const shortValidity = (r: VariableRequest) => {
  const until = quoteExpiry(r);
  if (quoteExpired(r)) return `Expired ${until ? formatDate(until) : ''}`;
  if (r.quote.sentOn) return `Valid until ${until ? formatDate(until) : ''}`;
  return `${r.quote.validDays} days once sent`;
};

const useStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '18px', borderRadius: '12px', backgroundColor: ds.neutral200 },
  head: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '32px' },
  newBtn: { height: '32px', minWidth: 'auto', padding: '0 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, ...SECONDARY },
  title: { fontFamily: HEADING_FONT, fontSize: '15px', fontWeight: 600, color: ds.ink },
  sub: { fontSize: '13px', color: ds.inkMuted, marginTop: '2px' },
  titleSub: { fontFamily: tokens.fontFamilyBase, fontSize: '13px', fontWeight: 400, color: ds.inkMuted, marginLeft: '4px' },
  headActs: { display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 },
  viewSwitch: { display: 'inline-flex', padding: '2px', gap: '2px', borderRadius: '999px', border: `1px solid ${ds.neutral400}`, backgroundColor: ds.white },
  viewBtn: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '26px', padding: 0, border: 'none', borderRadius: '999px', backgroundColor: 'transparent', color: ds.inkMuted, cursor: 'pointer', ':hover': { color: ds.ink, backgroundColor: ds.neutral200 } },
  viewOn: { backgroundColor: ds.neutral200, color: ds.ink },
  lWrap: { overflowX: 'auto', borderRadius: '14px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white },
  lTable: { width: '100%', minWidth: '560px', borderCollapse: 'collapse', fontSize: '13px' },
  lTh: { textAlign: 'left', padding: '10px 12px', fontSize: '12px', fontWeight: 600, color: ds.inkMuted, backgroundColor: ds.neutral50, borderBottom: `1px solid ${ds.neutral300}`, whiteSpace: 'nowrap' },
  lRow: { ':not(:last-child) > td': { borderBottom: `1px solid ${ds.neutral200}` }, ':hover': { backgroundColor: ds.neutral50 } },
  lTd: { padding: '10px 12px', verticalAlign: 'middle', color: ds.ink },
  lNum: { textAlign: 'left', fontVariantNumeric: 'tabular-nums' },
  lName: { display: 'flex', alignItems: 'center', gap: '6px', '& b': { fontWeight: 700 } },
  lCbx: { marginLeft: '-6px', flexShrink: 0 },
  lCbxSpace: { width: '26px', flexShrink: 0 },
  lNameTxt: { display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 },
  lNameRow: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  lPriceCell: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' },
  lSub: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', color: ds.purple600, marginTop: '2px', whiteSpace: 'nowrap' },
  lStatus: { display: 'inline-block', padding: '1px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: ds.neutral200, color: ds.neutral800, whiteSpace: 'nowrap' },
  lPrice: { display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700, whiteSpace: 'nowrap' },
  lItems: { whiteSpace: 'nowrap', '& span': { color: ds.neutral400, margin: '0 2px' } },
  lMuted: { color: ds.inkMuted, fontSize: '12px', whiteSpace: 'nowrap' },
  lActs: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '2px' },
  lAct: { minWidth: '32px', width: '32px', height: '32px', borderRadius: '8px' },
  lSubmit: { marginRight: '2px', height: '30px', minWidth: 'auto', padding: '0 12px', borderRadius: '8px' },
  lNote: { fontSize: '12px', color: ds.inkMuted },
  dark: {
    backgroundColor: ds.purple800, color: ds.white, border: 'none', fontWeight: 600,
    ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
    '&[aria-disabled="true"], &[aria-disabled="true"]:hover': { backgroundColor: ds.purple50, color: ds.inkMuted, cursor: 'not-allowed' },
  },
  hint: {
    display: 'flex', alignItems: 'center', gap: '10px', minHeight: '40px', padding: '6px 14px', borderRadius: '10px',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, fontSize: '13px', color: ds.inkMuted,
  },
  hintActs: { marginLeft: 'auto', display: 'flex', gap: '6px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '14px', alignItems: 'stretch' },

  // Card: thumbnail on top, details, then actions pinned to the bottom so cards line up
  // The selection tick shows on hover or keyboard focus, and stays while anything is picked
  card: {
    '&:hover .vwo-tick, &:focus-within .vwo-tick': { opacity: 1 },
    display: 'flex', flexDirection: 'column', height: '100%', borderRadius: '18px', overflow: 'hidden', backgroundColor: ds.white,
    border: `1px solid ${ds.neutral300}`, minWidth: 0, boxShadow: '0 1px 2px rgba(24,24,27,0.04), 0 8px 24px rgba(65,2,102,0.06)',
  },
  cardOk: { border: `1.5px solid ${ds.green400}` },
  cardBad: { border: `1.5px solid ${ds.danger}` },
  media: {
    position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', padding: '50px 18px 30px', boxSizing: 'border-box', overflow: 'hidden', flexShrink: 0,
    backgroundColor: ds.white,
    '& > button:not(.vwo-tick)': { flexShrink: 0, boxShadow: '0 10px 24px rgba(48,0,79,0.16)', borderRadius: '8px' },
  },
  tick: {
    position: 'absolute', top: '10px', left: '10px', zIndex: 1, width: '22px', height: '22px', borderRadius: '6px', padding: 0, cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.white, color: ds.white, border: `1.5px solid ${ds.neutral400}`,
  },
  tickHidden: { opacity: 0, transitionProperty: 'opacity', transitionDuration: '120ms' },
  tickOn: { backgroundColor: ds.purple800, border: `1.5px solid ${ds.purple800}` },
  body: { position: 'relative', display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px 16px 16px', marginTop: '-14px', borderRadius: '18px 18px 0 0', backgroundColor: ds.white, minWidth: 0, flex: 1 },
  top: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px 8px' },
  no: { fontSize: '12px', color: ds.inkMuted, whiteSpace: 'nowrap', flexShrink: 0 },
  chipRow: { position: 'absolute', top: '12px', right: '12px', zIndex: 1, display: 'flex', alignItems: 'center', gap: '6px' },
  stSmall: { display: 'none' },
  stPill: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '999px', boxShadow: '0 2px 8px rgba(24,24,27,0.08)', '& svg': { flexShrink: 0 } },
  pill: { flexShrink: 0, padding: '5px 12px', borderRadius: '10px', fontSize: '12.5px', lineHeight: '16px', fontWeight: 700, backgroundColor: ds.white, color: ds.ink, whiteSpace: 'nowrap', border: `1px solid ${ds.neutral300}`, boxShadow: '0 2px 8px rgba(24,24,27,0.08)' },
  name: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: 700, color: ds.ink, lineHeight: '22px', minWidth: 0, whiteSpace: 'nowrap' },
  quoteLine: { display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', borderRadius: '8px', backgroundColor: ds.purple50, color: ds.purple600 },
  quoteIcon: { flexShrink: 0 },
  quoteTxt: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px', flex: 1, minWidth: 0, '& b': { flexShrink: 0, fontSize: '13px', lineHeight: '18px', fontWeight: 700, color: ds.purple800, fontVariantNumeric: 'tabular-nums' } },
  quoteValid: { fontSize: '12px', lineHeight: '16px', color: ds.neutral800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 },
  note: { fontSize: '12px', color: ds.inkMuted, lineHeight: '16px', marginTop: '-4px' },
  wave: { position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: '75%', pointerEvents: 'none' },
  priceCol: { position: 'relative', zIndex: 1,  display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px', minWidth: 0 },
  metaTop: { display: 'flex' },
  amount: { display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: '6px', fontFamily: `'Dirham', ${HEADING_FONT}`, fontSize: '28px', fontWeight: 800, color: ds.ink, fontVariantNumeric: 'tabular-nums', lineHeight: '32px' },
  cur: { color: ds.ink, alignSelf: 'center' },
  meta: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontSize: '12.5px', color: ds.inkMuted, marginTop: '-4px' },
  mPill: { display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap' },
  vat: { fontFamily: tokens.fontFamilyBase, fontSize: '12.5px', fontWeight: 500, color: ds.inkMuted },
  mGood: { backgroundColor: ds.green50, color: ds.green800 },
  mWarn: { backgroundColor: ds.orange50, color: ds.orange800 },
  mBad: { backgroundColor: ds.dangerTint, color: ds.danger },
  catStrip: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', borderRadius: '14px', backgroundColor: ds.neutral200, padding: '6px 0' },
  catSeg: { position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', minWidth: 0, padding: '8px 4px', borderRadius: 0, fontSize: '12px', color: ds.neutral800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ':not(:first-child)': { borderLeft: `1px solid ${ds.neutral300}` }, '& svg': { color: ds.inkMuted, marginBottom: '2px' }, '& b': { fontSize: '16px', lineHeight: '20px', fontWeight: 700, color: ds.ink } },
  catZero: { color: ds.inkMuted, '& b': { color: ds.neutral800 } },
  catOn: { color: ds.neutral800, '& svg': { color: ds.purple600 }, '& b': { color: ds.ink } },
  chips: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  chip: { padding: '3px 9px', borderRadius: '6px', backgroundColor: ds.neutral200, fontSize: '12px', fontWeight: 500, color: ds.neutral800 },
  bottom: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto', paddingTop: '4px' },
  acts: { display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(0, 1fr)', gap: '8px' },
  act: { minWidth: 0, width: '100%', maxWidth: 'none', '&.fui-Button': { width: '100%', maxWidth: 'none' }, height: '36px', padding: 0, ...SECONDARY },
  primary: { width: '100%', height: '40px', borderRadius: '12px', fontSize: '13px', padding: '0 12px', ':disabled': { backgroundColor: ds.purple50, color: ds.inkMuted } },
  why: { fontSize: '11.5px', color: tokens.colorStatusDangerForeground1, textAlign: 'center', marginTop: '-4px' },
  banner: { display: 'block', minHeight: '40px', padding: '10px 12px', boxSizing: 'border-box', borderRadius: '10px', fontSize: '12.5px', lineHeight: '20px', fontWeight: 600, textAlign: 'center', textWrap: 'balance', '& > svg': { display: 'inline-block', verticalAlign: '-3px', marginRight: '6px' } },
  bannerOk: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', minHeight: '36px', padding: '8px 12px', backgroundColor: ds.green50, color: ds.green800, '& > svg': { flexShrink: 0, margin: 0 } },
  bannerTxt: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  bannerBad: { backgroundColor: ds.dangerTint, color: ds.danger },
  appr: { display: 'flex', flexDirection: 'column', gap: '6px' },
  apprHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: ds.neutral800, padding: '0 2px' },
  apprList: { display: 'flex', flexDirection: 'column', gap: '6px' },
  apprRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 8px 8px 10px', minWidth: 0, borderRadius: '12px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white },
  apprRowOn: { backgroundColor: ds.orange25 },
  apprAv: { position: 'relative', display: 'inline-flex', flexShrink: 0 },
  apprDot: { position: 'absolute', right: '-1px', bottom: '-1px', width: '9px', height: '9px', borderRadius: '50%', border: `2px solid ${ds.white}` },
  apprWho: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0, flex: 1 },
  apprName: { fontSize: '12.5px', fontWeight: 600, color: ds.ink, lineHeight: '16px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  apprState: { flexShrink: 0, padding: '1px 7px', borderRadius: '999px', fontSize: '10.5px', lineHeight: '15px', fontWeight: 600, whiteSpace: 'nowrap' },
  apprSim: { flexShrink: 0, minWidth: '26px', width: '26px', height: '26px', padding: 0, borderRadius: '8px', color: ds.inkMuted },

  // Empty
  empty: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '30px 16px', borderRadius: '12px',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: ds.white, textAlign: 'center',
  },
  emptyIcon: { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: ds.magenta50, color: ds.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: '14px', fontWeight: 600, color: ds.ink },
  emptyText: { fontSize: '12px', color: ds.inkMuted, maxWidth: '380px', lineHeight: '17px' },

  // Archived
  archived: { display: 'flex', flexDirection: 'column', borderRadius: '10px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)' },
  archRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', fontSize: '13px', borderTop: `1px solid ${tokens.colorNeutralStroke3}`, ':first-child': { borderTop: 'none' } },
  scope: { display: 'flex', gap: '4px', marginTop: '-4px' },
  scopeTab: { display: 'inline-flex', alignItems: 'center', gap: '6px', height: '30px', padding: '0 12px', borderRadius: '8px', border: '1px solid transparent', backgroundColor: 'transparent', color: ds.inkMuted, fontFamily: 'inherit', fontSize: '13px', fontWeight: 600, cursor: 'pointer', ':hover': { backgroundColor: ds.neutral300, color: ds.ink }, ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '2px' } },
  scopeOn: { backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, color: ds.ink, ':hover': { backgroundColor: ds.white } },
  scopeN: { minWidth: '18px', padding: '0 5px', borderRadius: '999px', backgroundColor: ds.neutral200, fontSize: '11px', lineHeight: '18px', textAlign: 'center', color: ds.neutral800 },
  archEmpty: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '16px', borderRadius: '12px', border: `1px dashed ${ds.neutral400}`, backgroundColor: ds.white, fontSize: '13px', lineHeight: '20px', color: ds.neutral800, '& svg': { flexShrink: 0, color: ds.inkMuted, marginTop: '1px' }, '& b': { color: ds.ink } },
  archName: { flex: 1, minWidth: 0, color: ds.neutral800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },

  // Drawer
  drawer: { width: '480px', maxWidth: '100vw' },
  dHead: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, paddingBottom: '14px' },
  dTitle: { fontFamily: HEADING_FONT, fontSize: '20px', fontWeight: 600 },
  dSub: { fontSize: '13px', color: ds.inkMuted, marginTop: '4px', fontWeight: 400 },
  dBody: { display: 'flex', flexDirection: 'column', gap: '18px', paddingTop: '18px' },
  dFoot: { justifyContent: 'flex-end', gap: '8px', borderTop: `1px solid ${tokens.colorNeutralStroke2}`, paddingTop: '14px' },
  opts: { display: 'flex', flexDirection: 'column', gap: '8px' },
  opt: {
    display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', borderRadius: '10px', cursor: 'pointer', textAlign: 'left', font: 'inherit',
    backgroundColor: ds.white, border: `1px solid ${tokens.colorNeutralStroke2}`,
    ':hover': { backgroundColor: ds.neutral200 },
    ':disabled': { cursor: 'not-allowed', opacity: 0.5 },
  },
  optOn: { border: `2px solid ${ds.neutral1000}`, backgroundColor: ds.magenta25, padding: '11px 13px' },
  optIcon: { width: '32px', height: '32px', borderRadius: '8px', backgroundColor: ds.magenta50, color: ds.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  optTitle: { display: 'block', fontSize: '14px', fontWeight: 600, color: ds.ink },
  optText: { display: 'block', fontSize: '12px', color: ds.inkMuted, marginTop: '2px', lineHeight: '16px' },

  // Send dialog
  dlg: { width: '420px', maxWidth: '92vw', padding: '28px 28px 24px', borderRadius: '16px' },
  dlgBody: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' },
  dlgIcon: { width: '56px', height: '56px', borderRadius: '50%', backgroundColor: ds.magenta50, color: ds.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  dlgTitle: { fontFamily: HEADING_FONT, fontSize: '18px', fontWeight: 700, color: ds.ink, margin: 0 },
  dlgText: { fontSize: '13px', color: ds.inkMuted, lineHeight: '19px' },
  dlgActs: { display: 'flex', gap: '10px', marginTop: '8px' },
  dlgBtn: { minWidth: '110px', height: '38px', borderRadius: '6px', fontSize: '14px' },
});

// ── Proposals panel ───────────────────────────────────────────────────────────
export function ProposalsPanel({ r, contract, update, notify, reasonGiven, onSubmit, onSend, onEdit }: {
  r: VariableRequest;
  contract?: Contract;
  update: Update;
  notify: Notify;
  /** A below-floor reason exists for the open proposal */
  reasonGiven: boolean;
  onSubmit: (id: string) => void;
  onSend: () => void;
  /** Open the side panel with the open proposal's lines */
  /** Open the line editor, for a given draft (default: the open one) */
  onEdit: (id?: string, created?: boolean) => void;
}) {
  const s = useStyles();
  const { logActivity } = useCrm();
  const all = r.pricing.proposals ?? [];
  const live = all.filter((p) => !p.archived);
  const archived = all.filter((p) => p.archived);
  const quotedId = r.quote.number ? r.pricing.activeId : undefined;
  // Once the quotation has expired without a PO, another draft may be submitted as a new quotation
  const quoteExpired = !!quotedId && quoteState(r) === 'Expired';
  const pricing = r.stage === 'Pricing & Quotation';
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [showArchived, setShowArchived] = useState(false);
  // Cards or a compact list; remembered on this device
  const [view, setView] = useState<'cards' | 'list'>(() => (localStorage.getItem('vwo.draftView') === 'list' ? 'list' : 'cards'));
  const pickView = (v: 'cards' | 'list') => { setView(v); localStorage.setItem('vwo.draftView', v); };
  const [preview, setPreview] = useState<VariableRequest | null>(null);
  const [confirm, setConfirm] = useState(false);
  const next = all.reduce((n, p) => Math.max(n, p.no), 0) + 1;

  const save = (proposals: Proposal[], activeId: string | undefined, audit?: string) => {
    const open = proposals.find((p) => p.id === activeId && !p.archived);
    update({ pricing: { ...r.pricing, proposals, activeId: open?.id, lines: open?.lines ?? [] } }, audit);
  };

  const create = ({ name, note, lines, from }: { name: string; note?: string; lines: PricingLine[]; from: string }) => {
    const p: Proposal = { id: `P${next}-${Date.now().toString(36)}`, no: next, name, note, lines, createdOn: new Date().toISOString() };
    // While a quote is in progress the open proposal stays put; the new one waits as a draft.
    save([...all, p], quotedId ?? p.id, `Draft ${next} started: ${name}${note ? ` (${note})` : ''}, started from ${from}.`);
    setTimeout(() => onEdit(p.id, true), 150);
  };
  // New draft: copy the materials, labour and subcontract lines (with quantities and prices) from the
  // open draft, or the latest draft that has lines, so only the differences need editing.
  const newProposal = () => {
    const base = [all.find((p) => p.id === r.pricing.activeId && !p.archived), ...[...live].reverse()].find((p) => p?.lines.length);
    const stamp = Date.now().toString(36);
    const lines = base ? base.lines.map((l, i) => ({ ...l, id: `${l.id.split('~')[0]}~${stamp}${i}` })) : [];
    create({ name: `Draft ${next}`, lines, from: base ? `a copy of ${base.name} (${base.lines.length} lines)` : 'blank' });
  };
  const openIt = (id: string) => { if (!quotedId && id !== r.pricing.activeId) save(all, id); onEdit(id); };
  const archive = (ids: string[]) => {
    const names = all.filter((p) => ids.includes(p.id)).map((p) => p.name);
    const proposals = all.map((p) => (ids.includes(p.id) ? { ...p, archived: true } : p));
    const stillOpen = ids.includes(r.pricing.activeId ?? '') ? proposals.find((p) => !p.archived)?.id : r.pricing.activeId;
    save(proposals, stillOpen, `Archived ${names.join(', ')}.`);
    setPicked(new Set());
    notify(ids.length === 1 ? 'Draft archived' : `${ids.length} drafts archived`, `${names.join(', ')} · find ${ids.length === 1 ? 'it' : 'them'} under Archived to restore`);
  };
  const restore = (id: string) => {
    const p = all.find((x) => x.id === id)!;
    save(all.map((x) => (x.id === id ? { ...x, archived: false } : x)), r.pricing.activeId ?? id, `${p.name} restored from the archive.`);
    notify('Draft restored', p.name);
  };
  const toggle = (id: string) => setPicked((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const simulate = (gate: 'g1' | 'g2') => {
    const res = approverReply(r, gate, 'Approved');
    const [head, ...rest] = res.logs;
    update(res.patch, head);
    rest.forEach((l) => logActivity(r.id, l.type, l.summary, l.actor));
    notify(res.toast, res.body);
  };

  const quotes = r.quote.number ? 1 : 0;

  const approvalRow = (gate: 'g1' | 'g2', a: Approval, active: boolean) => {
    const name = a.approver.split(' · ')[0];
    const role = gate === 'g1' ? 'Site manager' : 'BD or Commercial';
    const state = a.status === 'Approved'
      ? { t: 'Approved', c: ds.green800, bg: ds.neutral300 }
      : a.status === 'Queried' ? { t: 'Query', c: ds.magenta600, bg: ds.magenta25 }
        : active ? { t: 'Waiting', c: ds.orange800, bg: ds.orange50 } : { t: 'Next', c: ds.inkMuted, bg: ds.neutral300 };
    const waiting = a.status === 'Pending' && active;
    return (
      <div className={mergeClasses(s.apprRow, waiting && s.apprRowOn)} key={gate}>
        <span className={s.apprAv}>
          <Avatar name={name} initials={personInitial(name)} size={24} color="colorful" />
          <span className={s.apprDot} style={{ backgroundColor: state.c }} />
        </span>
        <span className={s.apprWho}>
          <span className={s.apprName} title={`${name} · ${role}`}>{name}</span>
          <span className={s.apprState} style={{ color: state.c, backgroundColor: state.bg }}>{state.t}</span>
        </span>
        {waiting && (
          <Button size="small" appearance="subtle" className={s.apprSim} icon={<RotateCw size={13} />} aria-label={`Simulate: ${name} approves`} title={`Simulate: ${name} approves`} onClick={() => simulate(gate)} />
        )}
      </div>
    );
  };

  const card = (p: Proposal) => {
    const quoted = p.id === quotedId;
    const pr = asProposal(r, p, quoted);
    const st: QuoteState = quoted ? quoteState(r) : 'Draft';
    const isOpen = p.id === r.pricing.activeId;
    const value = requestValue(pr);
    const margin = requestMargin(pr);
    const lowNoReason = p.lines.length > 0 && !marginOk(pr) && !(isOpen && reasonGiven);
    const cats = CATS.map((c) => ({ c, n: p.lines.filter((l) => l.cat === c).length }));
    const ok = st === 'Approved quote' || st === 'Sent to client';
    const busy = !!quotedId && !quoted && !quoteExpired;
    const file = `${quoted && r.quote.number ? r.quote.number : `${r.ref}-${p.name.replace(/\s+/g, '-')}`}.pdf`;

    const edited = p.updatedOn ?? p.createdOn;
    const mTone = margin < MARGIN_FLOOR ? s.mBad : margin < 0.25 ? s.mWarn : s.mGood;
    const stLabel = st === 'Approved quote' ? 'Approved' : st === 'Sent to client' ? 'Sent' : st;
    const canSubmit = pricing || quoteExpired;

    return (
      <article key={p.id} className={mergeClasses(s.card, ok && s.cardOk, st === 'Expired' && s.cardBad)} aria-label={p.name}>
        <div className={s.media}>
          {!quoted && (
            <button
              type="button"
              className={mergeClasses('vwo-tick', s.tick, !picked.size && s.tickHidden, picked.has(p.id) && s.tickOn)}
              aria-label={`Select ${p.name}`}
              aria-pressed={picked.has(p.id)}
              title={`Select ${p.name}`}
              onClick={() => toggle(p.id)}
            >
              {picked.has(p.id) && <Check size={15} strokeWidth={3} />}
            </button>
          )}
            <span className={s.chipRow}>
            {st !== 'Draft' && <span className={s.stPill} role="img" aria-label={st === 'Pending approval' ? 'Pending for approval' : stLabel} title={st === 'Pending approval' ? 'Pending for approval' : stLabel} style={{ color: PILL[st].fg, backgroundColor: PILL[st].bg }}>{st === 'Pending approval' ? <Clock3 size={15} /> : st === 'Expired' ? <TriangleAlert size={15} /> : <BadgeCheck size={15} />}</span>}
            <span className={s.pill} title={p.name}>{p.name}</span>
          </span>
          {/* Soft wave behind the price; each draft gets its own tint from the palette */}
          <svg className={s.wave} viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden>
            <path d="M0 96 C 110 112, 200 40, 400 22 L400 120 L0 120 Z" fill={WAVES[(p.no - 1) % WAVES.length][0]} />
            <path d="M0 110 C 140 118, 250 70, 400 64 L400 120 L0 120 Z" fill={WAVES[(p.no - 1) % WAVES.length][1]} />
          </svg>
          {/* Price and margin, left-aligned with the card content */}
          <div className={s.priceCol}>
  <span className={s.amount}>{p.lines.length ? formatAED(value) : '—'}{p.lines.length > 0 && <span className={s.vat}>excl. VAT</span>}</span>
  {p.lines.length > 0 && <span className={s.metaTop}><span className={mergeClasses(s.mPill, mTone)}>{margin >= MARGIN_FLOOR ? <TrendingUp size={14} /> : <TrendingDown size={14} />}{pct(margin)} margin</span></span>}
          </div>
        </div>

        <div className={s.body}>
          {p.note && <span className={s.note} title={p.note}>{p.note}</span>}
          {quoted && (
            <span className={s.quoteLine} title={`${r.quote.number} · ${validityText(r)}`}>
              <ShieldCheck size={15} className={s.quoteIcon} /><span className={s.quoteTxt}><b>{r.quote.number}</b><span className={s.quoteValid}>{shortValidity(r)}</span></span>
            </span>
          )}
          {/* Every category with its count, zeros included */}
          <span className={s.catStrip} aria-label="Items by category" title={`Edited ${formatRelative(edited)}`}>
            {cats.map(({ c, n }) => (
              <span key={c} className={mergeClasses(s.catSeg, n ? s.catOn : s.catZero)} title={`${c}: ${n}`}>
                <b>{n}</b>{c === 'Subcontractor' ? 'Subcon.' : c}
              </span>
            ))}
          </span>

          {st === 'Pending approval' && (
            <div className={s.appr} aria-label="Approvals">
              <span className={s.apprHead}>
                <span>Approvals</span>
                <span>{[r.approvals.g1, ...(needsG2(r) ? [r.approvals.g2] : [])].filter((x) => x.status === 'Approved').length} of {needsG2(r) ? 2 : 1}</span>
              </span>
              <div className={s.apprList}>
                {approvalRow('g1', r.approvals.g1, true)}
                {needsG2(r) && approvalRow('g2', r.approvals.g2, r.approvals.g1.status === 'Approved')}
              </div>
            </div>
          )}

          {/* Actions sit at the bottom so cards in a row line up */}
          <div className={s.bottom}>
            {st === 'Approved quote' && <div className={mergeClasses(s.banner, s.bannerOk)}><ShieldCheck size={15} /><span className={s.bannerTxt} title={`Approved by ${approverNames(r)}`}>Approved by {approverNames(r)}</span></div>}
            {st === 'Sent to client' && <div className={mergeClasses(s.banner, s.bannerOk)}><Send size={13} /><span className={s.bannerTxt}>Sent to Client</span></div>}
            {st === 'Expired' && <div className={mergeClasses(s.banner, s.bannerBad)}><TriangleAlert size={13} />Expired without a PO · submit a new draft to quote again</div>}
            <span className={s.acts}>
              <Tooltip content={quoted ? 'The quotation cannot be edited' : `Edit the lines of ${p.name}`} relationship="description" withArrow>
                <Button size="small" className={mergeClasses(s.act, "vwo-tile")} icon={<Pencil size={18} />} disabledFocusable={quoted} aria-label={`Edit ${p.name}`} onClick={() => openIt(p.id)} />
              </Tooltip>
              <Tooltip content={"Preview"} relationship="description" withArrow>
                <Button size="small" className={mergeClasses(s.act, "vwo-tile")} icon={<Eye size={18} />} disabledFocusable={!p.lines.length} aria-label={`View ${p.name}`} onClick={() => setPreview(pr)} />
              </Tooltip>
              <Tooltip content={"Download PDF"} relationship="description" withArrow>
                <Button size="small" className={mergeClasses(s.act, "vwo-tile")} icon={<Download size={18} />} disabledFocusable={!p.lines.length} aria-label={`Download ${p.name} as PDF`} onClick={() => downloadQuote(pr, contract, file)} />
              </Tooltip>
              <Tooltip content={quoted ? 'The quotation cannot be archived' : 'Archive draft'} relationship="description" withArrow>
                <Button size="small" className={mergeClasses(s.act, "vwo-tile")} icon={<Archive size={18} />} disabledFocusable={quoted} aria-label={`Archive ${p.name}`} onClick={() => archive([p.id])} />
              </Tooltip>
            </span>
            {st === 'Draft' && (
              <Button size="small" className={mergeClasses(s.dark, s.primary)} icon={<Stamp size={14} />} iconPosition="after"
                disabled={busy || !canSubmit || !p.lines.length || lowNoReason} title={busy ? `Only one quotation per lead (${r.quote.number})` : undefined} onClick={() => onSubmit(p.id)}>
                {quoteExpired ? 'Submit as new quotation' : 'Submit for approval'}
              </Button>
            )}
            {st === 'Approved quote' && (
              <Button size="small" className={mergeClasses(s.dark, s.primary)} icon={<Send size={14} />} iconPosition="after" onClick={() => setConfirm(true)}>Send quote to client</Button>
            )}
            {st === 'Draft' && (busy
              ? null
              : !canSubmit ? <span className={s.why} style={{ color: ds.inkMuted }}>Edit any time · submit from Pricing &amp; Quotation</span>
              : !p.lines.length ? <span className={s.why} style={{ color: ds.inkMuted }}>Add lines first</span>
                : lowNoReason ? <span className={s.why}>Below {MARGIN_FLOOR * 100}% margin: give a reason in the editor</span> : null)}
          </div>
        </div>
      </article>
    );
  };

  // One draft as a table row: the same facts and actions as its card, without the approvals detail
  const row = (p: Proposal) => {
    const quoted = p.id === quotedId;
    const pr = asProposal(r, p, quoted);
    const st: QuoteState = quoted ? quoteState(r) : 'Draft';
    const isOpen = p.id === r.pricing.activeId;
    const value = requestValue(pr);
    const margin = requestMargin(pr);
    const lowNoReason = p.lines.length > 0 && !marginOk(pr) && !(isOpen && reasonGiven);
    const n = (c: PriceCategory) => p.lines.filter((l) => l.cat === c).length;
    const busy = !!quotedId && !quoted && !quoteExpired;
    const canSubmit = pricing || quoteExpired;
    const file = `${quoted && r.quote.number ? r.quote.number : `${r.ref}-${p.name.replace(/\s+/g, '-')}`}.pdf`;
    const mTone = margin < MARGIN_FLOOR ? s.mBad : margin < 0.25 ? s.mWarn : s.mGood;
    const stLabel = st === 'Approved quote' ? 'Approved' : st === 'Sent to client' ? 'Sent' : st === 'Pending approval' ? 'Pending for approval' : st;
    const tip = (label: string, node: ReactElement) => <Tooltip content={label} relationship="description" withArrow>{node}</Tooltip>;
    return (
      <tr key={p.id} className={s.lRow}>
        <td className={s.lTd}>
          <span className={s.lName}>
            {quoted
              ? <span className={s.lCbxSpace} />
              : <Checkbox checked={picked.has(p.id)} aria-label={`Select ${p.name}`} onChange={() => toggle(p.id)} className={s.lCbx} />}
            <span className={s.lNameTxt}>
              <span className={s.lNameRow}><b>{p.name}</b><span className={s.lStatus} style={st === 'Draft' ? undefined : { color: PILL[st].fg, backgroundColor: PILL[st].bg }}>{stLabel}</span></span>
              {quoted
                ? <span className={s.lSub}><ShieldCheck size={12} />{r.quote.number} · {validityText(r)}</span>
                : <span className={s.lMuted}>Edited {formatRelative(p.updatedOn ?? p.createdOn)}</span>}
            </span>
          </span>
        </td>
        <td className={s.lTd}>
          {p.lines.length
            ? <span className={s.lPriceCell}><span className={s.lPrice}>{formatAED(value)}</span><span className={mergeClasses(s.mPill, mTone)}>{pct(margin)} margin</span></span>
            : <span className={s.lMuted}>No items</span>}
        </td>
        <td className={mergeClasses(s.lTd, s.lItems)}>{n('Services')} <span>·</span> {n('Materials')} <span>·</span> {n('Subcontractor')}</td>
        <td className={s.lTd}>
          <span className={s.lActs}>
            {st === 'Draft' && tip(
              busy ? `Only one quotation per lead (${r.quote.number})` : !canSubmit ? 'Submit from Pricing & Quotation' : !p.lines.length ? 'Add lines first' : lowNoReason ? `Below ${MARGIN_FLOOR * 100}% margin: give a reason in the editor` : quoteExpired ? 'Submit as new quotation' : 'Submit for approval',
              <Button size="small" className={mergeClasses(s.dark, s.lSubmit)} icon={<Stamp size={14} />} iconPosition="after" disabledFocusable={busy || !canSubmit || !p.lines.length || lowNoReason} onClick={() => onSubmit(p.id)}>Submit</Button>,
            )}
            {st === 'Approved quote' && <Button size="small" className={mergeClasses(s.dark, s.lSubmit)} icon={<Send size={14} />} iconPosition="after" onClick={() => setConfirm(true)}>Send</Button>}
            <Menu positioning="below-end">
              <MenuTrigger disableButtonEnhancement>
                <Button size="small" appearance="subtle" className={s.lAct} icon={<MoreHorizontal size={18} />} aria-label={`More actions for ${p.name}`} />
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem icon={<Pencil size={16} />} disabled={quoted} onClick={() => openIt(p.id)}>{quoted ? 'Edit (the quotation is locked)' : 'Edit'}</MenuItem>
                  <MenuItem icon={<Eye size={16} />} disabled={!p.lines.length} onClick={() => setPreview(pr)}>Preview</MenuItem>
                  <MenuItem icon={<Download size={16} />} disabled={!p.lines.length} onClick={() => downloadQuote(pr, contract, file)}>Download PDF</MenuItem>
                  <MenuItem icon={<Archive size={16} />} disabled={quoted} onClick={() => archive([p.id])}>{quoted ? 'Archive (not for the quotation)' : 'Archive'}</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          </span>
        </td>
      </tr>
    );
  };

  return (
    <section className={s.panel} aria-label="Proposals">
      <div className={s.head}>
        <div>
          <div className={s.title}>Drafts <span className={s.titleSub}>({live.length} draft{live.length === 1 ? '' : 's'} · {quotes} quotation{quotes === 1 ? '' : 's'}{archived.length ? ` · ${archived.length} archived` : ''})</span></div>
        </div>
        <span className={s.headActs}>
          {!showArchived && live.length > 0 && (
            <span className={s.viewSwitch} role="radiogroup" aria-label="Show drafts as">
              <Tooltip content="Cards" relationship="label" withArrow>
                <button type="button" role="radio" aria-checked={view === 'cards'} className={mergeClasses(s.viewBtn, view === 'cards' && s.viewOn)} onClick={() => pickView('cards')}><LayoutGrid size={16} /></button>
              </Tooltip>
              <Tooltip content="List" relationship="label" withArrow>
                <button type="button" role="radio" aria-checked={view === 'list'} className={mergeClasses(s.viewBtn, view === 'list' && s.viewOn)} onClick={() => pickView('list')}><List size={16} /></button>
              </Tooltip>
            </span>
          )}
          {live.length > 0 && <Button className={s.newBtn} icon={<Plus size={15} />} onClick={newProposal}>New draft</Button>}
        </span>
      </div>

      {/* Active drafts, or the archived ones to restore */}
      <div className={s.scope} role="tablist" aria-label="Which drafts">
        <button type="button" role="tab" aria-selected={!showArchived} className={mergeClasses(s.scopeTab, !showArchived && s.scopeOn)} onClick={() => setShowArchived(false)}>Active <span className={s.scopeN}>{live.length}</span></button>
        <button type="button" role="tab" aria-selected={showArchived} className={mergeClasses(s.scopeTab, showArchived && s.scopeOn)} onClick={() => setShowArchived(true)}><Archive size={14} />Archived <span className={s.scopeN}>{archived.length}</span></button>
      </div>

      {showArchived ? (
        archived.length ? (
          <div className={s.archived} aria-label="Archived proposals">
            {archived.map((p) => (
              <div key={p.id} className={s.archRow}>
                <Archive size={15} color={ds.inkMuted} />
                <span className={s.archName}><b>{p.name}</b>{p.lines.length ? ` · ${p.lines.length} item${p.lines.length === 1 ? '' : 's'} · ${formatAED(requestValue(asProposal(r, p, false)))}` : ' · no items'}</span>
                <Button size="small" icon={<ArchiveRestore size={14} />} onClick={() => restore(p.id)}>Restore</Button>
              </div>
            ))}
          </div>
        ) : (
          <div className={s.archEmpty}>
            <Archive size={20} />
            <span><b>No archived drafts.</b> To archive a draft, use the archive button on its card, the ⋯ menu in the list, or tick several drafts and choose Archive. Archived drafts appear here and can be restored any time.</span>
          </div>
        )
      ) : live.length === 0 ? (
        <div className={s.empty}>
          <span className={s.emptyIcon}><FilePlus2 size={22} /></span>
          <span className={s.emptyTitle}>No drafts yet</span>
          <span className={s.emptyText}>Create a draft to start pricing. Add as many drafts as you need, for example repair or replace, and submit one for approval.</span>
          {<Button className={s.dark} icon={<Plus size={16} />} onClick={newProposal} style={{ marginTop: 4 }} iconPosition="after">New draft</Button>}
        </div>
      ) : (
        <>
          {picked.size > 0 && (
            <div className={s.hint}>
              <SquareCheck size={17} />
              {picked.size} selected
              <span className={s.hintActs}>
                <Button size="small" appearance="subtle" onClick={() => setPicked(new Set())}>Clear</Button>
                <Button size="small" className={s.dark} icon={<Archive size={14} />} onClick={() => archive([...picked])} iconPosition="after">Archive {picked.size}</Button>
              </span>
            </div>
          )}
          {view === 'cards' ? (
            <div className={s.grid}>{live.map(card)}</div>
          ) : (
            <div className={s.lWrap}>
              <table className={s.lTable} aria-label="Drafts">
                <thead>
                  <tr>
                    <th className={s.lTh}>Draft</th>
                    <th className={s.lTh}>Price excl. VAT</th>
                    <th className={s.lTh} title="Services · Materials · Subcontractor">Svc · Mat · Sub</th>
                    <th className={s.lTh} aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>{live.map(row)}</tbody>
              </table>
            </div>
          )}
          {view === 'list' && live.some((p) => p.id === quotedId && quoteState(r) === 'Pending approval') && (
            <span className={s.lNote}>Switch to cards to see who still has to approve.</span>
          )}
        </>
      )}


      {preview && <QuotePreview r={preview} contract={contract} open onClose={() => setPreview(null)} />}

      <Dialog open={confirm} onOpenChange={(_, d) => setConfirm(d.open)}>
        <DialogSurface className={s.dlg}>
          <DialogBody className={s.dlgBody}>
            <span className={s.dlgIcon}><Send style={{ width: 26, height: 26 }} /></span>
            <DialogTitle as="h2" className={s.dlgTitle}>Send quote to the client?</DialogTitle>
            <span className={s.dlgText}>
              <Mono>{r.quote.number}</Mono> goes to {PEOPLE.client.name} by email with the PDF attached. It is valid for {r.quote.validDays} days, until {formatDate(addDays(new Date().toISOString(), r.quote.validDays))}.
            </span>
            <span className={s.dlgActs}>
              <Button className={s.dlgBtn} onClick={() => setConfirm(false)}>Cancel</Button>
              <Button className={mergeClasses(s.dark, s.dlgBtn)} onClick={() => { setConfirm(false); onSend(); }}>Send</Button>
            </span>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </section>
  );
}
