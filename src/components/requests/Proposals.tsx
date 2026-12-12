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
} from '@fluentui/react-components';
import { Archive, ArchiveRestore, BadgeCheck, Check, Download, Eye, FilePlus2, FlaskConical, Pencil, Plus, Send, ShieldCheck, SquareCheck, TriangleAlert, Stamp } from 'lucide-react';
import { useState } from 'react';
import { MARGIN_FLOOR, PEOPLE } from '../../data/mockM365Data';
import { formatAED, formatDate } from '../../lib/format';
import { approverReply } from '../../lib/simulate';
import { addDays, marginOk, needsG2, requestMargin, requestValue } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { Approval, Contract, PriceCategory, PricingLine, Proposal, VariableRequest } from '../../types/crm';
import { Mono } from '../ui';
import { approverNames, PILL, QuoteThumb, quoteState, validityText, type QuoteState } from './QuoteCard';
import { downloadQuote, QuotePreview } from './QuotePreview';

type Update = (patch: Partial<VariableRequest>, audit?: string | { summary: string; type: import('../../types/crm').ActivityType }) => void;
type Notify = (title: string, body?: string) => void;

const CATS: PriceCategory[] = ['Services', 'Materials', 'Subcontractor'];
const pad = (n: number) => String(n).padStart(2, '0');
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

/** The request as it would read with this proposal's lines: used for totals, margin and the PDF. */
const asProposal = (r: VariableRequest, p: Proposal, quoted: boolean): VariableRequest => ({
  ...r,
  pricing: { ...r.pricing, lines: p.lines },
  quote: quoted ? r.quote : { validDays: r.quote.validDays },
  approvals: quoted ? r.approvals : { g1: { ...r.approvals.g1, status: 'Not requested' }, g2: { ...r.approvals.g2, status: 'Not requested' } },
});

const useStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '18px', borderRadius: '12px', backgroundColor: '#FAFAFA' },
  head: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' },
  title: { fontSize: '15px', fontWeight: 600, color: '#1B1B1B' },
  sub: { fontSize: '13px', color: '#707070', marginTop: '2px' },
  headActs: { display: 'flex', gap: '8px', flexShrink: 0 },
  dark: {
    backgroundColor: '#1B2433', color: '#FFFFFF', border: 'none', fontWeight: 600,
    ':hover': { backgroundColor: '#2B3647', color: '#FFFFFF' }, ':hover:active': { backgroundColor: '#111827', color: '#FFFFFF' },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },
  hint: {
    display: 'flex', alignItems: 'center', gap: '10px', minHeight: '40px', padding: '6px 14px', borderRadius: '10px',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, fontSize: '13px', color: '#616161',
  },
  hintActs: { marginLeft: 'auto', display: 'flex', gap: '6px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(214px, 1fr))', gap: '14px', alignItems: 'start' },

  // Card
  card: {
    display: 'flex', flexDirection: 'column', borderRadius: '14px', overflow: 'hidden', backgroundColor: '#FFFFFF',
    border: '1px solid #ECECEC', boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)',
  },
  cardOpen: { border: '2px solid #1B2433' },
  cardOk: { border: '2px solid #5BA374', boxShadow: '0 0 0 4px rgba(91, 163, 116, 0.15)' },
  cardBad: { border: `2px solid ${tokens.colorStatusDangerBorder2}` },
  media: {
    position: 'relative', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: '42px', overflow: 'hidden',
    backgroundImage: 'radial-gradient(120% 90% at 50% 0%, #FFFFFF 0%, #EEF1F5 70%)', borderBottom: '1px solid #EEF0F3',
    '& > button:last-child': { boxShadow: '0 6px 18px rgba(27,36,51,0.14)' },
  },
  tick: {
    position: 'absolute', top: '10px', left: '10px', width: '24px', height: '24px', borderRadius: '6px', padding: 0, cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', color: '#FFFFFF',
    border: `1.5px solid ${tokens.colorNeutralStroke1}`, boxShadow: tokens.shadow2,
    ':disabled': { cursor: 'not-allowed', opacity: 0.45 },
  },
  tickOn: { backgroundColor: '#1B2433', border: '1.5px solid #1B2433' },
  badge: {
    position: 'absolute', top: '10px', right: '10px', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: '5px', height: '26px', padding: '0 12px 0 9px',
    borderRadius: '999px', fontSize: '12px', fontWeight: 700, color: '#FFFFFF', boxShadow: '0 2px 8px rgba(27,36,51,0.18)',
  },
  body: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px 16px 16px', minWidth: 0 },
  top: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' },
  no: { display: 'inline-flex', alignItems: 'center', fontSize: '12px', color: '#616161', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 },
  pill: { padding: '2px 9px', borderRadius: '999px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid', whiteSpace: 'nowrap' },
  name: { fontSize: '15px', fontWeight: 700, color: '#1B1B1B', lineHeight: '20px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  note: { fontSize: '12px', color: '#616161', lineHeight: '16px', marginTop: '-4px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  amount: { fontSize: '20px', fontWeight: 700, color: '#1B1B1B', fontVariantNumeric: 'tabular-nums', lineHeight: '26px' },
  meta: { fontSize: '12px', color: '#616161', marginTop: '-6px' },
  chips: { display: 'flex', gap: '5px', flexWrap: 'wrap' },
  chip: { padding: '2px 9px', borderRadius: '999px', backgroundColor: '#F0F0F0', fontSize: '11px', fontWeight: 500, color: '#424242' },
  acts: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' },
  act: { minWidth: 0, height: '32px', padding: '0 6px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, border: '1px solid #DADADA', backgroundColor: '#FFFFFF', ':hover': { border: '1px solid #BDBDBD', backgroundColor: '#FAFAFA' } },
  primary: { width: '100%', height: '40px', borderRadius: '10px', fontSize: '13px' },
  link: {
    alignSelf: 'center', border: 'none', background: 'none', padding: '2px 4px', cursor: 'pointer', font: 'inherit', fontSize: '12px', color: '#616161',
    ':hover': { color: tokens.colorStatusDangerForeground1, textDecoration: 'underline' },
  },
  why: { fontSize: '11px', color: tokens.colorStatusDangerForeground1, textAlign: 'center', marginTop: '-2px' },
  banner: { display: 'block', minHeight: '40px', padding: '10px 12px', boxSizing: 'border-box', borderRadius: '10px', fontSize: '12.5px', lineHeight: '20px', fontWeight: 600, textAlign: 'center', textWrap: 'balance', '& > svg': { display: 'inline-block', verticalAlign: '-3px', marginRight: '6px' } },
  bannerOk: { backgroundColor: '#F0F8F2', color: '#2E7D4F' },
  bannerBad: { backgroundColor: '#FDF3F4', color: '#A4262C' },
  appr: { display: 'flex', flexDirection: 'column', gap: '6px' },
  apprHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#707070', padding: '0 2px' },
  apprRow: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #ECECEC', minWidth: 0 },
  apprRowOn: { border: '1px solid #F2D9AE', backgroundColor: '#FFFCF6' },
  apprTop: { display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 },
  apprAv: { position: 'relative', display: 'inline-flex', flexShrink: 0 },
  apprDot: { position: 'absolute', right: '-1px', bottom: '-1px', width: '9px', height: '9px', borderRadius: '50%', border: '2px solid #FFFFFF' },
  apprWho: { display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 },
  apprName: { fontSize: '12.5px', fontWeight: 600, color: '#242424', lineHeight: '17px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  apprMeta: { display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, marginTop: '3px' },
  apprState: { flexShrink: 0, padding: '1px 7px', borderRadius: '999px', fontSize: '10.5px', lineHeight: '15px', fontWeight: 600, whiteSpace: 'nowrap' },
  apprActs: { display: 'flex', alignItems: 'center', gap: '6px' },
  apprSim: { flex: 1, minWidth: 0, height: '28px', padding: '0 8px', borderRadius: '8px', fontSize: '12px', color: '#616161', whiteSpace: 'nowrap' },

  // Empty
  empty: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '30px 16px', borderRadius: '12px',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: '#FFFFFF', textAlign: 'center',
  },
  emptyIcon: { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#E8ECF2', color: '#1B2433', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: '14px', fontWeight: 600, color: '#1B1B1B' },
  emptyText: { fontSize: '12px', color: '#707070', maxWidth: '380px', lineHeight: '17px' },

  // Archived
  archived: { display: 'flex', flexDirection: 'column', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #ECECEC', boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)' },
  archRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', fontSize: '13px', borderTop: `1px solid ${tokens.colorNeutralStroke3}`, ':first-child': { borderTop: 'none' } },
  archName: { flex: 1, minWidth: 0, color: '#424242', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },

  // Drawer
  drawer: { width: '480px', maxWidth: '100vw' },
  dHead: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, paddingBottom: '14px' },
  dTitle: { fontSize: '20px', fontWeight: 600 },
  dSub: { fontSize: '13px', color: '#707070', marginTop: '4px', fontWeight: 400 },
  dBody: { display: 'flex', flexDirection: 'column', gap: '18px', paddingTop: '18px' },
  dFoot: { justifyContent: 'flex-end', gap: '8px', borderTop: `1px solid ${tokens.colorNeutralStroke2}`, paddingTop: '14px' },
  opts: { display: 'flex', flexDirection: 'column', gap: '8px' },
  opt: {
    display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', borderRadius: '10px', cursor: 'pointer', textAlign: 'left', font: 'inherit',
    backgroundColor: '#FFFFFF', border: `1px solid ${tokens.colorNeutralStroke2}`,
    ':hover': { backgroundColor: '#FAFAFA' },
    ':disabled': { cursor: 'not-allowed', opacity: 0.5 },
  },
  optOn: { border: '2px solid #1B2433', backgroundColor: '#F5F7FA', padding: '11px 13px' },
  optIcon: { width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#E8ECF2', color: '#1B2433', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  optTitle: { display: 'block', fontSize: '14px', fontWeight: 600, color: '#1B1B1B' },
  optText: { display: 'block', fontSize: '12px', color: '#707070', marginTop: '2px', lineHeight: '16px' },

  // Send dialog
  dlg: { width: '420px', maxWidth: '92vw', padding: '28px 28px 24px', borderRadius: '16px' },
  dlgBody: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' },
  dlgIcon: { width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#E8ECF2', color: '#1B2433', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  dlgTitle: { fontSize: '18px', fontWeight: 700, color: '#1B1B1B', margin: 0 },
  dlgText: { fontSize: '13px', color: '#616161', lineHeight: '19px' },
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
  onEdit: () => void;
}) {
  const s = useStyles();
  const { logActivity } = useCrm();
  const all = r.pricing.proposals ?? [];
  const live = all.filter((p) => !p.archived);
  const archived = all.filter((p) => p.archived);
  const quotedId = r.quote.number ? r.pricing.activeId : undefined;
  const pricing = r.stage === 'Pricing & Quotation';
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [showArchived, setShowArchived] = useState(false);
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
    save([...all, p], quotedId ?? p.id, `Proposal ${pad(next)} created: ${name}${note ? ` (${note})` : ''}, started from ${from}.`);
    notify('Proposal created', quotedId ? `${name} saved as a draft` : `Add the lines for ${name}`);
    if (!quotedId) setTimeout(onEdit, 150);
  };
  // New proposal: create it straight away and open the line editor (services, materials, subcontract).
  const newProposal = () => create({ name: `Proposal ${pad(next)}`, lines: [], from: 'blank' });
  const openIt = (id: string) => { if (id !== r.pricing.activeId) save(all, id); onEdit(); };
  const archive = (ids: string[]) => {
    const names = all.filter((p) => ids.includes(p.id)).map((p) => p.name);
    const proposals = all.map((p) => (ids.includes(p.id) ? { ...p, archived: true } : p));
    const stillOpen = ids.includes(r.pricing.activeId ?? '') ? proposals.find((p) => !p.archived)?.id : r.pricing.activeId;
    save(proposals, stillOpen, `Archived ${names.join(', ')}.`);
    setPicked(new Set());
    notify(ids.length === 1 ? 'Proposal archived' : `${ids.length} proposals archived`, names.join(', '));
  };
  const restore = (id: string) => {
    const p = all.find((x) => x.id === id)!;
    save(all.map((x) => (x.id === id ? { ...x, archived: false } : x)), r.pricing.activeId ?? id, `${p.name} restored from the archive.`);
    notify('Proposal restored', p.name);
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
      ? { t: 'Approved', c: '#2E7D4F', bg: '#E8F4EC' }
      : a.status === 'Queried' ? { t: 'Query', c: '#A4262C', bg: '#FDECEE' }
        : active ? { t: 'Waiting', c: '#8A4B00', bg: '#FFF4E0' } : { t: 'Next', c: '#707070', bg: '#F0F0F0' };
    const waiting = a.status === 'Pending' && active;
    return (
      <div className={mergeClasses(s.apprRow, waiting && s.apprRowOn)} key={gate}>
        <div className={s.apprTop}>
          <span className={s.apprAv}>
            <Avatar name={name} size={28} color="colorful" />
            <span className={s.apprDot} style={{ backgroundColor: state.c }} />
          </span>
          <span className={s.apprWho}>
            <span className={s.apprName} title={`${name} · ${role}`}>{name}</span>
            <span className={s.apprMeta}>
              <span className={s.apprState} style={{ color: state.c, backgroundColor: state.bg }}>{state.t}</span>
            </span>
          </span>
        </div>
        {waiting && (
          <div className={s.apprActs}>
            <Button size="small" appearance="subtle" className={s.apprSim} icon={<FlaskConical size={13} />} iconPosition="after" aria-label={`Simulate: ${name} approves`} title={`Simulate: ${name} approves`} onClick={() => simulate(gate)}>Simulate</Button>
          </div>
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
    const cats = CATS.map((c) => ({ c, n: p.lines.filter((l) => l.cat === c).length })).filter((x) => x.n);
    const ok = st === 'Approved quote' || st === 'Sent to client';
    const busy = !!quotedId && !quoted;
    const file = `${quoted && r.quote.number ? r.quote.number : `${r.ref}-${p.name.replace(/\s+/g, '-')}`}.pdf`;

    return (
      <article key={p.id} className={mergeClasses(s.card, ok && s.cardOk, st === 'Expired' && s.cardBad)} aria-label={p.name}>
        <div className={s.media}>
          {pricing && (
            <button
              type="button"
              className={mergeClasses(s.tick, picked.has(p.id) && s.tickOn)}
              disabled={quoted}
              aria-label={`Select ${p.name}`}
              aria-pressed={picked.has(p.id)}
              title={quoted ? 'The quoted proposal cannot be archived' : `Select ${p.name}`}
              onClick={() => toggle(p.id)}
            >
              {picked.has(p.id) && <Check size={15} strokeWidth={3} />}
            </button>
          )}
          {quoted && (
            <span className={s.badge} title="This proposal is the quotation, not a draft" style={{ backgroundColor: st === 'Expired' ? '#C4314B' : ok ? '#4F8F65' : '#B76E00' }}>
              <BadgeCheck size={14} />Quotation
            </span>
          )}
          <QuoteThumb r={pr} small onOpen={() => setPreview(pr)} />
        </div>

        <div className={s.body}>
          <div className={s.top}>
            <span className={s.no}>Proposal {pad(p.no)}</span>
            <span className={s.pill} style={{ backgroundColor: PILL[st].bg, color: PILL[st].fg, borderColor: PILL[st].border }}>{st === 'Approved quote' ? 'Approved' : st === 'Sent to client' ? 'Sent' : st}</span>
          </div>
          <span className={s.name} title={p.name}>{p.name}</span>
          {p.note && <span className={s.note} title={p.note}>{p.note}</span>}
          <span className={s.amount}>{p.lines.length ? formatAED(value) : 'AED —'}</span>
          <span className={s.meta}>
            {p.lines.length
              ? <>before VAT · margin <b style={{ color: margin >= MARGIN_FLOOR ? '#2E7D4F' : '#A4262C' }}>{pct(margin)}</b></>
              : 'No lines yet'}
          </span>
          {cats.length > 0 && <span className={s.chips}>{cats.map(({ c, n }) => <span key={c} className={s.chip}>{c} · {n}</span>)}</span>}
          {quoted && <span className={s.meta} style={{ marginTop: 0 }}><Mono>{r.quote.number}</Mono> · {validityText(r)}</span>}

          <span className={s.acts}>
            <Button
              size="small"
              className={s.act}
              icon={<Pencil size={13} />}
              disabled={!pricing || quoted || busy}
              title={busy ? 'Finish the quote in progress first' : `Edit the lines of ${p.name}`}
              onClick={() => openIt(p.id)} iconPosition="after">
              Edit
            </Button>
            <Button size="small" className={s.act} icon={<Eye size={13} />} disabled={!p.lines.length} onClick={() => setPreview(pr)} iconPosition="after">View</Button>
            <Button size="small" className={s.act} icon={<Download size={13} />} disabled={!p.lines.length} onClick={() => downloadQuote(pr, contract, file)} iconPosition="after">PDF</Button>
          </span>

          {st === 'Draft' && pricing && (
            <>
              <Button
                className={mergeClasses(s.dark, s.primary)}
                icon={<Stamp size={15} />}
                iconPosition="after"
                disabled={busy || !p.lines.length || lowNoReason}
                onClick={() => onSubmit(p.id)}
              >
                Submit for approval
              </Button>
              {busy
                ? <span className={s.why} style={{ color: '#707070' }}>One quote at a time</span>
                : !p.lines.length ? <span className={s.why} style={{ color: '#707070' }}>Add lines first</span>
                  : lowNoReason ? <span className={s.why}>Below {MARGIN_FLOOR * 100}% margin: give a reason below</span> : null}
              <button type="button" className={s.link} onClick={() => archive([p.id])}>Archive proposal</button>
            </>
          )}

          {st === 'Pending approval' && (
            <div className={s.appr} aria-label="Approvals">
              <span className={s.apprHead}>
                <span>Approvals</span>
                <span>{[r.approvals.g1, ...(needsG2(r) ? [r.approvals.g2] : [])].filter((x) => x.status === 'Approved').length} of {needsG2(r) ? 2 : 1}</span>
              </span>
              {approvalRow('g1', r.approvals.g1, true)}
              {needsG2(r) && approvalRow('g2', r.approvals.g2, r.approvals.g1.status === 'Approved')}
            </div>
          )}

          {st === 'Approved quote' && (
            <>
              <div className={mergeClasses(s.banner, s.bannerOk)}><ShieldCheck size={15} />Approved by {approverNames(r)}</div>
              <Button className={mergeClasses(s.dark, s.primary)} icon={<Send size={15} />} onClick={() => setConfirm(true)} iconPosition="after">Send quote to client</Button>
            </>
          )}
          {st === 'Sent to client' && <div className={mergeClasses(s.banner, s.bannerOk)}><Send size={13} />Sent to Client</div>}
          {st === 'Expired' && <div className={mergeClasses(s.banner, s.bannerBad)}><TriangleAlert size={13} />Expired without a PO</div>}
        </div>
      </article>
    );
  };

  return (
    <section className={s.panel} aria-label="Proposals">
      <div className={s.head}>
        <div>
          <div className={s.title}>Proposals</div>
          <div className={s.sub}>{live.length} proposal{live.length === 1 ? '' : 's'} · {quotes} quotation{quotes === 1 ? '' : 's'}{archived.length ? ` · ${archived.length} archived` : ''}</div>
        </div>
        <span className={s.headActs}>
          {archived.length > 0 && (
            <Button icon={<Archive size={15} />} appearance={showArchived ? 'secondary' : 'subtle'} onClick={() => setShowArchived((v) => !v)} iconPosition="after">
              Archived ({archived.length})
            </Button>
          )}
          {pricing && live.length > 0 && <Button className={s.dark} icon={<Plus size={17} />} onClick={newProposal} iconPosition="after">New proposal</Button>}
        </span>
      </div>

      {live.length === 0 ? (
        <div className={s.empty}>
          <span className={s.emptyIcon}><FilePlus2 size={22} /></span>
          <span className={s.emptyTitle}>No proposals yet</span>
          <span className={s.emptyText}>Create a proposal to start pricing. You can prepare several options, for example repair or replace, and submit one for approval.</span>
          {pricing && <Button className={s.dark} icon={<Plus size={16} />} onClick={newProposal} style={{ marginTop: 4 }} iconPosition="after">New proposal</Button>}
        </div>
      ) : (
        <>
          {pricing && picked.size > 0 && (
            <div className={s.hint}>
              <SquareCheck size={17} />
              {picked.size} selected
              <span className={s.hintActs}>
                <Button size="small" appearance="subtle" onClick={() => setPicked(new Set())}>Clear</Button>
                <Button size="small" className={s.dark} icon={<Archive size={14} />} onClick={() => archive([...picked])} iconPosition="after">Archive {picked.size}</Button>
              </span>
            </div>
          )}
          <div className={s.grid}>{live.map(card)}</div>
        </>
      )}

      {showArchived && archived.length > 0 && (
        <div className={s.archived} aria-label="Archived proposals">
          {archived.map((p) => (
            <div key={p.id} className={s.archRow}>
              <Archive size={15} color="#707070" />
              <span className={s.archName}>Proposal {pad(p.no)} · {p.name}{p.lines.length ? ` · ${formatAED(requestValue(asProposal(r, p, false)))}` : ''}</span>
              {pricing && <Button size="small" icon={<ArchiveRestore size={14} />} onClick={() => restore(p.id)} iconPosition="after">Restore</Button>}
            </div>
          ))}
        </div>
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
