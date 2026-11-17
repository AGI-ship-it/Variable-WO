import {
  Avatar,
  Field,
  Input,
  Link,
  MessageBar,
  MessageBarBody,
  Tab,
  TabList,
  ToolbarButton,
  ToolbarDivider,
} from '@fluentui/react-components';
import { FolderOpen, Mail, MessagesSquare, Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STAGE_PROBABILITY, TEAMS_CHANNEL } from '../../data/mockM365Data';
import { formatCurrency, formatDate, formatRelative } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import { useCrm } from '../../state/CrmContext';
import type { Deal, DealStage } from '../../types/crm';
import { CommandBar } from '../CommandBar';
import { StageBadge } from '../badges';
import { OutlookEmailDialog } from '../OutlookEmailDialog';
import { SharePointDialog } from '../SharePointDialog';
import {
  AssignDialog,
  BusinessProcessFlow,
  FormSection,
  RecordHeader,
  RelatedContacts,
  RelatedDocuments,
  TimelineCard,
  UnsavedDialog,
  useFormStyles,
  type BpfStage,
} from './FormParts';

type Draft = Pick<Deal, 'title' | 'company' | 'contactName' | 'contactEmail' | 'closeDate'> & { value: string };
const toDraft = (d: Deal): Draft => ({ title: d.title, company: d.company, contactName: d.contactName, contactEmail: d.contactEmail, closeDate: d.closeDate, value: String(d.value) });

/** Pipeline stage → business process flow stage index (Qualify, Develop, Propose, Close). */
const BPF_INDEX: Record<DealStage, number> = { 'New Lead': 0, Qualified: 1, 'Proposal Sent': 2, Negotiation: 3, 'Closed Won': 3 };
const NEXT_STAGE: Partial<Record<DealStage, DealStage>> = { 'New Lead': 'Qualified', Qualified: 'Proposal Sent', 'Proposal Sent': 'Negotiation', Negotiation: 'Closed Won' };

interface Props {
  dealId: string;
  onClose: () => void;
  onNewDeal: () => void;
}

export function OpportunityForm({ dealId, onClose, onNewDeal }: Props) {
  const s = useFormStyles();
  const { deals, activities, updateDeal, moveStage, logActivity } = useCrm();
  const notify = useNotify();
  const deal = deals.find((d) => d.id === dealId);

  const [tab, setTab] = useState<'summary' | 'details' | 'related'>('summary');
  const [draft, setDraft] = useState<Draft | null>(deal ? toDraft(deal) : null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [spOpen, setSpOpen] = useState(false);
  const [pendingLeave, setPendingLeave] = useState<null | (() => void)>(null);

  useEffect(() => { if (deal) setDraft(toDraft(deal)); setTab('summary'); }, [dealId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!deal || !draft) {
    return <MessageBar intent="warning"><MessageBarBody>This opportunity no longer exists. <Link onClick={onClose}>Back</Link></MessageBarBody></MessageBar>;
  }

  const won = deal.stage === 'Closed Won';
  const saved = toDraft(deal);
  const changed = (Object.keys(draft) as (keyof Draft)[]).filter((k) => draft[k] !== saved[k]);
  const dirty = changed.length > 0;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });
  const dealActs = activities.filter((a) => a.dealId === deal.id);

  const save = (): boolean => {
    if (!dirty) return true;
    const v = Math.round(Number(draft.value));
    if (!draft.title.trim() || !(v > 0)) { notify('Cannot save', 'Topic and a revenue greater than 0 are required.', { intent: 'error' }); return false; }
    const changes: Partial<Deal> = {};
    if (draft.title !== saved.title) changes.title = draft.title.trim();
    if (draft.company !== saved.company) changes.company = draft.company.trim();
    if (draft.contactName !== saved.contactName) changes.contactName = draft.contactName.trim();
    if (draft.contactEmail !== saved.contactEmail) changes.contactEmail = draft.contactEmail.trim();
    if (draft.closeDate !== saved.closeDate) changes.closeDate = draft.closeDate;
    if (v !== deal.value) changes.value = v;
    updateDeal(deal.id, changes);
    notify('Saved', deal.title);
    return true;
  };
  const guard = (next: () => void) => (dirty ? setPendingLeave(() => next) : next());

  const advance = () => {
    const next = NEXT_STAGE[deal.stage];
    if (!next) return;
    if (dirty && !save()) return;
    moveStage(deal.id, next);
    notify(next === 'Closed Won' ? 'Opportunity won 🎉' : 'Stage advanced', `${deal.title} moved to ${next}.`);
  };

  const stages: BpfStage[] = [
    { name: 'Qualify', steps: [{ label: 'Contact identified', done: !!deal.contactName }, { label: 'Account identified', done: !!deal.company }, { label: 'Estimated budget', done: deal.value > 0 }] },
    { name: 'Develop', steps: [
      { label: 'Customer need captured', done: dealActs.some((a) => a.type === 'Note' || a.type === 'Teams Call') },
      { label: 'Identify stakeholders', done: !!deal.contactEmail },
      { label: 'Est. close date set', done: !!deal.closeDate },
    ] },
    { name: 'Propose', steps: [
      { label: 'Proposal document shared', done: dealActs.some((a) => a.type === 'SharePoint Doc') },
      { label: 'Present to customer', done: dealActs.some((a) => a.type === 'Teams Call' || a.type === 'Outlook Email') },
    ] },
    { name: 'Close', steps: [{ label: 'Negotiation complete', done: deal.stage === 'Negotiation' || won }, { label: 'Final proposal accepted', done: won }] },
  ];
  const nextLabel = deal.stage === 'Negotiation' ? 'Close as Won' : `Next Stage (${NEXT_STAGE[deal.stage]})`;

  return (
    <>
      <CommandBar onBack={() => guard(onClose)} shareLabel={`Opportunity ${deal.title}`}>
        <ToolbarButton disabled={!dirty} onClick={save}>Save</ToolbarButton>
        <ToolbarButton onClick={() => { if (save()) onClose(); }}>Save &amp; Close</ToolbarButton>
        <ToolbarButton onClick={() => guard(onNewDeal)}>New</ToolbarButton>
        <ToolbarDivider />
        {!won && <ToolbarButton onClick={() => { if (dirty && !save()) return; moveStage(deal.id, 'Closed Won'); notify('Opportunity won 🎉', deal.title); }}>Close as Won</ToolbarButton>}
        <ToolbarButton onClick={() => setAssignOpen(true)}>Assign</ToolbarButton>
        <ToolbarDivider />
        <ToolbarButton onClick={() => setEmailOpen(true)}>Log Outlook Email</ToolbarButton>
        <ToolbarButton
         
          onClick={() => {
            logActivity(deal.id, 'Teams Message', `Posted deal update to ${TEAMS_CHANNEL}: "${deal.title}" is in ${deal.stage} at ${formatCurrency(deal.value)}, closing ${formatDate(deal.closeDate)}.`);
            notify(`Posted deal update to ${TEAMS_CHANNEL} in Microsoft Teams`, `${deal.company} · ${deal.title}`, { media: <MessagesSquare style={{ color: '#5B5FC7' }} /> });
          }}
        >
          Ping Sales Channel in Teams
        </ToolbarButton>
        <ToolbarButton onClick={() => setSpOpen(true)}>Open SharePoint Folder</ToolbarButton>
      </CommandBar>

      <div className={s.column}>
        <div className={s.card}>
          <RecordHeader
            icon={<Target />}
            color="#8764B8"
            entity="Opportunity · Opportunity"
            title={draft.title || deal.title}
            dirty={dirty}
            fields={[
              { label: 'Est. Revenue', value: formatCurrency(Number(draft.value) || 0) },
              { label: 'Est. Close Date', value: formatDate(draft.closeDate) },
              { label: 'Pipeline Phase', value: <StageBadge stage={deal.stage} /> },
              { label: 'Owner', value: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Avatar size={20} name={deal.owner} color="colorful" />{deal.owner}</span> },
            ]}
          />
          <BusinessProcessFlow
            processName="Opportunity Sales Process"
            stages={stages}
            activeIndex={BPF_INDEX[deal.stage]}
            finished={won}
            activeSince={deal.lastActivity}
            onNext={won ? undefined : advance}
            nextLabel={nextLabel}
          />
          <TabList className={s.tabs} selectedValue={tab} onTabSelect={(_, d) => setTab(d.value as typeof tab)}>
            <Tab value="summary">Summary</Tab>
            <Tab value="details">Details</Tab>
            <Tab value="related">Related</Tab>
          </TabList>
        </div>

        {won && <MessageBar intent="success"><MessageBarBody>This opportunity is Closed Won and read-only.</MessageBarBody></MessageBar>}

        {tab === 'summary' && (
          <div className={s.summary}>
            <div className={s.column}>
              <FormSection title="Opportunity information">
                <Field label="Topic" required orientation="horizontal"><Input value={draft.title} disabled={won} onChange={(_, d) => set('title', d.value)} /></Field>
                <Field label="Account" orientation="horizontal"><Input value={draft.company} disabled={won} onChange={(_, d) => set('company', d.value)} /></Field>
                <Field label="Contact" orientation="horizontal"><Input value={draft.contactName} disabled={won} onChange={(_, d) => set('contactName', d.value)} /></Field>
                <Field label="Contact email" orientation="horizontal"><Input value={draft.contactEmail} disabled={won} contentBefore={<Mail />} onChange={(_, d) => set('contactEmail', d.value)} /></Field>
              </FormSection>
              <FormSection title="Forecast">
                <Field label="Est. revenue" required orientation="horizontal"><Input type="number" contentBefore="$" value={draft.value} disabled={won} onChange={(_, d) => set('value', d.value)} /></Field>
                <Field label="Est. close date" orientation="horizontal"><Input type="date" value={draft.closeDate} disabled={won} onChange={(_, d) => set('closeDate', d.value)} /></Field>
                <Field label="Probability" orientation="horizontal"><Input value={`${Math.round(STAGE_PROBABILITY[deal.stage] * 100)}%`} readOnly /></Field>
                <Field label="Weighted revenue" orientation="horizontal"><Input value={formatCurrency(deal.value * STAGE_PROBABILITY[deal.stage])} readOnly /></Field>
              </FormSection>
            </div>
            <TimelineCard recordId={deal.id} />
          </div>
        )}

        {tab === 'details' && (
          <div className={s.summary}>
            <FormSection title="Record information">
              <Field label="Owner" orientation="horizontal"><Input value={deal.owner} readOnly /></Field>
              <Field label="Pipeline phase" orientation="horizontal"><Input value={deal.stage} readOnly /></Field>
              <Field label="Status" orientation="horizontal"><Input value={won ? 'Won' : 'Open'} readOnly /></Field>
              <Field label="Last activity" orientation="horizontal"><Input value={formatRelative(deal.lastActivity)} readOnly /></Field>
            </FormSection>
          </div>
        )}

        {tab === 'related' && (
          <div className={s.summary}>
            <div className={s.column}>
              <RelatedContacts company={deal.company} />
            </div>
            <RelatedDocuments recordId={deal.id} company={deal.company} />
          </div>
        )}
      </div>

      <AssignDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        current={deal.owner}
        onAssign={(owner) => { updateDeal(deal.id, { owner }); setAssignOpen(false); notify('Record assigned', `${deal.title} is now owned by ${owner}.`); }}
      />
      <UnsavedDialog
        open={!!pendingLeave}
        onCancel={() => setPendingLeave(null)}
        onDiscard={() => { const next = pendingLeave; setPendingLeave(null); setDraft(saved); next?.(); }}
        onSave={() => { const next = pendingLeave; setPendingLeave(null); if (save()) next?.(); }}
      />
      <OutlookEmailDialog
        deal={deal}
        open={emailOpen}
        onOpenChange={setEmailOpen}
        onAttach={(subject) => {
          logActivity(deal.id, 'Outlook Email', `Email thread "${subject}" attached from Outlook (3 messages with ${deal.contactName}).`);
          setEmailOpen(false);
          notify('Email attached to deal', subject, { media: <Mail style={{ color: '#0F6CBD' }} /> });
        }}
      />
      <SharePointDialog
        deal={deal}
        open={spOpen}
        onOpenChange={setSpOpen}
        onShareFile={(file) => {
          logActivity(deal.id, 'SharePoint Doc', `${file.name} linked from SharePoint folder "Deals/${deal.company}".`);
          notify('Document logged to timeline', file.name, { media: <FolderOpen style={{ color: '#038387' }} /> });
        }}
      />
    </>
  );
}
