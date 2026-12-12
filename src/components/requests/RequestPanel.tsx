import { Button, Caption1, Textarea, Tooltip, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { Bot, ClipboardList, FileText, Hammer, KeyRound, ReceiptText, RefreshCw, Target, Wrench } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { formatDateTime } from '../../lib/format';
import {
  daysFromToday,
  needsG2,
  quoteExpired,
  reminders,
  stageIndex,
  type NextAction,
  type ReminderKind,
  type TabKey,
} from '../../lib/vr';
import type { Activity, Contract, VariableRequest } from '../../types/crm';
import { ActivityTimeline } from '../ActivityTimeline';
import { Chip, Mono, type Tone } from '../ui';

const useStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, minWidth: 0 },
  card: { backgroundColor: tokens.colorNeutralBackground1, borderRadius: '14px', border: '1px solid #ECECEC', boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', padding: '20px' },
  cardTitle: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', lineHeight: '22px', fontWeight: tokens.fontWeightSemibold, margin: `0 0 ${tokens.spacingVerticalM}` },
  muted: { color: tokens.colorNeutralForeground3 },
  // Snapshot rows: uppercase label, bold value
  snapRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: `1px solid ${tokens.colorNeutralStroke3}`, ':last-child': { borderBottom: 'none' } },
  snapLabel: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3, whiteSpace: 'nowrap' },
  snapValue: { fontWeight: tokens.fontWeightSemibold, fontSize: '14px', lineHeight: '20px', textAlign: 'right' },
  monoValue: { fontSize: '13px', fontWeight: tokens.fontWeightSemibold },
  body: { display: 'block', fontSize: '13px', lineHeight: '18px', color: tokens.colorNeutralForeground3 },
  // SLA
  slaBoxes: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  slaBox: { border: '1px solid #ECECEC', borderRadius: '12px', padding: '12px 14px', backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F6F6F6 100%)', boxShadow: '0 1px 2px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', gap: '4px' },
  slaBoxLabel: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: '#707070' },
  slaBoxValue: { fontWeight: tokens.fontWeightSemibold, fontSize: '14px', lineHeight: '20px' },
  refresh: { minWidth: '20px', width: '20px', height: '20px', padding: 0, color: '#8A8A8A', ':hover': { color: '#616161' }, '& .fui-Button__icon': { width: '12px', height: '12px', fontSize: '12px' }, '& svg': { width: '12px', height: '12px' } },
  cardHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: tokens.spacingVerticalM, '& h3': { margin: 0 } },
  timersHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', margin: '16px 0 10px' },
  timersTitle: { fontSize: '14px', lineHeight: '20px', fontWeight: tokens.fontWeightRegular },
  updated: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: tokens.colorNeutralForeground3, textAlign: 'right' },
  timers: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' },
  timer: { position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #ECECEC', borderRadius: '12px', padding: '12px 14px', minWidth: 0, backgroundColor: '#FFFFFF', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' },
  timerDot: { position: 'absolute', top: '10px', right: '10px', width: '6px', height: '6px', borderRadius: '50%' },
  timerText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  timerName: { fontWeight: tokens.fontWeightSemibold, fontSize: '14px', lineHeight: '20px' },
  timerCount: { fontSize: '13px', lineHeight: '18px', color: tokens.colorNeutralForeground3, fontVariantNumeric: 'tabular-nums' },
  note: {
    display: 'flex', gap: '10px', alignItems: 'flex-start', marginTop: '12px', padding: '12px 14px', borderRadius: '12px',
    backgroundColor: '#EBEEF3', color: '#424242', fontStyle: 'italic', fontSize: '13px', lineHeight: '20px',
    borderTop: '2px solid #1B2433',
  },
  listTitle: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: '#707070', margin: '16px 0 8px', paddingTop: '14px', borderTop: '1px solid #ECECEC' },
  slaList: { margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', lineHeight: '18px' },
  slaChip: { display: 'inline-block', marginLeft: '6px', padding: '1px 10px', borderRadius: '999px', backgroundColor: '#EBEEF3', color: '#1B2433', fontWeight: tokens.fontWeightSemibold, fontSize: '12px', lineHeight: '20px', whiteSpace: 'nowrap' },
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
  g1: 'Site manager approval by', g2: 'Commercial approval by', quote: 'PO reminder on',
  'po-mismatch': 'Resolve PO by', g3: 'Job code check by', 'followup-po': 'PO follow-up', 'followup-invoice': 'Invoice follow-up', 'post-invoice': 'Post invoice by',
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
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden style={{ flexShrink: 0 }}>
      <circle cx="20" cy="20" r={r} fill="none" stroke="#E3E3E3" strokeWidth="4" />
      <circle cx="20" cy="20" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={`${c * Math.min(1, Math.max(0.04, value))} ${c}`} transform="rotate(-90 20 20)" />
    </svg>
  );
}

/** SLAs that apply at the current stage, in plain language. */
function slaList(r: VariableRequest): { text: string; chip: string }[] {
  const i = stageIndex(r.stage);
  if (i <= stageIndex('Site survey')) return [
    { text: 'Record the site survey findings', chip: 'Before pricing starts' },
  ];
  if (i <= stageIndex('Pricing & Quotation')) return [
    { text: 'Price the work and keep margin at or above 15%', chip: 'Before the quote is generated' },
    { text: 'Site manager approval', chip: 'Within 1 working day of submission' },
    ...(needsG2(r) ? [{ text: 'BD or Commercial approval, above AED 100k', chip: 'Within 2 working days of submission' }] : []),
  ];
  if (i === stageIndex('PO & job code')) return [
    { text: 'PO reminder to the client if no PO', chip: `Day ${r.quote.validDays - 2} of ${r.quote.validDays} (n − 2)` },
  ];
  return [
    { text: 'Job code active (Finance)', chip: 'Before any cost is charged' },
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
      <div className={s.cardHead}>
        <h3 className={s.cardTitle}>SLA</h3>
          <span className={s.updated}>
            Last update: {formatDateTime(updatedAt)}
            <Tooltip content="Refresh timers" relationship="label">
              <Button size="small" appearance="subtle" className={s.refresh} icon={<RefreshCw size={13} />} aria-label="Refresh timers" onClick={() => { setTick((t) => t + 1); setUpdatedAt(new Date().toISOString()); }} />
            </Tooltip>
          </span>
      </div>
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
        <Bot size={17} style={{ flexShrink: 0, marginTop: 1, color: '#1B2433' }} />
        <span>Timers clear when the action is logged. Follow-ups escalate to the site manager after two.</span>
      </div>
      <div className={s.listTitle}>List of SLA</div>
      <ol className={s.slaList}>
        {slaList(r).map((x) => (
          <li key={x.text}>
            {x.text}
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

export function RequestSide({ r }: SideProps) {
  const s = useStyles();
  return (
    <aside className={s.panel} aria-label="Request panel">
      <SlaCard r={r} />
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
    { tab: 'details', icon: <Wrench />, label: 'Request', ref: r.ref, status: 'Raised in D365', tone: 'info', done: true },
    { tab: 'details', icon: <Target />, label: 'D365 lead', ref: r.leadId, status: r.leadId ? 'Created' : 'Not yet', tone: r.leadId ? 'good' : 'neutral', done: !!r.leadId },
    { tab: 'pricing', icon: <FileText />, label: 'Quote', ref: r.quote.number, status: r.quote.number ? (r.quote.sentOn ? (quoteExpired(r) && !r.po.number ? 'Expired' : 'Sent') : 'In approval') : 'Not generated', tone: !r.quote.number ? 'neutral' : quoteExpired(r) && !r.po.number ? 'bad' : r.quote.sentOn ? 'good' : 'warn', done: !!r.quote.number },
    { tab: 'po', icon: <ClipboardList />, label: r.po.type === 'monthly' ? 'Client PO (monthly)' : 'Client PO', ref: r.po.number, status: r.po.number ? 'Received' : r.workOrder.completedOn ? 'Missing' : 'Awaiting', tone: r.po.number ? 'good' : r.workOrder.completedOn ? 'bad' : 'neutral', done: !!r.po.number },
    { tab: 'po', icon: <KeyRound />, label: 'Job code', ref: r.jobCode.checked ? contract?.varJob : undefined, status: r.jobCode.checked ? 'Active' : 'Not yet', tone: r.jobCode.checked ? 'good' : 'neutral', done: r.jobCode.checked },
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
      </section>
      <section className={s.card} aria-label="Audit trail">
        <h3 className={s.cardTitle}>Audit trail · {r.ref}</h3>
        <div className={s.noteRow}>
          <Textarea appearance="filled-darker" className={s.full} placeholder="Add a note to the audit trail…" value={note} onChange={(_, d) => setNote(d.value)} resize="vertical" />
          <Button size="small" disabled={!note.trim()} onClick={() => { onAddNote(note.trim()); setNote(''); }}>Add note</Button>
        </div>
        <ActivityTimeline activities={audit} />
      </section>
    </>
  );
}
