import {
  Avatar,
  Button,
  Caption1,
  Link,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  MessageBarTitle,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  ProgressBar,
  Tab,
  TabList,
  Text,
  ToolbarButton,
  ToolbarDivider,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { Building2, Check, Circle, CircleCheck, FolderOpen, ListChecks, Mail, MessagesSquare, Wrench } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CURRENT_USER, SITE_SUPERVISORS, TEAMS_CHANNEL } from '../../data/mockM365Data';
import { formatAED, formatRelative } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import { STAGE_NOTES, gate, stagePatch, initials, isClosed, requestValue, runReminder, stageIndex, type NextAction, type TabKey } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import { VR_STAGES, type DealStage, type EmailThread, type VRStage, type VariableRequest } from '../../types/crm';
import { CommandBar } from '../CommandBar';
import { AssignDialog, UnsavedDialog } from '../forms/FormParts';
import { OutlookEmailDialog } from '../OutlookEmailDialog';
import { SharePointDialog } from '../SharePointDialog';
import { Chip, Mono } from '../ui';
import { LogActivityDrawer } from './LogActivityDrawer';
import { RequestRelated, RequestSide } from './RequestPanel';
import {
  ApprovalsTab,
  DetailsTab,
  InvoiceTab,
  PoTab,
  PricingTab,
  SurveyTab,
  WorkOrderTab,
  toDetailsDraft,
  type DetailsDraft,
  type Update,
} from './RequestTabs';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'details', label: 'Details' },
  { key: 'survey', label: 'Site survey' },
  { key: 'pricing', label: 'Pricing' },
  { key: 'approvals', label: 'Approvals' },
  { key: 'po', label: 'PO' },
  { key: 'workorder', label: 'Work order' },
  { key: 'invoice', label: 'Invoice' },
];
const TAB_LABEL = Object.fromEntries(TABS.map((t) => [t.key, t.label])) as Record<TabKey, string>;

const useStyles = makeStyles({
  stack: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL },
  // Sticky header: page-coloured backing so content never shows around the card while scrolling
  sticky: { position: 'sticky', top: 0, zIndex: 20, paddingTop: tokens.spacingVerticalL, backgroundColor: 'var(--page-bg)' },
  stuckCard: { boxShadow: tokens.shadow8 },
  headerStuck: { paddingTop: '10px', paddingBottom: '10px' },
  nameStuck: { fontSize: '18px', lineHeight: '24px' },
  hideStuck: { display: 'none' },
  card: { backgroundColor: tokens.colorNeutralBackground1, borderRadius: '12px', border: `1px solid ${tokens.colorNeutralStroke2}` },
  // Header
  header: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalL, padding: '20px 24px', flexWrap: 'wrap' },
  identity: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flex: '1 1 0', minWidth: '280px' },
  idText: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 },
  nameRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flexWrap: 'nowrap', minWidth: 0, '@media (max-width: 900px)': { flexWrap: 'wrap' } },
  name: { fontSize: '22px', lineHeight: '28px', fontWeight: tokens.fontWeightSemibold, margin: 0, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  badge: {
    flexShrink: 0, whiteSpace: 'nowrap',
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '8px',
    backgroundColor: tokens.colorNeutralBackground3, color: tokens.colorNeutralForeground2,
    fontSize: '12px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.06em', textTransform: 'uppercase',
  },
  chip: {
    flexShrink: 0, whiteSpace: 'nowrap',
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '8px',
    backgroundColor: tokens.colorBrandBackground2, color: tokens.colorNeutralForeground1, fontSize: '13px', fontWeight: tokens.fontWeightSemibold,
  },
  scope: { color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  facts: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', flexShrink: 0 },
  fact: { display: 'flex', flexDirection: 'column', gap: '2px', padding: '0 16px', borderLeft: `1px solid ${tokens.colorNeutralStroke2}`, ':first-child': { borderLeft: 'none' } },
  factValue: { fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase300 },
  factLabel: { color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200 },
  owner: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS },
  topTabs: { padding: '0 16px', borderTop: `1px solid ${tokens.colorNeutralStroke2}` },
  // Layout
  layout: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: tokens.spacingHorizontalXL, alignItems: 'start',
    '@media (max-width: 1240px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  mainCard: { padding: '24px', display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, minWidth: 0 },
  // Stepper
  stepper: { display: 'flex', alignItems: 'flex-start', overflowX: 'auto', paddingBottom: '8px', borderBottom: `1px solid ${tokens.colorNeutralStroke2}` },
  step: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: '1 1 0', minWidth: '78px', position: 'relative',
    background: 'none', border: 'none', cursor: 'pointer', font: 'inherit', color: 'inherit', padding: '4px 2px 8px',
  },
  stepLine: { position: 'absolute', top: '22px', left: 'calc(-50% + 22px)', right: 'calc(50% + 22px)', height: '3px', backgroundColor: tokens.colorNeutralStroke2, borderRadius: '2px' },
  stepLineDone: { backgroundColor: tokens.colorStatusSuccessBackground3 },
  dot: {
    width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1,
    fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase300,
    border: `2px solid ${tokens.colorNeutralStroke1}`, backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground3,
  },
  dotDone: { border: 'none', backgroundColor: tokens.colorStatusSuccessBackground3, color: '#fff' },
  dotActive: { border: 'none', backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1, boxShadow: `0 0 0 4px ${tokens.colorNeutralBackground1}, 0 0 0 6px ${tokens.colorNeutralStroke1}` },
  stepLabel: { fontSize: '12px', lineHeight: '15px', textAlign: 'center', color: tokens.colorNeutralForeground3 },
  stepLabelDone: { color: tokens.colorStatusSuccessForeground1, fontWeight: tokens.fontWeightSemibold },
  stepLabelActive: { color: tokens.colorNeutralForeground1, fontWeight: tokens.fontWeightBold },
  flyout: { display: 'flex', flexDirection: 'column', gap: '6px', width: '260px' },
  flyItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: tokens.fontSizeBase200 },
  // Tabs + action row
  subTabs: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, overflowX: 'auto' },
  actionRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flexWrap: 'wrap' },
  actionTitle: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: tokens.fontSizeBase400, fontWeight: tokens.fontWeightSemibold, flex: 1, minWidth: 0 },
  // Shared dark action button: compact, used for Log activity and Move to…
  darkBtn: {
    height: '34px', minWidth: 'auto', padding: '0 14px', borderRadius: '8px', fontSize: '14px', fontWeight: tokens.fontWeightSemibold,
    backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1, border: 'none',
    ':hover': { backgroundColor: tokens.colorNeutralForeground2, color: tokens.colorNeutralBackground1 },
    ':hover:active': { backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1 },
  },
  // Gate box
  gate: { backgroundColor: tokens.colorNeutralBackground3, borderRadius: '10px', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '10px' },
  gateHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacingHorizontalM },
  gateTitle: { fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase300 },
  gateCount: { fontWeight: tokens.fontWeightSemibold, fontVariantNumeric: 'tabular-nums' },
  gateItem: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, minHeight: '32px' },
  box: {
    width: '18px', height: '18px', borderRadius: '4px', border: `1.5px solid ${tokens.colorNeutralStroke1}`, backgroundColor: tokens.colorNeutralBackground1,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '13px',
  },
  boxDone: { backgroundColor: tokens.colorStatusSuccessBackground3, border: 'none', color: '#fff' },
  gateLabel: { flex: 1, fontSize: tokens.fontSizeBase300 },
  gateLabelDone: { color: tokens.colorNeutralForeground3, textDecorationLine: 'line-through' },
  gateFoot: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacingHorizontalM, flexWrap: 'wrap', paddingTop: '4px' },
  muted: { color: tokens.colorNeutralForeground3 },
  relatedGrid: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: tokens.spacingHorizontalXL, alignItems: 'start',
    '@media (max-width: 1000px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
});

/** A plausible Outlook thread for the request, based on where it is in the process. */
function requestThread(r: VariableRequest): EmailThread {
  const contact = r.requestedBy.split(' · ')[0];
  const email = `${contact.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.') || 'client'}@${r.client.toLowerCase().replace(/[^a-z]/g, '').slice(0, 18)}.ae`;
  const h = (n: number) => new Date(Date.now() - n * 3600_000).toISOString();
  const quote = r.quote.number ?? 'our quote';
  const [ask, reply, follow] =
    stageIndex(r.stage) < stageIndex('Quote sent')
      ? [`Please can your team look at the following at ${r.site}: ${r.title.toLowerCase()}. It is affecting operations and we would like a price this week.`, `Thank you. Our site supervisor ${r.supervisor} will survey and we will send a priced quote once approved internally.`, `Noted, thank you. Please copy our facilities team on the quote.`]
      : stageIndex(r.stage) < stageIndex('PO received')
        ? [`We have received ${quote}. Finance is raising the PO; can you confirm the validity date?`, `${quote} is valid for ${r.quote.validDays} days from issue. Please send the PO to this address and we will create the job code on receipt.`, `PO request is with procurement. Expect it within a few working days.`]
        : [`PO ${r.po.number ?? ''} is attached for ${r.ref}. Please confirm the start date with the site team.`, `Thank you, PO received and matched. ${r.supervisor} will confirm the start date shortly.`, `Great, thanks. Please send the invoice to accounts payable once complete.`];
  return {
    subject: `RE: ${r.ref} · ${r.title}`,
    messages: [
      { from: contact, fromEmail: email, to: CURRENT_USER.email, sentAt: h(50), body: `Dear Sarah,\n\n${ask}\n\nRegards,\n${r.requestedBy}\n${r.client}` },
      { from: CURRENT_USER.name, fromEmail: CURRENT_USER.email, to: email, sentAt: h(26), body: `Dear ${contact.split(' ')[0]},\n\n${reply}\n\nBest regards,\nSarah Jenkins` },
      { from: contact, fromEmail: email, to: CURRENT_USER.email, sentAt: h(2), body: `${follow}\n\n${contact}` },
    ],
  };
}

const EMAIL_STAGE = (r: VariableRequest): DealStage =>
  stageIndex(r.stage) < stageIndex('Quote sent') ? 'Qualified' : stageIndex(r.stage) < stageIndex('PO received') ? 'Proposal Sent' : 'Closed Won';

interface Props {
  requestId: string;
  initialTab?: TabKey;
  onClose: () => void;
  onOpen: (id: string, tab?: TabKey) => void;
  onNew: () => void;
}

export function RequestForm({ requestId, initialTab, onClose, onOpen, onNew }: Props) {
  const s = useStyles();
  const { requests, activities, contracts, updateRequest, logActivity } = useCrm();
  const notify = useNotify();
  const r = requests.find((x) => x.id === requestId);
  const bannerRef = useRef<HTMLDivElement>(null);

  const [tab, setTab] = useState<TabKey>(initialTab ?? 'details');
  const [draft, setDraft] = useState<DetailsDraft | null>(r ? toDetailsDraft(r) : null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [spOpen, setSpOpen] = useState(false);
  const [pendingLeave, setPendingLeave] = useState<null | (() => void)>(null);
  const [view, setView] = useState<'main' | 'related'>('main');
  const [logOpen, setLogOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const stickyRef = useRef<HTMLDivElement>(null);

  // Compact the header once the page scrolls under it. Compacting shortens the header by ~40px,
  // which shifts the content, so use separate enter/exit thresholds (hysteresis) to avoid
  // flipping back and forth, and update at most once per animation frame.
  useEffect(() => {
    const scroller = stickyRef.current?.closest('main');
    if (!scroller) return;
    const ENTER = 120;
    const EXIT = 20;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = scroller.scrollTop;
      setStuck((prev) => (prev ? y > EXIT : y > ENTER));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => { scroller.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [requestId]);

  useEffect(() => {
    if (r) setDraft(toDetailsDraft(r));
    setTab(initialTab ?? 'details');
    setView('main');
  }, [requestId, initialTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const thread = useMemo(() => (r ? requestThread(r) : undefined), [r?.id, r?.stage]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!r || !draft) {
    return <MessageBar intent="warning" style={{ marginTop: 16 }}><MessageBarBody>This request no longer exists. <Link onClick={onClose}>Back to requests</Link></MessageBarBody></MessageBar>;
  }

  const update: Update = (changes, audit) => updateRequest(r.id, changes, audit);
  const toast = (title: string, body?: string) => notify(title, body);
  const saved = toDetailsDraft(r);
  const changed = (Object.keys(draft) as (keyof DetailsDraft)[]).filter((k) => draft[k] !== saved[k]);
  const dirty = changed.length > 0;
  const g = gate(r);
  const doneCount = g.items.filter((i) => i.done).length;
  const value = requestValue(r);
  const dup = r.duplicateOfRef ? requests.find((x) => x.ref === r.duplicateOfRef) : undefined;
  const contract = contracts.find((c) => c.code === r.contract);
  const audit = activities.filter((a) => a.dealId === r.id).sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const save = () => {
    if (!dirty) return true;
    if (!draft.title.trim()) { notify('Cannot save', 'Scope title is required.', { intent: 'error' }); return false; }
    update({ ...draft }, `Details updated: ${changed.join(', ')}.`);
    notify('Saved', r.ref);
    return true;
  };
  const guard = (next: () => void) => (dirty ? setPendingLeave(() => next) : next());

  const moveTo = (target: VRStage) => {
    const res = stagePatch(r, target);
    if (!res) return;
    if (dirty && !save()) return;
    update(res.patch, { summary: res.summary, type: res.type });
    notify(`Moved to ${target}`, r.ref);
  };
  const advance = () => { if (g.next) moveTo(g.next); };

  const runAction = (a: NextAction) => {
    if (a.kind === 'gate') { if (a.tab) setTab(a.tab); return; }
    if (a.kind === 'advance') { advance(); return; }
    if (a.kind === 'duplicate') { bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (a.kind === 'done') return;
    const res = runReminder(r, a.kind);
    if (!res) return;
    update(res.patch ?? {}, { summary: res.summary, type: res.type });
    notify(res.toast, r.ref, { media: res.type === 'Outlook Email' ? <Mail style={{ color: '#0F6CBD' }} /> : <MessagesSquare style={{ color: '#5B5FC7' }} /> });
  };

  // Duplicate handling: merge the less-advanced request into the more-advanced one.
  const resolveDuplicate = (how: 'merge' | 'dismiss') => {
    if (!dup) return;
    if (how === 'dismiss') {
      update({ duplicateOfRef: undefined }, `Marked as not a duplicate of ${dup.ref}.`);
      if (dup.duplicateOfRef === r.ref) updateRequest(dup.id, { duplicateOfRef: undefined }, `Marked as not a duplicate of ${r.ref}.`);
      notify('Duplicate flag cleared');
      return;
    }
    const keep = stageIndex(dup.stage) > stageIndex(r.stage) ? dup : r;
    const drop = keep === r ? dup : r;
    updateRequest(drop.id, { consolidatedInto: keep.ref, duplicateOfRef: undefined }, `Consolidated into ${keep.ref}. This request is closed.`);
    updateRequest(keep.id, { duplicateOfRef: undefined, description: `${keep.description}\n\nConsolidated ${drop.ref} (${drop.channel.toLowerCase()}): ${drop.title}.`.trim() }, `Consolidated ${drop.ref} raised via ${drop.channel.toLowerCase()} into this request.`);
    notify('Requests consolidated', `${drop.ref} merged into ${keep.ref}.`);
    if (keep !== r) onOpen(keep.id);
  };

  const mergeLabel = dup && stageIndex(dup.stage) > stageIndex(r.stage) ? `Merge this into ${dup.ref}` : dup ? `Consolidate ${dup.ref} into this request` : '';

  const pingTeams = () => {
    logActivity(r.id, 'Teams Message', `Posted request update to ${TEAMS_CHANNEL}: ${r.ref} ${r.client} is at ${r.stage}${value ? ` (${formatAED(value)})` : ''}.`);
    notify(`Posted deal update to ${TEAMS_CHANNEL} in Microsoft Teams`, `${r.ref} · ${r.client}`, { media: <MessagesSquare style={{ color: '#5B5FC7' }} /> });
  };
  const goTab = (t: TabKey) => { setView('main'); setTab(t); };
  const current = stageIndex(r.stage);
  const nextOpen = g.items.find((i) => !i.done);
  const actionTitle = nextOpen ? nextOpen.label : g.next ? `Ready to move to ${g.next}` : isClosed(r) ? 'Request closed' : 'Post the invoice to close';

  return (
    <>
      <CommandBar onBack={() => guard(onClose)} shareLabel={`Request ${r.ref}`}>
        <ToolbarButton onClick={() => guard(onNew)}>New lead</ToolbarButton>
        <ToolbarButton disabled={!dirty} onClick={save}>Save</ToolbarButton>
        <ToolbarButton onClick={() => setAssignOpen(true)}>Assign</ToolbarButton>
        <ToolbarDivider />
        <ToolbarButton onClick={() => setEmailOpen(true)}>Log Outlook Email</ToolbarButton>
        <ToolbarButton onClick={pingTeams}>Ping Sales Channel in Teams</ToolbarButton>
        <ToolbarButton onClick={() => setSpOpen(true)}>Open SharePoint Folder</ToolbarButton>
      </CommandBar>

      <div className={s.stack}>
        {/* Header: identity on the left, key facts on the right, Main / Related Records below */}
        <div ref={stickyRef} className={s.sticky}>
        <section className={mergeClasses(s.card, stuck && s.stuckCard)} aria-label="Request header">
          <div className={mergeClasses(s.header, stuck && s.headerStuck)}>
            <div className={s.identity}>
              <Avatar name={r.client} initials={initials(r.client)} color="colorful" size={stuck ? 40 : 48} />
              <div className={s.idText}>
                <div className={s.nameRow}>
                  <h1 className={mergeClasses(s.name, stuck && s.nameStuck)} title={r.client}>{r.client}</h1>
                  <span className={s.badge}><Wrench style={{ fontSize: 13 }} />Variable WO</span>
                  <span className={s.chip}><Building2 style={{ fontSize: 14 }} />{r.requestType}</span>
                  {dirty && <Chip tone="warn" dot>Unsaved changes</Chip>}
                </div>
              </div>
            </div>
            <div className={s.facts}>
              <div className={s.fact}>
                <span className={s.factValue}><Mono>{r.ref}</Mono></span>
                <span className={s.factLabel} title={r.leadId ? `D365 lead ${r.leadId}` : 'Lead not created yet'}>Request ID</span>
              </div>
              <div className={s.fact}>
                <span className={s.factValue} title={r.location ? `${r.site} · ${r.location}` : r.site}>{r.site}</span>
                <span className={s.factLabel}>Location</span>
              </div>
              <div className={s.fact}>
                <span className={s.owner}>
                  <Avatar name={r.supervisor} size={stuck ? 32 : 40} color="colorful" badge={{ status: 'available' }} />
                  <span style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className={s.factValue}>{r.supervisor}</span>
                    <span className={s.factLabel} title="Site supervisor">Owner</span>
                  </span>
                </span>
              </div>
            </div>
          </div>
          <TabList className={s.topTabs} selectedValue={view} onTabSelect={(_, d) => setView(d.value as 'main' | 'related')}>
            <Tab value="main">Main</Tab>
            <Tab value="related">Related Records</Tab>
          </TabList>
        </section>
        </div>

        {r.consolidatedInto && (
          <MessageBar intent="info">
            <MessageBarBody>
              <MessageBarTitle>Consolidated</MessageBarTitle>
              This request was merged into {r.consolidatedInto} and is closed.
            </MessageBarBody>
            <MessageBarActions>
              <Button onClick={() => { const k = requests.find((x) => x.ref === r.consolidatedInto); if (k) onOpen(k.id); }}>Open {r.consolidatedInto}</Button>
            </MessageBarActions>
          </MessageBar>
        )}

        {dup && (
          <div ref={bannerRef}>
            <MessageBar intent="warning" layout="multiline">
              <MessageBarBody>
                <MessageBarTitle>Possible duplicate request at this site</MessageBarTitle>
                {dup.ref} was raised via the {dup.channel.toLowerCase()} {formatRelative(dup.createdOn)} at {dup.site}: “{dup.title}”.
              </MessageBarBody>
              <MessageBarActions>
                <Button onClick={() => onOpen(dup.id)}>Open {dup.ref}</Button>
                <Button appearance="primary" onClick={() => resolveDuplicate('merge')}>{mergeLabel}</Button>
                <Button onClick={() => resolveDuplicate('dismiss')}>Not a duplicate</Button>
              </MessageBarActions>
            </MessageBar>
          </div>
        )}

        {view === 'main' ? (
          <div className={s.layout}>
            <section className={mergeClasses(s.card, s.mainCard)} aria-label="Request">
              {/* Numbered stage stepper */}
              <nav className={s.stepper} aria-label="Stages">
                {VR_STAGES.map((st, i) => {
                  const done = isClosed(r) || i < current;
                  const active = !isClosed(r) && i === current;
                  const items = gate({ ...r, stage: st }).items;
                  return (
                    <Popover key={st} positioning="below" withArrow>
                      <PopoverTrigger disableButtonEnhancement>
                        <button className={s.step} aria-current={active ? 'step' : undefined} aria-label={`${i + 1}. ${st}${done ? ', done' : active ? ', current stage' : ''}`}>
                          {i > 0 && <span className={mergeClasses(s.stepLine, i <= current && s.stepLineDone)} />}
                          <span className={mergeClasses(s.dot, done && s.dotDone, active && s.dotActive)}>{done ? <Check strokeWidth={3} /> : i + 1}</span>
                          <span className={mergeClasses(s.stepLabel, done && s.stepLabelDone, active && s.stepLabelActive)}>{st}</span>
                        </button>
                      </PopoverTrigger>
                      <PopoverSurface>
                        <div className={s.flyout}>
                          <Text weight="semibold">{i + 1}. {st}</Text>
                          <Caption1 className={s.muted}>{STAGE_NOTES[st]}</Caption1>
                          {items.map((it) => (
                            <span key={it.id} className={s.flyItem}>
                              {done || it.done ? <CircleCheck style={{ color: tokens.colorStatusSuccessForeground1 }} /> : <Circle style={{ color: tokens.colorNeutralForeground4 }} />}
                              {it.label}
                            </span>
                          ))}
                          {st !== r.stage ? (
                            <Button size="small" appearance="primary" style={{ marginTop: 6 }} onClick={() => moveTo(st)}>
                              {i < current ? `Move back to ${st}` : `Move to ${st}`}
                            </Button>
                          ) : (
                            <Caption1 className={s.muted} style={{ marginTop: 4 }}>Current stage</Caption1>
                          )}
                        </div>
                      </PopoverSurface>
                    </Popover>
                  );
                })}
              </nav>

              <TabList className={s.subTabs} selectedValue={tab} onTabSelect={(_, d) => setTab(d.value as TabKey)}>
                {TABS.map((t) => <Tab key={t.key} value={t.key}>{t.label}</Tab>)}
              </TabList>

              {/* Next step + log activity */}
              <div className={s.actionRow}>
                <span className={s.actionTitle}><ListChecks style={{ fontSize: 20 }} />{actionTitle}</span>
                <Button className={s.darkBtn} onClick={() => setLogOpen(true)}>Log activity</Button>
              </div>

              {/* Gate checklist */}
              <section className={s.gate} aria-label="Gate checklist">
                <div className={s.gateHead}>
                  <span className={s.gateTitle}>{g.next ? `Complete to move to ${g.next}` : 'Complete to close the request'}</span>
                  <span className={s.gateCount}>{doneCount} / {g.items.length}</span>
                </div>
                <ProgressBar value={g.items.length ? doneCount / g.items.length : 1} thickness="medium" color={doneCount === g.items.length ? 'success' : 'brand'} />
                {g.items.map((i) => (
                  <div key={i.id} className={s.gateItem}>
                    <span className={mergeClasses(s.box, i.done && s.boxDone)} aria-hidden>{i.done && <Check strokeWidth={3} />}</span>
                    <span className={mergeClasses(s.gateLabel, i.done && s.gateLabelDone)}>{i.label}</span>
                    {!i.done && i.action ? (
                      <Button size="small" onClick={() => { const a = i.action!.run(r); update(a.patch, a.audit); notify(i.action!.label === 'Create lead' ? 'Lead created in D365' : 'Confirmed', r.ref); }}>{i.action.label}</Button>
                    ) : !i.done && i.tab ? (
                      <Link onClick={() => setTab(i.tab!)}>Open {TAB_LABEL[i.tab]}</Link>
                    ) : null}
                  </div>
                ))}
                <div className={s.gateFoot}>
                  <Caption1 className={s.muted}>{STAGE_NOTES[r.stage]}</Caption1>
                  {g.next && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      {doneCount < g.items.length && <Caption1 className={s.muted}>{g.items.length - doneCount} open · you can still move on</Caption1>}
                      <Button className={s.darkBtn} onClick={advance}>Move to {g.next}</Button>
                    </span>
                  )}
                </div>
              </section>

              {tab === 'details' && (
                <DetailsTab r={r} contract={contract} draft={draft} setDraft={setDraft} dirty={dirty} onSave={save} onDiscard={() => setDraft(saved)} onAssign={() => setAssignOpen(true)} />
              )}
              {tab === 'survey' && <SurveyTab r={r} update={update} notify={toast} />}
              {tab === 'pricing' && <PricingTab r={r} update={update} notify={toast} />}
              {tab === 'approvals' && <ApprovalsTab r={r} update={update} notify={toast} />}
              {tab === 'po' && <PoTab r={r} update={update} notify={toast} />}
              {tab === 'workorder' && <WorkOrderTab r={r} contract={contract} update={update} notify={toast} />}
              {tab === 'invoice' && <InvoiceTab r={r} contract={contract} update={update} notify={toast} />}
            </section>

            <RequestSide r={r} contract={contract} onAction={runAction} onGoTab={goTab} />
          </div>
        ) : (
          <div className={s.relatedGrid}>
            <RequestRelated r={r} contract={contract} audit={audit} onGoTab={goTab} onAddNote={(text) => { logActivity(r.id, 'Note', text); notify('Note added'); }} />
          </div>
        )}
      </div>

      <LogActivityDrawer r={r} open={logOpen} onOpenChange={setLogOpen} onAttachOutlook={() => setEmailOpen(true)} onOpenRequest={(id) => onOpen(id)} />
      <AssignDialog
        title="Assign site supervisor"
        people={SITE_SUPERVISORS}
        open={assignOpen}
        onOpenChange={setAssignOpen}
        current={r.supervisor}
        onAssign={(supervisor) => {
          update({ supervisor, assignedOn: new Date().toISOString() }, `Owner changed to site supervisor ${supervisor}.`);
          setAssignOpen(false);
          notify('Supervisor assigned', supervisor);
        }}
      />
      <UnsavedDialog
        open={!!pendingLeave}
        onCancel={() => setPendingLeave(null)}
        onDiscard={() => { const next = pendingLeave; setPendingLeave(null); setDraft(saved); next?.(); }}
        onSave={() => { const next = pendingLeave; setPendingLeave(null); if (save()) next?.(); }}
      />
      <OutlookEmailDialog
        deal={{ id: r.id, company: r.client, contactName: r.requestedBy.split(' · ')[0], contactEmail: '', stage: EMAIL_STAGE(r) }}
        thread={thread}
        open={emailOpen}
        onOpenChange={setEmailOpen}
        onAttach={(subject) => {
          logActivity(r.id, 'Outlook Email', `Email thread "${subject}" attached from Outlook (3 messages).`);
          setEmailOpen(false);
          notify('Email attached to request', subject, { media: <Mail style={{ color: '#0F6CBD' }} /> });
        }}
      />
      <SharePointDialog
        deal={{ company: r.client }}
        open={spOpen}
        onOpenChange={setSpOpen}
        onShareFile={(file) => {
          logActivity(r.id, 'SharePoint Doc', `${file.name} linked from SharePoint folder "Variable WO/${r.ref}".`);
          notify('Document logged to audit trail', file.name, { media: <FolderOpen style={{ color: '#038387' }} /> });
        }}
      />
    </>
  );
}
