import {
  Button,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
  Dropdown,
  Field,
  Input,
  Option,
  OverlayDrawer,
  Textarea,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { DateInput } from '../DateInput';
import { ChevronDown, X } from 'lucide-react';
import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { SITE_SUPERVISORS } from '../../data/mockM365Data';
import { formatDate } from '../../lib/format';
import { useCrm } from '../../state/CrmContext';
import { useNotify } from '../../lib/toast';
import { VR_PRIORITIES, type SurveyPhoto, type VRPriority, type VRRequestType, type VariableRequest } from '../../types/crm';

// Tab in an empty field fills in its example text (without "e.g."); a second Tab moves on.
const tabFill = (set: (v: string) => void) => (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  const el = e.currentTarget;
  if (e.key !== 'Tab' || e.shiftKey || el.value || !el.placeholder) return;
  e.preventDefault();
  set(el.placeholder.replace(/^e\.g\.\s*/, ''));
};
const priorityText = (p: VRPriority) => `${p} · ${VR_PRIORITIES.find((x) => x.id === p)?.hint ?? ''}`;
import { SurveyPhotos } from './SurveyPhotos';
import { ds } from '../../design/colors';
import { HEADING_FONT } from '../../design/type';


const useStyles = makeStyles({
  drawer: { width: '560px', maxWidth: '100vw' },
  header: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, paddingBottom: tokens.spacingVerticalL },
  title: { fontFamily: HEADING_FONT, fontSize: '20px', lineHeight: '28px', fontWeight: tokens.fontWeightBold, color: ds.ink },
  subtitle: { display: 'block', color: ds.inkMuted, fontSize: '14px', marginTop: '4px', fontWeight: tokens.fontWeightRegular },
  body: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, paddingTop: tokens.spacingVerticalL, paddingBottom: tokens.spacingVerticalL, '& > *': { flexShrink: 0 } },
  label: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3, display: 'block', marginBottom: '8px' },

  // Form pattern: section captions, bold labels with red asterisks, filled grey inputs, radio pills
  form: {
    display: 'flex', flexDirection: 'column', gap: '18px',
  },
  section: {
    textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '12px', fontWeight: tokens.fontWeightBold,
    color: ds.inkMuted, marginTop: '10px', marginBottom: '-4px',
  },
  grid: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '18px' },
  pills: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  typePill: {
    height: '38px', padding: '0 18px', borderRadius: '999px', border: `1px solid ${tokens.colorNeutralStroke1}`, backgroundColor: ds.white,
    font: 'inherit', fontSize: '14px', fontWeight: tokens.fontWeightRegular, color: ds.ink, cursor: 'pointer',
    ':hover': { backgroundColor: ds.neutral200 },
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '2px' },
  },
  typePillOn: { backgroundColor: ds.purple800, color: ds.white, border: `1px solid ${ds.purple800}`, fontWeight: tokens.fontWeightSemibold, ':hover': { backgroundColor: ds.purple1000 } },
  pill: {
    display: 'inline-flex', alignItems: 'center', gap: '10px', height: '38px', padding: '0 18px 0 14px', borderRadius: '999px',
    border: `1px solid ${tokens.colorNeutralStroke1}`, backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1,
    font: 'inherit', fontSize: '15px', fontWeight: tokens.fontWeightSemibold, cursor: 'pointer',
    ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover },
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '2px' },
  },
  pillOn: { border: `1.5px solid ${ds.neutral1000}`, backgroundColor: ds.magenta50, ':hover': { backgroundColor: ds.magenta50 } },
  radio: { width: '16px', height: '16px', borderRadius: '50%', border: `1.5px solid ${tokens.colorNeutralForeground3}`, boxSizing: 'border-box', flexShrink: 0 },
  radioOn: { border: `5px solid ${tokens.colorNeutralForeground1}` },
  photos: {
    display: 'inline-flex', alignItems: 'center', gap: '6px', alignSelf: 'flex-start', height: '38px', padding: '0 14px', borderRadius: '6px',
    border: `1px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: tokens.colorNeutralBackground3,
    font: 'inherit', fontSize: '14px', color: tokens.colorNeutralForeground2, cursor: 'pointer',
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '2px' },
  },
  photosOn: { border: `1px solid ${tokens.colorNeutralStroke1}`, color: tokens.colorNeutralForeground1 },
  photosRow: { display: 'flex', alignItems: 'center', gap: '8px' },
  clear: { border: 'none', background: 'none', font: 'inherit', fontSize: '12px', color: tokens.colorNeutralForeground3, cursor: 'pointer', textDecoration: 'underline' },

  internal: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', borderRadius: '10px', backgroundColor: ds.neutral200, border: `1px solid ${tokens.colorNeutralStroke3}`, marginTop: '6px' },
  internalHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' },
  guide: { margin: 0, fontSize: '13px', lineHeight: '18px', color: tokens.colorNeutralForeground3 },
  // Internal fields and the submit explainer
  group: { backgroundColor: tokens.colorNeutralBackground2, borderRadius: '10px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' },
  groupHead: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' },
  groupNote: { fontSize: '12px', color: tokens.colorNeutralForeground3 },
  ticks: { margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' },
  tick: { display: 'flex', gap: '8px' },
  tickMark: { color: tokens.colorStatusSuccessForeground1, fontWeight: tokens.fontWeightBold },
  typeNote: { fontSize: '13px', padding: '10px 12px', borderRadius: '8px', backgroundColor: tokens.colorPaletteLavenderBackground2, color: tokens.colorNeutralForeground1 },

  // Confirmation
  done: { display: 'flex', flexDirection: 'column', gap: '14px' },
  doneBox: {
    padding: '14px 16px', borderRadius: '10px', fontSize: '14px', lineHeight: '20px',
    backgroundColor: tokens.colorStatusSuccessBackground1, border: `1px solid ${tokens.colorStatusSuccessBorder1}`, color: tokens.colorNeutralForeground1,
  },
  warnBox: { padding: '10px 12px', borderRadius: '8px', fontSize: '13px', backgroundColor: tokens.colorStatusWarningBackground1, color: tokens.colorNeutralForeground1 },
  kv: { display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: '8px', columnGap: '12px', fontSize: '13px' },
  k: { color: tokens.colorNeutralForeground3 },
  v: { fontWeight: tokens.fontWeightSemibold, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },

  footer: { borderTop: `1px solid ${tokens.colorNeutralStroke2}`, justifyContent: 'flex-end', gap: tokens.spacingHorizontalM, paddingTop: tokens.spacingVerticalL },
  btn: { height: '38px', minWidth: '96px', borderRadius: '6px', fontSize: '15px', fontWeight: tokens.fontWeightSemibold },
  primary: { backgroundColor: ds.purple800, ':hover': { backgroundColor: ds.purple1000 }, ':hover:active': { backgroundColor: ds.purple1000 } },
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when the user opens the newly created lead. */
  onCreated: (r: VariableRequest) => void;
}

/** The site supervisor who looks after a site (first two words of the site name appear in their title). */
const ownerFor = (site: string) => {
  const key = site.split(/[ ,]+/).slice(0, 2).join(' ').toLowerCase();
  return (SITE_SUPERVISORS.find((p) => p.title.toLowerCase().includes(key)) ?? SITE_SUPERVISORS[0]).name;
};


/** New lead side panel: the same intake form the client and site teams use, plus the internal fields D365 needs. */
export function NewRequestDialog({ open, onOpenChange, onCreated }: Props) {
  const s = useStyles();
  const { contracts, addRequest } = useCrm();
  const notify = useNotify();
  const first = contracts[0];

  const [contract, setContract] = useState(first?.code ?? '');
  const [requestType, setRequestType] = useState<VRRequestType>('Additional service');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [location, setLocation] = useState('');
  const [neededBy, setNeededBy] = useState('');
  const [attachments, setAttachments] = useState<SurveyPhoto[]>([]);
  const [supervisor, setSupervisor] = useState(first ? ownerFor(first.site) : SITE_SUPERVISORS[0].name);
  const [contact, setContact] = useState('');
  const [priority, setPriority] = useState<VRPriority>('Normal');
  const [surveyor, setSurveyor] = useState(first ? ownerFor(first.site) : SITE_SUPERVISORS[0].name);
  const [submitted, setSubmitted] = useState(false);
  const [created, setCreated] = useState<VariableRequest | null>(null);

  const c = useMemo(() => contracts.find((x) => x.code === contract), [contracts, contract]);
  const errors = { contract: !c, title: !title.trim(), contact: !contact.trim() };

  const reset = () => {
    setNeededBy(''); setAttachments([]);
    setContract(first?.code ?? ''); setRequestType('Additional service'); setTitle(''); setDetails(''); setLocation('');
    setSupervisor(first ? ownerFor(first.site) : SITE_SUPERVISORS[0].name); setSubmitted(false); setCreated(null);
    setContact(''); setPriority('Normal'); setSurveyor(first ? ownerFor(first.site) : SITE_SUPERVISORS[0].name);
  };
  const close = () => { reset(); onOpenChange(false); };

  const pickContract = (code: string) => {
    setContract(code);
    const next = contracts.find((x) => x.code === code);
    if (next) { setSupervisor(ownerFor(next.site)); setSurveyor(ownerFor(next.site)); }
  };

  // Raised by the project manager or site supervisor after discussing the work, not by the client.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!c || Object.values(errors).some(Boolean)) return;
    const r = addRequest({
      client: c.client, site: c.site, contract: c.code, location: location.trim() || undefined,
      title: title.trim(), description: details.trim() || title.trim(),
      channel: 'Site app', requestType,
      requestedBy: contact.trim(), priority, surveyor,
      supervisor, attachments, neededBy: neededBy || undefined,
    });
    setCreated(r);
  };

  return (
    <OverlayDrawer className={s.drawer} position="end" open={open} onOpenChange={(_, d) => (d.open ? onOpenChange(true) : close())}>
      <DrawerHeader className={s.header}>
        <DrawerHeaderTitle action={<Button appearance="subtle" aria-label="Close" icon={<X size={18} />} onClick={close} />}>
          <span className={s.title}>{created ? 'Lead created' : 'Create lead'}</span>
          <span className={s.subtitle}>
            {created ? created.ref : 'Raised by the project manager or site supervisor'}
          </span>
        </DrawerHeaderTitle>
      </DrawerHeader>

      {created ? (
        <>
          <DrawerBody className={s.body}>
            <div className={s.done}>
              <div className={s.doneBox} role="status">
                Request <strong>{created.ref}</strong> created. {created.supervisor} owns it. Create the D365 lead from step 1 of the checklist.
              </div>
              <div className={s.group}>
                <span className={s.label} style={{ marginBottom: 0 }}>Lead in D365</span>
                <div className={s.kv}>
                  <span className={s.k}>D365 lead</span><span className={s.v}>Not created yet</span>
                  <span className={s.k}>Scope</span><span className={s.v} title={created.title}>{created.title}</span>
                  <span className={s.k}>Client</span><span className={s.v}>{created.client}</span>
                  <span className={s.k}>Site</span><span className={s.v}>{created.site}{created.location ? ` · ${created.location}` : ''}</span>
                  <span className={s.k}>Contract</span><span className={s.v}>{created.contract} · matched</span>
                  <span className={s.k}>Type</span><span className={s.v}>{created.requestType === 'Full project' ? 'Full project (AC, MEP)' : 'Additional service'}</span>
                  <span className={s.k}>Owner</span><span className={s.v}>{created.supervisor}</span>
                </div>
              </div>
            </div>
          </DrawerBody>
          <DrawerFooter className={s.footer}>
            <Button className={s.btn} onClick={reset}>Create another</Button>
            <Button className={mergeClasses(s.btn, s.primary)} appearance="primary" onClick={() => { const r = created; reset(); onCreated(r); }}>Open the lead</Button>
          </DrawerFooter>
        </>
      ) : (
        <form onSubmit={submit} noValidate style={{ display: 'contents' }}>
          <DrawerBody className={s.body}>
            <div className={s.form}>
              <div className={s.grid}>
                <Field label="Site" required validationMessage={submitted && errors.contract ? 'Choose a site' : undefined}>
                  <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" value={c?.site ?? ''} selectedOptions={contract ? [contract] : []} onOptionSelect={(_, d) => d.optionValue && pickContract(d.optionValue)}>
                    {contracts.map((x) => <Option key={x.code} value={x.code} text={x.site}>{x.site}</Option>)}
                  </Dropdown>
                </Field>
                <Field label="Client account" hint="Filled in from the site's contract">
                  <Input appearance="filled-darker" value={c ? `${c.client} · ${c.clientCode}` : ''} readOnly />
                </Field>
                <Field label="Contract number" hint={c ? `Found in D365: active to ${formatDate(c.end)} · parent job ${c.parentJob}` : undefined}>
                  <Input appearance="filled-darker" value={c?.code ?? ''} readOnly />
                </Field>
                <Field label="Contract details">
                  <Input appearance="filled-darker" value={c?.name ?? ''} readOnly />
                </Field>
                <Field label="Request type" required>
                  <div className={s.pills} role="radiogroup" aria-label="Request type">
                    {([['Additional service', 'Additional service'], ['Full project', 'Full project (AC, MEP)']] as [VRRequestType, string][]).map(([k, label]) => (
                      <button key={k} type="button" role="radio" aria-checked={requestType === k} className={mergeClasses(s.typePill, requestType === k && s.typePillOn)} onClick={() => setRequestType(k)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
              <Field label="Scope or work title" required validationMessage={submitted && errors.title ? 'Enter the scope' : undefined}>
                <Input appearance="filled-darker" value={title} placeholder="e.g. Replace two rooftop package AC units" onChange={(_, d) => setTitle(d.value)} onKeyDown={tabFill(setTitle)} />
              </Field>
              <Field label="More details on the scope">
                <Textarea appearance="filled-darker" rows={4} resize="vertical" value={details} placeholder="e.g. Units serve the Block B retail corridor. Access via the service road; crane permit needed." onChange={(_, d) => setDetails(d.value)} onKeyDown={tabFill(setDetails)} />
              </Field>
              <div className={s.grid}>
                <Field label="Location on site">
                  <Input appearance="filled-darker" value={location} placeholder="e.g. roof, Block B" onChange={(_, d) => setLocation(d.value)} onKeyDown={tabFill(setLocation)} />
                </Field>
                <Field label="Needed by">
                  <DateInput appearance="filled-darker" value={neededBy} onChange={(dv) => setNeededBy(dv)} />
                </Field>
                <Field label="Priority">
                  <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" value={priorityText(priority)} selectedOptions={[priority]} onOptionSelect={(_, d) => d.optionValue && setPriority(d.optionValue as VRPriority)}>
                    {VR_PRIORITIES.map((p) => <Option key={p.id} value={p.id} text={priorityText(p.id)}>{priorityText(p.id)}</Option>)}
                  </Dropdown>
                </Field>
                <Field label="Client contact" required validationMessage={submitted && errors.contact ? 'Enter who asked for the work' : undefined}>
                  <Input appearance="filled-darker" value={contact} placeholder="e.g. Khalid Al Suwaidi · Facilities manager" onChange={(_, d) => setContact(d.value)} onKeyDown={tabFill(setContact)} />
                </Field>
                <Field label="Owner" required>
                  <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" value={supervisor} selectedOptions={[supervisor]} onOptionSelect={(_, d) => d.optionValue && setSupervisor(d.optionValue)}>
                    {SITE_SUPERVISORS.map((p) => <Option key={p.name} value={p.name}>{p.name}</Option>)}
                  </Dropdown>
                </Field>
                <Field label="Assign site survey to">
                  <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" value={surveyor} selectedOptions={[surveyor]} onOptionSelect={(_, d) => d.optionValue && setSurveyor(d.optionValue)}>
                    {SITE_SUPERVISORS.map((p) => <Option key={p.name} value={p.name}>{p.name}</Option>)}
                  </Dropdown>
                </Field>
              </div>
              <Field label="Attachments">
                <SurveyPhotos photos={attachments} editable large onChange={setAttachments} onError={(m) => notify('Photos not added', m)} />
              </Field>
            </div>
          </DrawerBody>
          <DrawerFooter className={s.footer}>
            <Button className={s.btn} onClick={close}>Cancel</Button>
            <Button className={mergeClasses(s.btn, s.primary)} appearance="primary" type="submit">Create lead</Button>
          </DrawerFooter>
        </form>
      )}
    </OverlayDrawer>
  );
}
