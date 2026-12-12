import {
  Button,
  ToolbarButton,
  Tooltip,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { BellRing, CircleCheck, ClipboardList, ExternalLink, FileText, KeyRound, ReceiptText, ShieldCheck, Wallet } from 'lucide-react';
import { BudgetWatch } from './BudgetWatch';
import { SlaPerformance } from './SlaPerformance';
import { useMemo, useState, type ReactElement } from 'react';
import { CURRENT_USER } from '../../data/mockM365Data';
import { formatAED, formatAEDCompact, formatDue } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import {
  STATUS_GROUPS,
  daysFromToday,
  quoteExpired,
  reminders,
  requestValue,
  runReminder,
  statusGroup,
  type Reminder,
  type ReminderKind,
  type TabKey,
} from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { VariableRequest } from '../../types/crm';
import { CommandBar } from '../CommandBar';
import { Chip, Mono, type Tone } from '../ui';

/** Light grey used for dashboard groupings on the white page. */
const GROUP_BG = '#FAFAFA'; // soft grey behind the dashboard's card groups

const useStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '24px' },
  // Header
  hero: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' },
  hello: { fontSize: '18px', lineHeight: '24px', fontWeight: tokens.fontWeightSemibold, margin: 0 },
  wave: {
    display: 'inline-block',
    transformOrigin: '70% 70%',
    animationName: {
      '0%': { transform: 'rotate(0deg)' },
      '10%': { transform: 'rotate(14deg)' },
      '20%': { transform: 'rotate(-8deg)' },
      '30%': { transform: 'rotate(14deg)' },
      '40%': { transform: 'rotate(-4deg)' },
      '50%': { transform: 'rotate(10deg)' },
      '60%, 100%': { transform: 'rotate(0deg)' },
    },
    animationDuration: '2.4s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  },
  summary: { fontSize: '13px', color: tokens.colorNeutralForeground2, marginTop: '2px' },
  summaryCount: { color: tokens.colorStatusDangerForeground1, fontWeight: tokens.fontWeightSemibold },
  dark: {
    height: '34px', minWidth: 'auto', padding: '0 14px', borderRadius: '8px', fontSize: '14px', fontWeight: tokens.fontWeightSemibold,
    backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1, border: 'none',
    ':hover': { backgroundColor: tokens.colorNeutralForeground2, color: tokens.colorNeutralBackground1 },
    ':hover:active': { backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1 },
  },
  // White panels with small uppercase titles
  section: { backgroundColor: GROUP_BG, borderRadius: '16px', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 },
  sectionHead: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  sectionTitle: { fontSize: '13px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.08em', textTransform: 'uppercase' },
  sectionSub: { fontSize: '13px', color: tokens.colorNeutralForeground3 },
  // Grey panel holding the KPI cards
  kpiPanel: { backgroundColor: GROUP_BG, borderRadius: '16px', padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: '14px' },
  flow: {
    display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: '12px',
    '@media (max-width: 1100px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    '@media (max-width: 560px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  },
  tileStatic: { cursor: 'default', ':hover': { transform: 'none', boxShadow: 'none' } },
  tile: {
    position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', textAlign: 'center',
    padding: '14px 12px', borderRadius: '14px', border: '1px solid #F0F0F0', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', backgroundColor: tokens.colorNeutralBackground1,
    font: 'inherit', color: 'inherit', cursor: 'pointer',
    ':hover': { boxShadow: tokens.shadow4 },
    ':focus-visible': { outline: `2px solid ${tokens.colorBrandStroke1}`, outlineOffset: '2px' },
  },
  tileBad: { backgroundColor: '#FAF0F0', border: '1px solid #F2CDD1' },
  tileActive: { border: `1px solid ${tokens.colorNeutralForeground1}`, boxShadow: `0 0 0 1px ${tokens.colorNeutralForeground1}` },
  tileTop: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  tileIcon: { width: '24px', height: '24px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 },
  tileLabel: { fontSize: '11px', lineHeight: '14px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#555555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  tileNumber: { fontSize: '24px', lineHeight: '30px', fontWeight: tokens.fontWeightBold },
  tileFoot: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' },
  tileSub: { fontSize: '12px', lineHeight: '16px', color: '#555555' },
  alert: { fontSize: '12px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorStatusDangerForeground1 },
  // Middle
  middle: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '20px', alignItems: 'stretch', '@media (max-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  // contain: size stops the right column's content from setting the row height,
  // so it matches the left panel and its last card scrolls instead.
  side: { display: 'flex', flexDirection: 'column', gap: '20px', minHeight: '480px', contain: 'size', '@media (max-width: 1100px)': { contain: 'none', minHeight: 0 } },
  seg: { display: 'inline-flex', flexWrap: 'wrap', gap: '2px', padding: '4px', borderRadius: '12px', backgroundColor: tokens.colorNeutralBackground5, alignSelf: 'flex-start' },
  segBtn: {
    height: '32px', padding: '0 14px', borderRadius: '9px', border: 'none', background: 'none', cursor: 'pointer',
    font: 'inherit', fontSize: '14px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground2, display: 'inline-flex', gap: '8px', alignItems: 'center',
  },
  segOn: { backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1, boxShadow: tokens.shadow2 },
  segCount: { color: tokens.colorNeutralForeground3, fontWeight: tokens.fontWeightRegular },
  todo: { display: 'flex', flexDirection: 'column', gap: '8px' },
  task: {
    display: 'grid', gridTemplateColumns: '40px minmax(0, 1fr) auto', gap: '12px', alignItems: 'center',
    padding: '10px 12px', borderRadius: '12px', border: `1px solid ${tokens.colorNeutralStroke3}`, backgroundColor: tokens.colorNeutralBackground1,
    ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover },
    '@media (max-width: 600px)': { gridTemplateColumns: '40px minmax(0, 1fr)' },
  },
  taskIcon: { width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' },
  taskText: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 },
  taskTitle: { fontWeight: tokens.fontWeightSemibold, fontSize: '14px' },
  taskSub: { color: tokens.colorNeutralForeground3, fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  taskActs: { display: 'flex', alignItems: 'center', gap: '8px', '@media (max-width: 600px)': { gridColumn: '2' } },
  allClear: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '28px', color: tokens.colorNeutralForeground3, textAlign: 'center', backgroundColor: tokens.colorNeutralBackground1, borderRadius: '14px' },
  more: { alignSelf: 'center' },
  money: { display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: tokens.colorNeutralBackground1, borderRadius: '14px', border: `1px solid ${tokens.colorNeutralStroke3}`, padding: '14px 16px' },
  moneyRow: { display: 'grid', gridTemplateColumns: '28px 1fr', gap: '12px', alignItems: 'center' },
  moneyIcon: { width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' },
  moneyLabel: { display: 'block', fontSize: '12px', color: tokens.colorNeutralForeground3 },
  moneyValue: { fontSize: '14px', lineHeight: '20px', fontWeight: tokens.fontWeightBold },
  fill: { flex: '1 1 0', minHeight: '160px', overflow: 'hidden', '@media (max-width: 1100px)': { flex: 'none' } },
  scroll: { flex: '1 1 0', minHeight: 0, overflowY: 'auto', backgroundColor: tokens.colorNeutralBackground1, borderRadius: '14px', border: `1px solid ${tokens.colorNeutralStroke3}`, padding: '14px 16px', '@media (max-width: 1100px)': { overflowY: 'visible' } },
  lineBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', width: '100%', minHeight: '28px',
    padding: 0, border: 'none', background: 'none', cursor: 'pointer', font: 'inherit', color: 'inherit', textAlign: 'left',
    ':focus-visible': { outline: `2px solid ${tokens.colorBrandStroke1}`, outlineOffset: '4px', borderRadius: '4px' },
  },
  lineIcon: { fontSize: '18px', color: tokens.colorNeutralForeground3, flexShrink: 0 },
  rules: { display: 'flex', flexDirection: 'column', gap: '12px', margin: 0, padding: 0, listStyle: 'none' },
  rule: { display: 'grid', gridTemplateColumns: '20px 1fr', gap: '8px', alignItems: 'start', fontSize: '13px', lineHeight: '19px', color: tokens.colorNeutralForeground2, '& b': { fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1 } },
  ruleIcon: { color: tokens.colorNeutralForeground2, fontSize: '16px', marginTop: '1px' },
  // Table card
  tableCard: { backgroundColor: tokens.colorNeutralBackground1, borderRadius: '16px', border: '1px solid #F0F0F0', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', overflow: 'hidden' },
  tableHead: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px', flexWrap: 'wrap' },
  tableTitle: { fontSize: '18px', lineHeight: '24px', fontWeight: tokens.fontWeightSemibold },
  countChip: { padding: '3px 12px', borderRadius: '999px', backgroundColor: tokens.colorNeutralBackground3, color: tokens.colorNeutralForeground2, fontSize: '13px' },
  tools: { display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto', flexWrap: 'wrap' },
  search: { width: '240px', '@media (max-width: 600px)': { width: '100%' } },
  filters: { display: 'flex', alignItems: 'center', gap: '4px', padding: '10px 20px', borderTop: `1px solid ${tokens.colorNeutralStroke2}`, borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: tokens.colorNeutralBackground2, flexWrap: 'wrap' },
  filterIcon: { color: tokens.colorNeutralForeground3, display: 'inline-flex', marginRight: '6px', fontSize: '18px' },
  filterBtn: {
    height: '32px', padding: '0 14px', borderRadius: '999px', border: 'none', background: 'none', cursor: 'pointer',
    font: 'inherit', fontSize: '14px', color: tokens.colorNeutralForeground2, ':hover': { backgroundColor: tokens.colorSubtleBackgroundHover },
  },
  filterOn: { backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1, fontWeight: tokens.fontWeightSemibold, ':hover': { backgroundColor: tokens.colorNeutralForeground1 } },
  th: { textTransform: 'uppercase', fontSize: '11px', lineHeight: '16px', letterSpacing: '0.08em', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3, height: '44px' },
  row: { height: '68px', cursor: 'pointer', ':hover': { backgroundColor: tokens.colorSubtleBackgroundHover } },
  rowAlert: { backgroundColor: 'rgba(196, 49, 75, 0.045)', ':hover': { backgroundColor: 'rgba(196, 49, 75, 0.09)' } },
  reqCell: { display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 },
  reqText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  reqTitle: { fontSize: '14px', fontWeight: tokens.fontWeightSemibold, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  reqRef: { fontSize: '13px', color: tokens.colorNeutralForeground2 },
  ownerText: { fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' },
  actionLink: {
    border: 'none', background: 'none', padding: '4px 0', cursor: 'pointer', font: 'inherit',
    fontSize: '14px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1, textAlign: 'right',
    maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block', verticalAlign: 'middle',
    ':hover': { textDecorationLine: 'underline' },
    ':focus-visible': { outline: `2px solid ${tokens.colorBrandStroke1}`, outlineOffset: '2px', borderRadius: '4px' },
  },
  reqSub: { fontSize: '12px', color: tokens.colorNeutralForeground3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  segs: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '3px', width: '140px', marginBottom: '4px' },
  bar: { height: '6px', borderRadius: '3px', backgroundColor: tokens.colorNeutralBackground5 },
  barDone: { backgroundColor: tokens.colorNeutralForeground2 },
  barAlert: { backgroundColor: tokens.colorStatusDangerBackground3 },
  barOk: { backgroundColor: tokens.colorStatusSuccessBackground3 },
  nextStep: { fontSize: '13px', lineHeight: '18px', color: tokens.colorNeutralForeground2 },
  owner: { display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap', fontSize: '13px' },
  muted: { color: tokens.colorNeutralForeground3 },
  empty: { padding: '32px', textAlign: 'center', color: tokens.colorNeutralForeground3 },
});


const FLOW_HINT = ['Request to approval', 'Waiting for the PO', 'Job code and on site', 'Without a PO', 'PO in, not invoiced', 'Raised or posted'];

type Category = 'all' | 'quote' | 'after' | 'gates';

const CATEGORY: Record<ReminderKind, Exclude<Category, 'all'>> = {
  quote: 'quote', 'followup-po': 'after', 'followup-invoice': 'after',
  g1: 'gates', g2: 'gates', g3: 'gates', 'po-mismatch': 'gates', 'post-invoice': 'gates',
};
const KIND_LOOK: Record<ReminderKind, { icon: ReactElement; bg: string; fg: string }> = {
  quote: { icon: <BellRing />, bg: tokens.colorStatusWarningBackground1, fg: tokens.colorStatusWarningForeground1 },
  'followup-po': { icon: <ClipboardList />, bg: tokens.colorStatusDangerBackground1, fg: tokens.colorStatusDangerForeground1 },
  'followup-invoice': { icon: <ReceiptText />, bg: tokens.colorStatusWarningBackground1, fg: tokens.colorStatusWarningForeground1 },
  g1: { icon: <ShieldCheck />, bg: tokens.colorBrandBackground2, fg: tokens.colorBrandForeground2 },
  g2: { icon: <ShieldCheck />, bg: tokens.colorBrandBackground2, fg: tokens.colorBrandForeground2 },
  g3: { icon: <KeyRound />, bg: tokens.colorBrandBackground2, fg: tokens.colorBrandForeground2 },
  'po-mismatch': { icon: <ClipboardList />, bg: tokens.colorStatusDangerBackground1, fg: tokens.colorStatusDangerForeground1 },
  'post-invoice': { icon: <ReceiptText />, bg: tokens.colorStatusSuccessBackground1, fg: tokens.colorStatusSuccessForeground1 },
};
const KIND_TAB: Record<ReminderKind, TabKey> = {
  quote: 'po', 'followup-po': 'invoice', 'followup-invoice': 'invoice', g1: 'pricing', g2: 'pricing', g3: 'po',
  'po-mismatch': 'po', 'post-invoice': 'invoice',
};

/** The one-click action for a task, or undefined when it needs the record open. */
function actionLabel(r: VariableRequest, x: Reminder): string | undefined {
  switch (x.kind) {
    case 'quote': return quoteExpired(r) ? undefined : 'Send PO reminder';
    case 'followup-po': return x.escalated ? 'Escalate' : 'Follow up client';
    case 'followup-invoice': return x.escalated ? 'Escalate' : 'Remind site team';
    case 'g1': case 'g2': return 'Nudge approver';
    case 'po-mismatch': return 'Raise to Commercial';
    case 'post-invoice': return 'Remind Finance';
    default: return undefined;
  }
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const dueTone = (iso: string, escalated?: boolean): Tone => (escalated ? 'bad' : daysFromToday(iso) < 0 ? 'bad' : daysFromToday(iso) <= 1 ? 'warn' : 'neutral');

interface Props {
  onOpen: (id: string, tab?: TabKey) => void;
  onNew: () => void;
}

export function VwoDashboard({ onOpen, onNew }: Props) {
  const s = useStyles();
  const { requests, updateRequest } = useCrm();
  const notify = useNotify();

  const [category, setCategory] = useState<Category>('all');
  const [showAll, setShowAll] = useState(false);

  const live = requests;
  const groups = STATUS_GROUPS.map((label, i) => {
    const items = live.filter((r) => statusGroup(r).index === i);
    return { label, items, alerts: items.filter((r) => statusGroup(r).alert).length, value: items.reduce((n, r) => n + (r.po.value ?? requestValue(r)), 0) };
  });

  // One prioritised to-do list: escalations, then overdue, then soonest.
  const tasks = useMemo(
    () => live.flatMap((r) => reminders(r).map((x) => ({ r, x }))).sort((a, b) => Number(!!b.x.escalated) - Number(!!a.x.escalated) || a.x.due.localeCompare(b.x.due)),
    [live], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const dueNow = tasks.filter(({ x }) => x.escalated || daysFromToday(x.due) <= 0);
  const shownTasks = tasks.filter(({ x }) => category === 'all' || CATEGORY[x.kind] === category);
  const visibleTasks = showAll ? shownTasks : shownTasks.slice(0, 5);
  const openCount = live.length - groups[5].items.length;

  const run = (r: VariableRequest, x: Reminder) => {
    const res = runReminder(r, x.kind);
    if (!res) return onOpen(r.id, KIND_TAB[x.kind]);
    updateRequest(r.id, res.patch ?? {}, { summary: res.summary, type: res.type });
    notify(res.toast, `${r.ref} · ${r.title}`);
  };

  const openValue = live.filter((r) => !r.invoice.number).reduce((n, r) => n + (r.po.value ?? requestValue(r)), 0);
  const awaitingPo = groups[1].items.filter((r) => !r.po.number).reduce((n, r) => n + requestValue(r), 0);
  const toInvoice = live.filter((r) => r.workOrder.completedOn && !r.invoice.number).reduce((n, r) => n + (r.po.value ?? requestValue(r)), 0);
  const invoiced = groups[5].items.reduce((n, r) => n + (r.invoice.amount ?? 0), 0);


  return (
    <>
      <CommandBar shareLabel="Dashboard">
        <ToolbarButton onClick={onNew}>New lead</ToolbarButton>
      </CommandBar>

      <div className={s.page}>
        {/* Greeting */}
        <div className={s.hero}>
          <div>
            <h1 className={s.hello}>{greeting()}, {CURRENT_USER.name.split(' ')[0]} <span className={s.wave} role="img" aria-label="waving hand">👋</span></h1>
            <div className={s.summary}>
              {dueNow.length
                ? <><span className={s.summaryCount}>{dueNow.length} item{dueNow.length === 1 ? '' : 's'}</span> need{dueNow.length === 1 ? 's' : ''} action today across {openCount} open leads.</>
                : <>Everything is on track across {openCount} open leads.</>}
            </div>
          </div>
          <Button className={s.dark} onClick={onNew}>New lead</Button>
        </div>

        {/* SLA performance: compliance against each target */}
        <section className={s.kpiPanel} aria-label="SLA performance">
          <div className={s.sectionHead}>
            <span className={s.sectionTitle}>SLA performance</span>
            <span className={s.sectionSub}>· Compliance vs targets</span>
          </div>
          <SlaPerformance requests={requests} />
        </section>

        {/* Request flow: grey panel with white KPI cards */}
        <section className={s.kpiPanel} aria-label="Request flow">
          <div className={s.sectionHead}>
            <span className={s.sectionTitle}>Request flow</span>
            <span className={s.sectionSub}>· Your leads by status</span>
          </div>
          <div className={s.flow}>
            {groups.map((g, i) => {
              // Completed work without a PO is the critical exception, so its card is highlighted.
              const critical = i === 3 && g.items.length > 0;
              const color = i === 5 ? '#6DB27C' : g.alerts > 0 ? '#D9706E' : '#242424';
              return (
                <div
                  key={g.label}
                  className={mergeClasses(s.tile, s.tileStatic, critical && s.tileBad)}
                  title={g.alerts > 0 ? `${g.alerts} need${g.alerts === 1 ? 's' : ''} attention` : undefined}
                >
                  <span className={s.tileLabel}>{g.label}</span>
                  <span className={s.tileNumber} style={{ color }}>{g.items.length}</span>
                  <span className={s.tileSub}>{g.items.length > 0 ? formatAEDCompact(g.value) : FLOW_HINT[i]}</span>
                </div>
              );
            })}
          </div>
        </section>

        <BudgetWatch />

        {/* Needs your attention + at a glance */}
        <div className={s.middle}>
          <section className={s.section} aria-label="Needs your attention">
            <div className={s.sectionHead}>
              <span className={s.sectionTitle}>Needs your attention</span>
              <span className={s.sectionSub}>· {dueNow.length ? `${dueNow.length} due now` : 'All clear'}</span>
            </div>
            <div className={s.seg} role="tablist" aria-label="Task type">
              {([
                ['all', 'All'], ['quote', 'Quote reminders'], ['after', 'After completion'], ['gates', 'Approvals and checks'],
              ] as [Category, string][]).map(([k, label]) => (
                <button key={k} role="tab" aria-selected={category === k} className={mergeClasses(s.segBtn, category === k && s.segOn)} onClick={() => { setCategory(k); setShowAll(false); }}>
                  {label}<span className={s.segCount}>{k === 'all' ? tasks.length : tasks.filter(({ x }) => CATEGORY[x.kind] === k).length}</span>
                </button>
              ))}
            </div>
            <div className={s.todo}>
              {visibleTasks.length === 0 && (
                <div className={s.allClear}>
                  <CircleCheck style={{ fontSize: 28, color: tokens.colorStatusSuccessForeground1 }} />
                  <span style={{ fontWeight: 600, color: tokens.colorNeutralForeground1 }}>Nothing to do here</span>
                  <span style={{ fontSize: 13 }}>New reminders appear as requests move through the stages.</span>
                </div>
              )}
              {visibleTasks.map(({ r, x }) => {
                const look = KIND_LOOK[x.kind];
                const act = actionLabel(r, x);
                return (
                  <div key={`${r.id}-${x.kind}`} className={s.task}>
                    <span className={s.taskIcon} style={{ backgroundColor: look.bg, color: look.fg }}>{look.icon}</span>
                    <div className={s.taskText}>
                      <span className={s.taskTitle}>{x.label}</span>
                      <span className={s.taskSub} title={r.title}><Mono>{r.ref}</Mono> · {r.site}</span>
                    </div>
                    <div className={s.taskActs}>
                      <Chip tone={dueTone(x.due, x.escalated)} dot>{x.escalated ? 'Escalate' : formatDue(x.due)}</Chip>
                      {act
                        ? <Button size="small" className={x.escalated || daysFromToday(x.due) <= 0 ? s.dark : undefined} style={{ height: 28, fontSize: 13, padding: '0 12px' }} onClick={() => run(r, x)}>{act}</Button>
                        : <Button size="small" onClick={() => onOpen(r.id, KIND_TAB[x.kind])}>Open</Button>}
                      <Tooltip content={`Open ${r.ref}`} relationship="label">
                        <Button size="small" appearance="subtle" icon={<ExternalLink />} onClick={() => onOpen(r.id, KIND_TAB[x.kind])} />
                      </Tooltip>
                    </div>
                  </div>
                );
              })}
              {shownTasks.length > 5 && (
                <Button className={s.more} appearance="subtle" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? 'Show fewer' : `Show all ${shownTasks.length}`}
                </Button>
              )}
            </div>
          </section>

          <div className={s.side}>
            <section className={s.section} aria-label="At a glance">
              <div className={s.sectionHead}>
                <span className={s.sectionTitle}>At a glance</span>
                <span className={s.sectionSub}>· Before VAT</span>
              </div>
              <div className={s.money}>
                {[
                  { icon: <Wallet />, label: 'Open work value', value: openValue, bg: tokens.colorNeutralBackground3, fg: tokens.colorNeutralForeground2 },
                  { icon: <FileText />, label: 'Quotes waiting for a PO', value: awaitingPo, bg: tokens.colorStatusWarningBackground1, fg: tokens.colorStatusWarningForeground1 },
                  { icon: <ReceiptText />, label: 'Completed, not yet invoiced', value: toInvoice, bg: tokens.colorStatusDangerBackground1, fg: tokens.colorStatusDangerForeground1, text: tokens.colorStatusDangerForeground1 },
                  { icon: <CircleCheck />, label: 'Invoiced', value: invoiced, bg: tokens.colorStatusSuccessBackground1, fg: tokens.colorStatusSuccessForeground1, text: tokens.colorStatusSuccessForeground1 },
                ].map((m) => (
                  <div key={m.label} className={s.moneyRow}>
                    <span className={s.moneyIcon} style={{ backgroundColor: m.bg, color: m.fg }}>{m.icon}</span>
                    <span>
                      <span className={s.moneyLabel}>{m.label}</span>
                      <span className={s.moneyValue} style={{ color: m.text }}>{formatAED(m.value)}</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>

          </div>
        </div>

      </div>
    </>
  );
}
