import { makeStyles } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { isClosed } from '../../lib/vr';
import type { VariableRequest } from '../../types/crm';
import { ds } from '../../design/colors';

const DAY = 86_400_000;
const days = (a?: string, b?: string) => (a && b ? (new Date(b).getTime() - new Date(a).getTime()) / DAY : NaN);

interface Metric { key: string; label: string; target: number; hit: number; total: number; rule: string; tone: Tone }
type Tone = 'green' | 'blue' | 'orange' | 'purple';

/** SLA compliance worked out from the requests: share of cases that met each target. */
export function slaMetrics(requests: VariableRequest[]): Metric[] {
  const now = new Date().toISOString();
  const survey = requests.filter((r) => r.survey.completed && r.survey.date);
  const approval = requests.filter((r) => r.approvals.g1.decidedOn && r.approvals.g1.requestedOn);
  const quote = requests.filter((r) => r.quote.sentOn && r.survey.date);
  const po = requests.filter((r) => r.quote.sentOn);
  return [
    {
      key: 'survey', label: 'Survey & Qualify', target: 90, tone: 'green', rule: 'Survey recorded within 3 days of assignment',
      total: survey.length, hit: survey.filter((r) => days(r.assignedOn, r.survey.date) <= 3).length,
    },
    {
      key: 'approval', label: 'Approval in 1 day', target: 95, tone: 'blue', rule: 'Approved within 1 working day of submission',
      total: approval.length, hit: approval.filter((r) => days(r.approvals.g1.requestedOn, r.approvals.g1.decidedOn) <= 1.5).length,
    },
    {
      key: 'quote', label: 'Quote to client', target: 90, tone: 'orange', rule: 'Quote sent within 5 days of the survey',
      total: quote.length, hit: quote.filter((r) => days(r.survey.date, r.quote.sentOn) <= 5).length,
    },
    {
      key: 'po', label: 'PO in validity', target: 85, tone: 'purple', rule: 'Client PO received before the quote expires',
      total: po.length,
      hit: po.filter((r) => (r.po.receivedOn ? days(r.quote.sentOn, r.po.receivedOn) : days(r.quote.sentOn, now)) <= r.quote.validDays).length,
    },
  ];
}

const useStyles = makeStyles({
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: '12px',
    '@media (max-width: 1200px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    '@media (max-width: 700px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  },
  card: {
    boxSizing: 'border-box', height: '136px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '12px 8px 12px', borderRadius: '12px',
    backgroundColor: ds.white, boxShadow: '0 1px 2px rgba(0,0,0,0.02)', minWidth: 0,
  },
  label: { fontSize: '10px', lineHeight: '14px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.neutral800, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' },
  gauge: { position: 'relative', width: '108px', height: '60px', margin: '10px 0 0' },
  value: { position: 'absolute', left: 0, right: 0, bottom: '6px', textAlign: 'center', fontSize: '18px', lineHeight: '22px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
  caption: { fontSize: '11px', lineHeight: '15px', color: ds.neutral800, textAlign: 'center' },
  big: { fontSize: '18px', lineHeight: '22px', fontWeight: 700, color: ds.orange800 },
});

// One colour per gauge, as in the reference: green, blue, orange, purple.
const TONES: Record<Tone, { from: string; to: string; text: string }> = {
  green: { from: ds.green600, to: ds.green600, text: ds.green600 },
  blue: { from: ds.teal400, to: ds.teal400, text: ds.teal600 },
  orange: { from: ds.orange400, to: ds.orange600, text: ds.orange600 },
  purple: { from: ds.purple400, to: ds.purple600, text: ds.purple600 },
};

// The arc fills from empty, and the number counts up, each time the dashboard opens.
const DURATION = 1100;
const FILL = 'sla-gauge-fill';
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function useCountUp(to: number) {
  const [n, setN] = useState(() => (reducedMotion() ? to : 0));
  useEffect(() => {
    if (reducedMotion()) { setN(to); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / DURATION);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return n;
}

function Pct({ value, color, className }: { value: number; color: string; className: string }) {
  return <span className={className} style={{ color }}>{useCountUp(value)}%</span>;
}

function Gauge({ id, pct, tone }: { id: string; pct: number; tone: Tone }) {
  const t = TONES[tone];
  const r = 46;
  const len = Math.PI * r;
  return (
    <svg width="108" height="60" viewBox="0 0 108 60" aria-hidden>
      <defs>
        <linearGradient id={`g-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={t.from} />
          <stop offset="100%" stopColor={t.to} />
        </linearGradient>
      </defs>
      <path d={`M 8 54 A ${r} ${r} 0 0 1 100 54`} fill="none" stroke={ds.neutral300} strokeWidth="9" strokeLinecap="round" />
      <path d={`M 8 54 A ${r} ${r} 0 0 1 100 54`} fill="none" stroke={`url(#g-${id})`} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={`${len.toFixed(1)} ${len.toFixed(1)}`}
        style={{ strokeDashoffset: len * (1 - Math.max(0.01, pct / 100)), animation: `${FILL} ${DURATION}ms cubic-bezier(0.22, 1, 0.36, 1) both`, ['--len' as string]: len }} />
    </svg>
  );
}

export function SlaPerformance({ requests }: { requests: VariableRequest[] }) {
  const s = useStyles();
  // Open leads that have sat at their current stage for more than 7 days
  const stuck = requests.filter((r) => !isClosed(r) && days(r.stageEnteredOn ?? r.createdOn, new Date().toISOString()) > 7).length;
  return (
    <div className={s.grid}>
      {slaMetrics(requests).map((m) => {
        const pct = m.total ? Math.round((m.hit / m.total) * 100) : 100;
        return (
          <div key={m.key} className={s.card} title={`${m.rule}. ${m.hit} of ${m.total} on time.`}>
            <span className={s.label}>{m.label}</span>
            <div className={s.gauge} role="img" aria-label={`${m.label}: ${pct}% against a target of ${m.target}%`}>
              <Gauge id={m.key} pct={pct} tone={m.tone} />
              <Pct className={s.value} color={TONES[m.tone].text} value={pct} />
            </div>
            <span className={s.caption}>Target {m.target}%</span>
          </div>
        );
      })}
      <div className={s.card} title="Open leads that have not moved stage for more than 7 days">
        <span className={s.big}>{stuck}</span>
        <span className={s.label}>Open leads &gt; 7 days</span>
      </div>
    </div>
  );
}
