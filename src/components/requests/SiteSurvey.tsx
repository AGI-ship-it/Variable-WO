import { Avatar, Button, Dropdown, makeStyles, mergeClasses, Option, Spinner, Textarea, tokens } from '@fluentui/react-components';
import { DateInput } from '../DateInput';
import { ArrowUp, Camera, Check, ChevronDown, ClipboardList, FileText, FileUp, ListChecks, Mic, Paperclip, Pencil, Plus, Square, Trash2, WandSparkles, X } from 'lucide-react';
import { VariaIcon } from './VariaIcon';
import { useEffect, useRef, useState } from 'react';
import { CURRENT_USER, SITE_SUPERVISORS } from '../../data/mockM365Data';
import { useFeature } from '../../lib/features';
import { formatDate } from '../../lib/format';
import { stageIndex } from '../../lib/vr';
import type { ActivityType, VariableRequest } from '../../types/crm';
import { SurveyPhotos } from './SurveyPhotos';
import { type Section } from '../../lib/surveyAi';
import { askSurveyCopilot, briefOf, photosForAi, toBase64, useAi, writeUpVoiceNote } from '../../lib/copilot';
import { copilotMode } from '../../lib/copilot.functions';
import { ds } from '../../design/colors';

/** What Pricing needs from a survey; Condition is free text and always allowed. */

type Update = (patch: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType }) => void;
type Notify = (title: string, body?: string) => void;


const useStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', borderRadius: '12px', backgroundColor: ds.neutral200 },

  // Brief: what the client asked for, so the surveyor knows what to look at

  // Coverage: which topics the findings already answer


  // Header strip
  strip: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 0.85fr) minmax(0, 1.4fr)', gap: '1px', borderRadius: '10px', overflow: 'hidden',
    backgroundColor: ds.neutral300,
    '@media (max-width: 760px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  cell: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '12px 14px', backgroundColor: ds.white, minWidth: 0 },
  cellKey: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.inkMuted },
  person: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  plainDd: { flex: 1, minWidth: 0, height: '36px', border: 'none', borderRadius: '8px', backgroundColor: ds.neutral300, '::after': { display: 'none' }, '& button': { fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 } },
  plainInput: { flex: 1, minWidth: 0, width: '100%', height: '36px', border: 'none', borderRadius: '8px', backgroundColor: ds.neutral300, '::after': { display: 'none' }, '& input': { fontWeight: 600 } },
  steps: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', minHeight: '36px' },
  step: { display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 9px 3px 4px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, backgroundColor: ds.neutral300, color: ds.inkMuted },
  stepOn: { backgroundColor: ds.neutral300, color: ds.green800 },
  stepDot: { width: '16px', height: '16px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.white, border: `1.5px solid ${ds.neutral400}` },
  stepDotOn: { backgroundColor: ds.neutral800, border: `1.5px solid ${ds.green800}`, color: ds.white },

  // Section cards
  card: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px 18px', borderRadius: '10px', backgroundColor: ds.white },
  head: { display: 'flex', alignItems: 'center', gap: '10px' },
  icon: { width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.magenta50, color: ds.ink },
  titles: { display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 },
  title: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: ds.ink },
  req: { color: tokens.colorStatusDangerForeground1 },
  sub: { fontSize: '12px', color: ds.inkMuted },
  badge: { padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, backgroundColor: ds.neutral300, color: ds.neutral800 },
  badgeOk: { backgroundColor: ds.neutral300, color: ds.green800 },

  prompts: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  prompt: {
    display: 'inline-flex', alignItems: 'center', gap: '4px', height: '26px', padding: '0 10px', borderRadius: '999px', cursor: 'pointer', font: 'inherit',
    fontSize: '12px', color: ds.neutral800, backgroundColor: ds.white, border: `1px solid ${tokens.colorNeutralStroke1}`,
    ':hover': { backgroundColor: ds.magenta25, border: `1px solid ${ds.neutral1000}`, color: ds.ink },
  },
  notes: {
    width: '100%', borderRadius: '8px', backgroundColor: ds.neutral200, border: `1px solid ${tokens.colorNeutralStroke2}`,
    '::after': { display: 'none' },
    ':focus-within': { border: `1px solid ${ds.neutral1000}`, backgroundColor: ds.white },
    '& textarea': { fontSize: '14px', lineHeight: '22px', padding: '10px 12px', minHeight: '132px' },
  },
  noteFoot: { display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: ds.inkMuted, marginTop: '-6px' },

  // Varia
  aiBtn: {
    marginLeft: 'auto', flexShrink: 0, height: '32px', borderRadius: '8px', fontWeight: 600, color: ds.ink,
    border: '1px solid transparent', backgroundImage: `linear-gradient(135deg, ${ds.purple50} 0%, ${ds.magenta25} 100%)`,
    ':hover': { border: '1px solid transparent', color: ds.ink, backgroundImage: `linear-gradient(135deg, ${ds.purple100} 0%, ${ds.magenta50} 100%)` },
    ':hover:active': { border: '1px solid transparent', color: ds.ink },
  },
  ai: {
    display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px', borderRadius: '10px',
    backgroundImage: `linear-gradient(135deg, ${ds.purple50} 0%, ${ds.magenta25} 100%)`,
  },
  aiHead: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: ds.purple800 },
  aiNote: { marginLeft: 'auto', fontSize: '11px', fontWeight: 400, color: ds.inkMuted },
  aiText: { margin: 0, padding: '10px 12px', borderRadius: '8px', backgroundColor: ds.white, fontSize: '13px', lineHeight: '21px', color: ds.ink, whiteSpace: 'pre-wrap', fontFamily: 'inherit' },
  aiActions: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  review: {
    display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px', borderRadius: '10px',
    border: `1px solid ${ds.purple150}`, backgroundImage: `linear-gradient(135deg, ${ds.purple50} 0%, ${ds.magenta25} 100%)`,
  },
  reviewTag: { padding: '1px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, backgroundColor: ds.white, color: ds.purple800, border: `1px solid ${ds.purple150}` },
  reviewEdit: { width: '100%', '& textarea': { fontSize: '13px', lineHeight: '21px', minHeight: '260px' } },
  gap: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '8px', backgroundColor: ds.white },
  gapText: { flex: 1, minWidth: 0, fontSize: '13px', color: ds.neutral800 },
  gapKey: { fontWeight: 600, color: ds.ink },
  // One chat box: suggestion chips on top, the question row underneath
  askBox: {
    display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 10px 6px', borderRadius: '14px', backgroundColor: ds.white,
    border: '1px solid transparent',
    backgroundImage: `linear-gradient(${ds.white}, ${ds.white}), linear-gradient(90deg, ${ds.purple400}, ${ds.teal600}, ${ds.teal600})`, backgroundOrigin: 'border-box', backgroundClip: 'padding-box, border-box',
    boxShadow: '0 1px 6px rgba(155, 0, 255, 0.12)',
    ':focus-within': { boxShadow: '0 0 0 3px rgba(155, 0, 255, 0.18)' },
  },
  ask: { display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '4px' },
  askInput: { flex: 1, minWidth: 0, height: '34px', border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontSize: '13px', color: ds.ink, '::placeholder': { color: ds.inkMuted } },
  send: {
    width: '32px', height: '32px', borderRadius: '10px', border: 'none', flexShrink: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    color: ds.white, backgroundImage: `linear-gradient(135deg, ${ds.purple400}, ${ds.teal600})`,
    ':disabled': { backgroundImage: 'none', backgroundColor: ds.purple100, color: ds.inkMuted, cursor: 'default' },
  },
  mic: {
    width: '32px', height: '32px', borderRadius: '10px', flexShrink: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    color: ds.purple600, backgroundColor: ds.purple50, border: `1px solid ${ds.purple100}`, ':hover': { backgroundColor: ds.purple100 },
    ':disabled': { opacity: 0.5, cursor: 'default' },
  },
  micOn: {
    color: ds.white, backgroundColor: ds.magenta600, border: `1px solid ${ds.magenta600}`, ':hover': { backgroundColor: ds.magenta600 },
    animationName: { '0%, 100%': { boxShadow: '0 0 0 0 rgba(222, 0, 144, 0.35)' }, '50%': { boxShadow: '0 0 0 5px rgba(222, 0, 144, 0)' } },
    animationDuration: '1.4s', animationIterationCount: 'infinite',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  },
  heard: { fontSize: '12px', lineHeight: '18px', color: ds.inkMuted, fontStyle: 'italic' },
  chips: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' },
  chip: {
    display: 'inline-flex', alignItems: 'center', gap: '5px', height: '26px', padding: '0 10px', borderRadius: '999px', cursor: 'pointer', font: 'inherit', fontSize: '12px',
    color: ds.purple600, backgroundColor: ds.purple50, border: `1px solid ${ds.purple100}`, ':hover': { backgroundColor: ds.purple100 },
    ':disabled': { opacity: 0.5, cursor: 'default' },
  },
  asked: { fontSize: '12px', color: ds.inkMuted, fontStyle: 'italic' },
  attached: {
    display: 'inline-flex', alignItems: 'center', gap: '8px', alignSelf: 'flex-start', padding: '3px 4px 3px 4px', borderRadius: '10px',
    backgroundColor: ds.neutral50, border: `1px solid ${ds.neutral300}`, fontSize: '12px', color: ds.ink,
  },
  thumbs: { display: 'inline-flex' },
  thumb: { width: '26px', height: '26px', borderRadius: '6px', objectFit: 'cover', border: `2px solid ${ds.white}`, marginLeft: '-8px', ':first-child': { marginLeft: 0 } },
  detach: {
    width: '22px', height: '22px', borderRadius: '6px', border: 'none', background: 'transparent', cursor: 'pointer', color: ds.inkMuted,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ':hover': { backgroundColor: ds.neutral300, color: ds.ink },
  },
  // Report
  drop: {
    display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '14px', borderRadius: '10px', cursor: 'default', textAlign: 'left', boxSizing: 'border-box', font: 'inherit', width: '100%',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: ds.neutral200,
    ':hover': { backgroundColor: ds.magenta25, border: `1.5px dashed ${ds.neutral1000}` },
    ':disabled': { cursor: 'default', opacity: 0.6 },
  },
  dropOn: { backgroundColor: ds.magenta25, border: `1.5px dashed ${ds.neutral1000}` },
  dropIcon: { width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.white, border: `1px solid ${tokens.colorNeutralStroke2}`, color: ds.ink },
  dropTitle: { display: 'block', fontSize: '13px', fontWeight: 600, color: ds.ink },
  dropText: { display: 'block', fontSize: '12px', color: ds.inkMuted, marginTop: '2px' },
  attach: { flexShrink: 0, height: '36px', borderRadius: '8px', fontWeight: 600 },
  browse: { marginLeft: 'auto', flexShrink: 0, fontSize: '13px', fontWeight: 600, color: ds.ink, textDecoration: 'underline' },
  file: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${tokens.colorNeutralStroke2}` },
  pdf: { width: '36px', height: '44px', borderRadius: '4px', flexShrink: 0, display: 'inline-flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '5px', boxSizing: 'border-box', backgroundColor: ds.magenta600, color: ds.white, fontSize: '9px', fontWeight: 700 },
  fileName: { display: 'block', fontSize: '13px', fontWeight: 600, color: ds.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  fileMeta: { display: 'block', fontSize: '12px', color: ds.inkMuted },

  // Finish bar
  finish: { display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 14px 12px 18px', borderRadius: '10px', backgroundColor: ds.white, flexWrap: 'wrap' },
  finishText: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: '200px' },
  finishTitle: { fontSize: '14px', fontWeight: 600, color: ds.ink },
  finishSub: { fontSize: '12px', color: ds.inkMuted },
  bar: { height: '6px', borderRadius: '999px', backgroundColor: ds.neutral300, overflow: 'hidden', marginTop: '6px', maxWidth: '260px' },
  barFill: { height: '100%', borderRadius: '999px', backgroundColor: ds.green800, transitionProperty: 'width', transitionDuration: '200ms' },
  dark: {
    height: '40px', padding: '0 20px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, backgroundColor: ds.purple800, color: ds.white, border: 'none',
    ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },

  // Recorded
  done: { display: 'inline-flex', alignSelf: 'flex-start', alignItems: 'center', gap: '8px', maxWidth: '100%', padding: '5px 12px 5px 6px', borderRadius: '999px', backgroundColor: ds.neutral300, color: ds.green800, fontSize: '13px' },
  doneIcon: { width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.neutral800, color: ds.white },
  editing: { padding: '2px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, backgroundColor: ds.orange50, color: ds.orange800 },
  doneTitle: { fontWeight: 600, whiteSpace: 'nowrap' },
  doneSub: { color: ds.green800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  readNotes: { margin: 0, fontSize: '14px', lineHeight: '22px', color: ds.ink, whiteSpace: 'pre-wrap' },
});

/** Site survey: who went, what they found, photos and the report, then record it. */
export function SurveyTab({ r, update, notify }: { r: VariableRequest; update: Update; notify: Notify }) {
  const s = useStyles();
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

  // Varia: a model answers, and nothing changes in the findings until the supervisor accepts it.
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
  // Photos go with every question to Varia by default; the supervisor can take them off.
  const [photosOn, setPhotosOn] = useState(true);
  useEffect(() => { setAi(null); setPhotosOn(true); }, [r.id]);
  const sendPhotos = photosOn && photos.length > 0;
  // Varia's survey report: a draft a person must accept, edit or reject. Settings can hide the feature.
  const variaReport = useFeature('variaSurveyReport');
  const [editingReport, setEditingReport] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);
  useEffect(() => { setEditingReport(null); setShowReport(false); }, [r.id]);
  const draft = variaReport && !v.report ? v.reportDraft : undefined;
  /** Writes the report from the findings and photos, as a draft for review. */
  const buildReport = () => {
    const findings = v.notes.split('\n').map((l) => l.trim()).filter(Boolean);
    return [
      `Site survey report · ${r.ref}`,
      r.title,
      `Client: ${r.client}`,
      `Site: ${r.site}${r.location ? `, ${r.location}` : ''}`,
      `Surveyed by ${surveyor} on ${formatDate(v.date ?? new Date().toISOString())}`,
      '',
      'Findings',
      ...findings.map((l) => `• ${l}`),
      '',
      'Photos',
      photos.length ? `${photos.length} photo${photos.length === 1 ? '' : 's'} attached to ${r.ref}.` : 'No photos attached.',
      '',
      'Next step',
      'Pricing & Quotation prices the work from these findings.',
    ].join('\n');
  };
  const draftReport = () => {
    if (reportBusy || !v.notes.trim()) return;
    setReportBusy(true);
    setTimeout(() => {
      setV((cur) => ({ ...cur, report: undefined, reportText: undefined, reportReview: undefined, reportDraft: { text: buildReport(), draftedOn: new Date().toISOString() } }));
      setReportBusy(false);
    }, 900);
  };
  const acceptReport = () => {
    if (!v.reportDraft) return;
    const edited = !!v.reportDraft.edited;
    setV((cur) => ({ ...cur, report: `Survey report ${r.ref}.pdf`, reportText: cur.reportDraft?.text, reportReview: { by: CURRENT_USER.name, on: new Date().toISOString(), edited }, reportDraft: undefined }));
    notify('Survey report accepted', `${edited ? 'Your edited' : 'The'} Varia draft is now the survey report.`);
  };
  const rejectReport = () => {
    setV((cur) => ({ ...cur, reportDraft: undefined }));
    setEditingReport(null);
    notify('Varia draft rejected', 'Attach the signed survey sheet, or ask Varia for a new draft.');
  };
  const saveReportEdit = () => {
    const text = editingReport?.trim();
    if (!text || !v.reportDraft) return;
    if (text !== v.reportDraft.text) setV((cur) => ({ ...cur, reportDraft: cur.reportDraft && { ...cur.reportDraft, text, edited: true } }));
    setEditingReport(null);
  };
  const removeReport = () => setV({ ...v, report: undefined, reportText: undefined, reportReview: undefined });
  const reviewNote = v.reportReview ? ` (Varia draft, ${v.reportReview.edited ? 'edited and ' : ''}accepted by ${v.reportReview.by})` : '';
  const SUGGESTIONS = [
    { label: 'Tidy into sections', icon: <WandSparkles size={13} /> },
    { label: 'What does Pricing still need?', icon: <ListChecks size={13} /> },
    { label: 'Draft from the request', icon: <FileText size={13} /> },
    { label: 'Draft from photos', icon: <Camera size={13} /> },
  ];
  /** Ask Varia in plain words; photos go along when the question is about them. */
  const askCopilot = async (q: string) => {
    const text = q.trim();
    if (!text || aiBusy) return;
    const aboutPhotos = sendPhotos || /photo|picture|image/i.test(text);
    if (aboutPhotos && !photos.length) { setAi({ asked: text, kind: 'info', text: 'Add site photos first, then I can draft findings from them.' }); return; }
    setAi(null);
    setAiBusy(aboutPhotos ? 'Varia is looking at the photos…' : 'Varia is reading the findings…');
    try {
      const res = await asker.run({ brief: briefOf(r), question: text, findings: v.notes, photos: aboutPhotos ? await photosForAi(photos.map((x) => x.url), 4) : [] });
      if (!res.ok) setAi({ asked: text, kind: 'info', text: res.error });
      else if (res.data.findings?.trim()) setAi({ asked: text, kind: 'text', title: res.data.title, text: res.data.findings.trim(), note: res.data.reply });
      else setAi({ asked: text, kind: 'gaps', title: res.data.title, reply: res.data.reply, gaps: res.data.missing });
    } catch {
      setAi({ asked: text, kind: 'info', text: 'The photos could not be prepared for Varia. Try again.' });
    } finally {
      setAiBusy(null);
    }
  };

  // Voice notes: record on site, Varia writes what was said as findings by section.
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const notesNow = useRef(v.notes);
  notesNow.current = v.notes;
  useEffect(() => () => { if (recorder.current?.state === 'recording') { recorder.current.onstop = null; recorder.current.stream.getTracks().forEach((t) => t.stop()); } }, []);
  const sendVoice = async (blob: Blob) => {
    if (blob.size < 1024) { setAi({ asked: 'Voice note', kind: 'info', text: 'That recording was too short to hear. Record again and speak for a few seconds.' }); return; }
    if (blob.size > 2_800_000) { setAi({ asked: 'Voice note', kind: 'info', text: 'That recording is too long. Keep a voice note under about two minutes.' }); return; }
    setAi(null);
    setAiBusy('Varia is writing up your voice note…');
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
    setV({ ...v, report: f.name, reportDraft: undefined, reportText: undefined, reportReview: undefined });
  };
  const record = () => {
    const date = v.date ?? new Date().toISOString();
    update(
      { survey: { ...v, completed: true, date, surveyor, photos: photos.length } },
      { summary: `Site survey recorded by ${surveyor} on ${formatDate(date)} with ${photos.length} photo${photos.length === 1 ? '' : 's'}${v.report ? ` and ${v.report}${reviewNote}` : ''}.`, type: 'SharePoint Doc' },
    );
    notify('Site survey recorded', 'Next: Pricing & Quotation');
  };

  const saveEdits = () => {
    update(
      { survey: { ...v, photos: photos.length, surveyor } },
      { summary: `Site survey updated by ${surveyor}: ${photos.length} photo${photos.length === 1 ? '' : 's'}${v.report ? `, ${v.report}${reviewNote}` : ''}.`, type: 'SharePoint Doc' },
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


      {/* Who, when, and how complete */}
      <div className={s.strip}>
        <div className={s.cell}>
          <span className={s.cellKey}>Surveyed by</span>
          <span className={s.person}>
            <Avatar name={surveyor} size={24} color="neutral" />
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
            <div className={s.askBox}>
              {!ai && !aiBusy && (
                <span className={s.chips} aria-label="Suggestions">
                  {SUGGESTIONS.map((x) => (
                    <button key={x.label} type="button" className={s.chip} disabled={(x.label.startsWith('Tidy') && !v.notes.trim()) || (x.label.endsWith('photos') && !photos.length)} onClick={() => void askCopilot(x.label)}>{x.icon}{x.label}</button>
                  ))}
                </span>
              )}
              {/* Varia's answer shows inside the chat box, above the question */}
              {aiBusy && (
                <div className={s.ai} aria-live="polite">
                  <span className={s.aiHead}><Spinner size="extra-tiny" />{aiBusy}</span>
                </div>
              )}
              {ai && (
                <div className={s.ai} aria-live="polite">
                  <span className={s.aiHead}>
                    <VariaIcon size={20} />
                    {ai.kind === 'info' ? 'Varia' : ai.title}
                    <span className={s.aiNote}>{copilotMode() === 'rules' ? 'Rule-based suggestion, no AI · check before you record' : 'AI-generated · check before you record'}</span>
                    <Button appearance="subtle" size="small" icon={<X size={14} />} aria-label="Close Varia" onClick={() => setAi(null)} />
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
              {photos.length > 0 && (sendPhotos ? (
                <span className={s.attached} aria-label="Photos sent to Varia">
                  <span className={s.thumbs} aria-hidden>{photos.slice(0, 4).map((x) => <img key={x.id} className={s.thumb} src={x.url} alt="" />)}</span>
                  {Math.min(photos.length, 4)} photo{Math.min(photos.length, 4) === 1 ? '' : 's'} attached{photos.length > 4 ? ` (first 4 of ${photos.length})` : ''}
                  <button type="button" className={s.detach} aria-label="Don't send the photos to Varia" title="Don't send the photos" onClick={() => setPhotosOn(false)}><X size={13} /></button>
                </span>
              ) : (
                <button type="button" className={s.chip} style={{ alignSelf: 'flex-start' }} onClick={() => setPhotosOn(true)}><Camera size={13} />Attach {photos.length} photo{photos.length === 1 ? '' : 's'}</button>
              ))}
              <form className={s.ask} onSubmit={(e) => { e.preventDefault(); void askCopilot(question); setQuestion(''); }}>
                <VariaIcon size={20} />
                <input className={s.askInput} value={question} aria-label="Ask Varia about the survey" placeholder={recording ? 'Recording… say what you see, then press stop' : 'Ask Varia'} disabled={recording} onChange={(e) => setQuestion(e.target.value)} />
                <button type="button" className={mergeClasses(s.mic, recording && s.micOn)} disabled={!!aiBusy} aria-label={recording ? 'Stop recording' : 'Record a voice note'} title={recording ? 'Stop recording' : 'Speak your findings'} onClick={recording ? stopVoice : startVoice}>{recording ? <Square size={13} fill="currentColor" /> : <Mic size={16} />}</button>
                <button type="submit" className={s.send} disabled={!question.trim() || !!aiBusy || recording} aria-label="Send to Varia"><ArrowUp size={16} /></button>
              </form>
            </div>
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
          <>
            <div className={s.file}>
              <span className={s.pdf} aria-hidden>PDF</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className={s.fileName}>{v.report}</span>
                <span className={s.fileMeta}>
                  {v.reportReview
                    ? `Varia draft, ${v.reportReview.edited ? 'edited and ' : ''}accepted by ${v.reportReview.by} on ${formatDate(v.reportReview.on)}`
                    : v.report.includes('Varia draft') ? 'Drafted by Varia from the findings and photos · review and sign it' : `SharePoint · ${r.ref} / Survey`}
                </span>
              </span>
              {v.reportText && <Button size="small" appearance="subtle" onClick={() => setShowReport((x) => !x)}>{showReport ? 'Hide' : 'View'}</Button>}
              <Button appearance="subtle" icon={<Trash2 size={16} />} aria-label="Remove the survey report" onClick={removeReport} />
            </div>
            {showReport && v.reportText && <pre className={s.aiText} style={{ border: `1px solid ${tokens.colorNeutralStroke2}` }}>{v.reportText}</pre>}
          </>
        ) : draft ? (
          <div className={s.review} aria-label="Varia draft of the survey report">
            <span className={s.aiHead}>
              <VariaIcon size={20} />
              Varia draft · needs your review
              {draft.edited && <span className={s.reviewTag}>Edited</span>}
              <span className={s.aiNote}>Drafted from your findings and photos · check before you accept</span>
            </span>
            {editingReport !== null ? (
              <Textarea className={s.reviewEdit} resize="vertical" value={editingReport} aria-label="Edit the survey report" onChange={(_, d) => setEditingReport(d.value)} />
            ) : (
              <pre className={s.aiText}>{draft.text}</pre>
            )}
            <span className={s.aiActions}>
              {editingReport !== null ? (
                <>
                  <Button appearance="primary" size="small" icon={<Check size={12} />} iconPosition="after" disabled={!editingReport.trim()} onClick={saveReportEdit}>Save changes</Button>
                  <Button size="small" onClick={() => setEditingReport(null)}>Cancel</Button>
                </>
              ) : (
                <>
                  <Button appearance="primary" size="small" icon={<Check size={12} />} iconPosition="after" onClick={acceptReport}>Accept</Button>
                  <Button size="small" icon={<Pencil size={12} />} iconPosition="after" onClick={() => setEditingReport(draft.text)}>Edit</Button>
                  <Button size="small" appearance="subtle" icon={<X size={12} />} iconPosition="after" onClick={rejectReport}>Reject</Button>
                </>
              )}
            </span>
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
              <span className={s.dropText}>{variaReport ? 'Required. Attach or drop the signed sheet, or let Varia draft it from your findings.' : 'Required. Attach or drop the signed survey sheet.'}</span>
            </span>
            {variaReport && <Button className={s.aiBtn} style={{ marginLeft: 0 }} icon={reportBusy ? <Spinner size="extra-tiny" /> : <VariaIcon size={20} />} disabled={reportBusy || !v.notes.trim()} title={v.notes.trim() ? undefined : 'Add the findings first'} onClick={draftReport}>{reportBusy ? 'Drafting…' : 'Draft with Varia'}</Button>}
            <Button className={s.attach} icon={<Paperclip size={16} />} onClick={() => fileRef.current?.click()} iconPosition="after">Attach survey report</Button>
          </div>
        )}
        <input ref={fileRef} type="file" hidden accept=".pdf,.doc,.docx,image/*" onChange={(e) => { attachReport(e.target.files?.[0]); e.target.value = ''; }} />
      </section>

      {/* Finish: record the first time; afterwards, save edits */}
      {!recorded ? (
        <div className={s.finish}>
          <span className={s.finishText}>
            <span className={s.finishTitle}>{canRecord ? 'Ready to record' : draft && missing.length === 1 ? 'Accept or reject the Varia draft to record the survey' : `Add ${missing.join(' and ')} to record the survey`}</span>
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
            <span className={s.finishTitle}>{canRecord ? 'Unsaved changes to the survey' : draft && missing.length === 1 ? 'Accept or reject the Varia draft to save' : `Add ${missing.join(' and ')} to save`}</span>
            <span className={s.finishSub}>{stageIndex(r.stage) > stageIndex('Survey & Qualify') ? 'Pricing is already under way: tell Pricing if the quantities changed.' : 'Saved changes are logged on the request.'}</span>
          </span>
          <Button onClick={() => setV(r.survey)}>Discard</Button>
          <Button className={s.dark} disabled={!canRecord} icon={<Check size={12} />} onClick={saveEdits} iconPosition="after">Save changes</Button>
        </div>
      )}
    </div>
  );
}
