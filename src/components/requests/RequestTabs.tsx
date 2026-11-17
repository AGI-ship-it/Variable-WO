import {
  Avatar,
  Button,
  Caption1,
  Checkbox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Dropdown,
  Field,
  Input,
  MessageBar,
  MessageBarBody,
  Option,
  ProgressBar,
  Slider,
  Text,
  Textarea,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { CalendarClock, Camera, CircleCheck, Circle, CircleExclamationPoint, FileText, Hammer, MessagesSquare, ReceiptText, ShieldCheck, Trash } from 'lucide-react';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { CURRENT_USER, MARGIN_FLOOR, PEOPLE, PRICE_BOOK, SITE_SUPERVISORS } from '../../data/mockM365Data';
import { formatAED, formatDate } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import {
  G2_THRESHOLD,
  VAT_RATE,
  daysFromToday,
  followUpEscalated,
  followUpOn,
  g3,
  ids,
  lineCost,
  lineMargin,
  linePrice,
  marginOk,
  needsG2,
  poMatches,
  quoteExpired,
  quoteExpiry,
  quoteReminderOn,
  requestCost,
  requestMargin,
  requestValue,
  runReminder,
  stageIndex,
  unitPrice,
} from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { ActivityType, Approval, Contract, PriceCategory, PricingLine, VRChannel, VRRequestType, VariableRequest } from '../../types/crm';
import { Chip, Mono } from '../ui';

export type Update = (changes: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType }) => void;
export type Notify = (title: string, body?: string) => void;

export const useTabStyles = makeStyles({
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`, '@media (max-width: 700px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`, '@media (max-width: 800px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  full: { gridColumn: '1 / -1' },
  actions: { display: 'flex', gap: tokens.spacingHorizontalS, flexWrap: 'wrap', alignItems: 'center', marginTop: tokens.spacingVerticalM },
  muted: { color: tokens.colorNeutralForeground3 },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, fontWeight: tokens.fontWeightSemibold, margin: `${tokens.spacingVerticalXL} 0 ${tokens.spacingVerticalS}` },
  firstTitle: { marginTop: 0 },
  tiles: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: tokens.spacingHorizontalM, marginBottom: tokens.spacingVerticalL, '@media (max-width: 800px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
  tile: { border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: tokens.borderRadiusLarge, padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`, display: 'flex', flexDirection: 'column', gap: '2px' },
  tileValue: { fontSize: tokens.fontSizeBase500, fontWeight: tokens.fontWeightSemibold, lineHeight: tokens.lineHeightBase500 },
  tableWrap: { overflowX: 'auto' },
  num: { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  catRow: { backgroundColor: tokens.colorNeutralBackground3, fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase200, textTransform: 'uppercase', letterSpacing: '0.05em' },
  foot: { fontWeight: tokens.fontWeightSemibold },
  ref: { display: 'block', fontSize: '12px', color: tokens.colorNeutralForeground3 },
  qty: { width: '76px' },
  addBox: { border: `1px dashed ${tokens.colorNeutralStroke1}`, borderRadius: tokens.borderRadiusLarge, padding: tokens.spacingHorizontalM, marginTop: tokens.spacingVerticalM },
  addRow: { display: 'flex', gap: tokens.spacingHorizontalS, alignItems: 'end', flexWrap: 'wrap' },
  checks: { display: 'flex', flexDirection: 'column', gap: '6px' },
  check: { display: 'flex', gap: tokens.spacingHorizontalS, alignItems: 'flex-start' },
  ok: { color: tokens.colorStatusSuccessForeground1, fontSize: '16px', display: 'inline-flex', marginTop: '2px', flexShrink: 0 },
  warn: { color: tokens.colorStatusWarningForeground1, fontSize: '16px', display: 'inline-flex', marginTop: '2px', flexShrink: 0 },
  wait: { color: tokens.colorNeutralForeground4, fontSize: '16px', display: 'inline-flex', marginTop: '2px', flexShrink: 0 },
  kv: { display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: `6px ${tokens.spacingHorizontalL}`, alignItems: 'baseline' },
  chain: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS },
  appr: { display: 'grid', gridTemplateColumns: '36px 1fr auto', gap: tokens.spacingHorizontalM, alignItems: 'center', border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: tokens.borderRadiusLarge, padding: tokens.spacingHorizontalM },
  apprText: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 },
  apprActs: { display: 'flex', gap: tokens.spacingHorizontalXS, flexWrap: 'wrap', justifyContent: 'flex-end' },
  gate: {
    display: 'inline-flex', alignItems: 'center', fontSize: '11px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.04em', padding: '1px 7px',
    borderRadius: '4px', color: '#fff', backgroundColor: tokens.colorBrandBackground, marginRight: '6px',
  },
  gateOff: { backgroundColor: tokens.colorNeutralBackground5, color: tokens.colorNeutralForeground3 },
  gateOk: { backgroundColor: tokens.colorStatusSuccessBackground3 },
  timeline: { display: 'flex', gap: '2px', margin: `${tokens.spacingVerticalS} 0 4px` },
  tick: { flex: 1, height: '6px', backgroundColor: tokens.colorNeutralBackground5, borderRadius: '1px' },
  tickOn: { backgroundColor: tokens.colorBrandBackground },
  tickRem: { backgroundColor: tokens.colorStatusWarningBorderActive },
  tlLabels: { display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: tokens.colorNeutralForeground3 },
  file: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: tokens.borderRadiusMedium, backgroundColor: tokens.colorNeutralBackground3, fontSize: tokens.fontSizeBase200 },
  seg: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  progressRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM },
  cols: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: tokens.spacingHorizontalXL, '@media (max-width: 800px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
});

/** Pricing view: cards, mono figures and grouped lines (follows the AGFS pricing view reference). */
const usePricingStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: '14px' },
  // Same look as the dashboard's Request flow panel
  kpiPanel: { backgroundColor: tokens.colorNeutralBackground2, borderRadius: '16px', padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: '14px' },
  kpiHead: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  kpiTitle: { fontSize: '13px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.08em', textTransform: 'uppercase' },
  kpiSub: { fontSize: '13px', color: tokens.colorNeutralForeground3 },
  tiles: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px', '@media (max-width: 900px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
  tile: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', textAlign: 'center', minWidth: 0,
    padding: '14px 12px', borderRadius: '14px', border: `1px solid ${tokens.colorNeutralStroke3}`, backgroundColor: tokens.colorNeutralBackground1,
  },
  tileBad: { backgroundColor: tokens.colorStatusDangerBackground1, border: `1px solid ${tokens.colorStatusDangerBorder1}` },
  tileLabel: { fontSize: '11px', lineHeight: '14px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.colorNeutralForeground2, whiteSpace: 'nowrap' },
  tileValue: { fontSize: '20px', lineHeight: '28px', fontWeight: tokens.fontWeightBold, color: tokens.colorNeutralForeground1, whiteSpace: 'nowrap' },
  tileNote: { fontSize: '12px', lineHeight: '16px', color: tokens.colorNeutralForeground2 },
  gates: { display: 'inline-flex', alignItems: 'center', height: '28px' },
  card: { padding: '16px', borderRadius: '10px', border: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: tokens.colorNeutralBackground1, minWidth: 0 },
  eyebrow: { fontSize: '12px', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: tokens.fontWeightSemibold, color: tokens.colorStatusDangerForeground1, marginBottom: '8px' },
  intro: { margin: '0 0 12px', fontSize: '13px', lineHeight: '19px', color: tokens.colorNeutralForeground2 },
  table: { width: '100%', minWidth: '700px', borderCollapse: 'collapse', tableLayout: 'fixed' },
  th: {
    fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2, textAlign: 'left', padding: '8px 5px', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, verticalAlign: 'bottom',
  },
  r: { textAlign: 'right' },
  cat: {
    backgroundColor: tokens.colorNeutralBackground3, fontSize: '12px', letterSpacing: '0.06em', textTransform: 'uppercase',
    fontWeight: tokens.fontWeightBold, color: tokens.colorNeutralForeground2, padding: '8px',
  },
  td: { padding: '10px 5px', fontSize: '13px', verticalAlign: 'top', borderBottom: `1px solid ${tokens.colorNeutralStroke3}`, color: tokens.colorNeutralForeground1 },
  // Numbers use the app font with tabular figures so columns still line up
  mono: { fontSize: '12px', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  desc: { display: 'block', lineHeight: '18px' },
  ref: { display: 'block', fontSize: '11px', lineHeight: '18px', color: tokens.colorNeutralForeground3, marginTop: '3px' },
  src: { display: 'inline-block', padding: '0 6px', borderRadius: '4px', fontSize: '10px', lineHeight: '16px', fontWeight: tokens.fontWeightSemibold, whiteSpace: 'nowrap' },
  sor: { backgroundColor: tokens.colorPaletteLavenderBackground2, color: tokens.colorPaletteLavenderForeground2 },
  im: { backgroundColor: tokens.colorNeutralBackground3, color: tokens.colorNeutralForeground2 },
  ven: { backgroundColor: tokens.colorStatusSuccessBackground1, color: tokens.colorStatusSuccessForeground1 },
  qtyCell: { display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' },
  qty: { width: '48px', minWidth: 0, '& input': { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } },
  unit: { fontSize: '12px', color: tokens.colorNeutralForeground2, minWidth: '22px', textAlign: 'left' },
  tf: { padding: '9px 5px', fontSize: '13px' },
  totalRow: { borderTop: `1px solid ${tokens.colorNeutralStroke2}` },
  strong: { fontWeight: tokens.fontWeightSemibold },
  cols: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px', '@media (max-width: 800px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  terms: { display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 24px', alignItems: 'center', fontSize: '13px' },
  termKey: { color: tokens.colorNeutralForeground2 },
  note: {
    marginTop: '12px', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', lineHeight: '17px',
    backgroundColor: tokens.colorPaletteLavenderBackground2, color: tokens.colorNeutralForeground1, border: `1px solid ${tokens.colorPaletteLavenderBorderActive}`,
  },
  submitBar: { display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' },
  submitNote: { fontSize: '13px', color: tokens.colorNeutralForeground2 },
});

/** Contract summary on the Details tab: name and status, job codes, variation budget. */
function ContractCard({ contract: c }: { contract: Contract }) {
  const s = useContractStyles();
  const active = new Date(c.end) >= new Date();
  const used = c.varBudget ? Math.min(1, c.varUsed / c.varBudget) : 0;
  const left = c.varBudget - c.varUsed;
  return (
    <div className={s.card}>
      <div className={s.head}>
        <div className={s.titleCol}>
          <span className={s.name}>{c.name}</span>
          <Mono className={s.code}>{c.code}</Mono>
        </div>
        <Chip tone={active ? 'good' : 'bad'} dot>{active ? `Active to ${formatDate(c.end)}` : `Ended ${formatDate(c.end)}`}</Chip>
      </div>
      <div className={s.grid}>
        <div className={s.cell}>
          <span className={s.label}>Parent job code</span>
          <Mono className={s.value}>{c.parentJob}</Mono>
        </div>
        <div className={s.cell}>
          <span className={s.label}>Variation job code</span>
          {c.varExists ? <Mono className={s.value}>{c.varJob}</Mono> : <span className={s.none}>None yet · created at G3</span>}
        </div>
        <div className={s.cell}>
          <span className={s.label}>Variation budget</span>
          {c.varExists && c.varBudget ? (
            <>
              <span className={s.value}>{formatAED(c.varUsed)} <span className={s.of}>of {formatAED(c.varBudget)}</span></span>
              <span className={s.bar} aria-hidden><span className={s.fill} style={{ width: `${used * 100}%`, backgroundColor: used > 0.85 ? tokens.colorStatusDangerForeground1 : used > 0.6 ? tokens.colorStatusWarningForeground1 : tokens.colorStatusSuccessForeground1 }} /></span>
              <span className={s.of}>{formatAED(left)} left</span>
            </>
          ) : <span className={s.none}>Not set</span>}
        </div>
      </div>
    </div>
  );
}

const useContractStyles = makeStyles({
  card: { border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: '12px', overflow: 'hidden' },
  head: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', padding: '12px 16px', borderBottom: `1px solid ${tokens.colorNeutralStroke3}` },
  titleCol: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 },
  name: { fontSize: '14px', fontWeight: tokens.fontWeightSemibold },
  code: { color: tokens.colorNeutralForeground3 },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', backgroundColor: tokens.colorNeutralBackground2,
    '@media (max-width: 700px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  cell: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px 16px', minWidth: 0, borderRight: `1px solid ${tokens.colorNeutralStroke3}`, ':last-child': { borderRight: 'none' } },
  label: { fontSize: '11px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.colorNeutralForeground3 },
  value: { fontSize: '13px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1 },
  of: { fontSize: '12px', fontWeight: tokens.fontWeightRegular, color: tokens.colorNeutralForeground3 },
  none: { fontSize: '13px', color: tokens.colorNeutralForeground3 },
  bar: { display: 'block', height: '4px', borderRadius: '2px', backgroundColor: tokens.colorNeutralBackground5, overflow: 'hidden', marginTop: '2px' },
  fill: { display: 'block', height: '100%', borderRadius: '2px' },
});

const SRC_LABEL = { sor: 'Schedule of rates', im: 'Item master', ven: 'Vendor quote' } as const;
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

function SectionTitle({ icon, children, first }: { icon: ReactNode; children: ReactNode; first?: boolean }) {
  const s = useTabStyles();
  return <div className={mergeClasses(s.sectionTitle, first && s.firstTitle)}>{icon}{children}</div>;
}

export function Check2({ state, children }: { state: 'ok' | 'warn' | 'wait'; children: ReactNode }) {
  const s = useTabStyles();
  return (
    <div className={s.check}>
      <span className={state === 'ok' ? s.ok : state === 'warn' ? s.warn : s.wait}>{state === 'ok' ? <CircleCheck /> : state === 'warn' ? <CircleExclamationPoint /> : <Circle />}</span>
      <Text size={300}>{children}</Text>
    </div>
  );
}

export function GateTag({ g, state = 'on' }: { g: string; state?: 'on' | 'off' | 'ok' }) {
  const s = useTabStyles();
  return <span className={mergeClasses(s.gate, state === 'off' && s.gateOff, state === 'ok' && s.gateOk)}>{g}</span>;
}

function KV({ rows }: { rows: [string, ReactNode][] }) {
  const s = useTabStyles();
  return (
    <div className={s.kv}>
      {rows.map(([k, v]) => (
        <span key={k} style={{ display: 'contents' }}>
          <Caption1 className={s.muted}>{k}</Caption1>
          <Text size={300}>{v}</Text>
        </span>
      ))}
    </div>
  );
}

// ── Details ───────────────────────────────────────────────────────────────────
export type DetailsDraft = Pick<VariableRequest, 'title' | 'description' | 'site' | 'location' | 'contract' | 'channel' | 'requestType' | 'requestedBy' | 'neededBy'>;
export const toDetailsDraft = (r: VariableRequest): DetailsDraft => ({
  title: r.title, description: r.description, site: r.site, location: r.location, contract: r.contract, channel: r.channel,
  requestType: r.requestType, requestedBy: r.requestedBy, neededBy: r.neededBy,
});

export function DetailsTab({ r, contract, draft, setDraft, dirty, onSave, onDiscard, onAssign }: {
  r: VariableRequest; contract?: Contract; draft: DetailsDraft; setDraft: (d: DetailsDraft) => void; dirty: boolean; onSave: () => void; onDiscard: () => void; onAssign: () => void;
}) {
  const s = useTabStyles();
  const { contracts } = useCrm();
  const set = <K extends keyof DetailsDraft>(k: K, v: DetailsDraft[K]) => setDraft({ ...draft, [k]: v });
  const clientContracts = contracts.filter((c) => c.client === r.client);
  return (
    <>
      <div className={s.grid}>
        <Field className={s.full} label="Scope" required><Input value={draft.title} onChange={(_, d) => set('title', d.value)} /></Field>
        <Field className={s.full} label="What the requester asked for" required>
          <Textarea value={draft.description} rows={3} resize="vertical" onChange={(_, d) => set('description', d.value)} />
        </Field>
        <Field label="Client account"><Input value={`${r.client} · ${contract?.clientCode ?? ''}`} readOnly /></Field>
        <Field label="Contract">
          <Dropdown
            value={draft.contract}
            selectedOptions={[draft.contract]}
            onOptionSelect={(_, d) => {
              const c = contracts.find((x) => x.code === d.optionValue);
              if (c) setDraft({ ...draft, contract: c.code, site: c.site });
            }}
          >
            {clientContracts.map((c) => <Option key={c.code} value={c.code} text={c.code}>{c.code} · {c.name}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Site"><Input value={draft.site} readOnly /></Field>
        <Field label="Location on site"><Input value={draft.location ?? ''} placeholder="e.g. roof, Block B" onChange={(_, d) => set('location', d.value)} /></Field>
        <Field label="Channel">
          <Dropdown value={draft.channel === 'Site app' ? 'Site team app' : 'Client request form'} selectedOptions={[draft.channel]} onOptionSelect={(_, d) => set('channel', d.optionValue as VRChannel)}>
            <Option value="Client form" text="Client request form">Client request form</Option>
            <Option value="Site app" text="Site team app">Site team app</Option>
          </Dropdown>
        </Field>
        <Field label="Request type" hint={draft.requestType === 'Full project' ? 'AC or MEP work, usually above AED 100,000 and needs G2.' : 'Usually small; G1 only.'}>
          <Dropdown value={draft.requestType} selectedOptions={[draft.requestType]} onOptionSelect={(_, d) => set('requestType', d.optionValue as VRRequestType)}>
            <Option value="Additional service">Additional service</Option>
            <Option value="Full project">Full project (AC, MEP)</Option>
          </Dropdown>
        </Field>
        <Field label="Raised by"><Input value={draft.requestedBy} onChange={(_, d) => set('requestedBy', d.value)} /></Field>
        <Field label="Needed by"><Input type="date" value={draft.neededBy?.slice(0, 10) ?? ''} onChange={(_, d) => set('neededBy', d.value || undefined)} /></Field>
        <Field label="Owner (site supervisor)">
          <Input value={r.supervisor} readOnly contentAfter={<Button size="small" appearance="transparent" onClick={onAssign}>Assign</Button>} />
        </Field>
        <Field label="D365 lead"><Input value={r.leadId ?? 'Not created yet'} readOnly /></Field>
      </div>
      {contract && (
        <>
          <SectionTitle icon={<FileText />}>Contract</SectionTitle>
          <ContractCard contract={contract} />
        </>
      )}
      {dirty && (
        <div className={s.actions}>
          <Button appearance="primary" onClick={onSave}>Save changes</Button>
          <Button onClick={onDiscard}>Discard</Button>
        </div>
      )}
    </>
  );
}

// ── Site survey ───────────────────────────────────────────────────────────────
export function SurveyTab({ r, update, notify }: { r: VariableRequest; update: Update; notify: Notify }) {
  const s = useTabStyles();
  const [v, setV] = useState(r.survey);
  useEffect(() => setV(r.survey), [r.id, r.survey]);
  const locked = r.survey.completed;
  const canRecord = !!v.surveyor && !!v.notes.trim();
  return (
    <>
      {locked ? (
        <MessageBar intent="success" style={{ marginBottom: 12 }}>
          <MessageBarBody>Survey recorded by {r.survey.surveyor} on {r.survey.date ? formatDate(r.survey.date) : '—'} with {r.survey.photos} photos.</MessageBarBody>
        </MessageBar>
      ) : r.survey.booked ? (
        <MessageBar intent="info" style={{ marginBottom: 12 }}><MessageBarBody>Survey booked for {formatDate(r.survey.booked)}.</MessageBarBody></MessageBar>
      ) : null}
      <Caption1 className={s.muted} style={{ display: 'block', marginBottom: 12 }}>The site survey is booked from the lead before pricing starts. Pricing uses the survey quantities.</Caption1>
      <div className={s.grid}>
        <Field label="Survey booked for"><Input type="date" disabled={locked} value={v.booked?.slice(0, 10) ?? ''} onChange={(_, d) => setV({ ...v, booked: d.value ? new Date(d.value).toISOString() : undefined })} /></Field>
        <Field label="Surveyor">
          <Dropdown disabled={locked} value={v.surveyor ?? ''} selectedOptions={v.surveyor ? [v.surveyor] : []} placeholder="Select surveyor" onOptionSelect={(_, d) => setV({ ...v, surveyor: d.optionValue })}>
            {SITE_SUPERVISORS.map((p) => <Option key={p.name} value={p.name}>{p.name}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Photos"><Input type="number" min={0} disabled={locked} contentBefore={<Camera />} value={String(v.photos)} onChange={(_, d) => setV({ ...v, photos: Math.max(0, Number(d.value) || 0) })} /></Field>
        <Field className={s.full} label="Findings and quantities"><Textarea rows={4} disabled={locked} value={v.notes} placeholder="Sizes, access, items not in the item master…" onChange={(_, d) => setV({ ...v, notes: d.value })} /></Field>
      </div>
      <div className={s.actions}>
        {!locked && (
          <>
            <Button
              disabled={!v.booked || v.booked === r.survey.booked}
             
              onClick={() => { update({ survey: { ...r.survey, booked: v.booked } }, `Site survey booked for ${formatDate(v.booked!)}.`); notify('Survey booked'); }}
            >
              Book survey
            </Button>
            <Button
              appearance="primary"
             
              disabled={!canRecord}
              onClick={() => {
                update({ survey: { ...v, completed: true, date: new Date().toISOString() } }, { summary: `${v.surveyor} recorded the site survey with ${v.photos} photos.`, type: 'SharePoint Doc' });
                notify('Site survey recorded');
              }}
            >
              Record the site survey
            </Button>
            {!canRecord && <Caption1 className={s.muted}>Add a surveyor and findings to record it.</Caption1>}
          </>
        )}
        {locked && stageIndex(r.stage) <= stageIndex('Consolidated') && (
          <Button onClick={() => update({ survey: { ...r.survey, completed: false } }, 'Site survey reopened.')}>Reopen survey</Button>
        )}
      </div>
    </>
  );
}

// ── Pricing view ──────────────────────────────────────────────────────────────
export function PricingTab({ r, update, notify }: { r: VariableRequest; update: Update; notify: Notify }) {
  const s = useTabStyles();
  const p = usePricingStyles();
  const [mode, setMode] = useState<'book' | 'ven'>('book');
  const [item, setItem] = useState('');
  const [qty, setQty] = useState('1');
  const [ven, setVen] = useState({ desc: '', cat: 'Equipment' as PriceCategory, unit: 'nr', cost: '', markup: '18', ref: '' });
  const [reason, setReason] = useState(r.pricing.belowFloorReason ?? '');
  useEffect(() => setReason(r.pricing.belowFloorReason ?? ''), [r.id, r.pricing.belowFloorReason]);

  const value = requestValue(r);
  const cost = requestCost(r);
  const margin = requestMargin(r);
  const gmOk = marginOk(r);
  const editable = stageIndex(r.stage) <= stageIndex('Priced') && !r.quote.number;
  const venCount = r.pricing.lines.filter((l) => l.src === 'ven').length;

  const setLines = (lines: PricingLine[], audit?: Parameters<Update>[1]) => update({ pricing: { ...r.pricing, lines } }, audit);
  const nextId = () => `L${Date.now().toString(36)}`;
  const addBook = () => {
    const b = PRICE_BOOK.find((p) => p.desc === item);
    const q = Number(qty);
    if (!b || !(q > 0)) return;
    setLines([...r.pricing.lines, { ...b, id: nextId(), qty: q }], `Line added from the ${SRC_LABEL[b.src].toLowerCase()}: ${b.desc} × ${q}.`);
    setItem(''); setQty('1');
  };
  const addVen = () => {
    const c = Number(ven.cost), q = Number(qty);
    if (!ven.desc.trim() || !(c > 0) || !(q > 0)) return;
    const line: PricingLine = { id: nextId(), src: 'ven', cat: ven.cat, desc: ven.desc.trim(), unit: ven.unit || 'nr', qty: q, cost: c, markup: (Number(ven.markup) || 0) / 100, ref: ven.ref.trim() ? `New item · ${ven.ref.trim()}` : 'New item · vendor quote attached' };
    setLines([...r.pricing.lines, line], { summary: `New item priced from a vendor quote: ${line.desc} at ${formatAED(c)} cost + ${ven.markup}% markup.`, type: 'SharePoint Doc' });
    setVen({ desc: '', cat: 'Equipment', unit: 'nr', cost: '', markup: '18', ref: '' }); setQty('1');
  };

  const cats = [...new Set(r.pricing.lines.map((l) => l.cat))];
  const submit = () => {
    const now = new Date().toISOString();
    const quote = ids(r).quote;
    update(
      {
        quote: { ...r.quote, number: quote, generatedOn: now },
        pricing: { ...r.pricing, submittedBy: PEOPLE.pricing.name, belowFloorReason: gmOk ? undefined : reason.trim() },
        approvals: {
          g1: { ...r.approvals.g1, status: 'Pending', requestedOn: now },
          g2: needsG2(r) ? { ...r.approvals.g2, status: 'Pending', requestedOn: now } : r.approvals.g2,
        },
      },
      { summary: `${PEOPLE.pricing.name} submitted quote ${quote} for approval at ${formatAED(value)} before VAT, margin ${pct(margin)}. ${needsG2(r) ? 'Above AED 100,000: G1, then G2.' : 'G1 only.'}`, type: 'Teams Message' },
    );
    notify('Quote generated and submitted for approval', quote);
  };

  const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const marginColor = (ok: boolean) => (ok ? tokens.colorStatusSuccessForeground1 : tokens.colorStatusDangerForeground1);
  const cols = editable ? 9 : 8;

  return (
    <div className={p.page}>
      {/* Summary tiles: grey group with white KPI cards, like the dashboard */}
      <section className={p.kpiPanel} aria-label="Pricing summary">
        <div className={p.kpiHead}>
          <span className={p.kpiTitle}>Pricing summary</span>
          <span className={p.kpiSub}>· Before VAT</span>
        </div>
        <div className={p.tiles}>
          <div className={p.tile}>
            <span className={p.tileLabel}>Cost</span>
            <span className={p.tileValue}>{formatAED(cost)}</span>
            <span className={p.tileNote}>{r.pricing.lines.length} line{r.pricing.lines.length === 1 ? '' : 's'}</span>
          </div>
          <div className={p.tile}>
            <span className={p.tileLabel}>Quote before VAT</span>
            <span className={p.tileValue}>{formatAED(value)}</span>
            <span className={p.tileNote}>{formatAED(value * (1 + VAT_RATE))} incl. VAT</span>
          </div>
          <div className={mergeClasses(p.tile, value > 0 && !gmOk && p.tileBad)}>
            <span className={p.tileLabel}>Margin</span>
            <span className={p.tileValue} style={{ color: value ? marginColor(gmOk) : undefined }}>{value ? pct(margin) : '—'}</span>
            <span className={p.tileNote}>Floor {MARGIN_FLOOR * 100}%</span>
          </div>
          <div className={p.tile}>
            <span className={p.tileLabel}>Approval route</span>
            <span className={p.gates}><GateTag g="◆ G1" /><GateTag g="◆ G2" state={needsG2(r) ? 'on' : 'off'} /></span>
            <span className={p.tileNote}>{needsG2(r) ? 'Above AED 100k: site manager, then BD or Commercial' : 'AED 100k or less: site manager only'}</span>
          </div>
        </div>
      </section>

      {/* Pricing lines */}
      <section className={p.card} aria-label="Pricing view">
        <div className={p.eyebrow}>
          Pricing view{r.quote.number ? <> · <Mono>{r.quote.number}</Mono></> : ''} · margin shown on every line
        </div>
        <p className={p.intro}>
          Prices come from the schedule of rates or the D365 item master. New items are priced from an attached vendor quote.{' '}
          {editable ? 'Change a quantity to see the margin and approval route update.' : 'Locked after the quote is generated.'}
        </p>
        <div className={s.tableWrap}>
          <table className={p.table} aria-label="Pricing lines">
            <colgroup>
              <col style={{ width: '23%' }} /><col style={{ width: 112 }} /><col style={{ width: editable ? 84 : 62 }} /><col /><col /><col /><col /><col style={{ width: 54 }} />
              {editable && <col style={{ width: 36 }} />}
            </colgroup>
            <thead>
              <tr>
                <th className={p.th}>Line</th>
                <th className={p.th}>Source</th>
                <th className={mergeClasses(p.th, p.r)}>Qty</th>
                <th className={mergeClasses(p.th, p.r)}>Unit cost</th>
                <th className={mergeClasses(p.th, p.r)}>Unit price</th>
                <th className={mergeClasses(p.th, p.r)}>Cost</th>
                <th className={mergeClasses(p.th, p.r)}>Price</th>
                <th className={mergeClasses(p.th, p.r)}>Margin</th>
                {editable && <th className={p.th}><span className="visually-hidden">Remove</span></th>}
              </tr>
            </thead>
            <tbody>
              {cats.map((cat) => (
                <Fragment key={cat}>
                  <tr><td className={p.cat} colSpan={cols}>{cat}</td></tr>
                  {r.pricing.lines.filter((l) => l.cat === cat).map((l) => {
                    const gm = lineMargin(l);
                    return (
                      <tr key={l.id}>
                        <td className={p.td}>
                          <span className={p.desc}>{l.desc}</span>
                          <span className={p.ref}>{l.ref}</span>
                        </td>
                        <td className={p.td}><span className={mergeClasses(p.src, p[l.src])}>{SRC_LABEL[l.src]}</span></td>
                        <td className={mergeClasses(p.td, p.r)}>
                          <span className={p.qtyCell}>
                            {editable ? (
                              <Input
                                className={p.qty}
                                size="small"
                                type="number"
                                min={0}
                                value={String(l.qty)}
                                aria-label={`Quantity: ${l.desc}`}
                                onChange={(_, d) => setLines(r.pricing.lines.map((x) => (x.id === l.id ? { ...x, qty: Math.max(0, Math.round(Number(d.value) || 0)) } : x)))}
                              />
                            ) : <span className={p.mono}>{l.qty}</span>}
                            <span className={p.unit}>{l.unit}</span>
                          </span>
                        </td>
                        <td className={mergeClasses(p.td, p.r, p.mono)}>{money(l.cost)}</td>
                        <td className={mergeClasses(p.td, p.r, p.mono)}>{money(unitPrice(l))}</td>
                        <td className={mergeClasses(p.td, p.r, p.mono)}>{money(lineCost(l))}</td>
                        <td className={mergeClasses(p.td, p.r, p.mono)}>{money(linePrice(l))}</td>
                        <td className={mergeClasses(p.td, p.r, p.mono)} style={{ color: marginColor(gm >= MARGIN_FLOOR), fontWeight: 600 }}>{pct(gm)}</td>
                        {editable && (
                          <td className={p.td}>
                            <Button size="small" appearance="subtle" icon={<Trash />} aria-label={`Remove ${l.desc}`} onClick={() => setLines(r.pricing.lines.filter((x) => x.id !== l.id), `Line removed: ${l.desc}.`)} />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
            {r.pricing.lines.length > 0 && (
              <tfoot>
                <tr className={p.totalRow}>
                  <td className={mergeClasses(p.tf, p.strong)} colSpan={5}>Totals</td>
                  <td className={mergeClasses(p.tf, p.r, p.mono, p.strong)}>{money(cost)}</td>
                  <td className={mergeClasses(p.tf, p.r, p.mono, p.strong)}>{money(value)}</td>
                  <td className={mergeClasses(p.tf, p.r, p.mono, p.strong)} style={{ color: marginColor(gmOk) }}>{pct(margin)}</td>
                  {editable && <td className={p.tf} />}
                </tr>
                <tr>
                  <td className={mergeClasses(p.tf, p.strong)} colSpan={6}>VAT {VAT_RATE * 100}%</td>
                  <td className={mergeClasses(p.tf, p.r, p.mono)}>{money(value * VAT_RATE)}</td>
                  <td className={p.tf} colSpan={editable ? 2 : 1} />
                </tr>
                <tr>
                  <td className={mergeClasses(p.tf, p.strong)} colSpan={6}>Quote total incl. VAT</td>
                  <td className={mergeClasses(p.tf, p.r, p.mono, p.strong)} colSpan={editable ? 3 : 2}>AED {money(value * (1 + VAT_RATE))}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {r.pricing.lines.length === 0 && <p className={p.intro} style={{ padding: '12px 0 0' }}>No lines yet. Price from the survey quantities.</p>}

        {editable && (
          <div className={s.addBox}>
            <div className={s.seg} style={{ marginBottom: 10 }}>
              <Button size="small" appearance={mode === 'book' ? 'primary' : 'secondary'} onClick={() => setMode('book')}>Schedule of rates or item master</Button>
              <Button size="small" appearance={mode === 'ven' ? 'primary' : 'secondary'} onClick={() => setMode('ven')}>New item from vendor quote</Button>
            </div>
            {mode === 'book' ? (
              <div className={s.addRow}>
                <Field label="Item" style={{ flex: '1 1 360px' }}>
                  <Dropdown placeholder="Select from the price book" value={item} selectedOptions={item ? [item] : []} onOptionSelect={(_, d) => setItem(d.optionValue ?? '')}>
                    {PRICE_BOOK.map((pb) => (
                      <Option key={pb.desc} value={pb.desc} text={pb.desc}>
                        {pb.desc} · {SRC_LABEL[pb.src]} · {formatAED(unitPrice({ ...pb, id: '', qty: 1 }))}/{pb.unit}
                      </Option>
                    ))}
                  </Dropdown>
                </Field>
                <Field label="Qty"><Input className={s.qty} type="number" min={1} value={qty} onChange={(_, d) => setQty(d.value)} /></Field>
                <Button disabled={!item || !(Number(qty) > 0)} onClick={addBook}>Add line</Button>
              </div>
            ) : (
              <div className={s.addRow}>
                <Field label="New item" style={{ flex: '1 1 260px' }}><Input value={ven.desc} placeholder="e.g. Rooftop package AC unit, 15 TR" onChange={(_, d) => setVen({ ...ven, desc: d.value })} /></Field>
                <Field label="Category">
                  <Dropdown value={ven.cat} selectedOptions={[ven.cat]} onOptionSelect={(_, d) => setVen({ ...ven, cat: d.optionValue as PriceCategory })} style={{ minWidth: 130 }}>
                    {(['Equipment', 'Materials', 'Labour', 'Services'] as PriceCategory[]).map((c) => <Option key={c} value={c}>{c}</Option>)}
                  </Dropdown>
                </Field>
                <Field label="Qty"><Input className={s.qty} type="number" min={1} value={qty} onChange={(_, d) => setQty(d.value)} /></Field>
                <Field label="Unit"><Input style={{ width: 64 }} value={ven.unit} onChange={(_, d) => setVen({ ...ven, unit: d.value })} /></Field>
                <Field label="Unit cost (AED)"><Input style={{ width: 110 }} type="number" value={ven.cost} onChange={(_, d) => setVen({ ...ven, cost: d.value })} /></Field>
                <Field label="Markup %"><Input style={{ width: 76 }} type="number" value={ven.markup} onChange={(_, d) => setVen({ ...ven, markup: d.value })} /></Field>
                <Field label="Vendor quote ref"><Input style={{ width: 170 }} value={ven.ref} placeholder="VQ-…" onChange={(_, d) => setVen({ ...ven, ref: d.value })} /></Field>
                <Button disabled={!ven.desc.trim() || !(Number(ven.cost) > 0) || !(Number(qty) > 0)} onClick={addVen}>Attach quote and add</Button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Checks and quote terms */}
      <div className={p.cols}>
        <section className={p.card} aria-label="Checks">
          <div className={p.eyebrow}>Checks</div>
          <div className={s.checks}>
            <Check2 state={r.pricing.lines.some((l) => l.src === 'sor') ? 'ok' : 'wait'}>Labour and services priced from the schedule of rates 2026.</Check2>
            <Check2 state={r.pricing.lines.some((l) => l.src === 'im') ? 'ok' : 'wait'}>Materials priced from the D365 item master at the last PO price.</Check2>
            <Check2 state={venCount ? 'warn' : 'ok'}>{venCount ? `${venCount} new item${venCount === 1 ? '' : 's'} priced from attached vendor quotes at cost plus markup.` : 'No new items needing a vendor quote.'}</Check2>
            <Check2 state={!value ? 'wait' : gmOk ? 'ok' : 'warn'}>{value ? `Overall margin ${pct(margin)} ${gmOk ? 'meets' : 'is below'} the ${MARGIN_FLOOR * 100}% floor.` : 'Margin shows once lines are added.'}</Check2>
          </div>
          {value > 0 && !gmOk && (
            <Field label="Reason for pricing below the margin floor" style={{ marginTop: 10 }}>
              <Textarea rows={2} disabled={!editable} value={reason} onChange={(_, d) => setReason(d.value)} onBlur={() => reason !== (r.pricing.belowFloorReason ?? '') && update({ pricing: { ...r.pricing, belowFloorReason: reason.trim() || undefined } }, reason.trim() ? `Below-floor reason recorded: ${reason.trim()}` : undefined)} />
            </Field>
          )}
        </section>
        <section className={p.card} aria-label="Quote terms">
          <div className={p.eyebrow}>Quote terms</div>
          <div className={p.terms}>
            <span className={p.termKey}>Validity (n)</span>
            <span>
              {editable ? (
                <Dropdown size="small" value={`${r.quote.validDays} days`} selectedOptions={[String(r.quote.validDays)]} onOptionSelect={(_, d) => update({ quote: { ...r.quote, validDays: Number(d.optionValue) } })} style={{ minWidth: 110 }}>
                  {[14, 30, 45].map((n) => <Option key={n} value={String(n)}>{`${n} days`}</Option>)}
                </Dropdown>
              ) : `${r.quote.validDays} days`}
            </span>
            <span className={p.termKey}>PO reminder</span><span>Day {r.quote.validDays - 2} (n minus 2), if no PO by then</span>
            <span className={p.termKey}>Programme</span><span>5 working days from the PO</span>
            <span className={p.termKey}>Reference</span><span className={p.mono}>{r.ref} · {r.leadId ?? 'lead pending'}</span>
          </div>
          <div className={p.note}>Quotes above AED 100,000 no longer move to a separate bidding Excel file. BD or Commercial review the same quote in D365 at G2.</div>
        </section>
      </div>

      {/* Submit bar */}
      <section className={mergeClasses(p.card, p.submitBar)} aria-label="Submit">
        {r.quote.number ? (
          <MessageBar intent="success" style={{ flex: 1 }}>
            <MessageBarBody>Quote <Mono>{r.quote.number}</Mono> submitted for approval by {r.pricing.submittedBy ?? PEOPLE.pricing.name} at {formatAED(value)} before VAT{r.quote.generatedOn ? ` on ${formatDate(r.quote.generatedOn)}` : ''}.</MessageBarBody>
          </MessageBar>
        ) : (
          <>
            <Button appearance="primary" disabled={r.stage !== 'Priced' || !value || (!gmOk && !reason.trim())} onClick={submit}>
              Generate the quote and submit for approval
            </Button>
            <span className={p.submitNote}>
              {r.stage !== 'Priced'
                ? 'Available at the Priced stage, after the survey and pricing checks.'
                : !gmOk && !reason.trim() ? 'Raise the price, reduce cost, or give a reason for the low margin.' : 'The quote PDF and the approval request are created from these lines.'}
            </span>
          </>
        )}
      </section>
    </div>
  );
}

// ── Approvals ─────────────────────────────────────────────────────────────────
export function ApprovalsTab({ r, update, notify }: { r: VariableRequest; update: Update; notify: Notify }) {
  const s = useTabStyles();
  const value = requestValue(r);
  const g2Needed = needsG2(r);
  const all = r.approvals.g1.status === 'Approved' && (!g2Needed || r.approvals.g2.status === 'Approved');

  const decide = (gate: 'g1' | 'g2', status: 'Approved' | 'Queried') => {
    const now = new Date().toISOString();
    const a: Approval = { ...r.approvals[gate], status, decidedOn: now, query: status === 'Queried' ? 'Please confirm the crane permit for the service road.' : undefined };
    const approvals = { ...r.approvals, [gate]: a };
    const [name] = a.approver.split(' · ');
    if (status === 'Queried') {
      update({ approvals }, { summary: `Query raised on ${r.quote.number} at ${gate.toUpperCase()} by ${name}: "${a.query}"`, type: 'Teams Message' });
      notify(`${gate.toUpperCase()} query raised`, a.query);
      return;
    }
    const done = approvals.g1.status === 'Approved' && (!g2Needed || approvals.g2.status === 'Approved');
    // The quote goes to the client as soon as the last gate is passed.
    if (done && r.stage === 'Approved' && r.quote.number) {
      update(
        { approvals, stage: 'Quote sent', stageEnteredOn: now, quote: { ...r.quote, sentOn: now } },
        { summary: `${name} approved ${r.quote.number} (${gate.toUpperCase()}). Quote sent to ${r.requestedBy.split(' · ')[0]}; validity ${r.quote.validDays} days, PO reminder on day ${r.quote.validDays - 2}.`, type: 'Outlook Email' },
      );
      notify('Approved and quote sent to the client', r.quote.number);
      return;
    }
    update({ approvals }, { summary: gate === 'g1' && g2Needed ? `${name} approved ${r.quote.number} (G1). Quote routed to ${r.approvals.g2.approver.split(' · ')[0]} for G2.` : `${name} approved ${r.quote.number} (${gate.toUpperCase()}).`, type: 'Teams Message' });
    notify(`${gate.toUpperCase()} approved`, name);
  };

  const row = (gate: 'g1' | 'g2', role: string, why: string, a: Approval, active: boolean) => {
    const [name] = a.approver.split(' · ');
    return (
      <div className={s.appr}>
        <Avatar name={name} size={36} color="colorful" />
        <div className={s.apprText}>
          <span><GateTag g={gate.toUpperCase()} state={a.status === 'Approved' ? 'ok' : active ? 'on' : 'off'} /><Text weight="semibold">{name}</Text> <Caption1 className={s.muted}>· {role}</Caption1></span>
          <Caption1 className={s.muted}>{why}</Caption1>
          {a.status === 'Queried' && (
            <MessageBar intent="warning" style={{ marginTop: 6 }}>
              <MessageBarBody>Query: “{a.query}”</MessageBarBody>
            </MessageBar>
          )}
        </div>
        <div className={s.apprActs}>
          {a.status === 'Approved' ? (
            <Chip tone="good" dot>Approved {a.decidedOn ? formatDate(a.decidedOn) : ''}</Chip>
          ) : a.status === 'Queried' ? (
            <Button size="small" onClick={() => { update({ approvals: { ...r.approvals, [gate]: { ...a, status: 'Pending', query: undefined } } }, `Query on ${gate.toUpperCase()} answered by ${PEOPLE.pricing.name}. Ready to approve.`); notify('Query answered'); }}>
              Mark answered
            </Button>
          ) : a.status === 'Pending' && active ? (
            <>
              <Button size="small" appearance="primary" onClick={() => decide(gate, 'Approved')}>Approve</Button>
              <Button size="small" onClick={() => decide(gate, 'Queried')}>Query</Button>
              <Button
                size="small"
                appearance="subtle"
                icon={<MessagesSquare />}
                aria-label={`Nudge ${name} in Teams`}
                onClick={() => { const res = runReminder(r, gate)!; update({}, { summary: res.summary, type: res.type }); notify(res.toast); }}
              />
            </>
          ) : (
            <Chip tone="neutral">{a.status === 'Not requested' ? 'Not requested' : 'Waiting for G1'}</Chip>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <Text weight="semibold" size={400} block>{r.quote.number ? <Mono>{r.quote.number}</Mono> : 'Quote not generated'} · {r.title}</Text>
          <Caption1 className={s.muted}>{formatAED(value)} before VAT · margin {pct(requestMargin(r))} · {g2Needed ? 'above' : 'not above'} AED 100,000</Caption1>
        </div>
        <Chip tone={all ? 'good' : r.approvals.g1.status === 'Not requested' ? 'neutral' : 'warn'} dot>
          {all ? (stageIndex(r.stage) >= stageIndex('Quote sent') ? 'Approved and sent' : 'Approved') : r.approvals.g1.status === 'Not requested' ? 'Not submitted' : 'Pending'}
        </Chip>
      </div>
      <div className={s.chain}>
        <div className={s.appr}>
          <Avatar name={PEOPLE.pricing.name} size={36} color="colorful" />
          <div className={s.apprText}>
            <Text weight="semibold">{r.pricing.submittedBy ?? PEOPLE.pricing.name} <Caption1 className={s.muted}>· {PEOPLE.pricing.title}</Caption1></Text>
            <Caption1 className={s.muted}>{r.quote.generatedOn ? `Submitted the quote on ${formatDate(r.quote.generatedOn)}` : 'Submits the quote from the Pricing tab'}</Caption1>
          </div>
          <Chip tone={r.quote.number ? 'good' : 'neutral'}>{r.quote.number ? 'Submitted' : 'Not yet'}</Chip>
        </div>
        {row('g1', 'Site manager', 'Approves every quote: scope, quantities and margin per line', r.approvals.g1, true)}
        {g2Needed
          ? row('g2', 'Commercial manager (BD and bidding)', 'Approves quotes above AED 100,000 (replaces the separate bidding Excel)', r.approvals.g2, r.approvals.g1.status === 'Approved')
          : (
            <div className={s.appr}>
              <Avatar name={PEOPLE.commercial.name} size={36} color="neutral" />
              <div className={s.apprText}>
                <span><GateTag g="G2" state="off" /><Text weight="semibold">{PEOPLE.commercial.name}</Text></span>
                <Caption1 className={s.muted}>Only for quotes above {formatAED(G2_THRESHOLD)}.</Caption1>
              </div>
              <Chip tone="neutral">Not required</Chip>
            </div>
          )}
      </div>
      <div className={s.cols} style={{ marginTop: 16 }}>
        <div>
          <SectionTitle icon={<ShieldCheck />} first>What approvers see</SectionTitle>
          <div className={s.checks}>
            <Check2 state={r.survey.completed ? 'ok' : 'wait'}>Request, survey and {r.survey.photos} photos attached</Check2>
            <Check2 state="ok">Margin on every line, with lines below the floor highlighted</Check2>
            <Check2 state={r.pricing.lines.some((l) => l.src === 'ven') ? 'warn' : 'ok'}>{r.pricing.lines.filter((l) => l.src === 'ven').length} new item(s) priced from vendor quotes</Check2>
          </div>
        </div>
        <div>
          <SectionTitle icon={<ShieldCheck />} first>Approval rule</SectionTitle>
          <div className={s.checks}>
            <Text size={300}><GateTag g="G1" />Site manager approves every quote before it goes to the client.</Text>
            <Text size={300}><GateTag g="G2" />Above AED 100,000, BD or Commercial also approves.</Text>
            <Caption1 className={s.muted}>Approvals work from Outlook, Teams or mobile through Power Automate. Decisions are recorded here on the approver's behalf in this prototype.</Caption1>
          </div>
        </div>
      </div>
    </>
  );
}

// ── PO ────────────────────────────────────────────────────────────────────────
export function PoTab({ r, update, notify }: { r: VariableRequest; update: Update; notify: Notify }) {
  const s = useTabStyles();
  const value = requestValue(r);
  const [num, setNum] = useState(r.po.number ?? '');
  const [val, setVal] = useState(r.po.value != null ? String(r.po.value) : value ? String(value) : '');
  const [err, setErr] = useState('');
  useEffect(() => { setNum(r.po.number ?? ''); setVal(r.po.value != null ? String(r.po.value) : value ? String(value) : ''); setErr(''); }, [r.id, r.po.number, r.po.value]); // eslint-disable-line react-hooks/exhaustive-deps
  const canRecord = r.stage === 'Quote sent' || r.stage === 'PO received';
  const expiry = quoteExpiry(r);
  const elapsed = r.quote.sentOn ? Math.min(r.quote.validDays, Math.max(0, -daysFromToday(r.quote.sentOn))) : 0;

  const record = () => {
    const n = num.trim();
    const a = Number(val.replace(/[^0-9.]/g, ''));
    if (!n) { setErr('Enter the client PO number.'); return; }
    const now = new Date().toISOString();
    const matches = Math.abs(a - value) < 0.5;
    update(
      { po: { ...r.po, number: n, value: a, attached: true, receivedOn: r.po.receivedOn ?? now, mismatchRaised: !matches } },
      matches
        ? { summary: `PO ${n} recorded and matched to ${r.quote.number}. PO ${n}.pdf filed from the client system.`, type: 'SharePoint Doc' }
        : { summary: `PO ${n} value ${formatAED(a)} does not match ${r.quote.number} (${formatAED(value)}). Commercial asked to agree a revised PO or quote with the client.`, type: 'Teams Message' },
    );
    setErr(matches ? '' : `PO value ${formatAED(a)} does not match the quote ${formatAED(value)}. Commercial has been asked to agree a revised PO or quote with the client.`);
    notify(matches ? 'PO recorded and matched' : 'PO does not match the quote', n);
  };

  return (
    <>
      <MessageBar intent="info" style={{ marginBottom: 12 }}>
        <MessageBarBody>The client raises the PO in its own procurement system, as today. AGFS records it against the quote, so the PO, quote and request share one reference.</MessageBarBody>
      </MessageBar>
      <div className={s.cols}>
        <div>
          <SectionTitle icon={<ReceiptText />} first>PO received · record against {r.quote.number ?? 'the quote'}</SectionTitle>
          <Field label="PO type">
            <div className={s.seg}>
              <Button size="small" disabled={!canRecord} appearance={r.po.type === 'single' ? 'primary' : 'secondary'} onClick={() => update({ po: { ...r.po, type: 'single' } })}>One PO for this quote</Button>
              <Button size="small" disabled={!canRecord} appearance={r.po.type === 'monthly' ? 'primary' : 'secondary'} onClick={() => update({ po: { ...r.po, type: 'monthly' } })}>Monthly PO for several jobs</Button>
            </div>
          </Field>
          {r.po.type === 'monthly' && <Caption1 className={s.muted} style={{ display: 'block', marginTop: 6 }}>Some clients issue one PO each month for the total amount. The PO is split across the quotes it covers, and each quote keeps its own line.</Caption1>}
          <div className={s.grid} style={{ marginTop: 10 }}>
            <Field label="Client PO number"><Input value={num} disabled={!canRecord} placeholder="e.g. 4500771214" onChange={(_, d) => setNum(d.value)} /></Field>
            <Field label="PO value before VAT (AED)"><Input value={val} disabled={!canRecord} onChange={(_, d) => setVal(d.value)} /></Field>
          </div>
          {num && <div style={{ marginTop: 8 }}><span className={s.file}><FileText />PO {num}.pdf · from client system</span></div>}
          {(err || (r.po.number && !poMatches(r))) && (
            <MessageBar intent="error" style={{ marginTop: 10 }}>
              <MessageBarBody>{err || `PO value ${formatAED(r.po.value ?? 0)} does not match the quote ${formatAED(value)}. ${r.po.mismatchRaised ? 'Commercial is agreeing a revised PO or quote with the client.' : ''}`}</MessageBarBody>
            </MessageBar>
          )}
          {r.po.number && poMatches(r) && (
            <MessageBar intent="success" style={{ marginTop: 10 }}>
              <MessageBarBody>PO <Mono>{r.po.number}</Mono> for {formatAED(r.po.value ?? 0)} matched to the quote{r.po.receivedOn ? ` on ${formatDate(r.po.receivedOn)}` : ''}.</MessageBarBody>
            </MessageBar>
          )}
          <div className={s.actions}>
            <Button appearance="primary" disabled={!canRecord} onClick={record}>{r.po.number ? 'Update the PO and re-match' : 'Record the PO and match it'}</Button>
            {!canRecord && <Caption1 className={s.muted}>Available once the quote is sent.</Caption1>}
          </div>
        </div>
        <div>
          <SectionTitle icon={<CalendarClock />} first>Until the PO arrives</SectionTitle>
          {r.quote.sentOn ? (
            <>
              <KV rows={[
                ['Quote', <Mono>{r.quote.number}</Mono>],
                ['Sent', formatDate(r.quote.sentOn)],
                ['Valid until', expiry ? `${formatDate(expiry)}${quoteExpired(r) ? ' · expired' : ''}` : '—'],
                ['PO reminder (n − 2)', quoteReminderOn(r) ? `${formatDate(quoteReminderOn(r)!)}${r.quote.reminderSentOn ? ` · sent ${formatDate(r.quote.reminderSentOn)}` : ''}` : '—'],
              ]} />
              <div className={s.timeline} aria-hidden>
                {Array.from({ length: r.quote.validDays }, (_, i) => (
                  <span key={i} className={mergeClasses(s.tick, i < elapsed && s.tickOn, i === r.quote.validDays - 3 && s.tickRem)} />
                ))}
              </div>
              <div className={s.tlLabels}><span>Day 0 · sent</span><span>Day {r.quote.validDays - 2} · reminder</span><span>Day {r.quote.validDays} · expiry</span></div>
              <div className={s.checks} style={{ marginTop: 10 }}>
                <Check2 state="ok">The status view shows the quote as <b>Quote sent</b>, waiting for a PO.</Check2>
                <Check2 state={r.quote.reminderSentOn ? 'ok' : 'wait'}>A reminder goes to the client on day {r.quote.validDays - 2}, two days before the quote expires.</Check2>
                <Check2 state="ok">No work starts and no cost is charged without a PO and a job code.</Check2>
              </div>
              {r.stage === 'Quote sent' && !r.po.number && (
                <div className={s.actions}>
                  {!r.quote.reminderSentOn && (
                    <Button onClick={() => { const res = runReminder(r, 'quote')!; update(res.patch ?? {}, { summary: res.summary, type: res.type }); notify(res.toast); }}>
                      Send PO reminder now
                    </Button>
                  )}
                  <Button onClick={() => update({ quote: { ...r.quote, validDays: r.quote.validDays + 14, reminderSentOn: undefined } }, `Quote ${r.quote.number} validity extended by 14 days.`)}>
                    Extend validity 14 days
                  </Button>
                </div>
              )}
            </>
          ) : (
            <Caption1 className={s.muted}>The quote is sent to the client as soon as the last approval gate is passed.</Caption1>
          )}
        </div>
      </div>
    </>
  );
}

// ── Job code (G3) and work order ──────────────────────────────────────────────
export function WorkOrderTab({ r, contract, update, notify }: { r: VariableRequest; contract?: Contract; update: Update; notify: Notify }) {
  const s = useTabStyles();
  const { updateContract, addRequest } = useCrm();
  const toast = useNotify();
  const chk = g3(r, contract);
  const [opt, setOpt] = useState<'difference' | 'po'>('difference');
  const [extraOpen, setExtraOpen] = useState(false);
  const [extra, setExtra] = useState('');
  const wo = r.workOrder;
  const atJobCode = r.stage === 'Job code';
  const inProgress = r.stage === 'In progress';

  const runG3 = () => {
    if (!contract) return;
    const now = new Date().toISOString();
    let method: 'covered' | 'topup-difference' | 'topup-po' | 'created';
    let budget = contract.varBudget;
    if (!chk.exists) { method = 'created'; budget = chk.po; }
    else if (chk.covered) method = 'covered';
    else { method = opt === 'po' ? 'topup-po' : 'topup-difference'; budget = contract.varBudget + (opt === 'po' ? chk.po : chk.short); }
    updateContract(contract.code, { varExists: true, varBudget: budget, varUsed: (chk.exists ? contract.varUsed : 0) + chk.po });
    const msg = method === 'covered'
      ? `G3 passed: ${contract.varJob} has budget for PO ${r.po.number}.`
      : method === 'created'
        ? `G3: ${contract.varJob} created under ${contract.code} with the PO value (${formatAED(chk.po)}) as budget.`
        : `G3: budget of ${contract.varJob} increased by ${method === 'topup-po' ? 'the PO amount' : 'the difference'} (${formatAED(method === 'topup-po' ? chk.po : chk.short)}).`;
    update({ jobCode: { checked: true, method, budgetAfter: budget, checkedOn: now } }, msg);
    notify('Job code released', contract.varJob);
  };

  return (
    <>
      <SectionTitle icon={<ShieldCheck />} first><GateTag g="G3" state={r.jobCode.checked ? 'ok' : 'on'} />Job code budget check{r.po.number ? <> · PO <Mono>{r.po.number}</Mono></> : ''}</SectionTitle>
      <div className={s.cols}>
        <div>
          <KV rows={[
            ['Contract', <Mono>{r.contract}</Mono>],
            ['Variation job code', chk.exists || r.jobCode.checked ? <Mono>{contract?.varJob}</Mono> : 'None yet'],
            ['PO value', formatAED(chk.po)],
            ...(chk.exists && !r.jobCode.checked ? ([['Budget', formatAED(contract!.varBudget)], ['Already used', formatAED(contract!.varUsed)], ['Available', formatAED(chk.available)]] as [string, ReactNode][]) : []),
            ...(r.jobCode.checked ? ([['Released', `${r.jobCode.checkedOn ? formatDate(r.jobCode.checkedOn) : ''}${r.jobCode.budgetAfter ? ` · budget ${formatAED(r.jobCode.budgetAfter)}` : ''}`]] as [string, ReactNode][]) : []),
          ]} />
          {!r.jobCode.checked && contract && (
            <div style={{ marginTop: 10 }}>
              {chk.covered ? (
                <MessageBar intent="success"><MessageBarBody>Code <Mono>{contract.varJob}</Mono> exists and has {formatAED(chk.available)} available, which covers the PO. Cost can be charged straight away.</MessageBarBody></MessageBar>
              ) : chk.exists ? (
                <>
                  <MessageBar intent="error"><MessageBarBody>Code <Mono>{contract.varJob}</Mono> exists but has only {formatAED(chk.available)} available. The PO needs {formatAED(chk.po)}, so the budget is short by {formatAED(chk.short)}.</MessageBarBody></MessageBar>
                  <Field label="Increase the budget by" style={{ marginTop: 8 }}>
                    <div className={s.seg}>
                      <Button size="small" appearance={opt === 'difference' ? 'primary' : 'secondary'} onClick={() => setOpt('difference')}>The difference ({formatAED(chk.short)})</Button>
                      <Button size="small" appearance={opt === 'po' ? 'primary' : 'secondary'} onClick={() => setOpt('po')}>The PO amount ({formatAED(chk.po)})</Button>
                    </div>
                  </Field>
                </>
              ) : (
                <MessageBar intent="info"><MessageBarBody>No variable job code exists for {contract.code} yet. A new code is created under the contract with the PO value, {formatAED(chk.po)}, as its budget.</MessageBarBody></MessageBar>
              )}
              <div className={s.actions}>
                <Button appearance="primary" disabled={!atJobCode} onClick={runG3}>
                  {chk.covered ? 'Release the job code' : chk.exists ? 'Increase the budget and release the code' : 'Create the code with the PO value as budget'}
                </Button>
                {!atJobCode && <Caption1 className={s.muted}>Runs at the Job code stage, after the PO checks.</Caption1>}
              </div>
            </div>
          )}
        </div>
        <div>
          <Text weight="semibold" block style={{ marginBottom: 6 }}>What this replaces</Text>
          <div className={s.checks}>
            <Check2 state="warn">Budget signed by the site manager, HoD, VP or CEO and Commercial before the code opens (P11, P7).</Check2>
            <Check2 state="warn">Costs charged to the parent job code {contract?.parentJob} while the code waits (P8).</Check2>
            <Check2 state="ok">One rule: the code must exist and have budget for the PO before any cost is charged.</Check2>
          </div>
          <Caption1 className={s.muted} style={{ display: 'block', marginTop: 8 }}>Commercial confirms the top-up or the new code in one step. Whether the bidding team or Finance owns this step is to be confirmed.</Caption1>
        </div>
      </div>

      <SectionTitle icon={<Hammer />}>Work order · CAFM</SectionTitle>
      {wo.number ? (
        <div className={s.cols}>
          <div>
            <KV rows={[
              ['Work order', <Mono>{wo.number}</Mono>],
              ['Job code', <Mono>{contract?.varJob}</Mono>],
              ['PO', <><Mono>{r.po.number ?? 'none'}</Mono>{r.po.value ? ` · ${formatAED(r.po.value)}` : ''}</>],
              ['Location', `${r.site}${r.location ? ` · ${r.location}` : ''}`],
              ['Status', <Chip tone={wo.completedOn ? 'good' : 'info'} dot>{wo.completedOn ? `Completed ${formatDate(wo.completedOn)}` : 'In progress'}</Chip>],
            ]} />
            <div className={s.progressRow} style={{ marginTop: 12 }}>
              <ProgressBar value={wo.progress / 100} thickness="large" color={wo.progress >= 100 ? 'success' : 'brand'} style={{ flex: 1 }} />
              <Text weight="semibold">{wo.progress}%</Text>
            </div>
            {inProgress && !wo.completedOn && (
              <>
                <Slider min={0} max={100} step={10} value={wo.progress} aria-label="Work progress" style={{ width: '100%', marginTop: 6 }} onChange={(_, d) => update({ workOrder: { ...wo, progress: d.value } })} />
                <div className={s.grid} style={{ marginTop: 6 }}>
                  <Field label="Completion photos"><Input type="number" min={0} contentBefore={<Camera />} value={String(wo.photos)} onChange={(_, d) => update({ workOrder: { ...wo, photos: Math.max(0, Number(d.value) || 0) } })} /></Field>
                  <Field label=" "><Checkbox label="Client signed off the work" checked={wo.clientSignOff} onChange={(_, d) => update({ workOrder: { ...wo, clientSignOff: !!d.checked } })} /></Field>
                </div>
                <div className={s.actions}>
                  <Button
                    appearance="primary"
                   
                    disabled={!wo.clientSignOff || wo.photos === 0}
                    onClick={() => {
                      update({ workOrder: { ...wo, progress: 100, completedOn: new Date().toISOString() } }, `${wo.number} completed with ${wo.photos} photos and client sign-off. Status: invoice to be raised.`);
                      notify('Work completed', 'The status view now shows Invoice to be raised.');
                    }}
                  >
                    Complete the work
                  </Button>
                  {(!wo.clientSignOff || wo.photos === 0) && <Caption1 className={s.muted}>Needs photos and client sign-off.</Caption1>}
                </div>
              </>
            )}
          </div>
          <div>
            <Text weight="semibold" block style={{ marginBottom: 6 }}>Stay within the PO</Text>
            <div className={s.checks}>
              <Check2 state={wo.extraScopeRef ? 'warn' : 'ok'}>{wo.extraScopeRef ? `Extra scope raised as ${wo.extraScopeRef} before it was done.` : 'Work so far is within the PO value.'}</Check2>
              <Check2 state="ok">Every cost is charged to {contract?.varJob}, not the parent code {contract?.parentJob}.</Check2>
            </div>
            <div className={s.actions}>
              <Button disabled={!!wo.completedOn} onClick={() => setExtraOpen(true)}>Raise extra scope as a new lead</Button>
            </div>
          </div>
        </div>
      ) : (
        <div className={s.actions} style={{ marginTop: 0 }}>
          <Button
            appearance="primary"
            disabled={!r.jobCode.checked || !atJobCode}
            onClick={() => {
              const number = ids(r).wo;
              update({ workOrder: { ...wo, number, createdOn: new Date().toISOString() } }, `Work order ${number} created in CAFM, charged to ${contract?.varJob}.`);
              notify('Work order created in CAFM', number);
            }}
          >
            Create the work order in CAFM
          </Button>
          <Caption1 className={s.muted}>{r.jobCode.checked ? 'Delivery follows the standard AGFS process from here.' : 'Created after G3 releases the job code.'}</Caption1>
        </div>
      )}

      <Dialog open={extraOpen} onOpenChange={(_, d) => setExtraOpen(d.open)}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Raise extra scope</DialogTitle>
            <DialogContent>
              <Caption1 className={s.muted} style={{ display: 'block', marginBottom: 8 }}>Extra scope goes back as a new lead with its own quote and PO, before the work is done.</Caption1>
              <Field label="What extra work did the client ask for?"><Textarea rows={3} value={extra} placeholder="e.g. Replace a third rooftop unit on Block C" onChange={(_, d) => setExtra(d.value)} /></Field>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setExtraOpen(false)}>Cancel</Button>
              <Button
                appearance="primary"
                disabled={!extra.trim()}
                onClick={() => {
                  const nr = addRequest({
                    title: extra.trim().split('\n')[0].slice(0, 90), description: `${extra.trim()}\n\nRaised on site during ${wo.number} (${r.ref}).`,
                    client: r.client, site: r.site, location: r.location, contract: r.contract, channel: 'Site app', requestType: 'Additional service',
                    requestedBy: `${r.supervisor} · Site supervisor`, supervisor: r.supervisor, raisedFromRef: r.ref,
                  });
                  update({ workOrder: { ...wo, extraScopeRef: nr.ref } }, `Extra scope raised as ${nr.ref} instead of being added to ${wo.number}.`);
                  setExtraOpen(false); setExtra('');
                  toast('Extra scope raised as a new lead', nr.ref);
                }}
              >
                Create request
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </>
  );
}

// ── Invoice (Billing Power App) ───────────────────────────────────────────────
export function InvoiceTab({ r, contract, update, notify }: { r: VariableRequest; contract?: Contract; update: Update; notify: Notify }) {
  const s = useTabStyles();
  const inv = r.invoice;
  const amount = inv.amount ?? r.po.value ?? requestValue(r);
  const canRaise = !!r.workOrder.completedOn && !!r.po.number && !inv.number && r.stage === 'In progress';
  const next = followUpOn(r);
  return (
    <div className={s.cols}>
      <div>
        <SectionTitle icon={<ReceiptText />} first>Billing Power App · {r.ref}</SectionTitle>
        <KV rows={[
          ['Client', r.client],
          ['PO', <Mono>{r.po.number ?? 'Missing'}</Mono>],
          ['Quote', <Mono>{r.quote.number ?? '—'}</Mono>],
          ['Job code', <Mono>{r.jobCode.checked ? contract?.varJob : '—'}</Mono>],
          ['Work order', <><Mono>{r.workOrder.number ?? '—'}</Mono>{r.workOrder.completedOn ? ' · completed' : ''}</>],
          ['Invoice value', `${formatAED(amount)} (the PO value)`],
          [`VAT ${VAT_RATE * 100}%`, formatAED(amount * VAT_RATE)],
          ['Total', <b>{formatAED(amount * (1 + VAT_RATE))}</b>],
        ]} />
        {inv.number && (
          <MessageBar intent={inv.status === 'Posted' ? 'success' : 'info'} style={{ marginTop: 12 }}>
            <MessageBarBody>
              Invoice <Mono>{inv.number}</Mono> for {formatAED(amount * (1 + VAT_RATE))} raised{inv.raisedOn ? ` on ${formatDate(inv.raisedOn)}` : ''}
              {inv.status === 'Posted' ? ` and posted by ${inv.postedBy ?? PEOPLE.billing.name} in D365 Finance. The request is closed in the status view.` : '. Waiting for Finance to post it in D365 Finance.'}
            </MessageBarBody>
          </MessageBar>
        )}
      </div>
      <div>
        <SectionTitle icon={<ShieldCheck />} first>Checks before submit</SectionTitle>
        <div className={s.checks}>
          <Check2 state={r.po.number ? 'ok' : 'warn'}>{r.po.number ? 'Invoice value equals the PO value.' : 'No PO yet: follow up the client before invoicing.'}</Check2>
          <Check2 state={r.workOrder.clientSignOff && r.workOrder.photos ? 'ok' : 'wait'}>PO, quote, sign-off and photos attached.</Check2>
          <Check2 state={r.jobCode.checked ? 'ok' : 'warn'}>Charged to {contract?.varJob}, not to the parent code {contract?.parentJob}.</Check2>
        </div>
        {r.workOrder.completedOn && !inv.number && (
          <MessageBar intent={followUpEscalated(r) ? 'error' : 'warning'} style={{ marginTop: 12 }}>
            <MessageBarBody>
              Completed {formatDate(r.workOrder.completedOn)}. {r.followUps.count} of 2 follow-ups sent{next ? `; next ${formatDate(next)}` : ''}.
              {followUpEscalated(r) ? ' Escalates to the site manager.' : ''}
            </MessageBarBody>
          </MessageBar>
        )}
        <div className={s.actions}>
          {!inv.number && (
            <Button
              appearance="primary"
             
              disabled={!canRaise}
              onClick={() => {
                const number = ids(r).inv;
                update({ invoice: { ...inv, number, amount: r.po.value ?? requestValue(r), raisedOn: new Date().toISOString(), status: 'Raised' } }, `Invoice ${number} raised in the Billing Power App for the PO value (${formatAED(r.po.value ?? 0)}).`);
                notify('Invoice raised for the PO value', number);
              }}
            >
              Raise the invoice for the PO value
            </Button>
          )}
          {inv.status === 'Raised' && (
            <Button
              appearance="primary"
             
              onClick={() => { update({ invoice: { ...inv, status: 'Posted', postedBy: PEOPLE.billing.name } }, `Invoice ${inv.number} checked and posted by ${PEOPLE.billing.name} in D365 Finance.`); notify('Invoice posted in D365 Finance', inv.number); }}
            >
              Post in D365 Finance
            </Button>
          )}
          {r.workOrder.completedOn && !inv.number && (
            <Button
             
              onClick={() => { const res = runReminder(r, r.po.number ? 'followup-invoice' : 'followup-po')!; update(res.patch ?? {}, { summary: res.summary, type: res.type }); notify(res.toast); }}
            >
              {followUpEscalated(r) ? 'Escalate to site manager' : r.po.number ? 'Remind the site team' : 'Follow up the client for the PO'}
            </Button>
          )}
          {!inv.number && !canRaise && <Caption1 className={s.muted}>{!r.workOrder.completedOn ? 'Available once the work is completed.' : !r.po.number ? 'Needs the client PO first.' : ''}</Caption1>}
        </div>
        <Caption1 className={s.muted} style={{ display: 'block', marginTop: 10 }}>Operations submits the billing; Finance ({PEOPLE.billing.name}) checks and posts it. Signed in as {CURRENT_USER.name}.</Caption1>
      </div>
    </div>
  );
}

