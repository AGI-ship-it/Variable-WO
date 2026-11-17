import { Button, Caption1, ProgressBar, Textarea, Tooltip, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { BellRing, ClipboardList, Clock, FileText, Hammer, KeyRound, ReceiptText, RefreshCw, Sparkles, Target, Wrench } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { formatAED, formatDate, formatDateTime } from '../../lib/format';
import {
  approvalRoute,
  daysFromToday,
  gate,
  needsG2,
  nextBestAction,
  poMatches,
  poStatus,
  quoteExpired,
  reminders,
  requestValue,
  stageIndex,
  statusGroup,
  valueBand,
  type NextAction,
  type ReminderKind,
  type TabKey,
} from '../../lib/vr';
import type { Activity, Contract, VariableRequest } from '../../types/crm';
import { ActivityTimeline } from '../ActivityTimeline';
import { Chip, Mono, type Tone } from '../ui';

const useStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, minWidth: 0 },
  card: { backgroundColor: tokens.colorNeutralBackground1, borderRadius: '12px', border: `1px solid ${tokens.colorNeutralStroke2}`, padding: '18px 20px' },
  cardTitle: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', lineHeight: '22px', fontWeight: tokens.fontWeightSemibold, margin: `0 0 ${tokens.spacingVerticalM}` },
  muted: { color: tokens.colorNeutralForeground3 },
  // Snapshot rows: uppercase label, bold value
  snapRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: `1px solid ${tokens.colorNeutralStroke3}`, ':last-child': { borderBottom: 'none' } },
  snapLabel: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3, whiteSpace: 'nowrap' },
  snapValue: { fontWeight: tokens.fontWeightSemibold, fontSize: '14px', lineHeight: '20px', textAlign: 'right' },
  monoValue: { fontSize: '13px', fontWeight: tokens.fontWeightSemibold },
  body: { display: 'block', fontSize: '13px', lineHeight: '18px', color: tokens.colorNeutralForeground3 },
  // SLA
  slaBoxes: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  slaBox: { border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: '10px', padding: '10px 12px', backgroundColor: tokens.colorNeutralBackground2, display: 'flex', flexDirection: 'column', gap: '4px' },
  slaBoxLabel: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3 },
  slaBoxValue: { fontWeight: tokens.fontWeightSemibold, fontSize: '14px', lineHeight: '20px' },
  timersHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', margin: '14px 0 8px' },
  timersTitle: { fontSize: '14px', lineHeight: '20px', fontWeight: tokens.fontWeightSemibold },
  updated: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: tokens.colorNeutralForeground3, textAlign: 'right' },
  timers: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  timer: { position: 'relative', display: 'flex', alignItems: 'center', gap: '10px', border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: '10px', padding: '10px 12px', minWidth: 0 },
  timerDot: { position: 'absolute', top: '8px', right: '8px', width: '7px', height: '7px', borderRadius: '50%' },
  timerText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  timerName: { fontWeight: tokens.fontWeightSemibold, fontSize: '13px', lineHeight: '18px' },
  timerCount: { fontSize: '12px', lineHeight: '16px', color: tokens.colorNeutralForeground3, fontVariantNumeric: 'tabular-nums' },
  note: {
    display: 'flex', gap: '8px', alignItems: 'flex-start', marginTop: '10px', padding: '10px 12px', borderRadius: '10px',
    backgroundColor: tokens.colorNeutralBackground3, color: tokens.colorNeutralForeground2, fontStyle: 'italic', fontSize: '12px', lineHeight: '18px',
    borderTop: `2px solid ${tokens.colorNeutralForeground1}`,
  },
  listTitle: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3, margin: '16px 0 6px', paddingTop: '12px', borderTop: `1px solid ${tokens.colorNeutralStroke3}` },
  slaList: { margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', lineHeight: '18px' },
  slaChip: { display: 'inline-block', marginTop: '4px', padding: '1px 8px', borderRadius: '6px', backgroundColor: tokens.colorNeutralBackground3, fontWeight: tokens.fontWeightSemibold, fontSize: '12px', lineHeight: '18px' },
  // AI next best action (compact)
  nba: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px 16px', borderRadius: '12px', background: 'linear-gradient(180deg, #F5F1FE 0%, #EEE8FB 100%)', border: '1px solid #DCD3F5', color: '#3D2E8C' },
  nbaHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' },
  nbaLabel: { display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#7A68D8', fontWeight: 600, fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase' },
  nbaUrgency: { color: '#8A6A1F', fontWeight: 600, fontSize: '12px', whiteSpace: 'nowrap' },
  nbaUrgent: { color: '#B42318' },
  nbaTitle: { fontWeight: 600, fontSize: '16px', lineHeight: '22px', color: '#3D2E8C', margin: 0 },
  nbaWhy: { color: '#5B4F8F', fontSize: '13px', lineHeight: '18px', margin: 0 },
  nbaStrong: { color: '#3D2E8C', fontWeight: 600 },
  nbaButtons: { display: 'flex', gap: '8px', marginTop: '2px' },
  nbaPrimary: {
    flex: 1, minWidth: 0, height: '36px', padding: '0 12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
    background: 'linear-gradient(90deg, #7B6CD9 0%, #9A87EC 100%)', color: '#fff', font: 'inherit', fontWeight: 600, fontSize: '14px',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px', whiteSpace: 'nowrap',
    ':hover': { background: 'linear-gradient(90deg, #6D5DCC 0%, #8C78E2 100%)' },
    ':focus-visible': { outline: '2px solid #3D2E8C', outlineOffset: '2px' },
  },
  nbaSecondary: {
    height: '36px', padding: '0 12px', borderRadius: '8px', border: '1px solid #D9D0F2', cursor: 'pointer',
    backgroundColor: '#fff', color: '#4B3C9E', font: 'inherit', fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap',
    ':hover': { backgroundColor: '#FAF8FF' },
    ':focus-visible': { outline: '2px solid #3D2E8C', outlineOffset: '2px' },
  },
  nbaFoot: { display: 'flex', alignItems: 'center', gap: '6px', color: '#7C72A6', fontSize: '12px' },
  // Related records
  chain: { display: 'flex', flexDirection: 'column' },
  chainRow: {
    display: 'grid', gridTemplateColumns: '32px 1fr auto', alignItems: 'center', gap: tokens.spacingHorizontalM,
    padding: '10px 6px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', color: 'inherit', font: 'inherit',
    borderRadius: tokens.borderRadiusMedium, ':hover': { backgroundColor: tokens.colorSubtleBackgroundHover },
  },
  chainIcon: {
    width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px',
    backgroundColor: tokens.colorNeutralBackground3, color: tokens.colorNeutralForeground3,
  },
  chainIconDone: { backgroundColor: tokens.colorBrandBackground2, color: tokens.colorBrandForeground2 },
  chainText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  noteRow: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS, alignItems: 'flex-end', marginBottom: tokens.spacingVerticalM },
  full: { width: '100%' },
});

const TAB_LABEL: Record<TabKey, string> = { details: 'Details', survey: 'Site survey', pricing: 'Pricing', approvals: 'Approvals', po: 'PO', workorder: 'Work order', invoice: 'Invoice' };

function SnapRow({ label, children }: { label: string; children: ReactNode }) {
  const s = useStyles();
  return (
    <div className={s.snapRow}>
      <span className={s.snapLabel}>{label}</span>
      <span className={s.snapValue}>{children}</span>
    </div>
  );
}

// ── SLA timers ────────────────────────────────────────────────────────────────
const TIMER_NAME: Record<ReminderKind, string> = {
  duplicate: 'Review duplicate', triage: 'Consolidate by', g1: 'G1 approval by', g2: 'G2 approval by', quote: 'PO reminder on',
  'po-mismatch': 'Resolve PO by', g3: 'G3 check by', 'followup-po': 'PO follow-up', 'followup-invoice': 'Invoice follow-up', 'post-invoice': 'Post invoice by',
};

/** Deadlines are day-based across the app, so a timer runs to the end of its due day. */
const endOfDay = (iso: string) => { const d = new Date(iso); d.setHours(23, 59, 59, 999); return d.getTime(); };

function countdown(due: string): { text: string; overdue: boolean } {
  const ms = endOfDay(due) - Date.now();
  const abs = Math.abs(ms);
  const d = Math.floor(abs / 86400_000);
  const h = Math.floor((abs % 86400_000) / 3600_000);
  const m = Math.floor((abs % 3600_000) / 60_000);
  const t = d > 0 ? `${String(d).padStart(2, '0')}d:${String(h).padStart(2, '0')}h` : `${String(h).padStart(2, '0')}h:${String(m).padStart(2, '0')}m`;
  return { text: ms < 0 ? `Overdue ${t}` : t, overdue: ms < 0 };
}

function Ring({ value, color }: { value: number; color: string }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden style={{ flexShrink: 0 }}>
      <circle cx="18" cy="18" r={r} fill="none" stroke={tokens.colorNeutralStroke2} strokeWidth="3.5" />
      <circle cx="18" cy="18" r={r} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round"
        strokeDasharray={`${c * Math.min(1, Math.max(0.04, value))} ${c}`} transform="rotate(-90 18 18)" />
    </svg>
  );
}

/** SLAs that apply at the current stage, in plain language. */
function slaList(r: VariableRequest): { text: string; chip: string }[] {
  const i = stageIndex(r.stage);
  if (i <= stageIndex('Consolidated')) return [
    { text: 'Consolidate the new lead', chip: 'Within 1 working day of the request' },
    { text: 'Book and record the site survey', chip: 'Before pricing starts' },
  ];
  if (i <= stageIndex('Approved')) return [
    { text: 'Site manager approval (G1)', chip: 'Within 1 working day of submission' },
    ...(needsG2(r) ? [{ text: 'BD or Commercial approval (G2), above AED 100k', chip: 'Within 2 working days of submission' }] : []),
  ];
  if (i === stageIndex('Quote sent')) return [{ text: 'PO reminder to the client if no PO', chip: `Day ${r.quote.validDays - 2} of ${r.quote.validDays} (n − 2)` }];
  if (i <= stageIndex('Job code')) return [
    { text: 'Resolve any PO mismatch with the client', chip: 'Within 1 working day of the PO' },
    { text: 'G3 job code budget check', chip: 'Within 1 working day · before any cost' },
  ];
  return [
    { text: 'Follow up until the invoice is raised', chip: 'Every 3 working days · escalate after 2' },
    { text: 'Finance posts the invoice in D365 Finance', chip: 'Within 2 working days of raising' },
  ];
}

function SlaCard({ r }: { r: VariableRequest }) {
  const s = useStyles();
  const [, setTick] = useState(0);
  const [updatedAt, setUpdatedAt] = useState(() => new Date().toISOString());
  const timers = reminders(r).slice(0, 2);
  const start = r.stageEnteredOn ?? r.lastActivity;
  return (
    <section className={s.card} aria-label="SLA">
      <h3 className={s.cardTitle}>SLA</h3>
      <div className={s.slaBoxes}>
        <div className={s.slaBox}>
          <span className={s.slaBoxLabel}>Created</span>
          <span className={s.slaBoxValue}>{formatDateTime(r.createdOn)}</span>
        </div>
        <div className={s.slaBox}>
          <span className={s.slaBoxLabel}>Assigned</span>
          <span className={s.slaBoxValue}>{formatDateTime(r.assignedOn)} · {r.supervisor.split(' ')[0]} {r.supervisor.split(' ').slice(-1)[0][0]}.</span>
        </div>
      </div>
      <div className={s.timersHead}>
        <span className={s.timersTitle}>SLA timers</span>
        <span className={s.updated}>
          Last update: {formatDateTime(updatedAt)}
          <Tooltip content="Refresh timers" relationship="label">
            <Button size="small" appearance="subtle" icon={<RefreshCw />} onClick={() => { setTick((t) => t + 1); setUpdatedAt(new Date().toISOString()); }} />
          </Tooltip>
        </span>
      </div>
      {timers.length ? (
        <div className={s.timers}>
          {timers.map((x) => {
            const cd = countdown(x.due);
            const d = daysFromToday(x.due);
            const color = x.escalated || cd.overdue ? tokens.colorStatusDangerForeground1 : d <= 1 ? tokens.colorStatusWarningForeground1 : tokens.colorStatusSuccessForeground1;
            const total = Math.max(1, endOfDay(x.due) - new Date(start).getTime());
            const elapsed = (Date.now() - new Date(start).getTime()) / total;
            return (
              <div key={x.kind} className={s.timer} title={x.label}>
                <span className={s.timerDot} style={{ backgroundColor: color }} />
                <Ring value={cd.overdue ? 1 : elapsed} color={color} />
                <span className={s.timerText}>
                  <span className={s.timerName}>{x.escalated ? 'Escalate now' : TIMER_NAME[x.kind]}</span>
                  <span className={s.timerCount} style={cd.overdue ? { color: tokens.colorStatusDangerForeground1 } : undefined}>{cd.text}</span>
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <span className={s.body}>No timers running at this stage.</span>
      )}
      <div className={s.note}>
        <BellRing style={{ fontSize: 16, flexShrink: 0, marginTop: 1, fontStyle: 'normal' }} />
        <span>Timers clear when the action is logged. Follow-ups escalate to the site manager after two.</span>
      </div>
      <div className={s.listTitle}>List of SLA</div>
      <ol className={s.slaList}>
        {slaList(r).map((x) => (
          <li key={x.text}>
            {x.text}
            <br />
            <span className={s.slaChip}>{x.chip}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ── Main sidebar: snapshot, SLA, next best action, work order ────────────────
interface SideProps {
  r: VariableRequest;
  contract?: Contract;
  onAction: (a: NextAction) => void;
  onGoTab: (t: TabKey) => void;
}

export function RequestSide({ r, contract, onAction, onGoTab }: SideProps) {
  const s = useStyles();
  const nba = nextBestAction(r);
  const g = gate(r);
  const left = g.items.filter((i) => !i.done).length;
  const value = requestValue(r);
  const st = statusGroup(r);
  const urgency = (() => {
    if (nba.escalated) return { text: 'Escalate now', urgent: true };
    if (!nba.due) return nba.kind === 'gate' || nba.kind === 'advance' ? { text: `Stage: ${r.stage}`, urgent: false } : undefined;
    const d = daysFromToday(nba.due);
    if (d < 0) return { text: `Overdue by ${-d} day${d === -1 ? '' : 's'}`, urgent: true };
    if (d === 0) return { text: 'Decide today', urgent: false };
    if (d === 1) return { text: 'Due tomorrow', urgent: false };
    return { text: `Due ${formatDate(nba.due)}`, urgent: false };
  })();
  const WHY: Partial<Record<NextAction['kind'], string>> = {
    quote: `${r.quote.number} expires soon and there is no PO yet.`,
    'followup-po': nba.escalated ? 'Two follow-ups sent and still no PO.' : 'Work is done but the PO is missing.',
    'followup-invoice': nba.escalated ? 'Invoice still not raised after two follow-ups.' : 'Work is done and the PO is in.',
    g1: 'The quote cannot go out until G1 approves.',
    g2: 'Above AED 100k, so G2 must approve before sending.',
    g3: 'Confirms budget before any cost is charged.',
    'po-mismatch': 'The PO value differs from the quote.',
    duplicate: `${r.duplicateOfRef} may be the same job at this site.`,
    'post-invoice': 'Finance needs to post it in D365 Finance.',
    gate: 'First open item on the checklist.',
    advance: 'Every check for this stage is done.',
  };
  const why = WHY[nba.kind];
  const secondaryTab = nba.tab && nba.kind !== 'gate' ? nba.tab : nba.kind !== 'gate' && nba.kind !== 'done' ? g.items.find((i) => !i.done)?.tab : undefined;
  const footNote = !g.next
    ? (left ? 'Post the invoice to close.' : 'Request complete.')
    : left ? `${left} item${left === 1 ? '' : 's'} left before ${g.next}` : `Ready for ${g.next}`;

  return (
    <aside className={s.panel} aria-label="Request panel">
      <section className={s.card} aria-label="Request snapshot">
        <h3 className={s.cardTitle}>Request snapshot</h3>
        <SnapRow label="Channel">{r.channel === 'Site app' ? 'Site team app' : 'Client form'}</SnapRow>
        <SnapRow label="Request type">{r.requestType}</SnapRow>
        <SnapRow label="Value band">{valueBand(value)}</SnapRow>
        <SnapRow label="Approval route">{needsG2(r) ? 'G1 + G2' : 'G1 only'}</SnapRow>
        <SnapRow label="PO status">{poStatus(r)}</SnapRow>
        <SnapRow label="Status view"><Chip tone={st.alert ? 'bad' : st.index === 5 ? 'good' : 'info'}>{st.label}</Chip></SnapRow>
      </section>

      <SlaCard r={r} />

      <section className={s.nba} aria-label="AI next best action">
        <div className={s.nbaHead}>
          <span className={s.nbaLabel}><Sparkles style={{ fontSize: 15 }} /> AI · Next best action</span>
          {urgency && <span className={mergeClasses(s.nbaUrgency, urgency.urgent && s.nbaUrgent)}>{urgency.text}</span>}
        </div>
        <h2 className={s.nbaTitle}>{nba.title}</h2>
        {why && <p className={s.nbaWhy}><span className={s.nbaStrong}>Why:</span> {why}</p>}
        {(nba.cta || secondaryTab) && (
          <div className={s.nbaButtons}>
            {nba.cta && (
              <button type="button" className={s.nbaPrimary} onClick={() => onAction(nba)}>
                {nba.cta}
              </button>
            )}
            {secondaryTab && (
              <button type="button" className={s.nbaSecondary} onClick={() => onGoTab(secondaryTab)} aria-label={`Review in ${TAB_LABEL[secondaryTab]}`}>
                {TAB_LABEL[secondaryTab]}
              </button>
            )}
          </div>
        )}
        <span className={s.nbaFoot}><Clock style={{ fontSize: 14 }} />{footNote}</span>
      </section>

      <section className={s.card} aria-label="Work order snapshot">
        <h3 className={s.cardTitle}><Hammer style={{ fontSize: 16 }} />Work order snapshot</h3>
        {r.workOrder.number ? (
          <>
            <SnapRow label="Work order"><Mono className={s.monoValue}>{r.workOrder.number}</Mono></SnapRow>
            <SnapRow label="Job code"><Mono className={s.monoValue}>{contract?.varJob}</Mono></SnapRow>
            <SnapRow label="PO value on site">{r.po.value ? formatAED(r.po.value) : 'No PO'}</SnapRow>
            <SnapRow label="Evidence">{r.workOrder.photos} photos · {r.workOrder.clientSignOff ? 'signed off' : 'no sign-off'}</SnapRow>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 10 }}>
              <ProgressBar value={r.workOrder.progress / 100} thickness="large" color={r.workOrder.completedOn ? 'success' : 'brand'} style={{ flex: 1 }} />
              <span style={{ fontWeight: 600, fontSize: 12 }}>{r.workOrder.completedOn ? 'Completed' : `${r.workOrder.progress}%`}</span>
            </div>
          </>
        ) : (
          <span className={s.body}>
            {r.jobCode.checked ? `Job code ${contract?.varJob} released. Create the CAFM work order.` : 'Created in CAFM after the PO is matched and G3 releases the job code.'}
          </span>
        )}
      </section>
    </aside>
  );
}

// ── Related Records tab: reference chain and audit trail ──────────────────────
interface RelatedProps {
  r: VariableRequest;
  contract?: Contract;
  audit: Activity[];
  onGoTab: (t: TabKey) => void;
  onAddNote: (text: string) => void;
}

export function RequestRelated({ r, contract, audit, onGoTab, onAddNote }: RelatedProps) {
  const s = useStyles();
  const [note, setNote] = useState('');
  const chain: { tab: TabKey; icon: ReactNode; label: string; ref?: string; status: string; tone: Tone; done: boolean }[] = [
    { tab: 'details', icon: <Wrench />, label: 'Request', ref: r.ref, status: r.channel === 'Site app' ? 'Site team app' : 'Client form', tone: 'info', done: true },
    { tab: 'details', icon: <Target />, label: 'D365 lead', ref: r.leadId, status: r.leadId ? 'Created' : 'Not yet', tone: r.leadId ? 'good' : 'neutral', done: !!r.leadId },
    { tab: 'pricing', icon: <FileText />, label: 'Quote', ref: r.quote.number, status: r.quote.number ? (r.quote.sentOn ? (quoteExpired(r) && !r.po.number ? 'Expired' : 'Sent') : 'In approval') : 'Not generated', tone: !r.quote.number ? 'neutral' : quoteExpired(r) && !r.po.number ? 'bad' : r.quote.sentOn ? 'good' : 'warn', done: !!r.quote.number },
    { tab: 'po', icon: <ClipboardList />, label: r.po.type === 'monthly' ? 'Client PO (monthly)' : 'Client PO', ref: r.po.number, status: r.po.number ? (poMatches(r) ? 'Matches quote' : 'Value mismatch') : r.workOrder.completedOn ? 'Missing' : 'Awaiting', tone: r.po.number ? (poMatches(r) ? 'good' : 'bad') : r.workOrder.completedOn ? 'bad' : 'neutral', done: !!r.po.number },
    { tab: 'workorder', icon: <KeyRound />, label: 'Job code (G3)', ref: r.jobCode.checked ? contract?.varJob : undefined, status: r.jobCode.checked ? 'Released' : 'Not checked', tone: r.jobCode.checked ? 'good' : 'neutral', done: r.jobCode.checked },
    { tab: 'workorder', icon: <Hammer />, label: 'Work order · CAFM', ref: r.workOrder.number, status: r.workOrder.completedOn ? 'Completed' : r.workOrder.number ? `${r.workOrder.progress}%` : 'Not raised', tone: r.workOrder.completedOn ? 'good' : r.workOrder.number ? 'info' : 'neutral', done: !!r.workOrder.number },
    { tab: 'invoice', icon: <ReceiptText />, label: 'Invoice', ref: r.invoice.number, status: r.invoice.status === 'Posted' ? 'Posted' : r.invoice.status === 'Raised' ? 'Raised' : r.workOrder.completedOn ? 'To be raised' : 'Not raised', tone: r.invoice.status === 'Posted' ? 'good' : r.invoice.status === 'Raised' ? 'info' : r.workOrder.completedOn ? 'warn' : 'neutral', done: !!r.invoice.number },
  ];
  return (
    <>
      <section className={s.card} aria-label="Related records">
        <h3 className={s.cardTitle}>Reference chain <Caption1 className={s.muted} style={{ fontWeight: 400 }}>· one reference from request to invoice</Caption1></h3>
        <div className={s.chain}>
          {chain.map((c) => (
            <button key={c.label} className={s.chainRow} onClick={() => onGoTab(c.tab)}>
              <span className={mergeClasses(s.chainIcon, c.done && s.chainIconDone)}>{c.icon}</span>
              <span className={s.chainText}>
                <Caption1 className={s.muted}>{c.label}</Caption1>
                {c.ref ? <Mono>{c.ref}</Mono> : <Caption1>—</Caption1>}
              </span>
              <Chip tone={c.tone}>{c.status}</Chip>
            </button>
          ))}
        </div>
        <SnapRow label="Contract"><Mono className={s.monoValue}>{r.contract}</Mono></SnapRow>
        <SnapRow label="Approval route">{approvalRoute(r)}</SnapRow>
      </section>
      <section className={s.card} aria-label="Audit trail">
        <h3 className={s.cardTitle}>Audit trail · {r.ref}</h3>
        <div className={s.noteRow}>
          <Textarea className={s.full} placeholder="Add a note to the audit trail…" value={note} onChange={(_, d) => setNote(d.value)} resize="vertical" />
          <Button size="small" disabled={!note.trim()} onClick={() => { onAddNote(note.trim()); setNote(''); }}>Add note</Button>
        </div>
        <ActivityTimeline activities={audit} />
      </section>
    </>
  );
}
