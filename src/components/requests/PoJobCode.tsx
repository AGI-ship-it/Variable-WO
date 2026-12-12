/** Step 4: record the client PO, check it against the quote, and see the job code Finance opens. */
import { Button, Caption1, Field, Input, Spinner, Textarea, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { BellRing, Check, CircleCheck, Copy, Gauge, KeyRound, Mail, Paperclip, ReceiptText, RotateCw, ScanText, ShieldCheck, Sparkles, TrendingDown, TrendingUp, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatAED, formatDate } from '../../lib/format';
import { briefOf, estimatePoChance, photoForAi, readClientPo, toBase64, useAi, type PoReading } from '../../lib/copilot';
import { budgetForecast, poMatch, samplePoEmail } from '../../lib/poInsights';
import { consumed, receivePo } from '../../lib/simulate';
import { daysFromToday, quoteExpired, quoteExpiry, requestValue, runReminder } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { Contract, VariableRequest } from '../../types/crm';
import { Mono } from '../ui';
import { QuoteSummary } from './QuoteCard';
import { AiButton, AiPanel, useCopilotStyles } from './Copilot';
import { ApprovalsTab, type Notify, type Update } from './RequestTabs';

const NAVY = '#1B2433';
const GREEN = '#2E7D4F';
const AMBER = '#B45309';

const useStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: '14px' },

  card: { padding: '18px 20px', borderRadius: '12px', border: '1px solid #ECECEC', boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', backgroundColor: tokens.colorNeutralBackground1, display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 },
  head: { display: 'flex', alignItems: 'flex-start', gap: '12px' },
  headIcon: { width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E8ECF2', color: NAVY },
  headIconOk: { backgroundColor: '#DDF1E3', color: GREEN },
  headText: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 0 },
  title: { fontSize: '16px', lineHeight: '22px', fontWeight: tokens.fontWeightBold, color: '#1B1B1B' },
  sub: { fontSize: '13px', color: tokens.colorNeutralForeground3, lineHeight: '18px' },
  sys: { flexShrink: 0, fontSize: '11px', fontWeight: 600, color: '#616161', backgroundColor: '#F0F0F0', borderRadius: '4px', padding: '2px 8px', whiteSpace: 'nowrap' },

  // Attach the PO document
  drop: {
    display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '14px', borderRadius: '10px',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: '#FAFAFA',
  },
  dropIcon: { width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#4B3BA8', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)', border: '1px solid #E4DDFE' },
  dropText: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: '200px' },
  dropTitle: { fontSize: '13px', fontWeight: 600, color: '#242424' },
  dropSub: { fontSize: '12px', color: '#707070' },
  attach: { flexShrink: 0, height: '36px', borderRadius: '8px', fontWeight: 600 },
  file: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${tokens.colorNeutralStroke2}` },
  pdf: { width: '36px', height: '44px', borderRadius: '4px', flexShrink: 0, display: 'inline-flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '5px', boxSizing: 'border-box', backgroundColor: '#C4314B', color: '#FFFFFF', fontSize: '9px', fontWeight: 700 },
  fileText: { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
  fileName: { fontSize: '13px', fontWeight: 600, color: '#242424', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  fileMeta: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#707070' },
  fileAi: { color: '#4B3BA8' },

  emailBox: { display: 'flex', flexDirection: 'column', gap: '8px' },
  emailText: { width: '100%', '& textarea': { fontSize: '13px', lineHeight: '19px', minHeight: '120px' } },

  // Chance of getting the PO
  chanceTop: { display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' },
  chanceNum: { fontSize: '34px', lineHeight: '38px', fontWeight: 700, color: '#1B1B1B', fontVariantNumeric: 'tabular-nums' },
  chanceText: { flex: 1, minWidth: '200px', fontSize: '13px', lineHeight: '19px', color: '#242424' },
  meter: { height: '8px', borderRadius: '999px', backgroundColor: '#E3E3EC', overflow: 'hidden' },
  meterFill: { display: 'block', height: '100%', borderRadius: '999px' },
  mailSubject: { fontSize: '13px', fontWeight: 600, color: '#242424' },

  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px', '@media (max-width: 560px)': { gridTemplateColumns: '1fr' } },

  // Copilot checks
  ai: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 14px', borderRadius: '10px', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)' },
  aiHead: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '13px', fontWeight: 600, color: '#3B2F86' },
  aiNote: { marginLeft: 'auto', fontSize: '11px', fontWeight: 400, color: '#6B6B8A' },
  aiRow: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '8px 10px', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '13px', lineHeight: '19px', color: '#242424' },
  aiIcon: { display: 'inline-flex', flexShrink: 0, marginTop: '2px' },
  aiKey: { fontWeight: 600 },

  actions: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  dark: {
    height: '38px', padding: '0 18px', borderRadius: '8px', fontSize: '14px', fontWeight: tokens.fontWeightSemibold, backgroundColor: NAVY, color: '#FFFFFF', border: 'none',
    ':hover': { backgroundColor: '#2B3647', color: '#FFFFFF' }, ':hover:active': { backgroundColor: '#111827', color: '#FFFFFF' },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },
  need: { fontSize: '12px', color: tokens.colorNeutralForeground3 },

  // Quote validity
  valid: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 14px', borderRadius: '10px', backgroundColor: '#FAFAFA' },
  validTop: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  validText: { flex: 1, minWidth: '180px', fontSize: '13px', fontWeight: 600, color: '#242424' },
  validSub: { fontSize: '12px', fontWeight: 400, color: '#707070' },
  bar: { position: 'relative', height: '8px', borderRadius: '999px', backgroundColor: '#E3E3E3' },
  barFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: '999px', backgroundColor: NAVY },
  barWarn: { backgroundColor: tokens.colorStatusDangerForeground1 },
  barMark: { position: 'absolute', top: '-4px', width: '3px', height: '16px', borderRadius: '2px', backgroundColor: '#E07A1F' },
  legend: { display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '12px', color: '#707070' },
  key: { display: 'inline-flex', alignItems: 'center', gap: '6px' },
  swatch: { width: '10px', height: '10px', borderRadius: '3px', flexShrink: 0 },

  // Facts
  strip: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '10px', '@media (max-width: 900px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
  fact: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px 14px', borderRadius: '10px', backgroundColor: '#F6F7F9', minWidth: 0 },
  factLabel: { fontSize: '11px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.colorNeutralForeground3 },
  factValue: { fontSize: '16px', fontWeight: tokens.fontWeightBold, color: '#1B1B1B', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  factNote: { fontSize: '12px', lineHeight: '16px', color: tokens.colorNeutralForeground3 },
  good: { color: GREEN, fontWeight: 600 },
  warn: { color: AMBER, fontWeight: 600 },

  // Budget
  budget: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 14px', borderRadius: '10px', border: `1px solid ${tokens.colorNeutralStroke3}` },
  budgetTop: { display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' },
  budgetTitle: { flex: 1, minWidth: '180px', fontSize: '13px', fontWeight: 600, color: '#242424' },
  budgetOf: { fontSize: '12px', color: '#707070', fontVariantNumeric: 'tabular-nums' },
  stack: { display: 'flex', height: '10px', borderRadius: '999px', overflow: 'hidden', backgroundColor: '#E6E8EC' },
  seg: { display: 'block', height: '100%' },
  status: { display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', lineHeight: '19px', color: '#242424' },
  when: { marginLeft: 'auto', flexShrink: 0, fontSize: '12px', color: '#707070' },
});

const SHORT_STRIPES = 'repeating-linear-gradient(135deg, #E07A1F 0 5px, #F3B37A 5px 10px)';

export function PoTab({ r, contract, update, notify }: { r: VariableRequest; contract?: Contract; update: Update; notify: Notify }) {
  const s = useStyles();
  const c = useCopilotStyles();
  const { updateContract, logActivity, requests } = useCrm();
  const value = requestValue(r);
  const [num, setNum] = useState(r.po.number ?? '');
  const [val, setVal] = useState(r.po.value != null ? String(r.po.value) : value ? String(value) : '');
  const [file, setFile] = useState(!!r.po.attached);
  // Copilot reads the attached PO (a PDF, a photo, or the email it came in) and fills in the number and value.
  const po = useAi(readClientPo, `po:${r.id}`);
  const chance = useAi(estimatePoChance, `chance:${r.id}`);
  const reading = po.busy;
  const [readByAi, setReadByAi] = useState(false);
  const [docName, setDocName] = useState('');
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setNum(r.po.number ?? '');
    setVal(r.po.value != null ? String(r.po.value) : value ? String(value) : '');
    setFile(!!r.po.attached);
    setReadByAi(false);
    setDocName('');
    setEmailOpen(false);
    setEmail('');
  }, [r.id, r.po.number, r.po.value]); // eslint-disable-line react-hooks/exhaustive-deps

  const recorded = !!r.po.number;
  const canRecord = r.stage === 'PO & job code' && !recorded;
  const expiry = quoteExpiry(r);
  const expired = quoteExpired(r);
  const days = r.quote.validDays;
  const elapsed = r.quote.sentOn ? Math.min(days, Math.max(0, -daysFromToday(r.quote.sentOn))) : 0;
  const left = days - elapsed;
  const pct100 = (d: number) => `${Math.max(0, Math.min(1, d / days)) * 100}%`;

  const poValue = recorded ? r.po.value ?? 0 : Number(val.replace(/[^0-9.]/g, '')) || 0;
  const match = poMatch(value, poValue);
  const forecast = contract && !r.jobCode.checked && poValue > 0 ? budgetForecast(contract, poValue) : undefined;

  const fillFrom = (d: PoReading) => {
    if (!d.isPo) return;
    if (d.poNumber) setNum(d.poNumber);
    if (d.value) setVal(String(Math.round(d.value * 100) / 100));
    setReadByAi(!!(d.poNumber || d.value));
  };
  const readFile = async (f?: File) => {
    if (!f) return;
    const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    if (!pdf && !f.type.startsWith('image/')) { notify('File not read', 'Attach the PO as a PDF or a photo.'); return; }
    if (pdf && f.size > 4_000_000) { notify('File too large', 'Attach a PO document under 4 MB.'); return; }
    setFile(true);
    setDocName(f.name);
    setReadByAi(false);
    setEmailOpen(false);
    try {
      // Photos of a PO are shrunk first; PDFs go as they are.
      const data = pdf ? await toBase64(f) : (await photoForAi(URL.createObjectURL(f), 1800)).split(',')[1];
      const res = await po.run({ client: r.client, quoteNumber: r.quote.number, quoteValue: value, file: { name: f.name, mime: pdf ? 'application/pdf' : 'image/jpeg', data } });
      if (res.ok) fillFrom(res.data);
    } catch {
      notify('File not read', 'The file could not be opened. Type the PO number and value instead.');
    }
  };
  const readEmail = async () => {
    const text = email.trim();
    if (!text) return;
    setFile(true);
    setDocName('Client email with the PO');
    setReadByAi(false);
    setEmailOpen(false);
    const res = await po.run({ client: r.client, quoteNumber: r.quote.number, quoteValue: value, email: text.slice(0, 8000) });
    if (res.ok) fillFrom(res.data);
  };
  const detach = () => { setFile(false); setReadByAi(false); setDocName(''); po.clear(); };
  const read = file ? po.data : undefined;

  // Chance of getting the PO: Copilot judges from the quote's age, the reminder and this client's earlier quotes.
  const estimate = () => chance.run({
    brief: briefOf(r), contact: r.requestedBy.split(' · ')[0], quoteNumber: r.quote.number ?? 'the quote', value, validDays: days, daysElapsed: elapsed,
    expired, reminderSent: !!r.quote.reminderSentOn, requestType: r.requestType,
    history: requests.filter((x) => x.client === r.client && x.id !== r.id && !!x.quote.sentOn).slice(0, 25).map((x) => ({
      title: x.title, value: requestValue(x),
      outcome: x.po.number ? 'PO received' : quoteExpired(x) ? 'expired without a PO' : 'waiting for the PO',
      daysToPo: x.po.receivedOn && x.quote.sentOn ? Math.max(0, Math.round((new Date(x.po.receivedOn).getTime() - new Date(x.quote.sentOn).getTime()) / 86400_000)) : null,
    })),
  });
  const copyEmail = () => {
    if (!chance.data) return;
    navigator.clipboard?.writeText(`Subject: ${chance.data.email.subject}\n\n${chance.data.email.body}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Recording the PO hands over to Finance, who open the variation job code. The user only sees it active.
  const record = () => {
    const n = num.trim();
    if (!n || !file) return;
    const res = receivePo(r, contract, { number: n, value: poValue || value }, 'manual');
    const [head, ...rest] = res.logs;
    if (res.contract) updateContract(res.contract.code, res.contract.changes);
    update(res.patch, head);
    rest.forEach((l) => logActivity(r.id, l.type, l.summary, l.actor));
    notify(res.toast, res.body);
  };
  const remind = () => {
    const res = runReminder(r, 'quote');
    if (!res) return;
    update(res.patch ?? {}, { summary: res.summary, type: res.type });
    notify(res.toast);
  };

  const missing = [!file && "the client's PO", !num.trim() && 'the PO number'].filter(Boolean) as string[];

  const matchText = match.status === 'match'
    ? `The PO value matches ${r.quote.number ?? 'the quote'}: ${formatAED(value)} before VAT.`
    : match.status === 'none'
      ? 'Enter the PO value to compare it with the quote.'
      : `The PO is ${formatAED(match.diff)} ${match.status} ${r.quote.number ?? 'the quote'} (${(match.pct * 100).toFixed(1)}%). Commercial confirms the difference with the client.`;

  const budgetText = !forecast ? '' : forecast.outcome === 'covered'
    ? `The variation budget covers this PO: ${formatAED(forecast.available)} available, ${formatAED(forecast.budgetAfter - forecast.usedAfter)} left after.`
    : forecast.outcome === 'topup'
      ? `The variation budget is short by ${formatAED(forecast.short)}. Finance tops it up when the PO is recorded.`
      : 'There is no variation job code on this contract yet. Finance creates it for this PO.';

  // Budget bar: before recording it is a forecast; afterwards the contract already includes this PO.
  const after = contract && r.jobCode.checked && contract.varBudget > 0
    ? { budget: contract.varBudget, other: Math.max(contract.varUsed - (r.po.value ?? 0), 0), po: r.po.value ?? 0, left: Math.max(contract.varBudget - contract.varUsed, 0) }
    : undefined;

  return (
    <div className={s.page}>
      {r.quote.number && <QuoteSummary r={r} contract={contract} />}

      {/* PO received from the client */}
      <section className={s.card} aria-label="Client PO">
        <div className={s.head}>
          <span className={mergeClasses(s.headIcon, recorded && s.headIconOk)}><ReceiptText size={18} /></span>
          <span className={s.headText}>
            <span className={s.title}>{recorded ? 'PO received from the client' : 'Waiting for the client PO'}</span>
            <span className={s.sub}>{recorded ? `Recorded against ${r.quote.number ?? 'the quote'}.` : `Attach the PO the client raised against ${r.quote.number ?? 'the quote'}, or paste the email it came in. Copilot reads the number and value for you to check.`}</span>
          </span>
          <span className={s.sys}>D365 Finance &amp; Operations</span>
        </div>

        {recorded ? (
          <>
            <div className={s.strip} style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <div className={s.fact}>
                <span className={s.factLabel}>Client PO number</span>
                <span className={s.factValue}><Mono>{r.po.number}</Mono></span>
                <span className={s.factNote}>{r.po.type === 'monthly' ? 'Monthly PO' : 'Single PO'}</span>
              </div>
              <div className={s.fact}>
                <span className={s.factLabel}>Received</span>
                <span className={s.factValue}>{r.po.receivedOn ? formatDate(r.po.receivedOn) : '—'}</span>
                <span className={s.factNote}>Against {r.quote.number ?? 'the quote'}</span>
              </div>
              <div className={s.fact}>
                <span className={s.factLabel}>PO value</span>
                <span className={s.factValue}>{formatAED(r.po.value ?? 0)}</span>
                <span className={mergeClasses(s.factNote, match.status === 'match' && s.good, (match.status === 'below' || match.status === 'above') && s.warn)}>
                  {match.status === 'match' ? 'Matches the quote' : match.status === 'none' ? 'Before VAT' : `${formatAED(match.diff)} ${match.status} the quote`}
                </span>
              </div>
            </div>
            <div className={s.file}>
              <span className={s.pdf} aria-hidden>PDF</span>
              <span className={s.fileText}>
                <span className={s.fileName}>PO {r.po.number}.pdf</span>
                <span className={s.fileMeta}>Client's PO attached · SharePoint · {r.ref} / PO</span>
              </span>
            </div>
          </>
        ) : (
          <>
            {file ? (
              <div className={s.file}>
                <span className={s.pdf} aria-hidden>PDF</span>
                <span className={s.fileText}>
                  <span className={s.fileName}>{docName || `PO ${num || 'document'}.pdf`}</span>
                  <span className={mergeClasses(s.fileMeta, (reading || readByAi) && s.fileAi)} aria-live="polite">
                    {reading ? <><Spinner size="extra-tiny" />Copilot is reading the PO…</>
                      : po.error ? `${po.error} You can type the PO number and value yourself.`
                        : read && !read.isPo ? 'Copilot does not think this is a purchase order · check you attached the right file'
                          : readByAi ? <><Sparkles size={12} />Copilot filled in the number and value · check them against the document</> : "Client's PO attached"}
                  </span>
                </span>
                <Button appearance="subtle" icon={<X size={16} />} aria-label="Remove the PO document" onClick={detach} />
              </div>
            ) : (
              <>
                <div
                  className={s.drop}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); if (canRecord) void readFile(e.dataTransfer.files[0]); }}
                >
                  <span className={s.dropIcon}><ScanText size={18} /></span>
                  <span className={s.dropText}>
                    <span className={s.dropTitle}>Attach the client's PO</span>
                    <span className={s.dropSub}>Required. A PDF or a photo of the PO, or the email it came in. Copilot reads the PO number and value from it.</span>
                  </span>
                  <Button className={s.attach} icon={<Mail size={16} />} iconPosition="after" disabled={!canRecord} onClick={() => setEmailOpen((v) => !v)}>Paste the email</Button>
                  <Button className={s.attach} icon={<Paperclip size={16} />} iconPosition="after" disabled={!canRecord} onClick={() => fileRef.current?.click()}>Attach the client's PO</Button>
                </div>
                {emailOpen && (
                  <div className={s.emailBox}>
                    <Textarea className={s.emailText} appearance="filled-darker" resize="vertical" value={email} aria-label="Client email with the PO" placeholder="Paste the client's email with the PO details here" onChange={(_, d) => setEmail(d.value)} />
                    <span className={c.actions}>
                      <AiButton disabled={!email.trim()} onClick={() => void readEmail()}>Read the email</AiButton>
                      <Button appearance="subtle" size="small" onClick={() => setEmail(samplePoEmail(r, value))}>Fill in a sample email</Button>
                      <span className={c.muted}>The sample is made-up text for trying this out.</span>
                    </span>
                  </div>
                )}
              </>
            )}
            <input ref={fileRef} type="file" hidden accept=".pdf,application/pdf,image/*" aria-label="Client PO file" onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ''; }} />

            <div className={s.grid}>
              <Field label="Client PO number" required><Input appearance="filled-darker" value={num} disabled={!canRecord || reading} placeholder="e.g. 4500771214" onChange={(_, d) => setNum(d.value)} /></Field>
              <Field label="PO value before VAT (AED)" required><Input appearance="filled-darker" value={val} disabled={!canRecord || reading} onChange={(_, d) => setVal(d.value)} /></Field>
            </div>

            {canRecord && !reading && (file || !!num.trim()) && (
              <div className={s.ai} aria-live="polite" aria-label="Copilot checks">
                <span className={s.aiHead}>
                  <Sparkles size={15} color="#7C5CFA" />Copilot checks before you record
                  <span className={s.aiNote}>AI-generated · check against the PO</span>
                </span>
                <span className={s.aiRow}>
                  <span className={s.aiIcon}>{match.status === 'match' ? <CircleCheck size={16} color={GREEN} /> : <TriangleAlert size={16} color={AMBER} />}</span>
                  <span><span className={s.aiKey}>Value. </span>{matchText}</span>
                </span>
                {r.quote.sentOn && (
                  <span className={s.aiRow}>
                    <span className={s.aiIcon}>{expired ? <TriangleAlert size={16} color={AMBER} /> : <CircleCheck size={16} color={GREEN} />}</span>
                    <span><span className={s.aiKey}>Validity. </span>{expired
                      ? `The quote expired${expiry ? ` on ${formatDate(expiry)}` : ''}. Confirm the price still stands before you record the PO.`
                      : `The PO is inside the quote validity${expiry ? `, which runs to ${formatDate(expiry)}` : ''}.`}</span>
                  </span>
                )}
                {forecast && (
                  <span className={s.aiRow}>
                    <span className={s.aiIcon}>{forecast.outcome === 'covered' ? <CircleCheck size={16} color={GREEN} /> : <TriangleAlert size={16} color={AMBER} />}</span>
                    <span><span className={s.aiKey}>Budget. </span>{budgetText}</span>
                  </span>
                )}
                {read?.isPo && (read.quoteRef || read.date) && (
                  <span className={s.aiRow}>
                    <span className={s.aiIcon}><ScanText size={16} color="#4B3BA8" /></span>
                    <span><span className={s.aiKey}>Read from the PO. </span>{[read.poNumber && `PO ${read.poNumber}`, read.date && `dated ${formatDate(read.date)}`, read.quoteRef && `refers to ${read.quoteRef}`].filter(Boolean).join(', ')}.</span>
                  </span>
                )}
                {read?.notes.map((n, i) => (
                  <span key={i} className={s.aiRow}>
                    <span className={s.aiIcon}><TriangleAlert size={16} color={AMBER} /></span>
                    <span><span className={s.aiKey}>Check. </span>{n}</span>
                  </span>
                ))}
              </div>
            )}

            <div className={s.actions}>
              <Button className={s.dark} disabled={!canRecord || reading || missing.length > 0} onClick={record}>Record PO</Button>
              {r.stage !== 'PO & job code'
                ? <Caption1 className={s.need}>Available once the quote is sent.</Caption1>
                : missing.length > 0 && <span className={s.need}>Add {missing.join(' and ')} to record.</span>}
            </div>

            {r.quote.sentOn && (
              <div className={s.valid}>
                <div className={s.validTop}>
                  <span className={s.validText}>
                    {expired ? 'Quote expired with no PO' : `Quote valid until ${expiry ? formatDate(expiry) : '—'} · ${left} day${left === 1 ? '' : 's'} left`}
                    <span className={s.validSub}> · day {elapsed} of {days}</span>
                  </span>
                  {r.stage === 'PO & job code' && (r.quote.reminderSentOn
                    ? <span className={s.need}>Reminder sent {formatDate(r.quote.reminderSentOn)}</span>
                    : <Button size="small" icon={<BellRing size={14} />} onClick={remind}>Send PO reminder now</Button>)}
                </div>
                <div className={s.bar} role="img" aria-label={`Day ${elapsed} of ${days}`}>
                  <span className={mergeClasses(s.barFill, expired && s.barWarn)} style={{ width: pct100(elapsed) }} />
                  <span className={s.barMark} style={{ left: `calc(${pct100(days - 2)} - 1px)` }} title="PO reminder" />
                </div>
                <div className={s.legend}>
                  <span className={s.key}><span className={s.swatch} style={{ backgroundColor: expired ? tokens.colorStatusDangerForeground1 : NAVY }} />Days used</span>
                  <span className={s.key}><span className={s.swatch} style={{ backgroundColor: '#E07A1F' }} />PO reminder on day {Math.max(days - 2, 0)}</span>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Chance of getting the PO, while the quote is out */}
      {r.quote.sentOn && !recorded && (
        <section className={s.card} aria-label="Chance of getting the PO">
          <div className={s.head}>
            <span className={s.headIcon} style={{ color: '#4B3BA8', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)' }}><Gauge size={18} /></span>
            <span className={s.headText}>
              <span className={s.title}>Chance of getting the PO</span>
              <span className={s.sub}>Copilot weighs the quote's age, the reminder and this client's earlier quotes, and drafts the reminder email.</span>
            </span>
            {!chance.data && <AiButton busy={chance.busy} busyLabel="Estimating…" onClick={estimate}>Estimate the chance</AiButton>}
          </div>
          {(chance.busy || chance.error || chance.data) && (
            <AiPanel
              label="PO chance"
              title={chance.error ? 'Copilot could not estimate the chance' : 'Copilot estimate'}
              note="AI-generated · a judgement, not a forecast model"
              busy={chance.busy}
              busyText="Copilot is weighing the quote and this client's record…"
              error={chance.error}
              onRetry={estimate}
              onClose={chance.clear}
            >
              {chance.data && (() => {
                const d = chance.data;
                const tone = d.level === 'likely' ? GREEN : d.level === 'uncertain' ? AMBER : '#A4262C';
                return (
                  <>
                    <div className={s.chanceTop}>
                      <span className={s.chanceNum} style={{ color: tone }}>{d.chance}%</span>
                      <span className={s.chanceText}>
                        <span className={mergeClasses(c.tag, d.level === 'likely' ? c.tagGood : d.level === 'uncertain' ? c.tagWarn : c.tagBad)} style={{ marginRight: 8 }}>{d.level.charAt(0).toUpperCase() + d.level.slice(1)}</span>
                        {d.headline}
                      </span>
                    </div>
                    <div className={s.meter} role="img" aria-label={`${d.chance}% chance of a PO`}><span className={s.meterFill} style={{ width: `${d.chance}%`, backgroundColor: tone }} /></div>
                    {d.reasons.map((x, i) => (
                      <span key={i} className={c.row}>
                        <span className={s.aiIcon}>{x.effect === 'raises' ? <TrendingUp size={16} color={GREEN} /> : <TrendingDown size={16} color="#A4262C" />}</span>
                        <span className={c.rowText}>{x.text}</span>
                      </span>
                    ))}
                    <span className={c.row}><span className={c.rowText}><span className={c.key}>Next step. </span>{d.nextStep}</span></span>
                    <span className={s.mailSubject}>Reminder email drafted for {r.requestedBy.split(' · ')[0]}: {d.email.subject}</span>
                    <pre className={c.pre}>{d.email.body}</pre>
                    <span className={c.actions}>
                      {r.quote.reminderSentOn
                        ? <span className={c.muted}>Reminder sent {formatDate(r.quote.reminderSentOn)}</span>
                        : r.stage === 'PO & job code' && <Button appearance="primary" size="small" icon={<BellRing size={14} />} onClick={remind}>Send PO reminder now</Button>}
                      <Button size="small" icon={copied ? <Check size={14} /> : <Copy size={14} />} onClick={copyEmail}>{copied ? 'Copied' : 'Copy the email'}</Button>
                      <Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={estimate}>Estimate again</Button>
                    </span>
                  </>
                );
              })()}
            </AiPanel>
          )}
        </section>
      )}

      {/* Job code, PO value and budget */}
      <section className={s.card} aria-label="Job code">
        <div className={s.head}>
          <span className={mergeClasses(s.headIcon, r.jobCode.checked && s.headIconOk)}><KeyRound size={18} /></span>
          <span className={s.headText}>
            <span className={s.title}>Job code</span>
            <span className={s.sub}>Finance opens the variation job code once the PO is in. Costs are charged to it, not the parent code.</span>
          </span>
          <span className={s.sys}>D365 Finance &amp; Operations</span>
        </div>
        <div className={s.strip}>
          <div className={s.fact}>
            <span className={s.factLabel}>Job code</span>
            <span className={s.factValue}><Mono>{contract?.varJob ?? '—'}</Mono></span>
            <span className={mergeClasses(s.factNote, r.jobCode.checked && s.good)}>{r.jobCode.checked ? 'Active · opened by Finance' : 'Opens when the PO is in'}</span>
          </div>
          <div className={s.fact}>
            <span className={s.factLabel}>PO value</span>
            <span className={s.factValue}>{recorded ? formatAED(r.po.value ?? 0) : '—'}</span>
            <span className={s.factNote}>Before VAT</span>
          </div>
          <div className={s.fact}>
            <span className={s.factLabel}>Budget</span>
            <span className={s.factValue}>{r.jobCode.checked ? formatAED(r.po.value ?? 0) : '—'}</span>
            <span className={s.factNote}>For this job</span>
          </div>
          <div className={s.fact}>
            <span className={s.factLabel}>Budget consumed</span>
            <span className={s.factValue}>{r.jobCode.checked ? formatAED(consumed(r)) : '—'}</span>
            <span className={s.factNote}>{r.jobCode.checked && r.po.value ? `${Math.round((consumed(r) / r.po.value) * 100)}% · from CAFM` : 'From CAFM'}</span>
          </div>
        </div>

        {forecast && (
          <div className={s.budget} aria-label="Variation budget forecast">
            <div className={s.budgetTop}>
              <span className={s.budgetTitle}>{forecast.outcome === 'create' ? 'Variation budget if this PO is recorded' : 'Variation budget with this PO'}</span>
              <span className={s.budgetOf}>{formatAED(forecast.usedAfter)} of {formatAED(forecast.budgetAfter)}</span>
            </div>
            <div className={s.stack} role="img" aria-label={budgetText}>
              <span className={s.seg} style={{ width: `${(forecast.used / forecast.budgetAfter) * 100}%`, backgroundColor: NAVY }} />
              <span className={s.seg} style={{ width: `${((forecast.po - forecast.short) / forecast.budgetAfter) * 100}%`, backgroundColor: '#5B9E70' }} />
              <span className={s.seg} style={{ width: `${(forecast.short / forecast.budgetAfter) * 100}%`, backgroundImage: SHORT_STRIPES }} />
            </div>
            <div className={s.legend}>
              <span className={s.key}><span className={s.swatch} style={{ backgroundColor: NAVY }} />Already used {formatAED(forecast.used)}</span>
              <span className={s.key}><span className={s.swatch} style={{ backgroundColor: '#5B9E70' }} />This PO {formatAED(forecast.po)}</span>
              {forecast.short > 0 && <span className={s.key}><span className={s.swatch} style={{ backgroundImage: SHORT_STRIPES }} />{forecast.outcome === 'create' ? 'New budget' : 'Top-up needed'} {formatAED(forecast.short)}</span>}
            </div>
            <span className={s.status}>
              <span className={s.aiIcon}>{forecast.outcome === 'covered' ? <CircleCheck size={16} color={GREEN} /> : <TriangleAlert size={16} color={AMBER} />}</span>
              {budgetText}
            </span>
          </div>
        )}

        {after && (
          <div className={s.budget} aria-label="Variation budget">
            <div className={s.budgetTop}>
              <span className={s.budgetTitle}>Variation budget on {contract?.varJob}</span>
              <span className={s.budgetOf}>{formatAED(after.other + after.po)} of {formatAED(after.budget)}</span>
            </div>
            <div className={s.stack} aria-hidden>
              <span className={s.seg} style={{ width: `${(after.other / after.budget) * 100}%`, backgroundColor: NAVY }} />
              <span className={s.seg} style={{ width: `${(after.po / after.budget) * 100}%`, backgroundColor: '#5B9E70' }} />
            </div>
            <div className={s.legend}>
              <span className={s.key}><span className={s.swatch} style={{ backgroundColor: NAVY }} />Other POs {formatAED(after.other)}</span>
              <span className={s.key}><span className={s.swatch} style={{ backgroundColor: '#5B9E70' }} />This PO {formatAED(after.po)}</span>
              <span className={s.key}><span className={s.swatch} style={{ backgroundColor: '#E6E8EC' }} />Left {formatAED(after.left)}</span>
            </div>
          </div>
        )}

        {r.jobCode.checked && (
          <span className={s.status}>
            <span className={s.aiIcon}><CircleCheck size={16} color="#107C10" /></span>
            {r.jobCode.method === 'topup-difference'
              ? `Finance check: budget topped up${r.jobCode.topUp ? ` by ${formatAED(r.jobCode.topUp)}` : ''} to cover the PO.`
              : r.jobCode.method === 'created'
                ? 'Finance check: variation job code created for this PO.'
                : 'Finance check: the job code had budget for this PO.'}
            {r.jobCode.checkedOn && <span className={s.when}>{formatDate(r.jobCode.checkedOn)}</span>}
          </span>
        )}
      </section>

      <section className={s.card} aria-label="Approvals done">
        <div className={s.head}>
          <span className={mergeClasses(s.headIcon, s.headIconOk)}><ShieldCheck size={18} /></span>
          <span className={s.headText}><span className={s.title}>Approvals done</span></span>
        </div>
        <ApprovalsTab r={r} update={update} notify={notify} />
      </section>
    </div>
  );
}
