/** Varia (Variable Work Order Copilot): a chat drawer scoped to one lead, opened from the "Ask Varia" button on the lead. Ported from the Lovable app. */
import { Button, Drawer, DrawerBody, Spinner, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { ArrowUp, Check, ClipboardCheck, Copy, ImagePlus, MessageSquare, MessagesSquare, Trash2, X, Calculator } from 'lucide-react';
import { resizeImage } from '../../lib/photos';
import { useCrm } from '../../state/CrmContext';
import { LeadComms } from './LeadComms';
import { VariaIcon } from './VariaIcon';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Activity, Contract, VariableRequest } from '../../types/crm';
import { askLeadCopilot, copilotMode, type LeadMessage } from '../../lib/copilot';
import { leadContext } from '../../lib/leadCopilot';
import { findGaps, costDrivers, sentences } from '../../lib/surveyAi';
import { formatAED, formatDate } from '../../lib/format';
import { requestValue, requestMargin, requestCost, lineCost, linePrice } from '../../lib/vr';
import { MARGIN_FLOOR } from '../../data/mockM365Data';
import { ds } from '../../design/colors';

// Chats are kept per lead while the app is open.
const history = new Map<string, LeadMessage[]>();
const TABS = ['Chat', 'Survey', 'Estimator', 'Comms'] as const;
type Section = typeof TABS[number];
const icons = { Chat: MessageSquare, Survey: ClipboardCheck, Estimator: Calculator, Comms: MessagesSquare };
const prompts: Record<Section, string[]> = {
  Chat: ['Recap this lead', 'What should I do next?', 'What could delay this job?'],
  Survey: ['What is missing from this survey?', 'Draft a site survey checklist', 'Review access and safety risks'],
  Estimator: ['Review the pricing and margin', 'Compare the pricing drafts', 'What costs might we have missed?'],
  Comms: ['Draft a client progress update', 'Draft a request for the PO', 'Draft a handover to Finance'],
};
const useStyles = makeStyles({
  drawer: { width: '560px', maxWidth: '100vw', backgroundColor: tokens.colorNeutralBackground1, alignItems: 'stretch' },
  head: { width: '100%', boxSizing: 'border-box', backgroundColor: ds.white, color: ds.neutral1000, padding: '22px 24px 6px', flexShrink: 0 },
  titleText: { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
  subtitle: { fontSize: '12px', color: ds.neutral600, fontWeight: 400 },
  titleRow: { display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '14px' },
  title: { fontSize: '20px', fontWeight: 700, margin: 0, lineHeight: '26px', color: ds.neutral1000 },
  badge: { padding: '3px 10px', borderRadius: '20px', backgroundColor: ds.purple50, border: `1px solid ${ds.purple200}`, color: ds.purple600, fontSize: '11px', fontWeight: 700 },
  ground: { color: ds.neutral600, fontSize: '13px', lineHeight: '20px', marginBottom: '12px', '& strong': { color: ds.neutral1000 } },
  tags: { display: 'flex', flexWrap: 'wrap', gap: '7px' },
  tag: { padding: '4px 10px', fontSize: '12px', borderRadius: '999px', border: `1px solid ${ds.magenta50}`, color: ds.neutral800, backgroundColor: ds.magenta25 },
  close: { color: ds.neutral800, minWidth: '32px', ':hover': { color: ds.neutral1000, backgroundColor: ds.neutral300 } },
  tabs: { width: '100%', boxSizing: 'border-box', display: 'flex', gap: '8px', padding: '14px 20px', borderTop: `1px solid ${ds.magenta50}`, flexShrink: 0, backgroundColor: ds.white, overflowX: 'auto' },
  tab: { flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '6px', height: '34px', padding: '0 14px', borderRadius: '999px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white, color: ds.neutral800, fontFamily: 'inherit', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transitionProperty: 'background-color, color, border-color', transitionDuration: '120ms', ':hover': { backgroundColor: ds.neutral200, color: ds.neutral1000 }, ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '2px' } },
  active: { color: ds.purple800, backgroundColor: ds.purple50, border: `1px solid ${ds.purple150}`, ':hover': { backgroundColor: ds.purple100, color: ds.purple800 } },
  body: { padding: 0, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' },
  scroll: { flex: 1, overflowY: 'auto', padding: '22px', minHeight: 0 },
  intro: { display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14px', lineHeight: '23px', color: tokens.colorNeutralForeground2 },
  message: { display: 'flex', gap: '10px', marginBottom: '22px', fontSize: '14px', lineHeight: '22px' },
  user: { justifyContent: 'flex-end' },
  bubble: { padding: '10px 14px', borderRadius: '14px 14px 4px 14px', backgroundColor: ds.neutral1000, color: ds.white, maxWidth: '88%', whiteSpace: 'pre-wrap' },
  answer: { minWidth: 0, flex: 1, overflowWrap: 'anywhere', '& p': { marginTop: 0, marginBottom: '10px' }, '& ul, & ol': { paddingLeft: '22px' }, '& pre': { overflowX: 'auto' }, '& a': { color: ds.purple600 }, '& table': { borderCollapse: 'collapse', marginBottom: '10px' }, '& th, & td': { border: `1px solid ${tokens.colorNeutralStroke2}`, padding: '4px 8px', textAlign: 'left' } },
  footer: { padding: '12px 20px 14px', flexShrink: 0, backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0), ${ds.white} 18px)` },
  suggestions: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' },
  suggestion: { height: '30px', padding: '0 12px', fontSize: '12.5px', fontWeight: 500, borderRadius: '999px', backgroundColor: ds.white, color: ds.neutral1000, border: `1px solid ${ds.magenta50}`, boxShadow: '0 1px 2px rgba(24, 24, 27, 0.04)', ':hover': { border: `1px solid ${ds.purple200}`, color: ds.purple600, backgroundColor: ds.purple50 } },
  composer: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '10px 10px 8px 14px', borderRadius: '20px', backgroundColor: ds.white, border: `1px solid ${ds.magenta50}`, boxShadow: '0 4px 16px rgba(24, 24, 27, 0.06)', transitionProperty: 'border-color, box-shadow', transitionDuration: '150ms', ':focus-within': { border: `1px solid ${ds.purple200}`, boxShadow: '0 0 0 4px rgba(155, 0, 255, 0.10), 0 4px 16px rgba(24, 24, 27, 0.06)' } },
  input: { width: '100%', minHeight: '44px', maxHeight: '140px', border: 'none', outline: 'none', resize: 'none', padding: '2px 0', backgroundColor: 'transparent', fontFamily: 'inherit', fontSize: '14px', lineHeight: '21px', color: ds.neutral1000, '::placeholder': { color: ds.neutral600 } },
  attachRow: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' },
  attachChip: { display: 'inline-flex', alignItems: 'center', gap: '6px', height: '30px', padding: '0 4px 0 4px', borderRadius: '8px', border: `1px dashed ${ds.neutral400}`, backgroundColor: ds.neutral200, fontSize: '12px', color: ds.neutral800, maxWidth: '180px' },
  attachThumb: { width: '22px', height: '22px', borderRadius: '5px', objectFit: 'cover', flexShrink: 0 },
  attachName: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  attachX: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', border: 'none', borderRadius: '5px', backgroundColor: 'transparent', color: ds.neutral600, cursor: 'pointer', flexShrink: 0, ':hover': { backgroundColor: ds.magenta50 } },
  plus: { minWidth: '30px', width: '30px', height: '30px', borderRadius: '50%', border: `1px solid ${ds.magenta50}`, backgroundColor: ds.white, color: ds.neutral800, ':hover': { backgroundColor: ds.magenta25 } },
  bubblePhotos: { display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'flex-end', marginBottom: '6px' },
  bubbleThumb: { width: '64px', height: '48px', objectFit: 'cover', borderRadius: '8px', border: `1px solid ${ds.magenta50}` },
  userCol: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', maxWidth: '88%' },
  composerBar: { display: 'flex', alignItems: 'center', gap: '6px' },
  clear: { height: '30px', borderRadius: '999px', fontSize: '12px', color: ds.neutral600, border: `1px solid ${ds.magenta50}`, backgroundColor: ds.white, ':hover': { color: ds.neutral1000, backgroundColor: ds.magenta25 } },
  send: { marginLeft: 'auto', minWidth: '34px', width: '34px', height: '34px', borderRadius: '50%', border: 'none', backgroundColor: ds.purple600, color: ds.white, ':hover': { backgroundColor: ds.purple600, color: ds.white }, ':disabled': { backgroundColor: ds.neutral400, color: ds.white }, ':disabled:hover': { backgroundColor: ds.neutral400, color: ds.white } },
  note: { textAlign: 'center', fontSize: '11px', color: tokens.colorNeutralForeground3, marginTop: '8px' },
  draftTabs: { display: 'flex', gap: '6px', marginBottom: '12px', overflowX: 'auto', paddingBottom: '2px' },
  draftTab: { flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '6px', height: '30px', padding: '0 12px', borderRadius: '8px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white, color: ds.neutral800, fontFamily: 'inherit', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', ':hover': { backgroundColor: ds.neutral200 }, ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '2px' } },
  draftTabOn: { backgroundColor: ds.purple50, border: `1px solid ${ds.purple150}`, color: ds.purple800, ':hover': { backgroundColor: ds.purple100 } },
  draftTabQ: { padding: '0 6px', borderRadius: '999px', fontSize: '10.5px', lineHeight: '16px', backgroundColor: ds.white, color: ds.purple600, border: `1px solid ${ds.purple150}` },
  card: { border: `1px solid ${ds.magenta50}`, borderRadius: '16px', padding: '16px', marginBottom: '12px', fontSize: '13px', lineHeight: '21px', backgroundColor: ds.neutral200, overflow: 'hidden' },
  cardHead: { fontSize: '14px', fontWeight: 600, marginBottom: '8px' },
  // Same facts as the lead's own screens
  facts: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '12px' },
  fact: { display: 'flex', flexDirection: 'column', gap: '2px', padding: '8px 10px', borderRadius: '10px', backgroundColor: ds.white, border: `1px solid ${ds.magenta50}`, minWidth: 0 },
  factKey: { fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.neutral600 },
  factVal: { fontSize: '13px', fontWeight: 600, color: ds.neutral1000, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  findings: { margin: 0, padding: '10px 12px', borderRadius: '10px', backgroundColor: ds.white, border: `1px solid ${ds.magenta50}`, whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '13px', lineHeight: '20px', color: ds.neutral1000, maxHeight: '220px', overflowY: 'auto' },
  thumbs: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' },
  thumb: { width: '56px', height: '42px', objectFit: 'cover', borderRadius: '6px', border: `1px solid ${ds.magenta50}` },
  subHead: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.neutral600, margin: '4px 0 8px' },
  concern: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '10px 12px', borderRadius: '10px', backgroundColor: ds.white, border: `1px solid ${ds.magenta50}`, marginBottom: '8px', fontSize: '12.5px', lineHeight: '18px', color: ds.neutral1000 },
  concernMissing: { backgroundColor: ds.orange25, border: `1px solid ${ds.orange200}`, color: ds.orange1000 },
  totalRow: { '& td': { fontWeight: 700, borderBottom: 'none', borderTop: `1px solid ${ds.magenta50}` } },
  gapRow: { display: 'flex', gap: '8px', padding: '8px 10px', borderRadius: '10px', backgroundColor: ds.orange25, border: `1px solid ${ds.orange200}`, marginBottom: '6px', fontSize: '12.5px', lineHeight: '18px', color: ds.orange1000 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', '& th': { textAlign: 'left', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: ds.neutral600, padding: '6px 6px', borderBottom: `1px solid ${ds.magenta50}` }, '& td': { padding: '7px 6px', borderBottom: `1px solid ${ds.magenta25}`, verticalAlign: 'top', color: ds.neutral1000 }, '& td.n, & th.n': { textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' } },
  lineName: { fontWeight: 600 },
  lineMeta: { fontSize: '11.5px', color: ds.neutral600 },
  banner: { padding: '11px 16px', margin: '-16px -16px 14px', backgroundImage: `linear-gradient(100deg, ${ds.purple600}, ${ds.purple600})`, color: ds.white, fontWeight: 700, fontSize: '11px', letterSpacing: '0.08em' },
  error: { padding: '12px', borderRadius: '8px', color: tokens.colorStatusDangerForeground1, backgroundColor: tokens.colorStatusDangerBackground1, marginBottom: '14px', fontSize: '13px' },
});

export function LeadCopilot({ r, contract, activities, open, onClose }: { r: VariableRequest; contract?: Contract; activities: Activity[]; open: boolean; onClose: () => void }) {
  const s = useStyles();
  const [tab, setTab] = useState<Section>('Chat');
  // Estimator: which draft to show; defaults to the open draft
  const [estId, setEstId] = useState<string>();
  const [messages, setMessages] = useState<LeadMessage[]>(() => history.get(r.id) ?? []);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<number>();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lock = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [attached, setAttached] = useState<{ name: string; url: string }[]>([]);
  const [savedAt, setSavedAt] = useState<Set<number>>(new Set());
  const { updateRequest } = useCrm();
  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = 6 - attached.length;
    const picked = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, room);
    if (files.length > room) setError('Up to 6 photos per question.');
    try {
      const added = await Promise.all(picked.map(async (f) => ({ name: f.name, url: await resizeImage(f) })));
      setAttached((a) => [...a, ...added]);
    } catch { setError('Could not read that photo. Try a JPEG or PNG.'); }
  };
  const saveToSurvey = (i: number, photos: { name: string; url: string }[]) => {
    const now = new Date().toISOString();
    const files = [...(r.survey.photoFiles ?? []), ...photos.map((p, k) => ({ id: `ph-${Date.now().toString(36)}-${k}`, name: p.name, url: p.url, addedOn: now }))];
    updateRequest(r.id, { survey: { ...r.survey, photoFiles: files, photos: files.length } }, `${photos.length} site photo${photos.length === 1 ? '' : 's'} added to the survey from Varia.`);
    setSavedAt((x) => new Set(x).add(i));
  };
  useEffect(() => { if (open && !busy) inputRef.current?.focus(); }, [open, busy, tab]);
  useEffect(() => {
    if (tab === 'Chat') endRef.current?.scrollIntoView({ block: 'nearest' });
    else if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [messages, busy, tab, open]);
  const send = async (question = input) => {
    const photos = attached;
    const text = question.trim() || (photos.length ? 'What can you tell from these site photos?' : '');
    if (!text || lock.current) return;
    lock.current = true;
    const next: LeadMessage[] = [...messages, { role: 'user', content: text, ...(photos.length ? { photos } : {}) }];
    setMessages(next); history.set(r.id, next); setInput(''); setAttached([]); setError(''); setBusy(true); setTab('Chat');
    try {
      const result = await askLeadCopilot({ data: {
        context: leadContext(r, contract, activities),
        messages: next.map(({ role, content }) => ({ role, content })),
        ...(photos.length ? { photos: photos.map((p) => p.url) } : {}),
      } });
      if (result.ok) {
        const full: LeadMessage[] = [...next, { role: 'assistant', content: result.data }];
        setMessages(full); history.set(r.id, full);
      } else { setError(result.error); setInput(question); setAttached(photos); }
    } catch { setError('Varia could not be reached. Your question is kept below; try again when connected.'); setInput(question); setAttached(photos); }
    finally { setBusy(false); lock.current = false; }
  };
  const gaps = findGaps(r.survey.notes, r);
  return <Drawer type="overlay" position="end" open={open} onOpenChange={(_, d) => { if (!d.open) onClose(); }} className={s.drawer} aria-label="Ask Varia">
    <div className={s.head}>
      <div className={s.titleRow}><VariaIcon size={44} variant="badge" /><span className={s.titleText}><h2 className={s.title}>Ask Varia</h2><span className={s.subtitle}>Variable Work Order Copilot</span></span><span className={s.badge}>{copilotMode() === 'rules' ? 'RULES' : 'AI'}</span><Button appearance="subtle" className={s.close} icon={<X size={20} />} aria-label="Close Varia" onClick={onClose} /></div>
      <div className={s.ground}>Grounded on <strong>{r.client}</strong> · {r.leadId ?? r.ref}<br />{r.title}</div>
    </div>
    <div className={s.tabs} role="tablist" aria-label="Varia sections">{TABS.map((t) => { const Icon = icons[t]; return <button key={t} id={`copilot-${t}`} role="tab" aria-selected={tab === t} aria-controls="copilot-content" className={mergeClasses(s.tab, tab === t && s.active)} onClick={() => setTab(t)}><Icon size={15} />{t}</button>; })}</div>
    <DrawerBody className={s.body}>
      <div ref={scrollRef} className={s.scroll} id="copilot-content" role="tabpanel" aria-labelledby={`copilot-${tab}`}>
        {tab === 'Chat' ? <>
          {!messages.length && <div className={s.intro}><VariaIcon size={32} /><div>I’m Varia, your Variable Work Order Copilot. Ask me about this lead, survey findings, pricing or a client message. Everything I suggest is a draft until you confirm it.</div></div>}
          {messages.map((m, i) => <div key={i} className={mergeClasses(s.message, m.role === 'user' && s.user)}>{m.role === 'user' ? <div className={s.userCol}>
            {m.photos?.length ? <div className={s.bubblePhotos}>{m.photos.map((ph, k) => <img key={k} src={ph.url} alt={ph.name} title={ph.name} className={s.bubbleThumb} />)}</div> : null}
            <div className={s.bubble}>{m.content}</div>
            {m.photos?.length ? (savedAt.has(i)
              ? <span className={s.lineMeta} style={{ marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}><Check size={12} />Saved to the site survey</span>
              : <Button size="small" appearance="subtle" icon={<ImagePlus size={13} />} style={{ marginTop: 2 }} onClick={() => saveToSurvey(i, m.photos ?? [])}>Save to site survey</Button>) : null}
          </div> : <><VariaIcon size={32} /><div className={s.answer}><ReactMarkdown>{m.content}</ReactMarkdown><Button size="small" appearance="subtle" icon={<Copy size={13} />} onClick={async () => { try { await navigator.clipboard.writeText(m.content); setCopied(i); } catch { setError('Could not copy. Select the answer and copy it manually.'); } }}>{copied === i ? 'Copied' : 'Copy draft'}</Button></div></>}</div>)}
          {busy && <div className={s.message} role="status"><VariaIcon size={32} /><Spinner size="tiny" /><span>Reviewing this lead…</span></div>}
        </> : tab === 'Survey' ? <>
          {/* Mirrors this lead's Survey & Qualify screen */}
          <div className={s.card}>
            <div className={s.banner}>SITE SURVEY · {r.survey.completed ? 'RECORDED' : 'NOT RECORDED YET'}</div>
            <div className={s.facts}>
              <span className={s.fact}><span className={s.factKey}>Surveyed by</span><span className={s.factVal} title={r.survey.surveyor ?? r.supervisor}>{r.survey.surveyor ?? r.supervisor}</span></span>
              <span className={s.fact}><span className={s.factKey}>Visit date</span><span className={s.factVal}>{r.survey.date ? formatDate(r.survey.date) : 'Not set'}</span></span>
              <span className={s.fact}><span className={s.factKey}>Photos · report</span><span className={s.factVal}>{r.survey.photos} · {r.survey.report ? 'Yes' : 'No'}</span></span>
            </div>
            <div className={s.subHead}>Findings</div>
            {r.survey.notes.trim() ? <pre className={s.findings}>{r.survey.notes}</pre> : <div className={s.lineMeta}>No findings written yet on the survey screen.</div>}
            {!!r.survey.photoFiles?.length && <div className={s.thumbs}>{r.survey.photoFiles.slice(0, 8).map((ph) => <img key={ph.id} src={ph.url} alt={ph.name} title={ph.name} className={s.thumb} />)}</div>}
          </div>
          {(['Access', 'Safety'] as const).map((sec) => {
            const said = sentences(r.survey.notes).filter((x) => x.section === sec).map((x) => x.text);
            const ask = gaps.find((g) => g.section === sec)?.ask;
            return (
              <div key={sec} className={mergeClasses(s.concern, !said.length && s.concernMissing)}>
                <span className={s.factKey}>{sec === 'Access' ? 'Access constraints' : 'Safety concerns'}</span>
                {said.length ? said.map((t, i) => <span key={i}>{t}</span>) : <span>Not in the findings yet. {ask}</span>}
              </div>
            );
          })}
          <div className={s.subHead}>What Pricing still needs · {6 - gaps.length} of 6 covered</div>
          {gaps.filter((g) => g.section !== 'Access' && g.section !== 'Safety').length ? gaps.filter((g) => g.section !== 'Access' && g.section !== 'Safety').map((g) => <div key={g.section} className={s.gapRow}><b>{g.section}.</b> {g.ask}</div>) : <div className={s.card}>All six topics have written details. This is a coverage check, not a safety approval.</div>}
          {costDrivers(r.survey.notes).length > 0 && <>
            <div className={s.subHead} style={{ marginTop: 12 }}>In the findings, affects the price</div>
            {costDrivers(r.survey.notes).map((d) => <div key={d.id} className={s.card}><div className={s.cardHead}>{d.label}</div>{d.hint}</div>)}
          </>}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button disabled={busy} onClick={() => send('What is missing from this survey?')}>Ask Varia about the survey</Button>
            <Button disabled={busy || attached.length >= 6} icon={<ImagePlus size={15} />} onClick={() => fileRef.current?.click()}>Attach photos to check</Button>
          </div>
        </> : tab === 'Estimator' ? (() => {
          // One tab per live draft, like the drafts on Pricing & Quotation; defaults to the open draft
          const drafts = (r.pricing.proposals ?? []).filter((p) => !p.archived);
          const proposal = drafts.find((p) => p.id === estId) ?? drafts.find((p) => p.id === r.pricing.activeId) ?? drafts[0];
          const quotedId = r.quote.number ? r.pricing.activeId : undefined;
          const er = proposal ? { ...r, pricing: { ...r.pricing, lines: proposal.lines } } : r;
          const lines = er.pricing.lines;
          const cost = requestCost(er);
          const value = requestValue(er);
          const margin = requestMargin(er);
          return <>
            {drafts.length > 1 && (
              <div className={s.draftTabs} role="tablist" aria-label="Drafts">
                {drafts.map((p) => (
                  <button key={p.id} type="button" role="tab" aria-selected={p.id === proposal?.id} className={mergeClasses(s.draftTab, p.id === proposal?.id && s.draftTabOn)} onClick={() => setEstId(p.id)}>
                    {p.name}{p.id === quotedId && <span className={s.draftTabQ} title={`Quotation ${r.quote.number}`}>Quote</span>}
                  </button>
                ))}
              </div>
            )}
            <div className={s.card}>
              <div className={s.banner}>{proposal ? (proposal.name.trim() === `Draft ${proposal.no}` ? proposal.name.toUpperCase() : `DRAFT ${proposal.no} · ${proposal.name.toUpperCase()}`) : 'PRICING'} · BEFORE VAT</div>
              <div className={s.facts}>
                <span className={s.fact}><span className={s.factKey}>Cost</span><span className={s.factVal}>{formatAED(cost)}</span></span>
                <span className={s.fact}><span className={s.factKey}>Selling</span><span className={s.factVal}>{formatAED(value)}</span></span>
                <span className={s.fact}><span className={s.factKey}>Margin on cost</span><span className={s.factVal} style={{ color: margin >= MARGIN_FLOOR ? ds.green800 : ds.magenta600 }}>{(margin * 100).toFixed(1)}%</span></span>
              </div>
              <div className={s.lineMeta}>{lines.length} item{lines.length === 1 ? '' : 's'}{proposal && proposal.id === quotedId ? ` · quote ${r.quote.number}` : r.quote.number ? ' · not the quotation' : ' · no quote yet'} · margin floor {(MARGIN_FLOOR * 100).toFixed(0)}%</div>
            </div>
            {lines.length ? (
              <div className={s.card}>
                <table className={s.table}>
                  <thead><tr><th>Item</th><th className="n">Qty</th><th className="n">Cost</th><th className="n">Selling</th></tr></thead>
                  <tbody>{lines.map((l) => <tr key={l.id}>
                    <td><div className={s.lineName}>{l.name}</div><div className={s.lineMeta}>{l.code} · {l.cat}</div></td>
                    <td className="n">{l.qty} {l.unit}</td>
                    <td className="n">{formatAED(lineCost(l))}</td>
                    <td className="n">{formatAED(linePrice(l))}</td>
                  </tr>)}
                  <tr className={s.totalRow}><td>Total before VAT</td><td className="n" /><td className="n">{formatAED(cost)}</td><td className="n">{formatAED(value)}</td></tr></tbody>
                </table>
              </div>
            ) : <div className={s.card}>{proposal ? `${proposal.name} has no items yet.` : 'No pricing on this lead yet.'} Ask Varia what Pricing needs from the survey.</div>}
            <Button disabled={busy} onClick={() => send(`Review ${proposal ? proposal.name : 'this lead’s pricing'}: its margin and any missing cost drivers`)}>{proposal ? `Ask Varia to review ${proposal.name}` : 'Ask Varia to review the pricing'}</Button>
          </>;
        })() : <LeadComms r={r} contract={contract} activities={activities} />}
        {error && <div className={s.error} role="alert">{error}</div>}<div ref={endRef} />
      </div>
      {tab !== 'Comms' && <div className={s.footer}>
        <div className={s.suggestions}>{prompts[tab].map((p) => <Button key={p} size="small" className={s.suggestion} disabled={busy} onClick={() => send(p)}>{p}</Button>)}</div>
        <form className={s.composer} onSubmit={(e) => { e.preventDefault(); void send(); }}>
          {attached.length > 0 && <div className={s.attachRow} aria-label="Attached photos">{attached.map((ph, k) => (
            <span key={k} className={s.attachChip} title={ph.name}><img src={ph.url} alt="" className={s.attachThumb} /><span className={s.attachName}>{ph.name}</span>
              <button type="button" className={s.attachX} aria-label={`Remove ${ph.name}`} onClick={() => setAttached((x) => x.filter((_, j) => j !== k))}><X size={12} /></button></span>
          ))}</div>}
          <textarea ref={inputRef} className={s.input} rows={2} aria-label="Ask Varia about this lead" placeholder={attached.length ? 'Ask about these photos…' : 'Ask Varia about this lead…'} value={input} maxLength={6000} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} />
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden aria-label="Attach site photos" onChange={(e) => { void addFiles(e.target.files); e.target.value = ''; }} />
          <div className={s.composerBar}>
            <Button size="small" className={s.plus} icon={<ImagePlus size={15} />} aria-label="Attach site photos" title="Attach site photos for Varia to look at" disabled={busy || attached.length >= 6} onClick={() => fileRef.current?.click()} />
            <Button size="small" className={s.clear} icon={<Trash2 size={13} />} disabled={busy || !messages.length} onClick={() => { history.delete(r.id); setMessages([]); setAttached([]); setSavedAt(new Set()); setError(''); setCopied(undefined); setInput(''); inputRef.current?.focus(); }}>Clear chat</Button>
            <Button type="submit" className={s.send} icon={<ArrowUp size={17} strokeWidth={2.5} />} aria-label="Send to Varia" disabled={busy || (!input.trim() && !attached.length)} />
          </div>
        </form>
        <div className={s.note}>{copilotMode() === 'rules' && messages.length ? 'Rule-based, no AI' : 'AI-generated'} · review before use · session-only chat</div>
      </div>}
    </DrawerBody>
  </Drawer>;
}
