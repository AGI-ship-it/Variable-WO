import {
  Button,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  ToolbarButton,
  Tooltip,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { BellRing, CalendarDays, CircleCheck, ClipboardList, ExternalLink, FileText, KeyRound, RotateCw, ShieldCheck } from 'lucide-react';
import { helpWithTask, useAi } from '../../lib/copilot';
import { leadContext } from '../../lib/leadCopilot';
import { AiButton, AiPanel, useCopilotStyles } from './Copilot';
import { SlaPerformance } from './SlaPerformance';
import { DateInput } from '../DateInput';
import { useMemo, useState, type ReactElement } from 'react';
import { CURRENT_USER } from '../../data/mockM365Data';
import { formatAED, formatAEDCompact, formatDue } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import {
  STATUS_GROUPS,
  daysFromToday,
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
import { ds } from '../../design/colors';

/** Light grey used for dashboard groupings on the white page. */
const GROUP_BG = ds.neutral200; // soft grey behind the dashboard's card groups

/** Every KPI tile on the dashboard is this tall, the SLA gauges included */
const KPI_HEIGHT = '136px';

const useStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '24px' },
  // Header
  heroActs: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  refresh: { minWidth: '36px', width: '36px', height: '36px', padding: 0, borderRadius: '10px', border: `1px solid ${ds.neutral300}`, color: ds.neutral800, ':hover': { backgroundColor: ds.neutral200, color: ds.neutral1000 } },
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
    backgroundColor: ds.purple800, color: ds.white, border: 'none',
    ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white },
  },
  // White panels with small uppercase titles
  section: { backgroundColor: GROUP_BG, borderRadius: '16px', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 },
  sectionHead: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  sectionTitle: { fontSize: '13px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.08em', textTransform: 'uppercase' },
  sectionSub: { fontSize: '13px', color: tokens.colorNeutralForeground3 },
  // Grey panel holding the KPI cards
  kpiPanel: { backgroundColor: GROUP_BG, borderRadius: '16px', padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: '14px' },
  flow: {
    display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '10px',
  },
  tileStatic: { cursor: 'default', ':hover': { transform: 'none', boxShadow: 'none' } },
  tile: {
    position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', textAlign: 'center',
    padding: '14px 12px', borderRadius: '14px', border: '1px solid transparent', boxShadow: '0 1px 2px rgba(0,0,0,0.02)', backgroundColor: tokens.colorNeutralBackground1,
    font: 'inherit', color: 'inherit', cursor: 'pointer',
    ':hover': { boxShadow: tokens.shadow4 },
    ':focus-visible': { outline: `2px solid ${tokens.colorBrandStroke1}`, outlineOffset: '2px' },
  },
  tileBad: { backgroundColor: ds.magenta25 },
  tileActive: { border: `1px solid ${tokens.colorNeutralForeground1}`, boxShadow: `0 0 0 1px ${tokens.colorNeutralForeground1}` },
  tileTop: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  tileIcon: { width: '24px', height: '24px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 },
  tileLabel: { fontSize: '11px', lineHeight: '14px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.1em', textTransform: 'uppercase', color: ds.neutral800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  tileNumber: { fontSize: '24px', lineHeight: '30px', fontWeight: tokens.fontWeightBold },
  tileFoot: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' },
  tileSub: { fontSize: '12px', lineHeight: '16px', color: ds.neutral800 },
  alert: { fontSize: '12px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorStatusDangerForeground1 },
  // Middle
  // contain: size stops the right column's content from setting the row height,
  // so it matches the left panel and its last card scrolls instead.
  seg: { display: 'inline-flex', flexWrap: 'wrap', gap: '2px', padding: '4px', borderRadius: '12px', backgroundColor: tokens.colorNeutralBackground5, alignSelf: 'flex-start' },
  segBtn: {
    height: '32px', padding: '0 14px', borderRadius: '9px', border: 'none', background: 'none', cursor: 'pointer',
    font: 'inherit', fontSize: '14px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground2, display: 'inline-flex', gap: '8px', alignItems: 'center',
  },
  segOn: { backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1, boxShadow: tokens.shadow2 },
  segCount: { color: tokens.colorNeutralForeground3, fontWeight: tokens.fontWeightRegular },
  todo: { display: 'flex', flexDirection: 'column', gap: '8px' },
  // One to-do: the row, and Varia's answer under it when asked
  taskBox: { borderRadius: '12px', backgroundColor: tokens.colorNeutralBackground1, overflow: 'hidden' },
  task: {
    display: 'grid', gridTemplateColumns: '40px minmax(0, 1fr) auto', gap: '12px', alignItems: 'center', padding: '10px 12px',
    ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover },
    '@media (max-width: 600px)': { gridTemplateColumns: '40px minmax(0, 1fr)' },
  },
  taskVaria: { padding: '0 12px 12px' },
  varia: { height: '28px', width: '28px', minWidth: '28px', padding: 0, '& .fui-Button__icon': { width: '18px', height: '18px', margin: 0 } },
  steps: { margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '2px' },
  draft: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px 12px', borderRadius: '8px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, fontSize: '13px', lineHeight: '19px' },
  draftHead: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontSize: '12px', color: ds.neutral600 },
  draftSubject: { fontWeight: 600, color: ds.neutral1000 },
  draftBody: { whiteSpace: 'pre-wrap', color: ds.neutral1000 },
  taskIcon: { width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' },
  taskText: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 },
  taskTitle: { fontWeight: tokens.fontWeightSemibold, fontSize: '14px' },
  taskSub: { color: tokens.colorNeutralForeground3, fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  taskActs: { display: 'flex', alignItems: 'center', gap: '8px', '@media (max-width: 600px)': { gridColumn: '2' } },
  allClear: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '28px', color: tokens.colorNeutralForeground3, textAlign: 'center', backgroundColor: tokens.colorNeutralBackground1, borderRadius: '14px' },
  more: { alignSelf: 'center' },
  pair: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '16px', alignItems: 'stretch', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  kpis: {
    display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '10px',
  },
  kpi: { boxSizing: 'border-box', height: KPI_HEIGHT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '4px', padding: '12px 6px', borderRadius: '12px', backgroundColor: tokens.colorNeutralBackground1, minWidth: 0 },
  kpiIcon: { width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px', '& svg': { width: '16px', height: '16px' } },
  kpiLabel: { maxWidth: '100%', fontSize: '12px', lineHeight: '16px', color: tokens.colorNeutralForeground3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  kpiValue: { fontSize: '18px', lineHeight: '24px', fontWeight: tokens.fontWeightBold, color: ds.neutral1000, fontVariantNumeric: 'tabular-nums' },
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
  tableCard: { backgroundColor: tokens.colorNeutralBackground1, borderRadius: '16px', border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 2px rgba(0,0,0,0.02)', overflow: 'hidden' },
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
  rowAlert: { backgroundColor: 'rgba(222, 0, 144, 0.045)', ':hover': { backgroundColor: 'rgba(222, 0, 144, 0.09)' } },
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


const FLOW_HINT = ['New and survey', 'Pricing and approval', 'Waiting for the PO', 'Handed to CAFM'];

type Category = 'all' | 'quote' | 'gates';

const CATEGORY: Record<ReminderKind, Exclude<Category, 'all'>> = {
  'quote-sla': 'quote', quote: 'quote',
  g1: 'gates', g2: 'gates', g3: 'gates', 'po-mismatch': 'gates',
};
const KIND_LOOK: Record<ReminderKind, { icon: ReactElement; bg: string; fg: string }> = {
  quote: { icon: <BellRing />, bg: tokens.colorStatusWarningBackground1, fg: tokens.colorStatusWarningForeground1 },
  'quote-sla': { icon: <FileText />, bg: tokens.colorNeutralBackground3, fg: tokens.colorNeutralForeground2 },
  g1: { icon: <ShieldCheck />, bg: tokens.colorBrandBackground2, fg: tokens.colorBrandForeground2 },
  g2: { icon: <ShieldCheck />, bg: tokens.colorBrandBackground2, fg: tokens.colorBrandForeground2 },
  g3: { icon: <KeyRound />, bg: tokens.colorBrandBackground2, fg: tokens.colorBrandForeground2 },
  'po-mismatch': { icon: <ClipboardList />, bg: tokens.colorStatusDangerBackground1, fg: tokens.colorStatusDangerForeground1 },
};
const KIND_TAB: Record<ReminderKind, TabKey> = {
  'quote-sla': 'pricing', quote: 'po', g1: 'pricing', g2: 'pricing', g3: 'po', 'po-mismatch': 'po',
};

/** The one-click action for a task, or undefined when it needs the record open. */
function actionLabel(x: Reminder): string | undefined {
  switch (x.kind) {
    case 'g1': case 'g2': return 'Nudge approver';
    case 'po-mismatch': return 'Raise to Commercial';
    default: return undefined;
  }
}

/** One Due today item. Varia explains what is holding it up and drafts the message to send. */
function TaskItem({ r, x, onOpen, onRun }: { r: VariableRequest; x: Reminder; onOpen: Props['onOpen']; onRun: () => void }) {
  const s = useStyles();
  const c = useCopilotStyles();
  const { contracts, activities, updateRequest } = useCrm();
  const notify = useNotify();
  const look = KIND_LOOK[x.kind];
  const act = actionLabel(x);
  const ai = useAi(helpWithTask, `task:${r.id}:${x.kind}`);
  const [open, setOpen] = useState(false);
  const ask = () => {
    setOpen(true);
    void ai.run({ context: leadContext(r, contracts.find((k) => k.code === r.contract), activities), kind: x.kind, task: x.label, due: formatDue(x.due).toLowerCase() });
  };
  const draft = ai.data?.draft;
  const copy = () => { if (draft) void navigator.clipboard?.writeText(draft.subject ? `${draft.subject}\n\n${draft.body}` : draft.body).then(() => notify('Copied', 'Paste it into Outlook or Teams.')); };
  const send = () => {
    if (!draft) return;
    updateRequest(r.id, {}, { summary: `Varia draft sent by ${draft.channel} to ${draft.to}: ${draft.subject ?? draft.body.slice(0, 120)}`, type: draft.channel === 'Outlook' ? 'Outlook Email' : 'Teams Message' });
    notify(`Sent in ${draft.channel}`, `${r.ref} · to ${draft.to}`);
    ai.clear(); setOpen(false);
  };
  return (
    <div className={s.taskBox}>
      <div className={s.task}>
        <span className={s.taskIcon} style={{ backgroundColor: look.bg, color: look.fg }}>{look.icon}</span>
        <div className={s.taskText}>
          <span className={s.taskTitle}>{x.label}</span>
          <span className={s.taskSub} title={r.title}><Mono>{r.ref}</Mono> · {r.site}</span>
        </div>
        <div className={s.taskActs}>
          <Chip tone={dueTone(x.due, x.escalated)} dot>{x.escalated ? 'Escalate' : formatDue(x.due)}</Chip>
          {!open && (
            <Tooltip content="Ask Varia" relationship="label">
              <AiButton className={s.varia} busy={ai.busy} busyLabel="" onClick={ai.data ? () => setOpen(true) : ask}>{null}</AiButton>
            </Tooltip>
          )}
          {act && <Button size="small" className={daysFromToday(x.due) <= 0 ? s.dark : undefined} style={{ height: 28, fontSize: 13, padding: '0 12px' }} onClick={onRun}>{act}</Button>}
          <Tooltip content={`Open ${r.ref}`} relationship="label">
            <Button size="small" appearance="subtle" icon={<ExternalLink />} onClick={() => onOpen(r.id, KIND_TAB[x.kind])} />
          </Tooltip>
        </div>
      </div>
      {open && (
        <div className={s.taskVaria}>
          <AiPanel
            label={`Varia on ${r.ref}`}
            title={x.kind === 'quote-sla' ? 'What is holding up the quote' : draft ? `Draft for ${draft.to}` : 'Varia on this to-do'}
            busy={ai.busy}
            busyText="Varia is reading the lead…"
            error={ai.error}
            onRetry={ask}
            onClose={() => setOpen(false)}
          >
            {ai.data && (
              <>
                <span className={c.row}><span className={c.rowText}>{ai.data.summary}</span></span>
                {ai.data.steps.length > 0 && (
                  <span className={c.row}><ol className={s.steps}>{ai.data.steps.map((t) => <li key={t}>{t}</li>)}</ol></span>
                )}
                {draft && (
                  <div className={s.draft}>
                    <span className={s.draftHead}>{draft.channel} · to {draft.to}</span>
                    {draft.subject && <span className={s.draftSubject}>{draft.subject}</span>}
                    <span className={s.draftBody}>{draft.body}</span>
                  </div>
                )}
                <span className={c.actions}>
                  {draft
                    ? <>
                        <Button size="small" appearance="primary" onClick={send}>Send in {draft.channel}</Button>
                        <Button size="small" onClick={copy}>Copy</Button>
                      </>
                    : <Button size="small" appearance="primary" onClick={() => onOpen(r.id, KIND_TAB[x.kind])}>Open {x.kind === 'quote-sla' ? 'pricing' : r.ref}</Button>}
                  <Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={ask}>Ask again</Button>
                </span>
              </>
            )}
          </AiPanel>
        </div>
      )}
    </div>
  );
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

  // Period: the dashboard counts leads that were open at some point in it (created by its end, not invoiced before its start)
  const [period, setPeriod] = useState<Period>({ kind: 'today', from: '', to: '' });
  const [tick, setTick] = useState(0);
  const [start, end] = periodRange(period);
  const live = useMemo(
    () => requests.filter((r) => r.createdOn.slice(0, 10) <= end && !(r.jobCode.checkedOn && r.jobCode.checkedOn.slice(0, 10) < start)),
    [requests, start, end, tick], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const groups = STATUS_GROUPS.map((label, i) => {
    const items = live.filter((r) => statusGroup(r).index === i);
    return { label, items, alerts: items.filter((r) => statusGroup(r).alert).length, value: items.reduce((n, r) => n + (r.po.value ?? requestValue(r)), 0) };
  });

  // One prioritised to-do list: escalations, then overdue, then soonest.
  const tasks = useMemo(
    () => requests.flatMap((r) => reminders(r).map((x) => ({ r, x }))).sort((a, b) => Number(!!b.x.escalated) - Number(!!a.x.escalated) || a.x.due.localeCompare(b.x.due)),
    [requests, tick], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const dueNow = tasks.filter(({ x }) => x.escalated || daysFromToday(x.due) <= 0);
  const shownTasks = tasks.filter(({ x }) => category === 'all' || CATEGORY[x.kind] === category);
  const visibleTasks = showAll ? shownTasks : shownTasks.slice(0, 5);
  const openCount = live.length - groups[3].items.length;

  const run = (r: VariableRequest, x: Reminder) => {
    const res = runReminder(r, x.kind);
    if (!res) return onOpen(r.id, KIND_TAB[x.kind]);
    updateRequest(r.id, res.patch ?? {}, { summary: res.summary, type: res.type });
    notify(res.toast, `${r.ref} · ${r.title}`);
  };

  // Money through the app's flow: open (not yet a job code), being priced, quoted and waiting for a PO, and POs turned into job codes
  const openValue = live.filter((r) => !r.jobCode.checked).reduce((n, r) => n + requestValue(r), 0);
  const pricing = groups[1].items.reduce((n, r) => n + requestValue(r), 0);
  const awaitingPo = groups[2].items.reduce((n, r) => n + requestValue(r), 0);
  const poValue = groups[3].items.reduce((n, r) => n + (r.po.value ?? requestValue(r)), 0);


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
          <span className={s.heroActs}>
            <PeriodPicker value={period} onChange={setPeriod} />
            <Tooltip content="Refresh dashboard" relationship="label">
              <Button className={s.refresh} icon={<RotateCw size={16} />} onClick={() => { setTick((t) => t + 1); notify('Dashboard refreshed'); }} />
            </Tooltip>
            <Button className={s.dark} onClick={onNew}>New lead</Button>
          </span>
        </div>

        {/* SLA performance: compliance against each target */}
        <section className={s.kpiPanel} aria-label="SLA performance">
          <div className={s.sectionHead}>
            <span className={s.sectionTitle}>SLA performance</span>
            <span className={s.sectionSub}>· Compliance vs targets</span>
          </div>
          <SlaPerformance requests={live} />
        </section>

        {/* Request flow and At a glance, side by side: four tiles each */}
        <div className={s.pair}>
        {/* Request flow: grey panel with white KPI cards */}
        <section className={s.kpiPanel} aria-label="Request flow">
          <div className={s.sectionHead}>
            <span className={s.sectionTitle}>Request flow</span>
            <span className={s.sectionSub}>· Your leads by status</span>
          </div>
          <div className={s.flow}>
            {groups.map((g, i) => {
              // Expired quotes with no PO are the exception, so that card is highlighted.
              const critical = g.alerts > 0;
              const color = i === 3 ? ds.green600 : g.alerts > 0 ? ds.magenta400 : ds.neutral1000;
              return (
                <div
                  key={g.label}
                  className={mergeClasses(s.kpi, critical && s.tileBad)}
                  title={g.alerts > 0 ? `${g.alerts} need${g.alerts === 1 ? 's' : ''} attention` : undefined}
                >
                  <span className={s.kpiLabel}>{g.label}</span>
                  <span className={s.kpiValue} style={{ color }}>{g.items.length}</span>
                  <span className={s.tileSub}>{g.value > 0 ? formatAEDCompact(g.value) : FLOW_HINT[i]}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* At a glance: money KPIs, before VAT */}
        <section className={s.kpiPanel} aria-label="At a glance">
          <div className={s.sectionHead}>
            <span className={s.sectionTitle}>At a glance</span>
            <span className={s.sectionSub}>· Before VAT</span>
          </div>
          <div className={s.kpis}>
            {[
              { label: 'Open work value', value: openValue, sub: `${openCount} open lead${openCount === 1 ? '' : 's'}` },
              { label: 'Being priced', value: pricing, sub: `${groups[1].items.length} lead${groups[1].items.length === 1 ? '' : 's'}` },
              { label: 'Waiting for a PO', value: awaitingPo, sub: `${groups[2].items.length} quote${groups[2].items.length === 1 ? '' : 's'} sent` },
              { label: 'PO received', value: poValue, sub: `${groups[3].items.length} job code${groups[3].items.length === 1 ? '' : 's'} issued`, text: ds.green600 },
            ].map((m) => (
              <div key={m.label} className={s.kpi}>
                <span className={s.kpiLabel}>{m.label}</span>
                <span className={s.kpiValue} style={{ color: m.text }} title={formatAED(m.value)}>{formatAEDCompact(m.value)}</span>
                <span className={s.tileSub}>{m.sub}</span>
              </div>
            ))}
          </div>
        </section>
        </div>


        {/* Due today */}
          <section className={s.section} aria-label="Due today">
            <div className={s.sectionHead}>
              <span className={s.sectionTitle}>Due today</span>
              <span className={s.sectionSub}>· {dueNow.length ? `${dueNow.length} due now` : 'All clear'}</span>
            </div>
            <div className={s.seg} role="tablist" aria-label="Task type">
              {([
                ['all', 'All'], ['quote', 'Quotes'], ['gates', 'Approvals and checks'],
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
              {visibleTasks.map(({ r, x }) => <TaskItem key={`${r.id}-${x.kind}`} r={r} x={x} onOpen={onOpen} onRun={() => run(r, x)} />)}
              {shownTasks.length > 5 && (
                <Button className={s.more} appearance="subtle" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? 'Show fewer' : `Show all ${shownTasks.length}`}
                </Button>
              )}
            </div>
          </section>

      </div>
    </>
  );
}

// ── Period picker: Today · This Week · This Month · Custom Range ──
type PeriodKind = 'today' | 'week' | 'month' | 'custom';
interface Period { kind: PeriodKind; from: string; to: string }
const pad2 = (n: number) => String(n).padStart(2, '0');
const isoDay = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
/** [start, end] as yyyy-mm-dd. Weeks start on Monday. */
function periodRange(p: Period): [string, string] {
  const t = new Date();
  const today = isoDay(t);
  if (p.kind === 'week') { const m = new Date(t); m.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return [isoDay(m), today]; }
  if (p.kind === 'month') return [isoDay(new Date(t.getFullYear(), t.getMonth(), 1)), today];
  if (p.kind === 'custom' && p.from && p.to) return p.from <= p.to ? [p.from, p.to] : [p.to, p.from];
  return [today, today];
}
const PERIODS: { kind: PeriodKind; label: string }[] = [
  { kind: 'today', label: 'Today' }, { kind: 'week', label: 'This Week' }, { kind: 'month', label: 'This Month' }, { kind: 'custom', label: 'Custom Range' },
];
const usePeriodStyles = makeStyles({
  bar: { display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '3px', height: '36px', boxSizing: 'border-box', borderRadius: '10px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white },
  cal: { display: 'inline-flex', padding: '0 6px 0 7px', color: ds.neutral600 },
  opt: {
    height: '28px', padding: '0 12px', border: 'none', borderRadius: '7px', backgroundColor: 'transparent', cursor: 'pointer',
    font: 'inherit', fontSize: '13px', fontWeight: 600, color: ds.neutral800, whiteSpace: 'nowrap',
    ':hover': { backgroundColor: ds.neutral200, color: ds.neutral1000 },
    ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '1px' },
  },
  on: { backgroundColor: ds.purple800, color: ds.white, ':hover': { backgroundColor: ds.purple1000, color: ds.white } },
  pop: { width: '340px', boxSizing: 'border-box', padding: '16px',  display: 'flex', flexDirection: 'column', gap: '10px' },
  popTitle: { fontSize: '14px', fontWeight: 600, color: ds.neutral1000 },
  fields: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '10px' },
  date: { width: '100%', minWidth: 0 },
  fieldLabel: { display: 'block', fontSize: '12px', color: ds.neutral600, marginBottom: '4px' },
  popActs: { display: 'flex', justifyContent: 'flex-end', gap: '8px' },
  apply: { backgroundColor: ds.purple800, color: ds.white, ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white } },
});

function PeriodPicker({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const s = usePeriodStyles();
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(value.from || isoDay(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  const [to, setTo] = useState(value.to || isoDay(new Date()));
  const [start, end] = periodRange(value);
  const fmt = (v: string) => new Date(`${v}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return (
    <div className={s.bar} role="radiogroup" aria-label="Dashboard period">
      <span className={s.cal} aria-hidden><CalendarDays size={16} /></span>
      {PERIODS.filter((p) => p.kind !== 'custom').map((p) => (
        <button key={p.kind} type="button" role="radio" aria-checked={value.kind === p.kind} className={mergeClasses(s.opt, value.kind === p.kind && s.on)} onClick={() => onChange({ ...value, kind: p.kind })}>{p.label}</button>
      ))}
      <Popover withArrow positioning="below-end" open={open} onOpenChange={(_, d) => setOpen(d.open)}>
        <PopoverTrigger disableButtonEnhancement>
          <button type="button" role="radio" aria-checked={value.kind === 'custom'} className={mergeClasses(s.opt, value.kind === 'custom' && s.on)}>
            {value.kind === 'custom' ? `${fmt(start)} – ${fmt(end)}` : 'Custom Range'}
          </button>
        </PopoverTrigger>
        <PopoverSurface className={s.pop} aria-label="Custom range">
          <span className={s.popTitle}>Custom range</span>
          <div className={s.fields}>
            <label><span className={s.fieldLabel}>From</span><DateInput className={s.date} value={from} onChange={setFrom} aria-label="From" /></label>
            <label><span className={s.fieldLabel}>To</span><DateInput className={s.date} value={to} onChange={setTo} aria-label="To" /></label>
          </div>
          <div className={s.popActs}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button className={s.apply} disabled={!from || !to} onClick={() => { onChange({ kind: 'custom', from, to }); setOpen(false); }}>Apply</Button>
          </div>
        </PopoverSurface>
      </Popover>
    </div>
  );
}
