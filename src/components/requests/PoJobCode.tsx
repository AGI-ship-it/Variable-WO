/** Step 4: record the client PO, check it against the quote, and see the job code Finance opens. */
import { Button, Field, Input, Spinner, Popover, PopoverSurface, PopoverTrigger, Textarea, Tooltip, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { ArrowRight, BellRing, ChevronDown, ChevronUp, Check, CircleCheck, Clock3, FileText, FileUp, Info, Copy, KeyRound, Mail, ReceiptText, RotateCw, ShieldCheck, Sparkles, TrendingDown, TrendingUp, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DIRHAM, formatAED, formatDate } from '../../lib/format';
import { briefOf, estimatePoChance, photoForAi, readClientPo, toBase64, useAi, type PoReading } from '../../lib/copilot';
import { poMatch, samplePoEmail } from '../../lib/poInsights';
import { consumed, receivePo } from '../../lib/simulate';
import { daysFromToday, needsG2, quoteExpired, quoteExpiry, requestValue, runReminder } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { Contract, VariableRequest } from '../../types/crm';
import { Chip, Mono } from '../ui';
import { QuoteSummary } from './QuoteCard';
import { QuotePreview } from './QuotePreview';
import { AiButton, AiPanel, useCopilotStyles } from './Copilot';
import type { Notify, Update } from './RequestTabs';
import { ds } from '../../design/colors';
import { Confetti, prefersReducedMotion } from '../Confetti';

const NAVY = ds.neutral1000;
const GREEN = ds.green800;
const AMBER = ds.orange600;

const useStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: '14px', containerType: 'inline-size' },
  formCol: { display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 },

  card: { padding: '18px 20px', borderRadius: '12px', border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', backgroundColor: tokens.colorNeutralBackground1, display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 },
  head: { display: 'flex', alignItems: 'flex-start', gap: '12px' },
  headIcon: { width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.magenta50, color: NAVY },
  headIconOk: { backgroundColor: ds.neutral300, color: GREEN },
  info: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', padding: 0, border: 'none', borderRadius: '50%',
    backgroundColor: 'transparent', color: ds.neutral600, cursor: 'help',
    ':hover': { color: ds.purple800, backgroundColor: ds.neutral200 },
    ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '1px' },
  },
  titleRow: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' },
  chanceBtn: { height: '28px', width: '28px', minWidth: '28px', padding: 0, '& .fui-Button__icon': { width: '18px', height: '18px', margin: 0 } },
  headText: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 0 },
  title: { fontSize: '16px', lineHeight: '22px', fontWeight: tokens.fontWeightBold, color: ds.neutral1000 },
  sub: { fontSize: '13px', color: tokens.colorNeutralForeground3, lineHeight: '18px' },

  // Attach the PO document
  drop: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', width: '100%', boxSizing: 'border-box', padding: '26px 16px', borderRadius: '10px', cursor: 'pointer',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: ds.neutral200, textAlign: 'center',
    ':hover': { backgroundColor: ds.magenta25, border: `1.5px dashed ${ds.neutral1000}` },
    ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '2px' },
  },
  dropOn: { backgroundColor: ds.magenta25, border: `1.5px dashed ${ds.neutral1000}` },
  dropOff: { cursor: 'default', opacity: 0.6, ':hover': { backgroundColor: ds.neutral200, border: `1.5px dashed ${tokens.colorNeutralStroke1}` } },
  dropIcon: { width: '44px', height: '44px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.magenta50, color: ds.neutral1000, marginBottom: '2px' },
  dropTitle: { fontSize: '14px', fontWeight: 600, color: ds.neutral1000 },
  dropSub: { fontSize: '12px', color: ds.neutral600 },
  dropLink: {
    padding: 0, border: 'none', backgroundColor: 'transparent', font: 'inherit', fontWeight: 600, color: ds.neutral1000, textDecoration: 'underline', cursor: 'pointer',
    ':disabled': { cursor: 'default' },
  },
  attach: { flexShrink: 0, height: '36px', borderRadius: '8px', fontWeight: 600 },
  file: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '12px', backgroundColor: ds.neutral200 },
  pdf: { width: '36px', height: '44px', borderRadius: '4px', flexShrink: 0, display: 'inline-flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '5px', boxSizing: 'border-box', backgroundColor: ds.magenta600, color: ds.white, fontSize: '9px', fontWeight: 700 },
  fileText: { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
  fileName: { fontSize: '13px', fontWeight: 600, color: ds.neutral1000, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  fileMeta: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: ds.neutral600 },
  fileAi: { color: ds.purple600 },

  emailBox: { display: 'flex', flexDirection: 'column', gap: '8px' },
  emailText: { width: '100%', '& textarea': { fontSize: '13px', lineHeight: '19px', minHeight: '120px' } },

  // Chance of getting the PO
  chanceCard: { display: 'flex', flexDirection: 'column', borderRadius: '10px', backgroundColor: ds.white, overflow: 'hidden' },
  chanceTop: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px' },
  chanceNum: { fontSize: '22px', lineHeight: '26px', fontWeight: 700, fontVariantNumeric: 'tabular-nums', flexShrink: 0 },
  chanceText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', lineHeight: '18px', color: ds.neutral1000 },
  meter: { height: '4px', borderRadius: '999px', backgroundColor: ds.purple100, overflow: 'hidden' },
  meterFill: { display: 'block', height: '100%', borderRadius: '999px' },
  reasons: { margin: 0, padding: '2px 12px 8px', listStyle: 'none', display: 'flex', flexDirection: 'column' },
  reason: { display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 0', fontSize: '12.5px', lineHeight: '18px', color: ds.neutral800, borderTop: `1px solid ${ds.purple100}` },
  nextStep: { display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', backgroundColor: ds.purple50, fontSize: '12.5px', lineHeight: '18px', color: ds.purple800 },
  mail: { borderRadius: '10px', backgroundColor: ds.white, overflow: 'hidden' },
  mailHead: { display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '8px 12px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontSize: '12.5px', color: ds.neutral1000, textAlign: 'left', ':hover': { backgroundColor: ds.purple50 }, ':focus-visible': { outline: `2px solid ${ds.purple600}`, outlineOffset: '-2px' } },
  mailSubject: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  mailBody: { margin: 0, padding: '10px 12px 12px', borderTop: `1px solid ${ds.purple100}`, fontSize: '12.5px', lineHeight: '19px', color: ds.neutral1000, whiteSpace: 'pre-wrap', fontFamily: 'inherit', overflowWrap: 'anywhere' },

  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px', '@media (max-width: 560px)': { gridTemplateColumns: '1fr' } },

  // Varia checks
  ai: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 14px', borderRadius: '10px', backgroundImage: `linear-gradient(135deg, ${ds.purple50} 0%, ${ds.magenta25} 100%)` },
  aiHead: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '13px', fontWeight: 600, color: ds.purple800 },
  aiNote: { marginLeft: 'auto', fontSize: '11px', fontWeight: 400, color: ds.neutral600 },
  aiRow: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '8px 10px', borderRadius: '8px', backgroundColor: ds.white, fontSize: '13px', lineHeight: '19px', color: ds.neutral1000 },
  aiIcon: { display: 'inline-flex', flexShrink: 0, marginTop: '2px' },
  aiKey: { fontWeight: 600 },

  actions: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  dark: {
    height: '38px', padding: '0 18px', borderRadius: '8px', fontSize: '14px', fontWeight: tokens.fontWeightSemibold, backgroundColor: ds.purple800, color: ds.white, border: 'none',
    ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },
  need: { fontSize: '12px', color: tokens.colorNeutralForeground3 },

  // Quote validity
  valid: { display: 'flex', alignItems: 'center', gap: '12px', padding: '6px 6px 6px 12px', borderRadius: '8px', backgroundColor: ds.neutral200 },
  validText: { flexShrink: 0, fontSize: '12px', fontWeight: 600, color: ds.neutral1000, whiteSpace: 'nowrap' },
  validSub: { flexShrink: 0, fontSize: '12px', color: ds.neutral600, paddingRight: '6px' },
  bar: { position: 'relative', flex: 1, minWidth: '60px', height: '6px', borderRadius: '999px', backgroundColor: ds.neutral300 },
  barFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: '999px', backgroundColor: NAVY },
  barWarn: { backgroundColor: tokens.colorStatusDangerForeground1 },
  barMark: { position: 'absolute', top: '-3px', width: '3px', height: '12px', borderRadius: '2px', backgroundColor: ds.orange600 },
  legend: { display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '12px', color: ds.neutral600 },
  bellBtn: { position: 'relative', overflow: 'visible', minWidth: '28px', width: '28px', height: '28px', padding: 0, borderRadius: '8px', '& .fui-Button__icon': { margin: 0 }, border: `1px solid ${ds.purple600}`, color: ds.purple600, fontWeight: 600, backgroundColor: ds.white, ':hover': { color: ds.purple800, backgroundColor: ds.purple50, border: `1px solid ${ds.purple600}` }, ':hover:active': { color: ds.purple800, backgroundColor: ds.purple100, border: `1px solid ${ds.purple600}` } },
  // Days-left badge: green over 7 days, orange 3–7, red under 3 or expired
  bellDot: {
    position: 'absolute', top: '-5px', right: '-5px', minWidth: '15px', height: '15px', padding: '0 3px', boxSizing: 'border-box', borderRadius: '999px',
    fontSize: '9px', lineHeight: '13px', fontWeight: 700, color: ds.white, textAlign: 'center', border: `1.5px solid ${ds.white}`,
    boxShadow: '0 1px 2px rgba(0,0,0,0.15)', fontVariantNumeric: 'tabular-nums',
  },
  bellOk: { backgroundColor: ds.green600 },
  bellWarn: { backgroundColor: ds.orange600 },
  bellBad: { backgroundColor: tokens.colorPaletteRedBackground3 },
  bellPop: { width: '280px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px' },
  bellTitle: { fontSize: '14px', fontWeight: 600, color: ds.neutral1000 },
  bellSent: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: ds.green800 },
  recordBtn: { width: '100%', height: '40px' },
  // While recording: keep the dark look rather than the grey disabled one
  recordBusy: { ':disabled': { backgroundColor: ds.purple800, color: ds.white, opacity: 0.92 }, '&.fui-Button:disabled': { backgroundColor: ds.purple800, color: ds.white } },
  recordDone: { '&.fui-Button:disabled': { backgroundColor: ds.green600, color: ds.white, opacity: 1 }, transitionProperty: 'background-color', transitionDuration: '200ms' },
  recordSpin: { '& .fui-Spinner__spinnerTail': { color: ds.white } },
  // The job code section slides in, and its tile glows once, when the job code has just been made
  jobIn: { animationName: { from: { opacity: 0, transform: 'translateY(12px) scale(0.98)' }, to: { opacity: 1, transform: 'none' } }, animationDuration: '450ms', animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  jobFresh: {
    animationName: {
      '0%': { transform: 'scale(0.9)', boxShadow: `0 0 0 0 ${ds.green600}66` },
      '45%': { transform: 'scale(1.04)', boxShadow: `0 0 0 8px ${ds.green600}22` },
      '100%': { transform: 'scale(1)', boxShadow: `0 0 0 0 ${ds.green600}00` },
    },
    animationDuration: '900ms', animationDelay: '150ms', animationFillMode: 'both', animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
  key: { display: 'inline-flex', alignItems: 'center', gap: '6px' },
  swatch: { width: '10px', height: '10px', borderRadius: '3px', flexShrink: 0 },

  // Facts
  strip: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px', padding: '12px', borderRadius: '14px', backgroundColor: ds.neutral200, '@media (max-width: 900px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
  jobStrip: { gridTemplateColumns: 'minmax(0, 1.35fr) repeat(3, minmax(0, 1fr))', '@media (max-width: 900px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
  fact: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '14px 16px', borderRadius: '12px', backgroundColor: tokens.colorNeutralBackground1, minWidth: 0 },
  factLabel: { fontSize: '12px', color: tokens.colorNeutralForeground3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  factValue: { fontSize: '18px', lineHeight: '24px', fontWeight: tokens.fontWeightBold, color: ds.neutral1000, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  factNote: { fontSize: '12px', lineHeight: '16px', color: tokens.colorNeutralForeground3 },
  good: { display: 'inline-flex', alignItems: 'center', gap: '4px', color: ds.neutral1000, fontWeight: 600 },
  warn: { display: 'inline-flex', alignItems: 'center', gap: '4px', color: ds.neutral1000, fontWeight: 600 },

  // Budget
  budget: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 14px', borderRadius: '10px', border: `1px solid ${tokens.colorNeutralStroke3}` },
  budgetTop: { display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' },
  budgetTitle: { flex: 1, minWidth: '180px', fontSize: '13px', fontWeight: 600, color: ds.neutral1000 },
  budgetOf: { fontSize: '12px', color: ds.neutral600, fontVariantNumeric: 'tabular-nums' },
  stack: { display: 'flex', height: '10px', borderRadius: '999px', overflow: 'hidden', backgroundColor: ds.neutral300 },
  seg: { display: 'block', height: '100%' },
  status: { display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', lineHeight: '19px', color: ds.neutral1000 },
  when: { marginLeft: 'auto', flexShrink: 0, fontSize: '12px', color: ds.neutral600 },
});


export function PoTab({ r, contract, update, notify }: { r: VariableRequest; contract?: Contract; update: Update; notify: Notify }) {
  const s = useStyles();
  const c = useCopilotStyles();
  const { updateContract, logActivity, requests } = useCrm();
  const value = requestValue(r);
  const [num, setNum] = useState(r.po.number ?? '');
  // Entered first by the user, from the client's PO; Varia then checks them against the document.
  const [val, setVal] = useState(r.po.value != null ? String(r.po.value) : '');
  const [file, setFile] = useState(!!r.po.attached);
  // Varia reads the attached PO (a PDF, a photo, or the email it came in) and fills in the number and value.
  const po = useAi(readClientPo, `po:${r.id}`);
  const chance = useAi(estimatePoChance, `chance:${r.id}`);
  const [mailOpen, setMailOpen] = useState(false);
  const reading = po.busy;
  const [readByAi, setReadByAi] = useState(false);
  /** What the document says where it differs from what was typed */
  const [docDiff, setDocDiff] = useState('');
  const [docName, setDocName] = useState('');
  const [emailOpen, setEmailOpen] = useState(false);
  const [dragPo, setDragPo] = useState(false);
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setNum(r.po.number ?? '');
    setVal(r.po.value != null ? String(r.po.value) : '');
    setDocDiff('');
    setFile(!!r.po.attached);
    setReadByAi(false);
    setDocName('');
    setEmailOpen(false);
    setEmail('');
  }, [r.id, r.po.number, r.po.value]); // eslint-disable-line react-hooks/exhaustive-deps

  const recorded = !!r.po.number;
  const canRecord = r.stage === 'PO & Job Code' && !recorded;
  const expiry = quoteExpiry(r);
  const expired = quoteExpired(r);
  const days = r.quote.validDays;
  const elapsed = r.quote.sentOn ? Math.min(days, Math.max(0, -daysFromToday(r.quote.sentOn))) : 0;
  const left = days - elapsed;
  const pct100 = (d: number) => `${Math.max(0, Math.min(1, d / days)) * 100}%`;

  const poValue = recorded ? r.po.value ?? 0 : Number(val.replace(/[^0-9.]/g, '')) || 0;
  const match = poMatch(value, poValue);

  // Fill only what is still empty; where the user typed something else, say what the document shows.
  const fillFrom = (d: PoReading) => {
    if (!d.isPo) return;
    const docVal = d.value ? Math.round(d.value * 100) / 100 : undefined;
    const typedVal = Number(val.replace(/[^0-9.]/g, '')) || 0;
    const diffs: string[] = [];
    if (d.poNumber) { if (!num.trim()) setNum(d.poNumber); else if (num.trim() !== d.poNumber) diffs.push(`PO number ${d.poNumber}`); }
    if (docVal) { if (!typedVal) setVal(String(docVal)); else if (Math.abs(typedVal - docVal) > 0.5) diffs.push(formatAED(docVal)); }
    setDocDiff(diffs.length ? `The document shows ${diffs.join(' and ')} · check what you entered` : '');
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
  const detach = () => { setFile(false); setReadByAi(false); setDocName(''); setDocDiff(''); po.clear(); };
  const read = file ? po.data : undefined;

  // Chance of getting the PO: Varia judges from the quote's age, the reminder and this client's earlier quotes.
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
  // Recording plays a short sequence: the button steps through the work, then confetti and the new job code pops in.
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [burst, setBurst] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [fresh, setFresh] = useState(false);
  const jobRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const record = (e?: { currentTarget: HTMLElement }) => {
    const n = num.trim();
    if (!n || !file || step) return;
    const btn = e?.currentTarget ?? null; // saved now: React clears currentTarget after the click
    if (prefersReducedMotion()) { commit(n); return; }
    setStep(1);
    timers.current.push(
      window.setTimeout(() => setStep(2), 700),
      // Done: the button says so and confetti pops around it, then the page moves on to the job code
      window.setTimeout(() => {
        setStep(3);
        const now = btn?.getBoundingClientRect();
        if (now) setBurst({ x: now.left + now.width / 2, y: now.top + now.height / 2, w: now.width, h: now.height });
      }, 1400),
      window.setTimeout(() => {
        setStep(0);
        commit(n);
        setFresh(true);
        window.setTimeout(() => jobRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
        timers.current.push(window.setTimeout(() => setFresh(false), 2600));
      }, 2200),
    );
  };
  const commit = (n: string) => {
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

  const missing = [!num.trim() && 'the PO number', !poValue && 'the PO value', !file && "the client's PO"].filter(Boolean) as string[];


  // Budget bar: before recording it is a forecast; afterwards the contract already includes this PO.
  return (
    <div className={s.page}>
      {/* One box end to end: the PO form, the sent quote beside it; Varia and approvals in the top-right corner */}
      <section className={s.card} aria-label="Client PO">
        <div className={s.head}>
          <span className={mergeClasses(s.headIcon, recorded && s.headIconOk)}><ReceiptText size={18} /></span>
          <span className={s.headText}>
            <span className={s.titleRow}>
              <span className={s.title}>PO</span>
              <Tooltip content={recorded ? `Recorded against ${r.quote.number ?? 'the quote'}.` : 'Once you receive the PO from the client, enter the details and attach it.'} relationship="description" withArrow>
                <button type="button" className={s.info} aria-label="About this step"><Info size={15} /></button>
              </Tooltip>
              <Chip tone={recorded ? 'good' : 'warn'} dot>{recorded ? 'Received' : 'Waiting for PO'}</Chip>
            </span>
          </span>
          {r.quote.number && <QuoteButton r={r} contract={contract} />}
          <ApprovalsLog r={r} />
          {/* Bell: days left on the quote; opens the validity and the PO reminder */}
          {r.quote.sentOn && !recorded && (
            <Popover withArrow positioning="below-end">
              <PopoverTrigger disableButtonEnhancement>
                <Tooltip content={expired ? 'Quote expired' : `${left} day${left === 1 ? '' : 's'} left on the quote`} relationship="label">
                  <Button className={s.bellBtn} size="small" icon={<BellRing size={16} />}>
                    <span className={mergeClasses(s.bellDot, expired || left < 3 ? s.bellBad : left <= 7 ? s.bellWarn : s.bellOk)}>{expired ? '!' : left}</span>
                  </Button>
                </Tooltip>
              </PopoverTrigger>
              <PopoverSurface aria-label="Quote validity" className={s.bellPop}>
                <span className={s.bellTitle}>{expired ? 'Quote expired, no PO' : `Quote valid until ${expiry ? formatDate(expiry) : '—'}`}</span>
                <span className={s.validSub}>{expired ? `Expired ${expiry ? formatDate(expiry) : ''}` : `${left} day${left === 1 ? '' : 's'} left · day ${elapsed} of ${days}`}</span>
                <div className={s.bar} style={{ flex: 'none', margin: '4px 0' }} role="img" aria-label={`Day ${elapsed} of ${days}, PO reminder on day ${Math.max(days - 2, 0)}`}>
                  <span className={mergeClasses(s.barFill, expired && s.barWarn)} style={{ width: pct100(elapsed) }} />
                  <span className={s.barMark} style={{ left: `calc(${pct100(days - 2)} - 1px)` }} />
                </div>
                <span className={s.validSub}>PO reminder on day {Math.max(days - 2, 0)}</span>
                {r.stage === 'PO & Job Code' && (r.quote.reminderSentOn
                  ? <span className={s.bellSent}><Check size={14} />Reminder sent {formatDate(r.quote.reminderSentOn)}</span>
                  : <Button className={s.dark} icon={<BellRing size={14} />} onClick={remind}>Send PO reminder now</Button>)}
              </PopoverSurface>
            </Popover>
          )}
          {r.quote.sentOn && !recorded && !chance.data && (
            <Tooltip content={chance.busy ? 'Estimating…' : 'Estimate the chance of getting the PO'} relationship="label">
              <AiButton className={s.chanceBtn} busy={chance.busy} busyLabel="" onClick={estimate}>{null}</AiButton>
            </Tooltip>
          )}
        </div>
        {r.quote.sentOn && !recorded && (chance.busy || chance.error || chance.data) && (
          <AiPanel
            label="PO chance"
            title={chance.error ? 'Varia could not estimate the chance' : 'Varia estimate'}
            note="AI-generated · a judgement, not a forecast model"
            busy={chance.busy}
            busyText="Varia is weighing the quote and this client's record…"
            error={chance.error}
            onRetry={estimate}
            onClose={chance.clear}
          >
            {chance.data && (() => {
              const d = chance.data;
              const tone = d.level === 'likely' ? GREEN : d.level === 'uncertain' ? AMBER : ds.magenta600;
              return (
                <>
                  <div className={s.chanceCard}>
                    <div className={s.chanceTop}>
                      <span className={s.chanceNum} style={{ color: tone }}>{d.chance}%</span>
                      <span className={s.chanceText}>
                        <span><span className={mergeClasses(c.tag, d.level === 'likely' ? c.tagGood : d.level === 'uncertain' ? c.tagWarn : c.tagBad)} style={{ marginRight: 8 }}>{d.level.charAt(0).toUpperCase() + d.level.slice(1)}</span>{d.headline}</span>
                        <span className={s.meter} role="img" aria-label={`${d.chance}% chance of a PO`}><span className={s.meterFill} style={{ width: `${d.chance}%`, backgroundColor: tone }} /></span>
                      </span>
                    </div>
                    <ul className={s.reasons}>
                      {d.reasons.map((x, i) => (
                        <li key={i} className={s.reason}>{x.effect === 'raises' ? <TrendingUp size={14} color={GREEN} /> : <TrendingDown size={14} color={ds.magenta600} />}{x.text}</li>
                      ))}
                    </ul>
                    <div className={s.nextStep}><ArrowRight size={14} /><span><b>Next step:</b> {d.nextStep}</span></div>
                  </div>
                  <div className={s.mail}>
                    <button type="button" className={s.mailHead} aria-expanded={mailOpen} onClick={() => setMailOpen((o) => !o)}>
                      <Mail size={14} color={ds.purple600} />
                      <span className={s.mailSubject}><b>Reminder email:</b> {d.email.subject}</span>
                      {mailOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    {mailOpen && <pre className={s.mailBody}>{d.email.body}</pre>}
                  </div>
                  <span className={c.actions}>
                    {r.quote.reminderSentOn
                      ? <span className={c.muted}>Reminder sent {formatDate(r.quote.reminderSentOn)}</span>
                      : r.stage === 'PO & Job Code' && <Button appearance="primary" size="small" icon={<BellRing size={14} />} onClick={remind}>Send PO reminder now</Button>}
                    <Button size="small" icon={copied ? <Check size={14} /> : <Copy size={14} />} onClick={copyEmail}>{copied ? 'Copied' : 'Copy the email'}</Button>
                    <Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={estimate}>Estimate again</Button>
                  </span>
                </>
              );
            })()}
          </AiPanel>
        )}
        <div className={s.formCol}>

        {recorded ? (
          <>
            <div className={s.strip} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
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
                  {match.status === 'match' ? <><CircleCheck size={12} color={GREEN} />Matches the quote</> : match.status === 'none' ? 'Before VAT' : <><TriangleAlert size={12} color={AMBER} />{formatAED(match.diff)} {match.status} the quote</>}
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
            {/* 1. The PO number and value, then 2. the PO document */}
            <div className={s.grid}>
              <Field label="Client PO number" required><Input appearance="filled-darker" value={num} disabled={!canRecord || reading} placeholder="e.g. 4500771214" onChange={(_, d) => setNum(d.value)} /></Field>
              <Field label={`PO value before VAT (${DIRHAM})`} required><Input appearance="filled-darker" value={val} disabled={!canRecord || reading} onChange={(_, d) => setVal(d.value)} /></Field>
            </div>
            {file ? (
              <div className={s.file}>
                <span className={s.pdf} aria-hidden>{fileKind(docName)}</span>
                <span className={s.fileText}>
                  <span className={s.fileName}>{docName || `PO ${num || 'document'}.pdf`}</span>
                  <span className={mergeClasses(s.fileMeta, (reading || readByAi) && s.fileAi)} aria-live="polite">
                    {reading ? <><Spinner size="extra-tiny" />Varia is reading the PO…</>
                      : po.error ? "Varia couldn't read this file · check the number and value against it yourself"
                        : read && !read.isPo ? 'Varia does not think this is a purchase order · check you attached the right file'
                          : docDiff ? <><TriangleAlert size={12} />{docDiff}</>
                            : readByAi ? <><Sparkles size={12} />Varia checked the number and value against the document</> : "Client's PO attached"}
                  </span>
                </span>
                <Button appearance="subtle" icon={<X size={16} />} aria-label="Remove the PO document" onClick={detach} />
              </div>
            ) : (
              <>
                {/* Same drop area as Site photos: click or drop the PO; the email is the other way in */}
                <div
                  className={mergeClasses(s.drop, dragPo && s.dropOn, !canRecord && s.dropOff)}
                  role="button"
                  tabIndex={canRecord ? 0 : -1}
                  aria-label="Attach the client's PO"
                  aria-disabled={!canRecord}
                  onClick={() => canRecord && fileRef.current?.click()}
                  onKeyDown={(e) => { if (canRecord && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fileRef.current?.click(); } }}
                  onDragOver={(e) => { e.preventDefault(); if (canRecord) setDragPo(true); }}
                  onDragLeave={() => setDragPo(false)}
                  onDrop={(e) => { e.preventDefault(); setDragPo(false); if (canRecord) void readFile(e.dataTransfer.files[0]); }}
                >
                  <span className={s.dropIcon}><FileUp size={22} /></span>
                  <span className={s.dropTitle}>Drag the client's PO here, or browse</span>
                  <span className={s.dropSub}>
                    PDF or photo. Varia checks the number and value. Or{' '}
                    <button type="button" className={s.dropLink} disabled={!canRecord} onClick={(e) => { e.stopPropagation(); setEmailOpen((v) => !v); }}>paste the email</button>
                    {' '}it came in.
                  </span>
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

            <Button
              className={mergeClasses(s.dark, s.recordBtn, step > 0 && s.recordBusy, step === 3 && s.recordDone)}
              disabled={!canRecord || reading || missing.length > 0 || step > 0}
              icon={step === 3 ? <CircleCheck size={16} /> : step > 0 ? <Spinner size="extra-tiny" className={s.recordSpin} /> : undefined}
              onClick={(e) => record(e)}
              aria-live="polite"
            >
              {step === 1 ? 'Recording the PO…' : step === 2 ? 'Generating the job code…' : step === 3 ? 'Job code generated' : <>Record PO &amp; Generate Job Code</>}
            </Button>
          </>
        )}
        </div>
      </section>

      {/* Job code, PO value and budget: only once the PO is recorded */}
      {burst && <Confetti x={burst.x} y={burst.y} width={burst.w} height={burst.h} count={60} onDone={() => setBurst(null)} />}
      {recorded && (
      <section ref={jobRef} className={mergeClasses(s.card, fresh && s.jobIn)} aria-label="Job code">
        <div className={s.head}>
          <span className={mergeClasses(s.headIcon, r.jobCode.checked && s.headIconOk)}><KeyRound size={18} /></span>
          <span className={s.headText}>
            <span className={s.title}>Job code</span>
            <span className={s.sub}>The variation gets its own job code once the client's PO is attached. Costs are charged to it, not the parent code.</span>
          </span>
        </div>
        <div className={mergeClasses(s.strip, s.jobStrip)}>
          <div className={mergeClasses(s.fact, fresh && s.jobFresh)}>
            <span className={s.factLabel}>Job code</span>
            {/* Generated only once the PO is recorded with the document attached */}
            <span className={s.factValue}>{r.jobCode.checked ? <Mono>{r.jobCode.code ?? contract?.varJob ?? '—'}</Mono> : '—'}</span>
            <span className={mergeClasses(s.factNote, r.jobCode.checked && s.good)}>{r.jobCode.checked ? <><CircleCheck size={12} color={GREEN} />Active · opened by Finance</> : 'Created when the PO is attached'}</span>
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

        {r.jobCode.checked && (
          <span className={s.status}>
            <span className={s.aiIcon}><CircleCheck size={16} color={ds.green800} /></span>
            {`Job code ${r.jobCode.code ?? contract?.varJob ?? ''} created for PO ${r.po.number ?? ''}.`}
            {r.jobCode.checkedOn && <span className={s.when}>{formatDate(r.jobCode.checkedOn)}</span>}
          </span>
        )}
      </section>
      )}

    </div>
  );
}

// ── Quote: button in the PO card, with the sent quote in a popover ──
function QuoteButton({ r, contract }: { r: VariableRequest; contract?: Contract }) {
  const s = useLogStyles();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  return (
    <>
      <Popover withArrow positioning="below-end" open={open} onOpenChange={(_, d) => setOpen(d.open)}>
        <PopoverTrigger disableButtonEnhancement>
          <Button className={s.btn} size="small" icon={<FileText size={15} />}>Quote</Button>
        </PopoverTrigger>
        <PopoverSurface aria-label="Quote sent" className={s.quotePop}>
          <QuoteSummary r={r} contract={contract} compact className={s.quoteBox} onPreview={() => { setOpen(false); setPreview(true); }} />
        </PopoverSurface>
      </Popover>
      <QuotePreview r={r} contract={contract} open={preview} onClose={() => setPreview(false)} />
    </>
  );
}

// ── Approvals log: button in the PO card, with the approval timeline in a popover ──
const useLogStyles = makeStyles({
  // Secondary button: purple border and text, same as Add in Varia › Comms
  btn: { flexShrink: 0, height: '28px', minWidth: 'auto', padding: '0 10px', fontSize: '13px', borderRadius: '8px', border: `1px solid ${ds.purple600}`, color: ds.purple600, fontWeight: 600, backgroundColor: ds.white, ':hover': { color: ds.purple800, backgroundColor: ds.purple50, border: `1px solid ${ds.purple600}` }, ':hover:active': { color: ds.purple800, backgroundColor: ds.purple100, border: `1px solid ${ds.purple600}` } },
  quotePop: { width: '320px', padding: 0, overflow: 'hidden', borderRadius: '12px' },
  quoteBox: { backgroundColor: ds.white, borderRadius: 0 },
  pop: { width: '340px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' },
  popTitle: { fontSize: '14px', fontWeight: tokens.fontWeightSemibold, color: ds.neutral1000 },
  list: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' },
  item: {
    position: 'relative', display: 'grid', gridTemplateColumns: '20px 1fr', gap: '10px', paddingBottom: '12px',
    '::before': { content: '""', position: 'absolute', left: '9px', top: '20px', bottom: 0, width: '2px', backgroundColor: ds.neutral300 },
    ':last-child': { paddingBottom: 0 },
    ':last-child::before': { display: 'none' },
  },
  dot: { width: '20px', height: '20px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.neutral200, color: ds.neutral600 },
  dotOk: { backgroundColor: ds.green50, color: ds.green600 },
  dotWarn: { backgroundColor: ds.orange50, color: ds.orange800 },
  text: { display: 'flex', flexDirection: 'column', gap: '1px', minWidth: 0, fontSize: '13px', lineHeight: '18px', color: ds.neutral1000 },
  when: { fontSize: '12px', color: ds.neutral600 },
});

function ApprovalsLog({ r }: { r: VariableRequest }) {
  const s = useLogStyles();
  const g2 = needsG2(r);
  const gates = [{ a: r.approvals.g1, role: 'Site manager' }, ...(g2 ? [{ a: r.approvals.g2, role: 'BD or Commercial' }] : [])];
  const done = gates.filter((g) => g.a.status === 'Approved').length;
  type Ev = { at?: string; text: string; tone: 'ok' | 'warn' | 'neutral' };
  const events: Ev[] = [
    { at: r.quote.generatedOn, text: `${r.quote.number ?? 'Quote'} submitted for approval${r.pricing.submittedBy ? ` by ${r.pricing.submittedBy}` : ''}`, tone: 'neutral' },
    ...gates.flatMap(({ a, role }): Ev[] => {
      const name = a.approver.split(' · ')[0];
      return [
        ...(a.requestedOn ? [{ at: a.requestedOn, text: `Sent to ${name} (${role})`, tone: 'neutral' as const }] : []),
        a.status === 'Approved' ? { at: a.decidedOn, text: `Approved by ${name}`, tone: 'ok' }
          : a.status === 'Queried' ? { at: a.decidedOn, text: `Queried by ${name}${a.query ? `: “${a.query}”` : ''}`, tone: 'warn' }
            : { text: `Waiting for ${name}`, tone: 'warn' },
      ];
    }),
    ...(r.quote.sentOn ? [{ at: r.quote.sentOn, text: 'Quote sent to the client', tone: 'ok' as const }] : []),
  ]; // in process order: submitted, each approver, sent
  return (
    <Popover withArrow positioning="below-end">
      <PopoverTrigger disableButtonEnhancement>
        <Button className={s.btn} size="small" icon={<ShieldCheck size={15} />}>Approvals {done}/{gates.length}</Button>
      </PopoverTrigger>
      <PopoverSurface aria-label="Approval timeline" className={s.pop}>
        <span className={s.popTitle}>Approval timeline</span>
        <ol className={s.list}>
          {events.map((e, i) => (
            <li key={i} className={s.item}>
              <span className={mergeClasses(s.dot, e.tone === 'ok' && s.dotOk, e.tone === 'warn' && s.dotWarn)}>
                {e.tone === 'ok' ? <Check size={12} /> : e.tone === 'warn' ? <Clock3 size={12} /> : <ArrowRight size={12} />}
              </span>
              <span className={s.text}>
                <span>{e.text}</span>
                {e.at && <span className={s.when}>{formatDate(e.at)}</span>}
              </span>
            </li>
          ))}
        </ol>
      </PopoverSurface>
    </Popover>
  );
}

/** The tag on the attached file: PDF, JPG, PNG… from its name. */
function fileKind(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (!name || ext === 'pdf') return 'PDF';
  if (ext === 'jpeg' || ext === 'jpg') return 'JPG';
  if (ext === 'eml' || ext === 'msg') return 'EMAIL';
  return ext.slice(0, 4).toUpperCase() || 'FILE';
}
