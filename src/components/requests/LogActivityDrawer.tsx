import {
  Button,
  Caption1,
  Dropdown,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
  Field,
  Input,
  Link,
  Option,
  OverlayDrawer,
  Text,
  Textarea,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { DateInput } from '../DateInput';
import { ChevronDown, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PEOPLE, SHAREPOINT_FILES, SITE_SUPERVISORS, TEAMS_CHANNEL } from '../../data/mockM365Data';
import { formatDate } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import { useCrm } from '../../state/CrmContext';
import type { VRStage, VariableRequest } from '../../types/crm';
import { HEADING_FONT } from '../../design/type';

type Kind = 'followup' | 'transfer' | 'escalate' | 'related' | 'call' | 'email' | 'visit' | 'document' | 'teams';

const GROUPS: { title: string; items: { key: Kind; label: string }[] }[] = [
  {
    title: 'Internal',
    items: [
      { key: 'followup', label: 'Follow up' },
      { key: 'transfer', label: 'Transfer ownership' },
      { key: 'escalate', label: 'Escalate to site manager' },
      { key: 'related', label: 'Raise related lead' },
    ],
  },
  {
    title: 'Client related',
    items: [
      { key: 'call', label: 'Call client' },
      { key: 'email', label: 'Email client' },
      { key: 'visit', label: 'Site visit' },
      { key: 'document', label: 'Share document' },
      { key: 'teams', label: 'Post to Teams channel' },
    ],
  },
];

const STAGE_WORD: Record<VRStage, string> = {
  New: 'request', 'Survey & Qualify': 'survey', 'Pricing & Quotation': 'quote',
  'PO & Job Code': 'PO',
};

const useStyles = makeStyles({
  drawer: { width: '520px', maxWidth: '100vw' },
  header: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, paddingBottom: tokens.spacingVerticalL },
  title: { fontFamily: HEADING_FONT, fontSize: '22px', lineHeight: '28px', fontWeight: tokens.fontWeightSemibold },
  subtitle: { display: 'block', color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase300, marginTop: '4px', fontWeight: tokens.fontWeightRegular },
  body: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, paddingTop: tokens.spacingVerticalXL },
  groupTitle: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '12px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3, marginBottom: '10px', display: 'block' },
  chips: { display: 'flex', flexWrap: 'wrap', gap: '10px' },
  chip: {
    padding: '8px 18px', borderRadius: '999px', border: `1px solid ${tokens.colorNeutralStroke1}`, backgroundColor: tokens.colorNeutralBackground1,
    font: 'inherit', fontSize: tokens.fontSizeBase300, fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1, cursor: 'pointer',
    ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover },
    ':focus-visible': { outline: `2px solid ${tokens.colorBrandStroke1}`, outlineOffset: '2px' },
  },
  chipOn: {
    border: `1px solid ${tokens.colorStatusSuccessBorderActive}`, backgroundColor: tokens.colorStatusSuccessBackground1, color: tokens.colorStatusSuccessForeground1,
    ':hover': { backgroundColor: tokens.colorStatusSuccessBackground1 },
  },
  fields: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalM },
  effect: { color: tokens.colorStatusSuccessForeground1, fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase300 },
  fileChips: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  footer: { borderTop: `1px solid ${tokens.colorNeutralStroke2}`, justifyContent: 'flex-end', gap: tokens.spacingHorizontalM, paddingTop: tokens.spacingVerticalL },
  dark: {
    backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1, minWidth: '96px',
    ':hover': { backgroundColor: tokens.colorNeutralForeground2, color: tokens.colorNeutralBackground1 },
    ':hover:active': { backgroundColor: tokens.colorNeutralForeground1, color: tokens.colorNeutralBackground1 },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },
});

interface Props {
  r: VariableRequest;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Attach an existing Outlook thread instead of writing a new email */
  onAttachOutlook: () => void;
  onOpenRequest: (id: string) => void;
}

const today = () => new Date().toISOString().slice(0, 10);

export function LogActivityDrawer({ r, open, onOpenChange, onAttachOutlook, onOpenRequest }: Props) {
  const s = useStyles();
  const { logActivity, updateRequest, addRequest } = useCrm();
  const notify = useNotify();
  const contact = r.requestedBy.split(' · ')[0];

  const [kind, setKind] = useState<Kind>('followup');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [owner, setOwner] = useState('');
  const [outcome, setOutcome] = useState('Reached');
  const [subject, setSubject] = useState('');
  const [files, setFiles] = useState<string[]>([]);

  // Start each visit fresh, defaulting to a follow-up.
  useEffect(() => {
    if (!open) return;
    setKind('followup'); setNote(''); setDate(today()); setOwner(''); setOutcome('Reached'); setFiles([]);
    setSubject(`${r.ref} · ${r.title}`);
  }, [open, r.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k: Kind) => {
    setKind(k);
    setNote(k === 'teams' ? `${r.ref} ${r.client} is at ${r.stage}. ` : '');
  };

  const valid = (() => {
    switch (kind) {
      case 'transfer': return !!owner && owner !== r.supervisor && !!note.trim();
      case 'email': return !!subject.trim() && !!note.trim();
      case 'document': return files.length > 0;
      case 'call': return true;
      default: return !!note.trim();
    }
  })();

  const effect: Record<Kind, string> = {
    followup: `Saving will raise a follow-up for ${r.supervisor}${date ? ` on ${formatDate(date)}` : ''}.`,
    transfer: owner ? `Saving will make ${owner} the owner of ${r.ref}.` : 'Choose the new site supervisor.',
    escalate: `Saving will alert ${PEOPLE.siteManager.name} (site manager) in Teams.`,
    related: 'Saving will raise a new lead at the same site and contract, linked to this one.',
    call: `Saving will log a Teams call with ${contact} on the audit trail.`,
    email: `Saving will send the email to ${contact} from Outlook and log it.`,
    visit: `Saving will log the site visit on ${formatDate(date || today())}.`,
    document: files.length ? `Saving will share ${files.length} file${files.length === 1 ? '' : 's'} from SharePoint with ${contact}.` : 'Pick the documents to share.',
    teams: `Saving will post to ${TEAMS_CHANNEL} in Microsoft Teams.`,
  };

  const save = () => {
    const text = note.trim();
    switch (kind) {
      case 'followup':
        logActivity(r.id, 'Note', `Follow-up for ${r.supervisor}${date ? ` on ${formatDate(date)}` : ''}: ${text}`);
        notify('Follow-up raised', r.supervisor);
        break;
      case 'transfer':
        updateRequest(r.id, { supervisor: owner, assignedOn: new Date().toISOString() }, `Ownership transferred from ${r.supervisor} to ${owner}: ${text}`);
        notify('Ownership transferred', owner);
        break;
      case 'escalate':
        logActivity(r.id, 'Teams Message', `Escalated to ${PEOPLE.siteManager.name} (site manager): ${text}`);
        notify('Escalated to the site manager', PEOPLE.siteManager.name);
        break;
      case 'related': {
        const nr = addRequest({
          title: text.split('\n')[0].slice(0, 90), description: `${text}\n\nRaised from ${r.ref}.`, client: r.client, site: r.site, location: r.location,
          contract: r.contract, channel: 'Site app', requestType: 'Additional service', requestedBy: `${r.supervisor} · Site supervisor`, supervisor: r.supervisor, raisedFromRef: r.ref,
        });
        logActivity(r.id, 'Note', `Related lead ${nr.ref} raised: ${text.split('\n')[0]}`);
        notify('Related lead raised', nr.ref);
        onOpenChange(false);
        onOpenRequest(nr.id);
        return;
      }
      case 'call':
        logActivity(r.id, 'Teams Call', `Teams call with ${contact}: ${outcome.toLowerCase()}.${text ? ` ${text}` : ''}`);
        notify('Call logged', `${contact} · ${outcome}`);
        break;
      case 'email':
        logActivity(r.id, 'Outlook Email', `Email sent to ${contact}: "${subject.trim()}". ${text}`);
        notify('Email sent from Outlook', subject.trim());
        break;
      case 'visit':
        logActivity(r.id, 'Note', `Site visit on ${formatDate(date || today())}: ${text}`);
        notify('Site visit logged');
        break;
      case 'document':
        logActivity(r.id, 'SharePoint Doc', `Shared with ${contact} from SharePoint: ${files.join(', ')}.${text ? ` ${text}` : ''}`);
        notify('Documents shared', files.join(', '));
        break;
      case 'teams':
        logActivity(r.id, 'Teams Message', `Posted to ${TEAMS_CHANNEL}: ${text}`);
        notify(`Posted to ${TEAMS_CHANNEL} in Microsoft Teams`, r.ref);
        break;
    }
    onOpenChange(false);
  };

  return (
    <OverlayDrawer className={s.drawer} position="end" open={open} onOpenChange={(_, d) => onOpenChange(d.open)}>
      <DrawerHeader className={s.header}>
        <DrawerHeaderTitle action={<Button appearance="subtle" aria-label="Close" icon={<X />} onClick={() => onOpenChange(false)} />}>
          <span className={s.title}>Log activity</span>
          <span className={s.subtitle}>Log the {STAGE_WORD[r.stage]} activity · {r.ref}</span>
        </DrawerHeaderTitle>
      </DrawerHeader>

      <DrawerBody className={s.body}>
        {GROUPS.map((g) => (
          <div key={g.title} role="radiogroup" aria-label={g.title}>
            <span className={s.groupTitle}>{g.title}</span>
            <div className={s.chips}>
              {g.items.map((it) => (
                <button key={it.key} type="button" role="radio" aria-checked={kind === it.key} className={mergeClasses(s.chip, kind === it.key && s.chipOn)} onClick={() => pick(it.key)}>
                  {it.label}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className={s.fields}>
          {kind === 'followup' && (
            <>
              <Field label="Follow-up note" required>
                <Textarea appearance="filled-darker" rows={4} value={note} placeholder={`This note will appear as an alert to ${r.supervisor.split(' ')[0]}…`} onChange={(_, d) => setNote(d.value)} />
              </Field>
              <Field label="Follow up on"><DateInput appearance="filled-darker" value={date} onChange={(dv) => setDate(dv)} /></Field>
            </>
          )}
          {kind === 'transfer' && (
            <>
              <Field label="New owner (site supervisor)" required>
                <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" placeholder="Select a site supervisor" value={owner} selectedOptions={owner ? [owner] : []} onOptionSelect={(_, d) => setOwner(d.optionValue ?? '')}>
                  {SITE_SUPERVISORS.filter((p) => p.name !== r.supervisor).map((p) => <Option key={p.name} value={p.name} text={p.name}>{p.name} · {p.title}</Option>)}
                </Dropdown>
              </Field>
              <Field label="Reason" required>
                <Textarea appearance="filled-darker" rows={3} value={note} placeholder="Why the ownership is moving…" onChange={(_, d) => setNote(d.value)} />
              </Field>
            </>
          )}
          {kind === 'escalate' && (
            <Field label="What needs the site manager's attention?" required>
              <Textarea appearance="filled-darker" rows={4} value={note} placeholder="e.g. Client has not issued the PO after two follow-ups…" onChange={(_, d) => setNote(d.value)} />
            </Field>
          )}
          {kind === 'related' && (
            <Field label="Scope of the related lead" required hint="Use this for extra scope or a second job at the same site. It gets its own quote and PO.">
              <Textarea appearance="filled-darker" rows={4} value={note} placeholder="e.g. Replace the third rooftop unit on Block C" onChange={(_, d) => setNote(d.value)} />
            </Field>
          )}
          {kind === 'call' && (
            <>
              <Field label="Outcome">
                <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" value={outcome} selectedOptions={[outcome]} onOptionSelect={(_, d) => setOutcome(d.optionValue ?? 'Reached')}>
                  {['Reached', 'No answer', 'Asked to call back', 'Left a voicemail'].map((o) => <Option key={o} value={o}>{o}</Option>)}
                </Dropdown>
              </Field>
              <Field label="Call notes">
                <Textarea appearance="filled-darker" rows={4} value={note} placeholder={`What did ${contact.split(' ')[0]} say?`} onChange={(_, d) => setNote(d.value)} />
              </Field>
            </>
          )}
          {kind === 'email' && (
            <>
              <Field label={`To: ${contact}`}><Input appearance="filled-darker" value={subject} onChange={(_, d) => setSubject(d.value)} aria-label="Subject" /></Field>
              <Field label="Message" required>
                <Textarea appearance="filled-darker" rows={5} value={note} placeholder={`Dear ${contact.split(' ')[0]},…`} onChange={(_, d) => setNote(d.value)} />
              </Field>
              <Caption1>Already emailed? <Link onClick={() => { onOpenChange(false); onAttachOutlook(); }}>Attach an existing Outlook thread instead</Link></Caption1>
            </>
          )}
          {kind === 'visit' && (
            <>
              <Field label="Visit date"><DateInput appearance="filled-darker" value={date} onChange={(dv) => setDate(dv)} /></Field>
              <Field label="What was checked on site?" required>
                <Textarea appearance="filled-darker" rows={4} value={note} placeholder="Findings, access, photos taken…" onChange={(_, d) => setNote(d.value)} />
              </Field>
            </>
          )}
          {kind === 'document' && (
            <>
              <Field label={`SharePoint · Variable WO / ${r.ref}`} required>
                <div className={s.fileChips} role="group" aria-label="Documents">
                  {SHAREPOINT_FILES.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      aria-pressed={files.includes(f.name)}
                      className={mergeClasses(s.chip, files.includes(f.name) && s.chipOn)}
                      onClick={() => setFiles((x) => (x.includes(f.name) ? x.filter((n) => n !== f.name) : [...x, f.name]))}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Message (optional)">
                <Textarea appearance="filled-darker" rows={3} value={note} onChange={(_, d) => setNote(d.value)} />
              </Field>
            </>
          )}
          {kind === 'teams' && (
            <Field label={`Post to ${TEAMS_CHANNEL}`} required>
              <Textarea appearance="filled-darker" rows={4} value={note} onChange={(_, d) => setNote(d.value)} />
            </Field>
          )}
          <Text className={s.effect}>{effect[kind]}</Text>
        </div>
      </DrawerBody>

      <DrawerFooter className={s.footer}>
        <Button size="large" onClick={() => onOpenChange(false)}>Close</Button>
        <Button size="large" className={s.dark} disabled={!valid} onClick={save}>Save</Button>
      </DrawerFooter>
    </OverlayDrawer>
  );
}
