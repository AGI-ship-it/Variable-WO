import { Avatar, Button, Dropdown, makeStyles, mergeClasses, Option, Spinner, Textarea, tokens } from '@fluentui/react-components';
import { DateInput } from '../DateInput';
import { ArrowUp, CalendarDays, Camera, Check, ChevronDown, ClipboardList, FileText, FileUp, ListChecks, MapPin, Mic, Paperclip, Plus, RotateCw, Sparkles, Square, Trash2, UserRound, WandSparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SITE_SUPERVISORS } from '../../data/mockM365Data';
import { formatDate } from '../../lib/format';
import { stageIndex } from '../../lib/vr';
import type { ActivityType, VariableRequest } from '../../types/crm';
import { SurveyPhotos } from './SurveyPhotos';
import { SECTIONS, costDrivers, findGaps, type Section } from '../../lib/surveyAi';
import { askSurveyCopilot, briefOf, photosForAi, readSurveyPhotos, toBase64, useAi, writeUpVoiceNote } from '../../lib/copilot';
import { AiButton, AiPanel, useCopilotStyles } from './Copilot';
import { copilotMode } from '../../lib/copilot.functions';

/** What Pricing needs from a survey; Condition is free text and always allowed. */
const TOPICS = SECTIONS.filter((x) => x !== 'Condition');

type Update = (patch: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType }) => void;
type Notify = (title: string, body?: string) => void;


const useStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', borderRadius: '12px', backgroundColor: '#FAFAFA' },

  // Brief: what the client asked for, so the surveyor knows what to look at
  brief: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '16px 18px', borderRadius: '12px', backgroundColor: '#1B2433', color: '#FFFFFF' },
  briefKey: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#9FB0C8' },
  briefTitle: { fontSize: '17px', lineHeight: '24px', fontWeight: 600, color: '#FFFFFF' },
  briefDesc: { fontSize: '13px', lineHeight: '20px', color: '#C9D3E1', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  briefMeta: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  briefChip: { display: 'inline-flex', alignItems: 'center', gap: '6px', maxWidth: '100%', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 500, color: '#E6ECF5', backgroundColor: 'rgba(255, 255, 255, 0.1)', '& svg': { flexShrink: 0 } },
  briefChipText: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },

  // Coverage: which topics the findings already answer
  cover: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 12px', borderRadius: '10px', backgroundColor: '#F6F7F9' },
  coverHead: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600, color: '#424242' },
  coverNote: { marginLeft: 'auto', fontSize: '11px', fontWeight: 400, color: '#8A8A8A' },
  topic: {
    display: 'inline-flex', alignItems: 'center', gap: '5px', height: '26px', padding: '0 10px', borderRadius: '999px', cursor: 'pointer', font: 'inherit',
    fontSize: '12px', fontWeight: 500, color: '#424242', backgroundColor: '#FFFFFF', border: '1px dashed #B8BDC6',
    ':hover': { border: '1px dashed #1B2433', color: '#1B2433' },
  },
  topicOn: { cursor: 'default', fontWeight: 600, color: '#2E7D4F', backgroundColor: '#E7F4EA', border: '1px solid #CFE8D6', ':hover': { border: '1px solid #CFE8D6', color: '#2E7D4F' } },

  // Cost drivers Copilot read from the findings
  driver: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', padding: '8px 10px', borderRadius: '8px', backgroundColor: '#FFFFFF' },
  driverTag: { flexShrink: 0, padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, backgroundColor: '#E8ECF2', color: '#1B2433' },
  driverWarn: { backgroundColor: '#FFF1DC', color: '#8A4B00' },

  // Header strip
  strip: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 0.85fr) minmax(0, 1.4fr)', gap: '1px', borderRadius: '10px', overflow: 'hidden',
    backgroundColor: '#EBEBEB',
    '@media (max-width: 760px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  cell: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '12px 14px', backgroundColor: '#FFFFFF', minWidth: 0 },
  cellKey: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#707070' },
  person: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  plainDd: { flex: 1, minWidth: 0, height: '36px', border: 'none', borderRadius: '8px', backgroundColor: '#F3F3F3', '::after': { display: 'none' }, '& button': { fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } },
  plainInput: { flex: 1, minWidth: 0, width: '100%', height: '36px', border: 'none', borderRadius: '8px', backgroundColor: '#F3F3F3', '::after': { display: 'none' }, '& input': { fontWeight: 600 } },
  steps: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', minHeight: '36px' },
  step: { display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 9px 3px 4px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, backgroundColor: '#F0F0F0', color: '#616161' },
  stepOn: { backgroundColor: '#E7F4EA', color: '#2E7D4F' },
  stepDot: { width: '16px', height: '16px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', border: '1.5px solid #C8C8C8' },
  stepDotOn: { backgroundColor: '#2E7D4F', border: '1.5px solid #2E7D4F', color: '#FFFFFF' },

  // Section cards
  card: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px 18px', borderRadius: '10px', backgroundColor: '#FFFFFF' },
  head: { display: 'flex', alignItems: 'center', gap: '10px' },
  icon: { width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E8ECF2', color: '#1B2433' },
  titles: { display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 },
  title: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: '#1B1B1B' },
  req: { color: tokens.colorStatusDangerForeground1 },
  sub: { fontSize: '12px', color: '#707070' },
  badge: { padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, backgroundColor: '#F0F0F0', color: '#424242' },
  badgeOk: { backgroundColor: '#E7F4EA', color: '#2E7D4F' },

  prompts: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  prompt: {
    display: 'inline-flex', alignItems: 'center', gap: '4px', height: '26px', padding: '0 10px', borderRadius: '999px', cursor: 'pointer', font: 'inherit',
    fontSize: '12px', color: '#424242', backgroundColor: '#FFFFFF', border: `1px solid ${tokens.colorNeutralStroke1}`,
    ':hover': { backgroundColor: '#F3F5F8', border: '1px solid #1B2433', color: '#1B2433' },
  },
  notes: {
    width: '100%', borderRadius: '8px', backgroundColor: '#FAFAFA', border: `1px solid ${tokens.colorNeutralStroke2}`,
    '::after': { display: 'none' },
    ':focus-within': { border: '1px solid #1B2433', backgroundColor: '#FFFFFF' },
    '& textarea': { fontSize: '14px', lineHeight: '22px', padding: '10px 12px', minHeight: '132px' },
  },
  noteFoot: { display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#8A8A8A', marginTop: '-6px' },

  // Copilot
  aiBtn: {
    marginLeft: 'auto', flexShrink: 0, height: '32px', borderRadius: '8px', fontWeight: 600, color: '#1B2433',
    border: '1px solid #D5DAE3', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)',
    ':hover': { border: '1px solid #A9B4C8', color: '#1B2433' },
  },
  ai: {
    display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px', borderRadius: '10px',
    backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)',
  },
  aiHead: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: '#3B2F86' },
  aiNote: { marginLeft: 'auto', fontSize: '11px', fontWeight: 400, color: '#6B6B8A' },
  aiText: { margin: 0, padding: '10px 12px', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '13px', lineHeight: '21px', color: '#242424', whiteSpace: 'pre-wrap', fontFamily: 'inherit' },
  aiActions: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  gap: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '8px', backgroundColor: '#FFFFFF' },
  gapText: { flex: 1, minWidth: 0, fontSize: '13px', color: '#424242' },
  gapKey: { fontWeight: 600, color: '#242424' },
  ask: {
    display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 4px 4px 12px', borderRadius: '12px', backgroundColor: '#FFFFFF',
    border: '1px solid transparent',
    backgroundImage: 'linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(90deg, #7C5CFA, #3B82F6, #14B8A6)', backgroundOrigin: 'border-box', backgroundClip: 'padding-box, border-box',
    boxShadow: '0 1px 6px rgba(124, 92, 250, 0.12)',
    ':focus-within': { boxShadow: '0 0 0 3px rgba(124, 92, 250, 0.18)' },
  },
  askInput: { flex: 1, minWidth: 0, height: '34px', border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontSize: '13px', color: '#242424', '::placeholder': { color: '#8A8A9A' } },
  send: {
    width: '32px', height: '32px', borderRadius: '9px', border: 'none', flexShrink: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    color: '#FFFFFF', backgroundImage: 'linear-gradient(135deg, #7C5CFA, #3B82F6)',
    ':disabled': { backgroundImage: 'none', backgroundColor: '#E6E6EE', color: '#A0A0B0', cursor: 'default' },
  },
  mic: {
    width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    color: '#4B3BA8', backgroundColor: '#F4F1FF', border: '1px solid #E4DDFE', ':hover': { backgroundColor: '#ECE6FF' },
    ':disabled': { opacity: 0.5, cursor: 'default' },
  },
  micOn: {
    color: '#FFFFFF', backgroundColor: '#C4314B', border: '1px solid #C4314B', ':hover': { backgroundColor: '#A4262C' },
    animationName: { '0%, 100%': { boxShadow: '0 0 0 0 rgba(196, 49, 75, 0.35)' }, '50%': { boxShadow: '0 0 0 5px rgba(196, 49, 75, 0)' } },
    animationDuration: '1.4s', animationIterationCount: 'infinite',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  },
  heard: { fontSize: '12px', lineHeight: '18px', color: '#6B6B8A', fontStyle: 'italic' },
  chips: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' },
  chip: {
    display: 'inline-flex', alignItems: 'center', gap: '5px', height: '26px', padding: '0 10px', borderRadius: '999px', cursor: 'pointer', font: 'inherit', fontSize: '12px',
    color: '#4B3BA8', backgroundColor: '#F4F1FF', border: '1px solid #E4DDFE', ':hover': { backgroundColor: '#ECE6FF' },
    ':disabled': { opacity: 0.5, cursor: 'default' },
  },
  asked: { fontSize: '12px', color: '#6B6B8A', fontStyle: 'italic' },
  // Report
  drop: {
    display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '14px', borderRadius: '10px', cursor: 'default', textAlign: 'left', boxSizing: 'border-box', font: 'inherit', width: '100%',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: '#FAFAFA',
    ':hover': { backgroundColor: '#F3F5F8', border: '1.5px dashed #1B2433' },
    ':disabled': { cursor: 'default', opacity: 0.6 },
  },
  dropOn: { backgroundColor: '#F3F5F8', border: '1.5px dashed #1B2433' },
  dropIcon: { width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', border: `1px solid ${tokens.colorNeutralStroke2}`, color: '#1B2433' },
  dropTitle: { display: 'block', fontSize: '13px', fontWeight: 600, color: '#242424' },
  dropText: { display: 'block', fontSize: '12px', color: '#707070', marginTop: '2px' },
  attach: { flexShrink: 0, height: '36px', borderRadius: '8px', fontWeight: 600 },
  browse: { marginLeft: 'auto', flexShrink: 0, fontSize: '13px', fontWeight: 600, color: '#1B2433', textDecoration: 'underline' },
  file: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${tokens.colorNeutralStroke2}` },
  pdf: { width: '36px', height: '44px', borderRadius: '4px', flexShrink: 0, display: 'inline-flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '5px', boxSizing: 'border-box', backgroundColor: '#C4314B', color: '#FFFFFF', fontSize: '9px', fontWeight: 700 },
  fileName: { display: 'block', fontSize: '13px', fontWeight: 600, color: '#242424', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  fileMeta: { display: 'block', fontSize: '12px', color: '#707070' },

  // Finish bar
  finish: { display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 14px 12px 18px', borderRadius: '10px', backgroundColor: '#FFFFFF', flexWrap: 'wrap' },
  finishText: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: '200px' },
  finishTitle: { fontSize: '14px', fontWeight: 600, color: '#1B1B1B' },
  finishSub: { fontSize: '12px', color: '#707070' },
  bar: { height: '6px', borderRadius: '999px', backgroundColor: '#E6E6E6', overflow: 'hidden', marginTop: '6px', maxWidth: '260px' },
  barFill: { height: '100%', borderRadius: '999px', backgroundColor: '#2E7D4F', transitionProperty: 'width', transitionDuration: '200ms' },
  dark: {
    height: '40px', padding: '0 20px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, backgroundColor: '#1B2433', color: '#FFFFFF', border: 'none',
    ':hover': { backgroundColor: '#2B3647', color: '#FFFFFF' }, ':hover:active': { backgroundColor: '#111827', color: '#FFFFFF' },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },

  // Recorded
  done: { display: 'inline-flex', alignSelf: 'flex-start', alignItems: 'center', gap: '8px', maxWidth: '100%', padding: '5px 12px 5px 6px', borderRadius: '999px', backgroundColor: '#E7F4EA', color: '#1E5E38', fontSize: '13px' },
  doneIcon: { width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2E7D4F', color: '#FFFFFF' },
  editing: { padding: '2px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, backgroundColor: '#FFF4E5', color: '#8A4B00' },
  doneTitle: { fontWeight: 600, whiteSpace: 'nowrap' },
  doneSub: { color: '#3F6E50', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  readNotes: { margin: 0, fontSize: '14px', lineHeight: '22px', color: '#242424', whiteSpace: 'pre-wrap' },
});

/** Site survey: who went, what they found, photos and the report, then record it. */
export function SurveyTab({ r, update, notify }: { r: VariableRequest; update: Update; notify: Notify }) {
  const s = useStyles();
  const c = useCopilotStyles();
  const [v, setV] = useState(r.survey);
  useEffect(() => setV(r.survey), [r.id, r.survey]);
  // The survey stays editable after it is recorded; later edits are saved as changes.
  const recorded = r.survey.completed;
  const dirty = JSON.stringify(v) !== JSON.stringify(r.survey);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragReport, setDragReport] = useState(false);
  // After a prompt is added, put the caret at the end of the findings so typing continues there.
  const caretToEnd = useRef(false);
  useEffect(() => {
    if (!caretToEnd.current) return;
    caretToEnd.current = false;
    const t = notesRef.current;
    if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
  }, [v.notes]);

  const surveyor = v.surveyor ?? r.supervisor;
  const visitDate = (v.date ?? '').slice(0, 10);
  const photos = v.photoFiles ?? [];
  const ready = [
    { key: 'Photos', ok: photos.length > 0, required: false },
    { key: 'Findings', ok: !!v.notes.trim(), required: true },
    { key: 'Report', ok: !!v.report, required: true },
  ];
  const readyCount = ready.filter((x) => x.ok).length;
  const missing = ready.filter((x) => x.required && !x.ok).map((x) => (x.key === 'Findings' ? 'the findings' : 'the survey report'));
  const canRecord = missing.length === 0;

  // Copilot: a model answers, and nothing changes in the findings until the supervisor accepts it.
  type Ai = { asked: string } & (
    | { kind: 'text'; title: string; text: string; note?: string; prefer?: 'append' }
    | { kind: 'gaps'; title: string; reply: string; gaps: { section: Section; ask: string }[] }
    | { kind: 'info'; text: string });
  const [ai, setAi] = useState<Ai | null>(null);
  const [aiBusy, setAiBusy] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const asker = useAi(askSurveyCopilot, `ask:${r.id}`);
  const voice = useAi(writeUpVoiceNote, `voice:${r.id}`);
  const reader = useAi(readSurveyPhotos, `photos:${r.id}`);
  const [used, setUsed] = useState<Set<number>>(new Set());
  useEffect(() => { setAi(null); setUsed(new Set()); }, [r.id]);
  const missingTopics = new Set<Section>(findGaps(v.notes, r).map((x) => x.section));
  const drivers = costDrivers(v.notes);
  /** Prepares the survey report file from the findings and photos, for the supervisor to sign. */
  const draftReport = () => {
    if (reportBusy || !v.notes.trim()) return;
    setReportBusy(true);
    setTimeout(() => {
      setV((cur) => ({ ...cur, report: `Survey report ${r.ref} (Copilot draft).pdf` }));
      setReportBusy(false);
    }, 900);
  };
  const SUGGESTIONS = [
    { label: 'Tidy into sections', icon: <WandSparkles size={13} /> },
    { label: 'What does Pricing still need?', icon: <ListChecks size={13} /> },
    { label: 'Draft from the request', icon: <FileText size={13} /> },
    { label: 'Draft from photos', icon: <Camera size={13} /> },
  ];
  /** Ask Copilot in plain words; photos go along when the question is about them. */
  const askCopilot = async (q: string) => {
    const text = q.trim();
    if (!text || aiBusy) return;
    const aboutPhotos = /photo|picture|image/i.test(text);
    if (aboutPhotos && !photos.length) { setAi({ asked: text, kind: 'info', text: 'Add site photos first, then I can draft findings from them.' }); return; }
    setAi(null);
    setAiBusy(aboutPhotos ? 'Copilot is looking at the photos…' : 'Copilot is reading the findings…');
    try {
      const res = await asker.run({ brief: briefOf(r), question: text, findings: v.notes, photos: aboutPhotos ? await photosForAi(photos.map((x) => x.url), 4) : [] });
      if (!res.ok) setAi({ asked: text, kind: 'info', text: res.error });
      else if (res.data.findings?.trim()) setAi({ asked: text, kind: 'text', title: res.data.title, text: res.data.findings.trim(), note: res.data.reply });
      else setAi({ asked: text, kind: 'gaps', title: res.data.title, reply: res.data.reply, gaps: res.data.missing });
    } catch {
      setAi({ asked: text, kind: 'info', text: 'The photos could not be prepared for Copilot. Try again.' });
    } finally {
      setAiBusy(null);
    }
  };

  // Voice notes: record on site, Copilot writes what was said as findings by section.
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const notesNow = useRef(v.notes);
  notesNow.current = v.notes;
  useEffect(() => () => { if (recorder.current?.state === 'recording') { recorder.current.onstop = null; recorder.current.stream.getTracks().forEach((t) => t.stop()); } }, []);
  const sendVoice = async (blob: Blob) => {
    if (blob.size < 1024) { setAi({ asked: 'Voice note', kind: 'info', text: 'That recording was too short to hear. Record again and speak for a few seconds.' }); return; }
    if (blob.size > 2_800_000) { setAi({ asked: 'Voice note', kind: 'info', text: 'That recording is too long. Keep a voice note under about two minutes.' }); return; }
    setAi(null);
    setAiBusy('Copilot is writing up your voice note…');
    try {
      const res = await voice.run({ brief: briefOf(r), findings: notesNow.current, audio: await toBase64(blob), mime: blob.type || 'audio/webm' });
      if (!res.ok) setAi({ asked: 'Voice note', kind: 'info', text: res.error });
      else if (!res.data.findings) setAi({ asked: 'Voice note', kind: 'info', text: 'I could not hear any words in that recording. Try again, closer to the microphone.' });
      else setAi({ asked: 'Voice note', kind: 'text', title: 'From your voice note', text: res.data.findings, note: `You said: “${res.data.transcript}”`, prefer: 'append' });
    } finally {
      setAiBusy(null);
    }
  };
  const startVoice = async () => {
    if (aiBusy || recording) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { notify('Voice notes are not available', 'This browser cannot record audio.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      mr.onstop = () => { stream.getTracks().forEach((t) => t.stop()); void sendVoice(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); };
      recorder.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      notify('Microphone not available', 'Allow microphone access in the browser, then try again.');
    }
  };
  const stopVoice = () => { recorder.current?.stop(); recorder.current = null; setRecording(false); };

  // Photo reading: Copilot lists what it sees; each finding is added only when the supervisor picks it.
  const readThePhotos = async () => {
    setUsed(new Set());
    try {
      await reader.run({ brief: briefOf(r), findings: v.notes, photos: await photosForAi(photos.map((x) => x.url), 4) });
    } catch {
      notify('Photos not read', 'The photos could not be prepared for Copilot. Try again.');
    }
  };
  const addFinding = (indexes: number[]) => {
    const lines = indexes.map((i) => reader.data?.findings[i]).filter((f) => !!f).map((f) => `${f!.section}: ${f!.text}`);
    if (!lines.length) return;
    setV((cur) => ({ ...cur, notes: `${cur.notes.replace(/\s+$/, '')}${cur.notes.trim() ? '\n' : ''}${lines.join('\n')}` }));
    setUsed((prev) => new Set([...prev, ...indexes]));
  };
  const applyAiText = (text: string, mode: 'replace' | 'append') => {
    setV({ ...v, notes: mode === 'replace' ? text : `${v.notes.replace(/\s+$/, '')}${v.notes.trim() ? '\n' : ''}${text}` });
    setAi(null);
    caretToEnd.current = true;
  };

  const addPrompt = (p: string) => {
    const next = `${v.notes.replace(/\s+$/, '')}${v.notes.trim() ? '\n' : ''}${p}: `;
    setV({ ...v, notes: next });
    caretToEnd.current = true;
  };
  const attachReport = (f?: File) => {
    if (!f) return;
    setV({ ...v, report: f.name });
  };
  const record = () => {
    const date = v.date ?? new Date().toISOString();
    update(
      { survey: { ...v, completed: true, date, surveyor, photos: photos.length } },
      { summary: `Site survey recorded by ${surveyor} on ${formatDate(date)} with ${photos.length} photo${photos.length === 1 ? '' : 's'}${v.report ? ` and ${v.report}` : ''}.`, type: 'SharePoint Doc' },
    );
    notify('Site survey recorded', 'Next: Pricing & Quotation');
  };

  const saveEdits = () => {
    update(
      { survey: { ...v, photos: photos.length, surveyor } },
      { summary: `Site survey updated by ${surveyor}: ${photos.length} photo${photos.length === 1 ? '' : 's'}${v.report ? `, ${v.report}` : ''}.`, type: 'SharePoint Doc' },
    );
    notify('Site survey updated', r.ref);
  };

  return (
    <div className={s.panel}>
      {recorded && (
        <div className={s.done}>
          <span className={s.doneIcon}><Check size={13} strokeWidth={3} /></span>
          <span className={s.doneTitle}>Survey recorded{r.survey.date ? ` on ${formatDate(r.survey.date)}` : ''}</span>
          <span className={s.doneSub}>· {surveyor} · {photos.length} photo{photos.length === 1 ? '' : 's'}</span>
          {dirty && <span className={s.editing}>Editing</span>}
        </div>
      )}

      {/* What the client asked for */}
      <section className={s.brief} aria-label="What to survey">
        <span className={s.briefKey}>What to survey</span>
        <span className={s.briefTitle}>{r.title}</span>
        {r.description && <span className={s.briefDesc}>{r.description}</span>}
        <span className={s.briefMeta}>
          <span className={s.briefChip}><MapPin size={13} /><span className={s.briefChipText}>{r.site}{r.location ? ` · ${r.location}` : ''}</span></span>
          {r.neededBy && <span className={s.briefChip}><CalendarDays size={13} /><span className={s.briefChipText}>Needed by {formatDate(r.neededBy)}</span></span>}
          <span className={s.briefChip}><UserRound size={13} /><span className={s.briefChipText}>Asked by {r.requestedBy.split(' · ')[0]}</span></span>
        </span>
      </section>

      {/* Who, when, and how complete */}
      <div className={s.strip}>
        <div className={s.cell}>
          <span className={s.cellKey}>Surveyed by</span>
          <span className={s.person}>
            <Avatar name={surveyor} size={24} color="colorful" />
            {(
              <Dropdown className={s.plainDd} expandIcon={<ChevronDown size={14} />} value={surveyor} selectedOptions={[surveyor]} onOptionSelect={(_, d) => d.optionValue && setV({ ...v, surveyor: d.optionValue })} aria-label="Surveyed by">
                {SITE_SUPERVISORS.map((p) => <Option key={p.name} value={p.name}>{p.name}</Option>)}
              </Dropdown>
            )}
          </span>
        </div>
        <div className={s.cell}>
          <span className={s.cellKey}>Visit date</span>
          <span className={s.person}>
            {(
              <DateInput className={s.plainInput} value={visitDate} aria-label="Visit date" onChange={(dv) => setV({ ...v, date: dv ? new Date(`${dv}T09:00:00`).toISOString() : undefined })} />
            )}
          </span>
        </div>
        <div className={s.cell}>
          <span className={s.cellKey}>Ready to record · {readyCount} of 3</span>
          <span className={s.steps}>
            {ready.map((x) => (
              <span key={x.key} className={mergeClasses(s.step, x.ok && s.stepOn)}>
                <span className={mergeClasses(s.stepDot, x.ok && s.stepDotOn)}>{x.ok && <Check size={10} strokeWidth={3.5} />}</span>
                {x.key}
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* Photos */}
      <section className={s.card} aria-label="Site photos">
        <div className={s.head}>
          <span className={s.icon}><Camera size={17} /></span>
          <span className={s.titles}>
            <span className={s.title}>Site photos</span>
            <span className={s.sub}>Overview, close-ups and access. They go with the quote to Pricing.</span>
          </span>
          <span className={mergeClasses(s.badge, photos.length > 0 && s.badgeOk)}>{photos.length}</span>
        </div>
        <SurveyPhotos
          photos={photos}
          editable
          large
          onChange={(photoFiles) => setV({ ...v, photoFiles, photos: photoFiles.length })}
          onError={(m) => notify('Photos not added', m)}
        />
        {photos.length > 0 && !reader.data && !reader.busy && !reader.error && (
          <span className={c.actions}>
            <AiButton onClick={readThePhotos}>Read the photos with Copilot</AiButton>
            <span className={c.muted}>Counts items and spots damage{photos.length > 4 ? ' in the first 4 photos' : ''}. You choose what goes into the findings.</span>
          </span>
        )}
        {(reader.busy || reader.error || reader.data) && (
          <AiPanel
            label="Photo reading"
            title={reader.error ? 'Copilot could not read the photos' : `Copilot found ${reader.data?.findings.length ?? 0} thing${reader.data?.findings.length === 1 ? '' : 's'} in the photos`}
            note="AI-generated · confirm on site"
            busy={reader.busy}
            busyText="Copilot is looking at the photos…"
            error={reader.error}
            onRetry={readThePhotos}
            onClose={reader.clear}
          >
            {reader.data && (
              <>
                <span className={c.muted}>{reader.data.summary}</span>
                {reader.data.findings.map((f, i) => (
                  <span key={i} className={c.row}>
                    <span className={c.tag}>{f.section}</span>
                    <span className={c.rowText}>
                      {f.text}
                      <span className={c.muted} style={{ display: 'block' }}>Photo {f.photos.join(', ')} · {f.confidence} confidence{f.ask ? ` · Confirm on site: ${f.ask}` : ''}</span>
                    </span>
                    {used.has(i)
                      ? <span className={mergeClasses(c.tag, c.tagGood)}>Added</span>
                      : <Button size="small" icon={<Plus size={14} />} iconPosition="after" aria-label={`Add to findings: ${f.text}`} onClick={() => addFinding([i])}>Add</Button>}
                  </span>
                ))}
                <span className={c.actions}>
                  {reader.data.findings.some((_, i) => !used.has(i)) && <Button appearance="primary" size="small" onClick={() => addFinding(reader.data!.findings.map((_, i) => i).filter((i) => !used.has(i)))}>Add all to findings</Button>}
                  <Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={readThePhotos}>Read again</Button>
                </span>
              </>
            )}
          </AiPanel>
        )}
      </section>

      {/* Findings */}
      <section className={s.card} aria-label="Findings and quantities">
        <div className={s.head}>
          <span className={s.icon}><ClipboardList size={17} /></span>
          <span className={s.titles}>
            <span className={s.title}>Findings and quantities<span className={s.req}>*</span></span>
            <span className={s.sub}>What Pricing needs to price the work: sizes, counts, access and anything unusual.</span>
          </span>
        </div>
        {(
          <>
            <Textarea
              ref={notesRef}
              className={s.notes}
              resize="vertical"
              value={v.notes}
              placeholder={'Measurements: 5 levels, about 640 m² of wall\nAccess: service lift, out of hours only'}
              onChange={(_, d) => setV({ ...v, notes: d.value })}
            />
            <div className={s.cover} aria-label="Covered for Pricing">
              <span className={s.coverHead}>
                Covered for Pricing · {TOPICS.length - missingTopics.size} of {TOPICS.length}
                {missingTopics.size > 0 && <span className={s.coverNote}>Pick a topic to add a line for it</span>}
              </span>
              <span className={s.prompts}>
                {TOPICS.map((t) => {
                  const ok = !missingTopics.has(t);
                  return (
                    <button key={t} type="button" className={mergeClasses(s.topic, ok && s.topicOn)} disabled={ok} aria-label={ok ? `${t}: covered` : `Add a line for ${t}`} onClick={() => addPrompt(t)}>
                      {ok ? <Check size={11} strokeWidth={3.5} /> : <Plus size={11} />}{t}
                    </button>
                  );
                })}
              </span>
            </div>
            <form className={s.ask} onSubmit={(e) => { e.preventDefault(); void askCopilot(question); setQuestion(''); }}>
              <Sparkles size={15} color="#7C5CFA" style={{ flexShrink: 0 }} />
              <input className={s.askInput} value={question} aria-label="Ask Copilot" placeholder={recording ? 'Recording… say what you see, then press stop' : 'Ask Copilot to tidy, check what is missing, or draft from photos'} disabled={recording} onChange={(e) => setQuestion(e.target.value)} />
              <button type="button" className={mergeClasses(s.mic, recording && s.micOn)} disabled={!!aiBusy} aria-label={recording ? 'Stop recording' : 'Record a voice note'} title={recording ? 'Stop recording' : 'Speak your findings'} onClick={recording ? stopVoice : startVoice}>{recording ? <Square size={13} fill="currentColor" /> : <Mic size={16} />}</button>
              <button type="submit" className={s.send} disabled={!question.trim() || !!aiBusy || recording} aria-label="Send to Copilot"><ArrowUp size={16} /></button>
            </form>
            {!ai && !aiBusy && (
              <span className={s.chips}>
                {SUGGESTIONS.map((x) => (
                  <button key={x.label} type="button" className={s.chip} disabled={(x.label.startsWith('Tidy') && !v.notes.trim()) || (x.label.endsWith('photos') && !photos.length)} onClick={() => void askCopilot(x.label)}>{x.icon}{x.label}</button>
                ))}
                <button type="button" className={s.chip} disabled={recording} onClick={startVoice}><Mic size={13} />Speak your findings</button>
              </span>
            )}
            {aiBusy && (
              <div className={s.ai} aria-live="polite">
                <span className={s.aiHead}><Spinner size="extra-tiny" />{aiBusy}</span>
              </div>
            )}
            {ai && (
              <div className={s.ai} aria-live="polite">
                <span className={s.aiHead}>
                  <Sparkles size={15} color="#7C5CFA" />
                  {ai.kind === 'info' ? 'Copilot' : ai.title}
                  <span className={s.aiNote}>{copilotMode() === 'rules' ? 'Rule-based suggestion, no AI · check before you record' : 'AI-generated · check before you record'}</span>
                  <Button appearance="subtle" size="small" icon={<X size={14} />} aria-label="Close Copilot" onClick={() => setAi(null)} />
                </span>
                {ai.kind === 'info' ? (
                  <span className={s.gapText}>{ai.text}</span>
                ) : ai.kind === 'text' ? (
                  <>
                    {ai.note && <span className={s.heard}>{ai.note}</span>}
                    <pre className={s.aiText}>{ai.text}</pre>
                    <span className={s.aiActions}>
                      {!v.notes.trim()
                        ? <Button appearance="primary" size="small" icon={<Check size={12} />} onClick={() => applyAiText(ai.text, 'append')} iconPosition="after">Use this</Button>
                        : ai.prefer === 'append'
                          ? <><Button appearance="primary" size="small" icon={<Plus size={12} />} onClick={() => applyAiText(ai.text, 'append')} iconPosition="after">Add to findings</Button><Button size="small" onClick={() => applyAiText(ai.text, 'replace')}>Replace findings</Button></>
                          : <><Button appearance="primary" size="small" icon={<Check size={12} />} onClick={() => applyAiText(ai.text, 'replace')} iconPosition="after">Replace findings</Button><Button size="small" onClick={() => applyAiText(ai.text, 'append')}>Add below</Button></>}
                      <Button size="small" appearance="subtle" onClick={() => setAi(null)}>Discard</Button>
                    </span>
                  </>
                ) : (
                  <>
                    <span className={s.gapText}>{ai.reply}</span>
                    {ai.gaps.map((g) => (
                      <span key={g.section} className={s.gap}>
                        <span className={s.gapText}><span className={s.gapKey}>{g.section}.</span> {g.ask}</span>
                        <Button size="small" icon={<Plus size={14} />} onClick={() => { addPrompt(g.section); setAi({ ...ai, gaps: ai.gaps.filter((x) => x.section !== g.section) }); }} iconPosition="after">Add line</Button>
                      </span>
                    ))}
                  </>
                )}
              </div>
            )}
            {drivers.length > 0 && (
              <div className={s.ai} aria-label="Cost drivers for Pricing">
                <span className={s.aiHead}>
                  <Sparkles size={15} color="#7C5CFA" />
                  {drivers.length} thing{drivers.length === 1 ? '' : 's'} in the findings change{drivers.length === 1 ? 's' : ''} the price
                  <span className={s.aiNote}>Checked as you type</span>
                </span>
                {drivers.map((d) => (
                  <span key={d.id} className={s.driver}>
                    <span className={mergeClasses(s.driverTag, d.tone === 'warn' && s.driverWarn)}>{d.label}</span>
                    <span className={s.gapText}>{d.hint}</span>
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Report */}
      <section className={s.card} aria-label="Survey report">
        <div className={s.head}>
          <span className={s.icon}><FileText size={17} /></span>
          <span className={s.titles}>
            <span className={s.title}>Survey report<span className={s.req}>*</span></span>
            <span className={s.sub}>The signed survey sheet or drawing, saved to SharePoint.</span>
          </span>
        </div>
        {v.report ? (
          <div className={s.file}>
            <span className={s.pdf} aria-hidden>PDF</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span className={s.fileName}>{v.report}</span>
              <span className={s.fileMeta}>{v.report.includes('Copilot draft') ? 'Drafted by Copilot from the findings and photos · review and sign it' : `SharePoint · ${r.ref} / Survey`}</span>
            </span>
            {<Button appearance="subtle" icon={<Trash2 size={16} />} aria-label="Remove the survey report" onClick={() => setV({ ...v, report: undefined })} />}
          </div>
        ) : (
          <div
            className={mergeClasses(s.drop, dragReport && s.dropOn)}
            onDragOver={(e) => { e.preventDefault(); setDragReport(true); }}
            onDragLeave={() => setDragReport(false)}
            onDrop={(e) => { e.preventDefault(); setDragReport(false); attachReport(e.dataTransfer.files[0]); }}
          >
            <span className={s.dropIcon}><FileUp size={18} /></span>
            <span style={{ flex: 1, minWidth: 200 }}>
              <span className={s.dropTitle}>Attach the survey report</span>
              <span className={s.dropText}>Required. Attach or drop the signed sheet, or let Copilot draft it from your findings.</span>
            </span>
            <Button className={s.aiBtn} style={{ marginLeft: 0 }} icon={reportBusy ? <Spinner size="extra-tiny" /> : <Sparkles size={15} color="#7C5CFA" />} disabled={reportBusy || !v.notes.trim()} title={v.notes.trim() ? undefined : 'Add the findings first'} onClick={draftReport}>{reportBusy ? 'Drafting…' : 'Draft with Copilot'}</Button>
            <Button className={s.attach} icon={<Paperclip size={16} />} onClick={() => fileRef.current?.click()} iconPosition="after">Attach survey report</Button>
          </div>
        )}
        <input ref={fileRef} type="file" hidden accept=".pdf,.doc,.docx,image/*" onChange={(e) => { attachReport(e.target.files?.[0]); e.target.value = ''; }} />
      </section>

      {/* Finish: record the first time; afterwards, save edits */}
      {!recorded ? (
        <div className={s.finish}>
          <span className={s.finishText}>
            <span className={s.finishTitle}>{canRecord ? 'Ready to record' : `Add ${missing.join(' and ')} to record the survey`}</span>
            <span className={s.finishSub}>
              {canRecord
                ? `${photos.length} photo${photos.length === 1 ? '' : 's'} and the report will be saved with ${r.ref}. Pricing can start next.`
                : 'Findings and the survey report are required. Photos are optional.'}
            </span>
            <span className={s.bar}><span className={s.barFill} style={{ width: `${(readyCount / 3) * 100}%`, display: 'block' }} /></span>
          </span>
          <Button className={s.dark} disabled={!canRecord} icon={<Check size={12} />} onClick={record} iconPosition="after">Record site survey</Button>
        </div>
      ) : dirty && (
        <div className={s.finish}>
          <span className={s.finishText}>
            <span className={s.finishTitle}>{canRecord ? 'Unsaved changes to the survey' : `Add ${missing.join(' and ')} to save`}</span>
            <span className={s.finishSub}>{stageIndex(r.stage) > stageIndex('Site survey') ? 'Pricing is already under way: tell Pricing if the quantities changed.' : 'Saved changes are logged on the request.'}</span>
          </span>
          <Button onClick={() => setV(r.survey)}>Discard</Button>
          <Button className={s.dark} disabled={!canRecord} icon={<Check size={12} />} onClick={saveEdits} iconPosition="after">Save changes</Button>
        </div>
      )}
    </div>
  );
}
