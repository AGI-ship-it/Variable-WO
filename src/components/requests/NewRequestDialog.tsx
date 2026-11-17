import {
  Button,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
  Field,
  Input,
  OverlayDrawer,
  Select,
  Textarea,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { PEOPLE, SITE_SUPERVISORS } from '../../data/mockM365Data';
import { useCrm } from '../../state/CrmContext';
import type { VRChannel, VRRequestType, VariableRequest } from '../../types/crm';

const FORM_GREEN = '#2F7A4D';
const SITE_TEAL = '#0E6E74';
const TYPE_PURPLE = '#4A1D7A';

const useStyles = makeStyles({
  drawer: { width: '560px', maxWidth: '100vw' },
  header: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, paddingBottom: tokens.spacingVerticalL },
  title: { fontSize: '20px', lineHeight: '28px', fontWeight: tokens.fontWeightSemibold },
  subtitle: { display: 'block', color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase300, marginTop: '2px', fontWeight: tokens.fontWeightRegular },
  body: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, paddingTop: tokens.spacingVerticalL, paddingBottom: tokens.spacingVerticalL, '& > *': { flexShrink: 0 } },
  label: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground3, display: 'block', marginBottom: '8px' },

  seg: { display: 'inline-flex', padding: '3px', gap: '2px', borderRadius: '10px', backgroundColor: tokens.colorNeutralBackground3 },
  segBtn: {
    border: 'none', background: 'none', font: 'inherit', fontSize: '13px', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer',
    color: tokens.colorNeutralForeground2,
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '1px' },
  },
  segOn: { backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1, fontWeight: tokens.fontWeightSemibold, boxShadow: tokens.shadow2 },

  // The intake form, styled like the client request form / site team app
  form: { border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: '10px', overflow: 'hidden', backgroundColor: tokens.colorNeutralBackground1 },
  formHead: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '10px 16px',
    color: '#fff', fontSize: '13px',
  },
  formHeadTitle: { fontWeight: tokens.fontWeightBold },
  formHeadClient: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.95 },
  formBody: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', '@media (max-width: 480px)': { gridTemplateColumns: '1fr' } },
  pills: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  pill: {
    border: `1px solid ${tokens.colorNeutralStroke1}`, backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1,
    font: 'inherit', fontSize: '13px', padding: '7px 14px', borderRadius: '999px', cursor: 'pointer',
    ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover },
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '2px' },
  },
  pillOn: {
    backgroundColor: TYPE_PURPLE, color: '#fff', fontWeight: tokens.fontWeightSemibold, border: `1px solid ${TYPE_PURPLE}`,
    ':hover': { backgroundColor: TYPE_PURPLE },
  },
  photos: {
    display: 'inline-flex', alignItems: 'center', gap: '6px', alignSelf: 'flex-start', height: '32px', padding: '0 12px', borderRadius: '6px',
    border: `1px solid ${tokens.colorPaletteLavenderBorderActive}`, backgroundColor: tokens.colorPaletteLavenderBackground2,
    font: 'inherit', fontSize: '13px', color: tokens.colorNeutralForeground1, cursor: 'pointer',
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '2px' },
  },
  photosEmpty: { backgroundColor: tokens.colorNeutralBackground1, border: `1px dashed ${tokens.colorNeutralStroke1}`, color: tokens.colorNeutralForeground3 },
  photosRow: { display: 'flex', alignItems: 'center', gap: '8px' },
  clear: { border: 'none', background: 'none', font: 'inherit', fontSize: '12px', color: tokens.colorNeutralForeground3, cursor: 'pointer', textDecoration: 'underline' },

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
  btn: { height: '34px', borderRadius: '8px', fontSize: '14px' },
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

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** New lead side panel: the same intake form the client and site teams use, plus the internal fields D365 needs. */
export function NewRequestDialog({ open, onOpenChange, onCreated }: Props) {
  const s = useStyles();
  const { contracts, addRequest } = useCrm();
  const first = contracts[0];

  const [channel, setChannel] = useState<VRChannel>('Client form');
  const [contract, setContract] = useState(first?.code ?? '');
  const [name, setName] = useState(PEOPLE.client.name);
  const [description, setDescription] = useState('');
  const [requestType, setRequestType] = useState<VRRequestType>('Additional service');
  const [neededBy, setNeededBy] = useState('');
  const [photos, setPhotos] = useState(0);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [supervisor, setSupervisor] = useState(first ? ownerFor(first.site) : SITE_SUPERVISORS[0].name);
  const [submitted, setSubmitted] = useState(false);
  const [created, setCreated] = useState<VariableRequest | null>(null);

  const c = useMemo(() => contracts.find((x) => x.code === contract), [contracts, contract]);
  const errors = { contract: !c, name: !name.trim(), description: !description.trim() };
  const site = channel === 'Site app';

  const reset = () => {
    setChannel('Client form'); setContract(first?.code ?? ''); setName(PEOPLE.client.name); setDescription('');
    setRequestType('Additional service'); setNeededBy(''); setPhotos(0); setTitle(''); setLocation('');
    setSupervisor(first ? ownerFor(first.site) : SITE_SUPERVISORS[0].name); setSubmitted(false); setCreated(null);
  };
  const close = () => { reset(); onOpenChange(false); };

  const pickChannel = (ch: VRChannel) => {
    setChannel(ch);
    setName(ch === 'Site app' ? supervisor : PEOPLE.client.name);
  };
  const pickContract = (code: string) => {
    setContract(code);
    const next = contracts.find((x) => x.code === code);
    if (next) {
      const owner = ownerFor(next.site);
      if (site && name === supervisor) setName(owner);
      setSupervisor(owner);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!c || Object.values(errors).some(Boolean)) return;
    const desc = description.trim();
    // Scope defaults to the first sentence of the request when left blank
    const sentence = desc.split(/(?<=[.!?])\s|\n/)[0].replace(/[.!?]$/, '');
    const scope = title.trim() || (sentence.length <= 100 ? sentence : `${sentence.slice(0, 100).replace(/\s+\S*$/, '')}…`);
    const r = addRequest({
      client: c.client, site: c.site, contract: c.code, location: location.trim() || undefined, title: scope, description: desc,
      channel, requestType,
      requestedBy: `${name.trim()} · ${site ? 'Site team' : 'Facilities manager'}`,
      neededBy: neededBy || undefined, supervisor, attachments: photos,
    });
    setCreated(r);
  };

  const headColor = site ? SITE_TEAL : FORM_GREEN;

  return (
    <OverlayDrawer className={s.drawer} position="end" open={open} onOpenChange={(_, d) => (d.open ? onOpenChange(true) : close())}>
      <DrawerHeader className={s.header}>
        <DrawerHeaderTitle action={<Button appearance="subtle" aria-label="Close" icon={<X size={18} />} onClick={close} />}>
          <span className={s.title}>{created ? 'Lead created' : 'New lead'}</span>
          <span className={s.subtitle}>
            {created ? `${created.leadId} · ${created.ref}` : 'Raise extra work the same way the client form and site app do'}
          </span>
        </DrawerHeaderTitle>
      </DrawerHeader>

      {created ? (
        <>
          <DrawerBody className={s.body}>
            <div className={s.done}>
              <div className={s.doneBox} role="status">
                Request <strong>{created.ref}</strong> submitted. {created.supervisor} has it, through the {created.channel === 'Site app' ? 'site team app' : 'client request form'}.
              </div>
              {created.duplicateOfRef && (
                <div className={s.warnBox}>Possible duplicate of {created.duplicateOfRef} at {created.site}. Check before pricing.</div>
              )}
              <div className={s.group}>
                <span className={s.label} style={{ marginBottom: 0 }}>Lead in D365</span>
                <div className={s.kv}>
                  <span className={s.k}>Lead</span><span className={s.v}>{created.leadId}</span>
                  <span className={s.k}>Request</span><span className={s.v} title={created.title}>{created.title}</span>
                  <span className={s.k}>Client</span><span className={s.v}>{created.client}</span>
                  <span className={s.k}>Site</span><span className={s.v}>{created.site}{created.location ? ` · ${created.location}` : ''}</span>
                  <span className={s.k}>Contract</span><span className={s.v}>{created.contract} · matched</span>
                  <span className={s.k}>Type</span><span className={s.v}>{created.requestType === 'Full project' ? 'Full project (AC, MEP)' : 'Additional service'}</span>
                  {created.neededBy && <><span className={s.k}>Needed by</span><span className={s.v}>{fmtDate(created.neededBy)}</span></>}
                  <span className={s.k}>Photos</span><span className={s.v}>{photos ? `${photos} attached` : 'None'}</span>
                </div>
              </div>
              <div className={s.typeNote}>The client has been sent an acknowledgement with {created.ref}.</div>
            </div>
          </DrawerBody>
          <DrawerFooter className={s.footer}>
            <Button className={s.btn} onClick={reset}>Raise another</Button>
            <Button className={s.btn} appearance="primary" onClick={() => { const r = created; reset(); onCreated(r); }}>Open the lead</Button>
          </DrawerFooter>
        </>
      ) : (
        <form onSubmit={submit} noValidate style={{ display: 'contents' }}>
          <DrawerBody className={s.body}>
            <div>
              <span className={s.label}>Raised through</span>
              <div className={s.seg} role="radiogroup" aria-label="Channel">
                {(['Client form', 'Site app'] as VRChannel[]).map((ch) => (
                  <button key={ch} type="button" role="radio" aria-checked={channel === ch} className={mergeClasses(s.segBtn, channel === ch && s.segOn)} onClick={() => pickChannel(ch)}>
                    {ch === 'Site app' ? 'Site team app' : 'Client request form'}
                  </button>
                ))}
              </div>
            </div>

            <section className={s.form} aria-label="Request extra work">
              <div className={s.formHead} style={{ backgroundColor: headColor }}>
                <span className={s.formHeadTitle}>Al Ghurair FM · {site ? 'Site team · Raise extra work' : 'Request extra work'}</span>
                <span className={s.formHeadClient}>{c?.client}</span>
              </div>
              <div className={s.formBody}>
                <div className={s.grid}>
                  <Field label="Your name" required validationMessage={submitted && errors.name ? 'Enter a name' : undefined}>
                    <Input value={name} onChange={(_, d) => setName(d.value)} />
                  </Field>
                  <Field label="Site" required validationMessage={submitted && errors.contract ? 'Choose a site' : undefined}>
                    <Select value={contract} onChange={(_, d) => pickContract(d.value)}>
                      {contracts.map((x) => <option key={x.code} value={x.code}>{x.site}</option>)}
                    </Select>
                  </Field>
                </div>
                <Field label="What do you need?" required validationMessage={submitted && errors.description ? 'Describe the work' : undefined}>
                  <Textarea rows={3} resize="vertical" value={description} placeholder="e.g. Please quote to replace the two rooftop package AC units serving the Block B retail corridor." onChange={(_, d) => setDescription(d.value)} />
                </Field>
                <Field label="Request type">
                  <div className={s.pills} role="radiogroup" aria-label="Request type">
                    {([['Additional service', 'Additional service'], ['Full project', 'Full project (AC, MEP)']] as [VRRequestType, string][]).map(([k, label]) => (
                      <button key={k} type="button" role="radio" aria-checked={requestType === k} className={mergeClasses(s.pill, requestType === k && s.pillOn)} onClick={() => setRequestType(k)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </Field>
                <div className={s.grid}>
                  <Field label="Needed by"><Input type="date" value={neededBy} onChange={(_, d) => setNeededBy(d.value)} /></Field>
                  <Field label="Attachments">
                    <div className={s.photosRow}>
                      <button type="button" className={mergeClasses(s.photos, !photos && s.photosEmpty)} onClick={() => setPhotos((n) => n + 1)} title="Add a photo">
                        <span aria-hidden>📷</span>{photos ? `${photos} photo${photos === 1 ? '' : 's'}` : 'Add photos'}
                      </button>
                      {photos > 0 && <button type="button" className={s.clear} onClick={() => setPhotos(0)}>Clear</button>}
                    </div>
                  </Field>
                </div>
              </div>
            </section>

            <div className={s.group}>
              <div className={s.groupHead}>
                <span className={s.label} style={{ marginBottom: 0 }}>Internal</span>
                <span className={s.groupNote}>Not shown to the client</span>
              </div>
              <Field label="Scope (lead title)" hint="Leave blank to use the first sentence of the request.">
                <Input value={title} onChange={(_, d) => setTitle(d.value)} placeholder="e.g. Replace two rooftop package AC units" />
              </Field>
              <div className={s.grid}>
                <Field label="Location on site"><Input value={location} placeholder="e.g. roof, Block B" onChange={(_, d) => setLocation(d.value)} /></Field>
                <Field label="Owner (site supervisor)">
                  <Select value={supervisor} onChange={(_, d) => setSupervisor(d.value)}>
                    {SITE_SUPERVISORS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                  </Select>
                </Field>
              </div>
              {c && <span className={s.groupNote}>Contract {c.code} · {c.name}</span>}
            </div>

            <div className={s.group}>
              <span className={s.label} style={{ marginBottom: 0 }}>What happens on submit</span>
              <ul className={s.ticks}>
                <li className={s.tick}><span className={s.tickMark} aria-hidden>✓</span>One reference (REQ) that follows the work all the way to the invoice.</li>
                <li className={s.tick}><span className={s.tickMark} aria-hidden>✓</span>D365 creates a lead pre-filled from this form and matches the contract.</li>
                <li className={s.tick}><span className={s.tickMark} aria-hidden>✓</span>The client gets an acknowledgement with the reference.</li>
              </ul>
              <div className={s.typeNote}>
                {requestType === 'Full project'
                  ? 'Full project: usually above AED 100,000, so it needs G2 (Commercial manager) after G1.'
                  : 'Additional service: usually small, so G1 (Site manager) approval is enough.'}
              </div>
            </div>
          </DrawerBody>
          <DrawerFooter className={s.footer}>
            <Button className={s.btn} onClick={close}>Cancel</Button>
            <Button className={s.btn} appearance="primary" type="submit">Submit request</Button>
          </DrawerFooter>
        </form>
      )}
    </OverlayDrawer>
  );
}
