import {
  Avatar,
  Button,
  Caption1,
  Link,
  MessageBar,
  MessageBarBody,
  ProgressBar,
  Tab,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  TabList,
  ToolbarButton,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { RotateCw, Calculator, Check, ChevronLeft, ChevronRight, FolderOpen, HardHat, Inbox, Lock, Mail, MessagesSquare, ReceiptText, Wrench } from 'lucide-react';
import type { ReactElement } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CURRENT_USER } from '../../data/mockM365Data';
import { useNotify } from '../../lib/toast';
import { gate, gateComplete, stagePatch, isClosed, runReminder, stageIndex, type NextAction, type TabKey } from '../../lib/vr';
import { avatarTone, clientInitials, personInitial } from '../../lib/avatar';
import { useCrm } from '../../state/CrmContext';
import { VR_STAGES, type DealStage, type EmailThread, type VRStage, type VariableRequest } from '../../types/crm';
import { CommandBar } from '../CommandBar';
import { gateSim, type SimResult } from '../../lib/simulate';
import { UnsavedDialog } from '../forms/FormParts';
import { OutlookEmailDialog } from '../OutlookEmailDialog';
import { SharePointDialog } from '../SharePointDialog';
import { Chip, Mono } from '../ui';
import { LogActivityDrawer } from './LogActivityDrawer';
import { RequestRelated, RequestSide } from './RequestPanel';
import {
  DetailsTab,
  PricingTab,
  SurveyTab,
  toDetailsDraft,
  type DetailsDraft,
  type Update,
} from './RequestTabs';
import { PoTab } from './PoJobCode';
import { LeadCopilot } from './LeadCopilot';
import { VariaIcon } from './VariaIcon';
import { ds } from '../../design/colors';
import { HEADING_FONT } from '../../design/type';

/** Tab opened by default when a lead moves into each stage. */
const STAGE_TAB: Record<VRStage, TabKey> = {
  New: 'details', 'Survey & Qualify': 'survey', 'Pricing & Quotation': 'pricing',
  'PO & Job Code': 'po',
};
/** Icon and one-line summary of each stage, shown on the stage track. */
const STAGE_META: Record<VRStage, { icon: ReactElement; hint: string }> = {
  New: { icon: <Inbox size={17} />, hint: 'Request and lead' },
  'Survey & Qualify': { icon: <HardHat size={17} />, hint: 'Photos, findings, report' },
  'Pricing & Quotation': { icon: <Calculator size={17} />, hint: 'Price, approve, send' },
  'PO & Job Code': { icon: <ReceiptText size={17} />, hint: 'Client PO, Finance check' },
};
/** Stage at which each tab first appears; tabs for later stages stay hidden. */
const TAB_FROM: Partial<Record<TabKey, VRStage>> = {
  details: 'New', survey: 'Survey & Qualify', pricing: 'Pricing & Quotation', po: 'PO & Job Code',
};

const useStyles = makeStyles({
  // Floating "Ask Varia" button that opens Varia, the Variable Work Order Copilot, for this lead
  fabWrap: {
    position: 'fixed', right: '24px', bottom: '24px', zIndex: 30, display: 'flex', alignItems: 'center', gap: '12px',
    '@media (max-width: 600px)': { right: '16px' },
  },
  // Callout beside the button: shown briefly when a lead opens, and on hover or keyboard focus
  fabTip: {
    position: 'relative', padding: '9px 14px', borderRadius: '10px', backgroundColor: ds.neutral1000, color: ds.white,
    fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(24, 24, 27, 0.22)',
    opacity: 0, transform: 'translateX(6px)', pointerEvents: 'none',
    transitionProperty: 'opacity, transform', transitionDuration: '160ms',
    '::after': { content: '""', position: 'absolute', right: '-5px', top: '50%', width: '10px', height: '10px', marginTop: '-5px', backgroundColor: ds.neutral1000, transform: 'rotate(45deg)' },
    '@media (max-width: 600px)': { display: 'none' },
  },
  fabTipOn: { opacity: 1, transform: 'translateX(0)' },
  chatFab: {
    width: '60px', minWidth: '60px', height: '60px', padding: 0, borderRadius: '50%', border: 'none',
    backgroundColor: 'transparent', boxShadow: '0 8px 24px rgba(65, 2, 102, 0.45)',
    transitionProperty: 'transform, box-shadow', transitionDuration: '150ms',
    '& .fui-Button__icon': { width: '60px', height: '60px', fontSize: '60px' },
    ':hover': { backgroundColor: 'transparent', transform: 'scale(1.06)', boxShadow: '0 10px 28px rgba(65, 2, 102, 0.55)' },
    ':hover:active': { backgroundColor: 'transparent', transform: 'scale(0.97)' },
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '4px' },
  },
  stack: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL },
  // Sticky header: page-coloured backing so content never shows around the card while scrolling
  sticky: { position: 'sticky', top: 0, zIndex: 20, paddingTop: tokens.spacingVerticalL, backgroundColor: 'var(--page-bg)' },
  stuckCard: { boxShadow: tokens.shadow8 },
  headerStuck: { paddingTop: '10px', paddingBottom: '10px' },
  subTitle: { fontSize: '13px', lineHeight: '18px', color: ds.inkMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 },
  subTitleStuck: { display: 'none' },
  nameStuck: { fontSize: '16px', lineHeight: '22px' },
  hideStuck: { display: 'none' },
  card: { backgroundColor: tokens.colorNeutralBackground1, borderRadius: '12px', border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)' },
  // Header
  header: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalL, padding: '12px 20px', flexWrap: 'wrap' },
  clientAvatar: {
    width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '15px', fontWeight: tokens.fontWeightSemibold,
  },
  clientAvatarStuck: { width: '32px', height: '32px', fontSize: '12px' },
  identity: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flex: '1 1 0', minWidth: '280px' },
  idText: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 },
  nameRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flexWrap: 'nowrap', minWidth: 0, '@media (max-width: 900px)': { flexWrap: 'wrap' } },
  name: { fontFamily: HEADING_FONT, fontSize: '18px', lineHeight: '24px', fontWeight: tokens.fontWeightSemibold, color: ds.ink, margin: 0, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  badge: {
    flexShrink: 0, whiteSpace: 'nowrap',
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '999px',
    backgroundColor: ds.magenta50, color: ds.ink,
    fontSize: '11px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.06em', textTransform: 'uppercase',
  },
  chip: {
    flexShrink: 0, whiteSpace: 'nowrap',
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '8px',
    backgroundColor: tokens.colorBrandBackground2, color: tokens.colorNeutralForeground1, fontSize: '13px', fontWeight: tokens.fontWeightSemibold,
  },
  scope: { color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  facts: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', flexShrink: 0 },
  fact: { display: 'flex', flexDirection: 'column', gap: '1px', padding: '0 16px', borderLeft: `1px solid ${tokens.colorNeutralStroke2}`, ':first-child': { borderLeft: 'none' } },
  factValue: { fontWeight: tokens.fontWeightSemibold, fontSize: '13px', lineHeight: '18px', color: ds.ink },
  factLabel: { color: ds.inkMuted, fontSize: '12px', lineHeight: '16px' },
  owner: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS },
  topTabs: { padding: '0 12px', borderTop: `1px solid ${tokens.colorNeutralStroke2}`, '& .fui-Tab': { paddingTop: '8px', paddingBottom: '8px' }, '& .fui-Tab__content': { fontSize: '14px' } },
  // Layout
  layout: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: tokens.spacingHorizontalXL, alignItems: 'start',
    '@media (max-width: 1240px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  mainCard: { padding: '24px', display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, minWidth: 0 },
  // Stage track: one card per stage; the stage on screen is the raised card
  stepper: {
    display: 'grid', gridTemplateColumns: 'repeat(4, minmax(150px, 1fr))', gap: '6px', padding: '6px',
    borderRadius: '16px', backgroundColor: ds.neutral200, overflowX: 'auto',
  },
  step: {
    position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '10px', textAlign: 'left', minWidth: 0,
    padding: '12px 14px 14px', borderRadius: '11px', border: '1px solid transparent', backgroundColor: 'transparent',
    cursor: 'pointer', font: 'inherit', color: 'inherit', outline: 'none',
    transitionProperty: 'background-color, box-shadow', transitionDuration: '150ms',
    ':hover': { backgroundColor: 'rgba(255, 255, 255, 0.65)' },
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '-2px' },
  },
  stepViewing: {
    backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 2px rgba(24, 24, 27, 0.06), 0 6px 16px rgba(24, 24, 27, 0.07)',
    ':hover': { backgroundColor: ds.white },
  },
  stepLocked: { cursor: 'default', ':hover': { backgroundColor: 'transparent' } },
  stepTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' },
  dot: {
    width: '34px', height: '34px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxSizing: 'border-box',
    border: `1px solid ${ds.neutral400}`, backgroundColor: ds.white, color: ds.inkMuted,
  },
  dotDone: { border: `1px solid ${ds.green50}`, backgroundColor: ds.green50, color: ds.green800 },
  dotActive: { border: `1px solid ${ds.purple800}`, backgroundColor: ds.purple800, color: ds.white },
  stepState: {
    display: 'inline-flex', alignItems: 'center', gap: '4px', height: '20px', padding: '0 8px', borderRadius: '999px',
    fontSize: '11px', fontWeight: tokens.fontWeightSemibold, whiteSpace: 'nowrap', backgroundColor: ds.neutral300, color: ds.inkMuted,
  },
  stepStateDone: { backgroundColor: ds.green50, color: ds.green800 },
  stepStateActive: { backgroundColor: ds.purple100, color: ds.purple800 },
  stepText: { display: 'flex', flexDirection: 'column', gap: '1px', minWidth: 0 },
  stepNo: { fontSize: '10px', lineHeight: '14px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.inkMuted },
  stepLabel: { fontSize: '14px', lineHeight: '19px', fontWeight: tokens.fontWeightSemibold, color: ds.inkMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  stepLabelDone: { color: ds.ink },
  stepLabelActive: { color: ds.ink },
  stepHint: { fontSize: '12px', lineHeight: '16px', color: ds.inkMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  stepBar: { display: 'block', height: '3px', borderRadius: '999px', backgroundColor: ds.neutral300, overflow: 'hidden' },
  stepFill: { display: 'block', height: '100%', borderRadius: '999px', backgroundColor: ds.purple800, transitionProperty: 'width', transitionDuration: '250ms' },
  stepFillDone: { backgroundColor: ds.green600 },
  pop: { display: 'flex', flexDirection: 'column', gap: '4px', width: '470px', maxWidth: '90vw', padding: '12px 14px', borderRadius: '8px', '& .fui-ProgressBar': { backgroundColor: ds.neutral400 } },
  popSub: { fontSize: '12px', color: ds.inkMuted, marginBottom: '2px' },
  tip: { display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '280px', padding: '2px 0' },
  tipTitle: { fontSize: '13px', fontWeight: tokens.fontWeightSemibold },
  tipItem: { display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '12px', lineHeight: '16px', '& svg': { flexShrink: 0, marginTop: '1px' } },
  screenHead: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', paddingTop: '4px' },
  screenTitle: { fontFamily: HEADING_FONT, fontSize: '18px', fontWeight: tokens.fontWeightBold, color: ds.ink },
  screenNote: { fontSize: '12px', color: ds.green600, fontWeight: tokens.fontWeightSemibold },
  wizard: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', paddingTop: '16px', marginTop: '4px', borderTop: `1px solid ${ds.neutral400}` },
  wizRight: { display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  wizBtn: { height: '36px', borderRadius: '6px', fontSize: '15px', fontWeight: tokens.fontWeightSemibold },
  // Tabs + action row
  subTabs: {
    borderBottom: `1px solid ${ds.neutral400}`, overflowX: 'auto',
    '& .fui-Tab': { padding: '12px 16px' },
    '& .fui-Tab__content': { fontSize: '15px', fontWeight: tokens.fontWeightMedium, color: ds.neutral800 },
    '& .fui-Tab[aria-selected="true"] .fui-Tab__content': { color: ds.ink, fontWeight: tokens.fontWeightSemibold },
    '& .fui-Tab[aria-selected="true"]::after': { backgroundColor: ds.neutral1000, height: '3px' },
  },
  actionRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flexWrap: 'wrap' },
  actionTitle: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '16px', fontWeight: tokens.fontWeightMedium, color: ds.neutral800, flex: 1, minWidth: 0 },
  // Shared dark action button: compact, used for Log activity and Move to…
  logBtn: { height: '32px', minHeight: '32px', fontSize: '13px', fontWeight: tokens.fontWeightSemibold, padding: '0 14px', borderRadius: '6px' },
  darkBtn: {
    height: '36px', minWidth: 'auto', padding: '0 16px', borderRadius: '6px', fontSize: '15px', fontWeight: tokens.fontWeightSemibold,
    backgroundColor: ds.purple800, color: ds.white, border: 'none',
    ':hover': { backgroundColor: ds.purple1000, color: ds.white },
    ':hover:active': { backgroundColor: ds.purple1000, color: ds.white },
  },
  // Gate box
  gate: { backgroundColor: ds.neutral200, borderRadius: '8px', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '4px', '& .fui-ProgressBar': { backgroundColor: ds.neutral400 } },
  gateBar: { '& .fui-ProgressBar__bar': { backgroundColor: ds.green600 } },
  gateHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacingHorizontalM },
  gateTitle: { fontWeight: tokens.fontWeightSemibold, fontSize: '13px', color: ds.ink },
  gateCount: { fontWeight: tokens.fontWeightSemibold, fontSize: '12px', color: ds.neutral800, fontVariantNumeric: 'tabular-nums' },
  gateItem: { display: 'flex', alignItems: 'center', gap: '8px', minHeight: '24px' },
  simLink: { display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '1px 6px', border: 'none', borderRadius: '4px', backgroundColor: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontSize: '11px', color: ds.teal600, whiteSpace: 'nowrap', ':hover': { backgroundColor: ds.magenta50 } },
  box: {
    width: '14px', height: '14px', borderRadius: '4px', border: `1.5px solid ${ds.neutral400}`, backgroundColor: ds.white,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '10px',
  },
  boxDone: { backgroundColor: ds.neutral800, border: 'none', color: '#fff' },
  gateLabel: { flex: 1, fontSize: '13px', color: ds.ink },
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
    !r.quote.sentOn
      ? [`Please can your team look at the following at ${r.site}: ${r.title.toLowerCase()}. It is affecting operations and we would like a price this week.`, `Thank you. Our site supervisor ${r.supervisor} will survey and we will send a priced quote once approved internally.`, `Noted, thank you. Please copy our facilities team on the quote.`]
      : !r.po.number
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
  !r.quote.sentOn ? 'Qualified' : !r.po.number ? 'Proposal Sent' : 'Closed Won';

interface Props {
  requestId: string;
  initialTab?: TabKey;
  onClose: () => void;
  onOpen: (id: string, tab?: TabKey) => void;
  /** Cancel returns to the dashboard */
  onCancel: () => void;
}

export function RequestForm({ requestId, initialTab, onClose, onOpen, onCancel }: Props) {
  const s = useStyles();
  const { requests, activities, contracts, updateRequest, updateContract, logActivity } = useCrm();
  const notify = useNotify();
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [fabTip, setFabTip] = useState(true);
  // Introduce the Varia button for a few seconds each time a lead opens.
  useEffect(() => { setFabTip(true); const t = window.setTimeout(() => setFabTip(false), 4000); return () => window.clearTimeout(t); }, [requestId]);
  const r = requests.find((x) => x.id === requestId);

  // One stepper: the screen shown is a stage up to the current one. Users can go back to look, but not jump ahead.
  const startIdx = (tk?: TabKey) => {
    if (!r) return 0;
    const cur = stageIndex(r.stage);
    const f = tk ? TAB_FROM[tk] : undefined;
    return f ? Math.min(stageIndex(f), cur) : cur;
  };
  const [viewIdx, setViewIdx] = useState(() => startIdx(initialTab));
  const curIdx = r ? stageIndex(r.stage) : 0;
  const shownIdx = Math.min(viewIdx, curIdx);
  const shownStage = VR_STAGES[shownIdx];
  const tab: TabKey = STAGE_TAB[shownStage];
  const setTab = (tk: TabKey) => setViewIdx(startIdx(tk));
  const [draft, setDraft] = useState<DetailsDraft | null>(r ? toDetailsDraft(r) : null);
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
    setViewIdx(startIdx(initialTab));
    setView('main');
  }, [requestId, initialTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // When the lead moves on (Next, or the last approval sending the quote), show the new stage's screen.
  useEffect(() => { if (r) setViewIdx(stageIndex(r.stage)); }, [r?.stage]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const contract = contracts.find((c) => c.code === r.contract);
  const audit = activities.filter((a) => a.dealId === r.id).sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const save = () => {
    if (!dirty) return true;
    if (!draft.title.trim()) { notify('Cannot save', 'Scope title is required.', { intent: 'error' }); return false; }
    const { surveyor, ...fields } = draft;
    update({ ...fields, survey: { ...r.survey, surveyor } }, `Details updated: ${changed.join(', ')}.`);
    notify('Saved', r.ref);
    return true;
  };
  const applySim = (res: SimResult) => {
    const [head, ...rest] = res.logs;
    if (res.contract) updateContract(res.contract.code, res.contract.changes);
    update(res.patch, head);
    rest.forEach((l) => logActivity(r.id, l.type, l.summary, l.actor));
    notify(res.toast, res.body);
  };
  const guard = (next: () => void) => (dirty ? setPendingLeave(() => next) : next());

  const moveTo = (target: VRStage) => {
    const res = stagePatch(r, target);
    if (!res) return;
    if (dirty && !save()) return;
    update(res.patch, { summary: res.summary, type: res.type });
    setViewIdx(stageIndex(target));
    notify(`Moved to ${target}`, r.ref);
  };
  const advance = () => { if (g.next && gateComplete(r)) moveTo(g.next); };
  // New stage: one click saves any edits, records the confirmation and moves to the next stage.
  const confirmItem = r.stage === 'New' ? g.items.find((i) => i.id === 'confirm') : undefined;
  const confirmAndContinue = () => {
    if (!g.next) return;
    if (dirty && !save()) return;
    if (confirmItem && !confirmItem.done && confirmItem.action) {
      const a = confirmItem.action.run({ ...r, ...draft });
      update(a.patch, a.audit);
    }
    const res = stagePatch(r, g.next);
    if (!res) return;
    update(res.patch, { summary: res.summary, type: res.type });
    setViewIdx(stageIndex(g.next));
    notify(`Confirmed · moved to ${g.next}`, r.ref);
  };

  const runAction = (a: NextAction) => {
    if (a.kind === 'gate') { if (a.tab) setTab(a.tab); return; }
    if (a.kind === 'advance') { advance(); return; }
    if (a.kind === 'done') return;
    const res = runReminder(r, a.kind);
    if (!res) return;
    update(res.patch ?? {}, { summary: res.summary, type: res.type });
    notify(res.toast, r.ref, { media: res.type === 'Outlook Email' ? <Mail style={{ color: ds.teal600 }} /> : <MessagesSquare style={{ color: ds.purple600 }} /> });
  };

  const goTab = (t: TabKey) => { setView('main'); setTab(t); };
  const current = stageIndex(r.stage);

  return (
    <>
      <CommandBar onBack={() => guard(onClose)} shareLabel={`Request ${r.ref}`}>
        <ToolbarButton disabled={!dirty} onClick={save}>Save</ToolbarButton>
      </CommandBar>

      <div className={s.stack}>
        {/* Header: identity on the left, key facts on the right, Main / Related Records & Logs below */}
        <div ref={stickyRef} className={s.sticky}>
        <section className={mergeClasses(s.card, stuck && s.stuckCard)} aria-label="Request header">
          <div className={mergeClasses(s.header, stuck && s.headerStuck)}>
            <div className={s.identity}>
              <span className={mergeClasses(s.clientAvatar, stuck && s.clientAvatarStuck)} style={avatarTone(r.client)} aria-hidden>{clientInitials(r.client)}</span>
              <div className={s.idText}>
                <div className={s.nameRow}>
                  <h1 className={mergeClasses(s.name, stuck && s.nameStuck)} title={r.client}>{r.client}</h1>
                  <span className={s.badge} title={r.requestType}><Wrench size={13} />Variable WO</span>
                  {dirty && <Chip tone="warn" dot>Unsaved changes</Chip>}
                </div>
                {/* The work itself, under the client */}
                <span className={mergeClasses(s.subTitle, stuck && s.subTitleStuck)} title={r.title}>{r.title}</span>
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
                  <Avatar name={r.supervisor} initials={personInitial(r.supervisor)} size={stuck ? 28 : 36} color="colorful" badge={{ status: 'available', size: 'extra-small' }} />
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
            <Tab value="related">Log</Tab>
          </TabList>
        </section>
        </div>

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
                    <Popover key={st} openOnHover mouseLeaveDelay={300} withArrow positioning="below">
                      <PopoverTrigger disableButtonEnhancement>
                        <button
                          type="button"
                          className={mergeClasses(s.step, i === shownIdx && s.stepViewing, i > curIdx && s.stepLocked)}
                          aria-current={active ? 'step' : undefined}
                          aria-disabled={i > curIdx || undefined}
                          aria-label={`${i + 1}. ${st}${done ? ', done' : active ? ', current stage' : ', not started'}`}
                          onClick={() => { if (i <= curIdx) setViewIdx(i); }}
                        >
                          <span className={s.stepTop}>
                            <span className={mergeClasses(s.dot, done && s.dotDone, active && s.dotActive)}>{done ? <Check size={17} strokeWidth={3} /> : STAGE_META[st].icon}</span>
                            <span className={mergeClasses(s.stepState, done && s.stepStateDone, active && s.stepStateActive)}>
                              {done ? 'Done' : active ? 'In progress' : i === current + 1 ? 'Up next' : <><Lock size={10} />Locked</>}
                            </span>
                          </span>
                          <span className={s.stepText}>
                            <span className={s.stepNo}>Step {i + 1}</span>
                            <span className={mergeClasses(s.stepLabel, done && s.stepLabelDone, active && s.stepLabelActive)}>{st}</span>
                            <span className={s.stepHint}>{done ? 'Completed' : active ? `${doneCount} of ${g.items.length} check${g.items.length === 1 ? '' : 's'} done` : STAGE_META[st].hint}</span>
                          </span>
                          <span className={s.stepBar} aria-hidden>
                            <span className={mergeClasses(s.stepFill, done && s.stepFillDone)} style={{ width: done ? '100%' : active && g.items.length ? `${(doneCount / g.items.length) * 100}%` : '0%' }} />
                          </span>
                        </button>
                      </PopoverTrigger>
                      <PopoverSurface className={s.pop}>
                        {/* The stage's checklist: live, with actions and simulations, for the current stage */}
                        <div className={s.gateHead}>
                          <span className={s.gateTitle}>{i + 1}. {st}{active ? '' : done ? ' · done' : ' · not started'}</span>
                          {active && <span className={s.gateCount}>{doneCount} / {g.items.length}</span>}
                        </div>
                        {active && <span className={s.popSub}>{g.next ? `Complete to move to ${g.next}` : 'Complete to close the request'}</span>}
                        {active && <ProgressBar thickness="medium" className={s.gateBar} value={g.items.length ? doneCount / g.items.length : 1} />}
                        {(active ? g.items : items).map((it) => {
                          const ok = done || it.done;
                          const sim = active && !ok ? gateSim(r, contract, it.id) : null;
                          return (
                            <div key={it.id} className={s.gateItem}>
                              <span className={mergeClasses(s.box, ok && s.boxDone)} aria-hidden>{ok && <Check strokeWidth={3} />}</span>
                              <span className={mergeClasses(s.gateLabel, ok && s.gateLabelDone)}>{it.label}</span>
                              {active && !ok && it.action ? (
                                <Button size="small" onClick={() => { const a = it.action!.run(r); update(a.patch, a.audit); notify(it.action!.label === 'Create lead' ? 'Lead created in D365' : 'Confirmed', r.ref); }}>{it.action.label}</Button>
                              ) : null}
                              {sim && (
                                <button type="button" className={s.simLink} title="Simulate" onClick={() => applySim(sim.run())}>
                                  <RotateCw size={11} />Simulate: {sim.label}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </PopoverSurface>
                    </Popover>
                  );
                })}
              </nav>

              <div className={s.screenHead}>
                <span className={s.screenTitle}>{shownStage === 'New' ? 'Request details' : shownStage}</span>
                <Button className={mergeClasses(s.darkBtn, s.logBtn)} style={{ marginLeft: 'auto' }} size="small" onClick={() => setLogOpen(true)}>Log activity</Button>
              </div>

              {tab === 'details' && (
                <DetailsTab r={r} contract={contract} draft={draft} setDraft={setDraft} dirty={dirty} onSave={save} onDiscard={() => setDraft(saved)} />
              )}
              {tab === 'survey' && <SurveyTab r={r} update={update} notify={toast} />}
              {tab === 'pricing' && <PricingTab r={r} contract={contract} update={update} notify={toast} />}
              {tab === 'po' && <PoTab r={r} contract={contract} update={update} notify={toast} />}

              {/* Wizard controls: Cancel goes to the dashboard; Next moves on only when the checks are done */}
              <div className={s.wizard}>
                <Button className={s.wizBtn} onClick={() => guard(onCancel)}>Cancel</Button>
                <span className={s.wizRight}>
                  {shownIdx === curIdx && g.next && !confirmItem && doneCount < g.items.length && (
                    <Caption1 className={s.muted}>{g.items.length - doneCount} open item{g.items.length - doneCount === 1 ? '' : 's'} before {g.next}</Caption1>
                  )}
                  <Button className={s.wizBtn} icon={<ChevronLeft size={16} />} disabled={shownIdx === 0} onClick={() => setViewIdx(shownIdx - 1)}>Back</Button>
                  {shownIdx < curIdx ? (
                    <Button className={s.darkBtn} icon={<ChevronRight size={16} />} iconPosition="after" onClick={() => setViewIdx(shownIdx + 1)}>Next</Button>
                  ) : g.next && confirmItem ? (
                    <Button className={s.darkBtn} icon={<ChevronRight size={16} />} iconPosition="after" disabled={!draft.title.trim()} onClick={confirmAndContinue}>Confirm &amp; continue</Button>
                  ) : g.next ? (
                    <Button className={s.darkBtn} icon={<ChevronRight size={16} />} iconPosition="after" disabled={doneCount < g.items.length} onClick={advance}>Next: {g.next}</Button>
                  ) : (
                    <Button className={s.darkBtn} disabled={!isClosed(r)} onClick={() => guard(onCancel)}>{isClosed(r) ? 'Done · back to dashboard' : 'Waiting for the PO'}</Button>
                  )}
                </span>
              </div>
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
      {!copilotOpen && (
        <div className={s.fabWrap} onMouseEnter={() => setFabTip(true)} onMouseLeave={() => setFabTip(false)}>
          <span className={mergeClasses(s.fabTip, fabTip && s.fabTipOn)} aria-hidden>Ask Varia</span>
          <Button className={s.chatFab} icon={<VariaIcon size={60} variant="badge" />} aria-label="Ask Varia" onFocus={() => setFabTip(true)} onBlur={() => setFabTip(false)} onClick={() => { setFabTip(false); setCopilotOpen(true); }} />
        </div>
      )}
      <LeadCopilot key={r.id} r={r} contract={contract} activities={activities} open={copilotOpen} onClose={() => setCopilotOpen(false)} />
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
          notify('Email attached to request', subject, { media: <Mail style={{ color: ds.teal600 }} /> });
        }}
      />
      <SharePointDialog
        deal={{ company: r.client }}
        open={spOpen}
        onOpenChange={setSpOpen}
        onShareFile={(file) => {
          logActivity(r.id, 'SharePoint Doc', `${file.name} linked from SharePoint folder "Variable WO/${r.ref}".`);
          notify('Document logged to audit trail', file.name, { media: <FolderOpen style={{ color: ds.teal800 }} /> });
        }}
      />
    </>
  );
}
