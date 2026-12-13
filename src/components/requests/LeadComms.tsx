/**
 * Varia › Comms: draft a client or Finance message for this lead.
 * Pick the channel (WhatsApp or email), keep or remove the facts
 * that go in, add your own context, then Generate. A first draft is written automatically for each channel and message; each Generate adds a version.
 */
import { Button, Input, Spinner, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { WhatsAppLogo } from '../WhatsAppLogo';
import { ChevronLeft, ChevronRight, Copy, Mail, Plus, Sparkles, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Activity, Contract, VariableRequest } from '../../types/crm';
import { copilotMode, draftLeadMessage, type CommsDraft, type CommsInput } from '../../lib/copilot';
import { leadContext } from '../../lib/leadCopilot';
import { formatAEDText } from '../../lib/format';
import { nextBestAction, requestValue } from '../../lib/vr';
import { ds } from '../../design/colors';

type Channel = CommsInput['channel'];
type Purpose = CommsInput['purpose'];
interface Chip { key: string; label: string; value: string; custom?: boolean }
interface Version extends CommsDraft { channel: Channel; purpose: Purpose; ai: boolean; vote?: 'up' | 'down' }

const PURPOSES: { id: Purpose; label: string }[] = [
  { id: 'update', label: 'Client update' },
  { id: 'po', label: 'PO request' },
  { id: 'finance', label: 'Finance handover' },
];
const PURPLE = ds.purple600;

// Drafts are kept per lead while the app is open.
const saved = new Map<string, { versions: Version[]; at: number }>();

function factsOf(r: VariableRequest): Chip[] {
  const next = nextBestAction(r);
  return [
    { key: 'contact', label: 'Contact', value: r.requestedBy.split(' · ')[0] },
    { key: 'site', label: 'Site', value: `${r.site}${r.location ? `, ${r.location}` : ''}` },
    { key: 'stage', label: 'Stage', value: r.stage },
    ...(r.quote.number ? [{ key: 'quote', label: 'Quote', value: `${r.quote.number} · ${formatAEDText(requestValue(r))}` }] : []),
    ...(r.po.number ? [{ key: 'po', label: 'PO', value: r.po.number }] : []),
    ...(next.kind !== 'done' ? [{ key: 'next', label: 'Next step', value: next.title }] : []),
  ];
}

const useStyles = makeStyles({
  composer: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', borderRadius: '16px', backgroundColor: ds.neutral50, border: `1px solid ${ds.neutral300}` },
  row: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  spacer: { flex: 1 },
  channel: { display: 'inline-flex', alignItems: 'center', gap: '7px', borderRadius: '999px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white, color: ds.neutral800, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, transitionProperty: 'background-color, color, border-color', transitionDuration: '120ms', ':hover': { backgroundColor: ds.neutral200, color: ds.neutral1000 }, ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '2px' }, height: '36px', padding: '0 14px', fontSize: '13px' },
  channelOn: { color: ds.purple800, backgroundColor: ds.purple50, border: `1px solid ${ds.purple150}`, ':hover': { backgroundColor: ds.purple100, color: ds.purple800 } },
  purpose: { display: 'inline-flex', alignItems: 'center', gap: '7px', borderRadius: '8px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white, color: ds.neutral800, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, transitionProperty: 'background-color, color, border-color', transitionDuration: '120ms', ':hover': { backgroundColor: ds.neutral200, color: ds.neutral1000 }, ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '2px' }, height: '30px', padding: '0 12px', fontSize: '12px' },
  purposeOn: { color: ds.purple800, backgroundColor: ds.purple50, border: `1px solid ${ds.purple150}`, ':hover': { backgroundColor: ds.purple100, color: ds.purple800 } },
  chips: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  chip: { display: 'inline-flex', alignItems: 'center', gap: '6px', maxWidth: '100%', padding: '5px 6px 5px 12px', borderRadius: '8px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, fontSize: '13px', color: ds.neutral800 },
  chipText: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '360px' },
  chipX: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', border: 'none', borderRadius: '6px',
    backgroundColor: 'transparent', color: ds.neutral600, cursor: 'pointer', ':hover': { backgroundColor: ds.neutral200, color: ds.neutral1000 }, ':focus-visible': { outline: `2px solid ${PURPLE}` },
  },
  addRow: { display: 'flex', gap: '8px', alignItems: 'center' },
  addInput: { flex: 1, minWidth: 0, height: '40px', borderRadius: '10px' },
  add: { height: '40px', borderRadius: '10px', border: `1px solid ${PURPLE}`, color: PURPLE, fontWeight: 600, ':hover': { color: ds.purple600, backgroundColor: ds.purple50, border: `1px solid ${PURPLE}` } },
  generate: { height: '40px', borderRadius: '10px', backgroundColor: PURPLE, color: ds.white, fontWeight: 600, border: 'none', boxShadow: '0 4px 12px rgba(155, 0, 255, 0.28)', ':hover': { backgroundColor: ds.purple600, color: ds.white }, ':hover:active': { backgroundColor: ds.purple600, color: ds.white } },
  result: { marginTop: '16px', padding: '18px', borderRadius: '16px', backgroundColor: ds.neutral50, border: `1px solid ${ds.neutral300}`, display: 'flex', flexDirection: 'column', gap: '12px' },
  resultHead: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', fontWeight: 700, color: ds.neutral1000 },
  versions: { marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '2px 4px', borderRadius: '8px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, fontSize: '12px', fontWeight: 600, color: ds.neutral600 },
  verBtn: { minWidth: '24px', width: '24px', height: '24px', padding: 0, color: ds.neutral600 },
  label: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', color: ds.neutral600, textTransform: 'uppercase' },
  subject: { padding: '10px 14px', borderRadius: '10px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, fontSize: '14px', color: ds.neutral1000, overflowWrap: 'anywhere' },
  body: { padding: '16px 18px', borderRadius: '12px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, fontSize: '14px', lineHeight: '23px', color: ds.neutral1000, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
  actions: { display: 'flex', alignItems: 'center', gap: '8px' },
  copy: { borderRadius: '10px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, fontWeight: 600, ':hover': { backgroundColor: ds.neutral200 } },
  vote: { minWidth: '38px', width: '38px', height: '38px', borderRadius: '10px', border: `1px solid ${ds.neutral300}`, backgroundColor: ds.white },
  voteOn: { color: ds.purple800, backgroundColor: ds.purple50, border: `1px solid ${ds.purple150}`, ':hover': { backgroundColor: ds.purple100, color: ds.purple800 } },
  meta: { display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '12px', color: ds.neutral600 },
  busy: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 600, color: ds.purple800 },
  empty: { marginTop: '16px', padding: '22px', borderRadius: '16px', border: `1px dashed ${ds.neutral400}`, textAlign: 'center', fontSize: '13px', lineHeight: '20px', color: tokens.colorNeutralForeground3 },
  error: { marginTop: '12px', padding: '10px 12px', borderRadius: '10px', backgroundColor: ds.orange50, color: ds.orange800, fontSize: '13px' },
});

export function LeadComms({ r, contract, activities }: { r: VariableRequest; contract?: Contract; activities: Activity[] }) {
  const s = useStyles();
  const [channel, setChannel] = useState<Channel>('email');
  const [purpose, setPurpose] = useState<Purpose>(r.quote.number && !r.po.number ? 'po' : 'update');
  const [chips, setChips] = useState<Chip[]>(() => factsOf(r));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [versions, setVersions] = useState<Version[]>(() => saved.get(r.id)?.versions ?? []);
  const [at, setAt] = useState(() => saved.get(r.id)?.at ?? 0);
  const [copied, setCopied] = useState(false);

  // The channel and message on screen now, so a draft that finishes after a switch doesn't take over the view
  const current = useRef({ channel, purpose });
  current.current = { channel, purpose };
  const writing = useRef(new Set<string>());
  const keep = (v: Version[], i: number) => { setVersions(v); setAt(i); saved.set(r.id, { versions: v, at: i }); };
  const addNote = () => {
    const t = note.trim();
    if (!t) return;
    setChips((c) => [...c, { key: `x${Date.now()}`, label: 'Context', value: t, custom: true }]);
    setNote('');
  };
  const generate = async () => {
    setBusy(true); setError(''); setCopied(false);
    const pending = note.trim() ? [{ key: 'x', label: 'Context', value: note.trim(), custom: true }] : [];
    if (pending.length) { setChips((c) => [...c, { ...pending[0], key: `x${Date.now()}` }]); setNote(''); }
    const all = [...chips, ...pending];
    try {
      const res = await draftLeadMessage({ data: {
        context: leadContext(r, contract, activities), purpose, channel,
        facts: all.filter((c) => !c.custom).map(({ key, label, value }) => ({ key, label, value })),
        extra: all.filter((c) => c.custom).map((c) => c.value),
      } });
      if (res.ok) {
        const made = { ...res.data, channel, purpose, ai: copilotMode() === 'ai' };
        setVersions((old) => {
          const v = [...old, made];
          const show = current.current.channel === channel && current.current.purpose === purpose;
          const i = show ? v.length - 1 : Math.max(0, v.map((x) => x.channel === current.current.channel && x.purpose === current.current.purpose).lastIndexOf(true));
          setAt(i); saved.set(r.id, { versions: v, at: i });
          return v;
        });
      }
      else setError(res.error);
    } catch { setError('Varia could not be reached. Try again.'); }
    finally { setBusy(false); }
  };

  // Write a draft automatically for the chosen channel and message; reuse one already written for that pair.
  useEffect(() => {
    const i = versions.map((x) => x.channel === channel && x.purpose === purpose).lastIndexOf(true);
    if (i >= 0) { if (i !== at) keep(versions, i); return; }
    const key = `${channel}|${purpose}`;
    if (writing.current.has(key)) return; // already being written (React runs effects twice in development)
    writing.current.add(key);
    void generate().finally(() => writing.current.delete(key));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, purpose]);

  const v = versions[at];
  const vote = (dir: 'up' | 'down') => { const next = versions.map((x, i) => (i === at ? { ...x, vote: x.vote === dir ? undefined : dir } : x)); keep(next, at); };
  const words = v ? v.body.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <>
      <div className={s.composer}>
        <div className={s.row}>
          <button type="button" className={mergeClasses(s.channel, channel === 'whatsapp' && s.channelOn)} aria-pressed={channel === 'whatsapp'} onClick={() => setChannel('whatsapp')}>
            <WhatsAppLogo size={17} />WhatsApp
          </button>
          <button type="button" className={mergeClasses(s.channel, channel === 'email' && s.channelOn)} aria-pressed={channel === 'email'} onClick={() => setChannel('email')}>
            <Mail size={16} />Email
          </button>
        </div>

        <div className={s.row} role="group" aria-label="Message">
          {PURPOSES.map((p) => (
            <button key={p.id} type="button" className={mergeClasses(s.purpose, purpose === p.id && s.purposeOn)} aria-pressed={purpose === p.id} onClick={() => setPurpose(p.id)}>{p.label}</button>
          ))}
        </div>

        <div className={s.chips} aria-label="Facts to include">
          {chips.map((c) => (
            <span key={c.key} className={s.chip} title={`${c.label}: ${c.value}`}>
              <span className={s.chipText}>{c.label}: {c.value}</span>
              <button type="button" className={s.chipX} aria-label={`Remove ${c.label}`} onClick={() => setChips((x) => x.filter((y) => y.key !== c.key))}><X size={14} /></button>
            </span>
          ))}
          {chips.length < factsOf(r).length && (
            <Button size="small" appearance="transparent" onClick={() => setChips((c) => [...factsOf(r).filter((f) => !c.some((x) => x.key === f.key)), ...c])}>Restore facts</Button>
          )}
        </div>

        <form className={s.addRow} onSubmit={(e) => { e.preventDefault(); addNote(); }}>
          <Input className={s.addInput} appearance="filled-darker" placeholder="Add context…" aria-label="Add context" value={note} maxLength={300} onChange={(_, d) => setNote(d.value)} />
          <Button type="submit" className={s.add} appearance="outline" icon={<Plus size={16} />} disabled={!note.trim()}>Add</Button>
          <Button type="button" className={s.generate} icon={busy ? <Spinner size="extra-tiny" /> : <Sparkles size={16} />} disabled={busy} onClick={() => void generate()}>{busy ? 'Writing…' : 'Generate'}</Button>
        </form>
      </div>

      {error && <div className={s.error} role="alert">{error}</div>}

      {busy ? (
        <div className={s.result} aria-live="polite"><span className={s.busy}><Spinner size="tiny" />Varia is writing your {channel === 'email' ? 'email' : 'WhatsApp message'}…</span></div>
      ) : v ? (
        <div className={s.result} aria-live="polite" aria-label="Draft message">
          <div className={s.resultHead}>
            {v.channel === 'email' ? <Mail size={20} color={PURPLE} /> : <WhatsAppLogo size={20} />}
            {v.channel === 'email' ? 'Email' : 'WhatsApp'} · {PURPOSES.find((p) => p.id === v.purpose)?.label}
            <span className={s.versions}>
              <Button className={s.verBtn} appearance="transparent" size="small" icon={<ChevronLeft size={14} />} aria-label="Previous version" disabled={at === 0} onClick={() => keep(versions, at - 1)} />
              v{at + 1}/{versions.length}
              <Button className={s.verBtn} appearance="transparent" size="small" icon={<ChevronRight size={14} />} aria-label="Next version" disabled={at === versions.length - 1} onClick={() => keep(versions, at + 1)} />
            </span>
          </div>
          {v.subject && <><span className={s.label}>Subject</span><div className={s.subject}>{v.subject}</div></>}
          <div className={s.body}>{v.body}</div>
          <div className={s.actions}>
            <Button className={s.copy} icon={<Copy size={16} />} onClick={async () => { try { await navigator.clipboard.writeText(v.subject ? `${v.subject}\n\n${v.body}` : v.body); setCopied(true); } catch { setError('Could not copy. Select the text and copy it manually.'); } }}>{copied ? 'Copied' : 'Copy'}</Button>
            <span className={s.spacer} />
            <Button className={mergeClasses(s.vote, v.vote === 'up' && s.voteOn)} appearance="outline" icon={<ThumbsUp size={17} />} aria-label="Good draft" aria-pressed={v.vote === 'up'} onClick={() => vote('up')} />
            <Button className={mergeClasses(s.vote, v.vote === 'down' && s.voteOn)} appearance="outline" icon={<ThumbsDown size={17} />} aria-label="Poor draft" aria-pressed={v.vote === 'down'} onClick={() => vote('down')} />
          </div>
          <div className={s.meta}><span>{v.body.length} characters · {words} words</span><span>{v.ai ? 'AI-generated' : 'Rule-based, no AI'} · nothing is sent</span></div>
        </div>
      ) : (
        <div className={s.empty}>Choose the channel and message, keep the facts you want, then press <b>Generate</b>. Nothing is sent: you copy the draft.</div>
      )}
    </>
  );
}
