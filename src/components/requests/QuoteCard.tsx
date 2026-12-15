import { Button, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { BadgeCheck, Download, Eye, Hourglass, TriangleAlert } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { PEOPLE } from '../../data/mockM365Data';
import { formatAED, formatDate } from '../../lib/format';
import { needsG2, quoteExpired, quoteExpiry, requestValue, VAT_RATE } from '../../lib/vr';
import type { Contract, PriceCategory, VariableRequest } from '../../types/crm';
import { Mono } from '../ui';
import { downloadQuote, QuotePreview } from './QuotePreview';
import { ds } from '../../design/colors';
import { HEADING_FONT } from '../../design/type';

export type QuoteState = 'Draft' | 'Pending approval' | 'Approved quote' | 'Sent to client' | 'Expired';

export function quoteState(r: VariableRequest): QuoteState {
  if (quoteExpired(r)) return 'Expired';
  if (r.quote.sentOn) return 'Sent to client';
  const a = r.approvals;
  if (a.g1.status === 'Approved' && (!needsG2(r) || a.g2.status === 'Approved')) return 'Approved quote';
  if (a.g1.status !== 'Not requested') return 'Pending approval';
  return 'Draft';
}

export const PILL: Record<QuoteState, { bg: string; fg: string; border: string }> = {
  Draft: { bg: ds.neutral200, fg: ds.neutral800, border: ds.neutral400 },
  'Pending approval': { bg: ds.orange50, fg: ds.orange800, border: ds.orange200 },
  'Approved quote': { bg: ds.neutral300, fg: ds.green800, border: ds.neutral300 },
  'Sent to client': { bg: ds.neutral300, fg: ds.green800, border: ds.neutral300 },
  Expired: { bg: ds.dangerTint, fg: ds.danger, border: ds.dangerTint },
};

const CATS: PriceCategory[] = ['Services', 'Materials', 'Subcontractor'];

const useStyles = makeStyles({
  // Panel around the card, like a Dynamics sub-grid
  panel: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', borderRadius: '12px', backgroundColor: ds.neutral200 },
  panelHead: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' },
  panelText: { flex: 1, minWidth: 0 },
  panelTitle: { fontFamily: HEADING_FONT, fontSize: '15px', fontWeight: 600, color: ds.ink },
  panelSub: { fontSize: '13px', color: ds.inkMuted, marginTop: '2px' },
  panelActs: { display: 'flex', gap: '8px', flexShrink: 0 },

  card: {
    display: 'grid', gridTemplateColumns: '164px minmax(0, 1fr)', borderRadius: '12px', overflow: 'hidden',
    backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)',
    '@media (max-width: 640px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  cardOk: { border: `2px solid ${ds.green600}`, boxShadow: '0 0 0 4px rgba(78, 124, 15, 0.15)' },
  cardBad: { border: `2px solid ${tokens.colorStatusDangerBorder2}` },

  media: {
    position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '28px 16px',
    backgroundImage: `repeating-linear-gradient(135deg, ${ds.magenta50} 0 10px, ${ds.magenta25} 10px 20px)`,
  },
  mediaTag: {
    position: 'absolute', top: '10px', left: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 9px',
    borderRadius: '999px', backgroundColor: ds.neutral800, color: ds.white, fontSize: '11px', fontWeight: 600,
  },

  body: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '16px 20px', minWidth: 0 },
  top: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' },
  ref: { fontSize: '13px', color: ds.inkMuted },
  pill: { padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid', whiteSpace: 'nowrap' },
  title: { fontFamily: HEADING_FONT, fontSize: '18px', fontWeight: 700, color: ds.ink, lineHeight: '24px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  sub: { fontSize: '13px', color: ds.inkMuted, marginTop: '-6px' },
  amount: { display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' },
  amountVal: { fontSize: '24px', fontWeight: 700, color: ds.ink, fontVariantNumeric: 'tabular-nums' },
  amountNote: { fontSize: '12px', color: ds.inkMuted },
  validity: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: ds.neutral800 },
  validityBad: { color: tokens.colorStatusDangerForeground1, fontWeight: 600 },
  chips: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  chip: { padding: '3px 10px', borderRadius: '999px', backgroundColor: ds.neutral300, fontSize: '12px', fontWeight: 500, color: ds.neutral800 },
  acts: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  dark: {
    width: '100%', height: '40px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, backgroundColor: ds.purple800, color: ds.white, border: 'none',
    ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },
  banner: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textAlign: 'center' },
  bannerOk: { backgroundColor: ds.neutral200, color: ds.green800 },
  bannerBad: { backgroundColor: ds.dangerTint, color: ds.danger },
  approvals: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px 12px', borderRadius: '8px', backgroundColor: ds.neutral200, border: `1px solid ${tokens.colorNeutralStroke3}` },
  approvalsTitle: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.inkMuted },

  // Page thumbnail
  thumb: {
    position: 'relative', width: '104px', height: '138px', flexShrink: 0, padding: 0, overflow: 'hidden', cursor: 'pointer',
    borderRadius: '4px', border: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: ds.white, boxShadow: tokens.shadow8,
    ':hover > span:last-child': { opacity: 1 },
  },
  thumbLg: { width: '132px', height: '176px' },
  thumbSm: { width: '66px', height: '88px', ':hover > span:last-child': { opacity: 1 } },
  band: { position: 'absolute', left: 0, right: 0, top: 0, height: '13%', backgroundColor: ds.neutral1000 },
  bandTitle: { position: 'absolute', right: '6%', top: '38%', width: '28%', height: '4px', borderRadius: '2px', backgroundColor: ds.white },
  bandName: { position: 'absolute', left: '6%', top: '38%', width: '22%', height: '4px', borderRadius: '2px', backgroundColor: ds.teal400 },
  rows: { position: 'absolute', left: '8%', right: '8%', top: '20%', display: 'flex', flexDirection: 'column', gap: '4px' },
  row: { height: '3px', borderRadius: '2px', backgroundColor: ds.neutral300 },
  total: { position: 'absolute', right: '8%', bottom: '10%', width: '36%', height: '7px', borderRadius: '1px', backgroundColor: ds.neutral1000 },
  stamp: { position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%, -50%) rotate(-30deg)', fontSize: '16px', fontWeight: 800, letterSpacing: '0.04em' },
  hover: {
    position: 'absolute', inset: 0, opacity: 0, transitionProperty: 'opacity', transitionDuration: '120ms',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
    backgroundColor: 'rgba(24, 24, 27, 0.55)', color: ds.white, fontSize: '11px', fontWeight: 600,
  },
  pdfTag: { position: 'absolute', left: '6px', bottom: '6px', padding: '1px 4px', borderRadius: '2px', backgroundColor: ds.magenta600, color: '#fff', fontSize: '8px', fontWeight: 700 },

  // Confirm dialog
  dlg: { width: '420px', maxWidth: '92vw', padding: '28px 28px 24px', borderRadius: '16px' },
  dlgBody: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' },
  dlgIcon: { width: '56px', height: '56px', borderRadius: '50%', backgroundColor: ds.magenta50, color: ds.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  dlgTitle: { fontFamily: HEADING_FONT, fontSize: '18px', fontWeight: 700, color: ds.ink, margin: 0 },
  dlgText: { fontSize: '13px', color: ds.inkMuted, lineHeight: '19px' },
  dlgActs: { display: 'flex', gap: '10px', marginTop: '8px' },
  dlgBtn: { minWidth: '110px', height: '38px', borderRadius: '6px', fontSize: '14px', fontWeight: 600 },

  // Confirmed summary (PO step)
  conf: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '18px 20px', borderRadius: '12px', border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', backgroundImage: `linear-gradient(180deg, ${ds.neutral200} 0%, ${ds.white} 60%)` },
  side: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', borderRadius: '10px', backgroundColor: ds.neutral200, alignSelf: 'start' },
  sideTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' },
  sideActs: { display: 'flex', alignItems: 'center', gap: '6px' },
  sideNum: { fontSize: '12px', color: ds.inkMuted },
  sideTitle: { fontSize: '15px', lineHeight: '20px', fontWeight: 700, color: ds.ink, marginTop: '2px' },
  sideList: {
    display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 12px', margin: 0, fontSize: '13px',
    '& dt': { color: ds.inkMuted },
    '& dd': { margin: 0, textAlign: 'right', fontWeight: 600, color: ds.ink, fontVariantNumeric: 'tabular-nums' },
  },
  sideFoot: { display: 'flex', gap: '8px', paddingTop: '12px', borderTop: `1px solid ${ds.neutral300}` },
  confBad: { backgroundImage: `linear-gradient(180deg, ${ds.magenta25} 0%, ${ds.white} 60%)` },
  confTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' },
  confTag: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '999px', fontSize: '13px', fontWeight: 600 },
  confMain: { display: 'flex', gap: '20px', alignItems: 'flex-start', '@media (max-width: 640px)': { flexDirection: 'column' } },
  confInfo: { display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0, flex: 1 },
  fields: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 20px' },
  fieldKey: { display: 'block', fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.inkMuted },
  fieldVal: { display: 'block', marginTop: '3px', fontSize: '15px', fontWeight: 600, color: ds.ink, fontVariantNumeric: 'tabular-nums' },
  status: { display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '4px', padding: '4px 12px', borderRadius: '999px', fontSize: '13px', fontWeight: 600 },
});

/** A miniature of the quotation's first page. Click to preview. */
export function QuoteThumb({ r, large, small, onOpen }: { r: VariableRequest; large?: boolean; small?: boolean; onOpen: () => void }) {
  const s = useStyles();
  const st = quoteState(r);
  const stamp = st === 'Expired' ? 'EXPIRED' : st === 'Draft' || st === 'Pending approval' ? 'DRAFT' : null;
  return (
    <button type="button" className={mergeClasses(s.thumb, large && s.thumbLg, small && s.thumbSm)} onClick={onOpen} aria-label={`Preview ${r.quote.number}.pdf`}>
      <span className={s.band}><span className={s.bandName} /><span className={s.bandTitle} /></span>
      <span className={s.rows}>
        {[100, 70, 85, 0, 100, 90, 95, 80, 0, 100, 88, 92].map((w, i) => <span key={i} className={s.row} style={{ width: `${w}%`, opacity: w ? 1 : 0 }} />)}
      </span>
      <span className={s.total} />
      <span className={s.pdfTag}>PDF</span>
      {stamp && <span className={s.stamp} style={{ color: stamp === 'EXPIRED' ? 'rgba(222, 0, 144, 0.35)' : 'rgba(0, 0, 0, 0.12)' }}>{stamp}</span>}
      <span className={s.hover}><Eye size={14} />Preview</span>
    </button>
  );
}

export function validityText(r: VariableRequest) {
  const until = quoteExpiry(r);
  if (quoteExpired(r)) return `Expired on ${until ? formatDate(until) : ''}`;
  if (r.quote.sentOn) return `Valid for ${r.quote.validDays} days · until ${until ? formatDate(until) : ''}`;
  return `Valid for ${r.quote.validDays} days once sent`;
}

export const approverNames = (r: VariableRequest) => {
  const first = (s: string) => s.split(' · ')[0];
  return needsG2(r)
    ? `${first(r.approvals.g1.approver)} and ${first(r.approvals.g2.approver)}`
    : first(r.approvals.g1.approver);
};

/** PO step: the sent quote, confirmed, with what is still owed. */
export function QuoteSummary({ r, contract, compact, actions, onPreview, className }: { r: VariableRequest; contract?: Contract; compact?: boolean; actions?: ReactNode; onPreview?: () => void; className?: string }) {
  const s = useStyles();
  const [preview, setPreview] = useState(false);
  const expired = quoteExpired(r);
  const value = requestValue(r);
  const until = quoteExpiry(r);
  const cats = CATS.filter((c) => r.pricing.lines.some((l) => l.cat === c));
  const po = r.po.number
    ? { text: `PO ${r.po.number} received`, bg: ds.neutral300, fg: ds.green800, icon: <BadgeCheck size={15} /> }
    : expired
      ? { text: 'Quote expired, no PO', bg: ds.dangerTint, fg: ds.danger, icon: <TriangleAlert size={15} /> }
      : { text: 'Awaiting the client PO', bg: ds.orange50, fg: ds.orange800, icon: <Hourglass size={15} /> };

  // Compact: a side box next to the PO form; Varia and the approvals log sit in its corner
  if (compact) {
    return (
      <section className={mergeClasses(s.side, expired && s.confBad, className)} aria-label="Quotation">
        <div className={s.sideTop}>
          <span className={s.confTag} style={expired ? { backgroundColor: ds.dangerTint, color: ds.danger } : { backgroundColor: ds.neutral300, color: ds.green800 }}>
            {expired ? <TriangleAlert size={14} /> : <BadgeCheck size={14} />}
            {expired ? 'Quote expired' : 'Quote sent'}
          </span>
          {actions && <span className={s.sideActs}>{actions}</span>}
        </div>
        <div>
          <Mono className={s.sideNum}>{r.quote.number}</Mono>
          <div className={s.sideTitle}>{r.title}</div>
          <div className={s.ref}>{r.quote.sentOn ? `Sent to ${PEOPLE.client.name} on ${formatDate(r.quote.sentOn)}` : `${r.client} · ${r.site}`}</div>
        </div>
        <dl className={s.sideList}>
          <dt>Quote value</dt><dd>{formatAED(value * (1 + VAT_RATE))}</dd>
          <dt>Before VAT</dt><dd>{formatAED(value)}</dd>
          <dt>Lines</dt><dd>{cats.join(' · ') || '—'}</dd>
          <dt>Valid until</dt><dd style={expired ? { color: ds.danger } : undefined}>{until ? formatDate(until) : '—'}</dd>
        </dl>
        <div className={s.sideFoot}>
          <Button size="small" icon={<Eye size={14} />} onClick={() => (onPreview ? onPreview() : setPreview(true))}>Preview</Button>
          <Button size="small" icon={<Download size={14} />} onClick={() => downloadQuote(r, contract)}>Download</Button>
        </div>
        {!onPreview && <QuotePreview r={r} contract={contract} open={preview} onClose={() => setPreview(false)} />}
      </section>
    );
  }

  return (
    <section className={s.panel} aria-label="Quotation">
      <div className={s.panelHead}>
        <div className={s.panelText}>
          <div className={s.panelTitle}>{expired ? 'Quote expired' : 'Confirmed: quote sent'}</div>
          <div className={s.panelSub}>
            {r.quote.sentOn ? `${PEOPLE.client.name} received ${r.quote.number} on ${formatDate(r.quote.sentOn)}.` : `${r.quote.number}.`} {r.po.number ? 'The PO is recorded below.' : 'Record the client PO below.'}
          </div>
        </div>
        <span className={s.panelActs}>
          <Button icon={<Eye size={15} />} onClick={() => setPreview(true)} iconPosition="after">Preview</Button>
          <Button icon={<Download size={15} />} onClick={() => downloadQuote(r, contract)} iconPosition="after">Download</Button>
        </span>
      </div>

      <div className={mergeClasses(s.conf, expired && s.confBad)}>
        <div className={s.confTop}>
          <span className={s.confTag} style={expired ? { backgroundColor: ds.dangerTint, color: ds.danger } : { backgroundColor: ds.neutral300, color: ds.green800 }}>
            {expired ? <TriangleAlert size={15} /> : <BadgeCheck size={15} />}
            {expired ? `Expired ${until ? formatDate(until) : ''}` : 'Confirmed: quote sent'}
          </span>
          <Mono>{r.quote.number}</Mono>
        </div>
        <div className={s.confMain}>
          <QuoteThumb r={r} large onOpen={() => setPreview(true)} />
          <div className={s.confInfo}>
            <div>
              <div className={s.title} style={{ fontSize: 20 }}>{r.title}</div>
              <div className={s.ref} style={{ marginTop: 2 }}>{r.client} · {r.site}</div>
            </div>
            <div className={s.fields}>
              <span><span className={s.fieldKey}>Quote value</span><span className={s.fieldVal}>{formatAED(value * (1 + VAT_RATE))}</span></span>
              <span><span className={s.fieldKey}>Before VAT</span><span className={s.fieldVal}>{formatAED(value)}</span></span>
              <span><span className={s.fieldKey}>Lines</span><span className={s.fieldVal}>{cats.join(' · ') || '—'}</span></span>
              <span><span className={s.fieldKey}>Valid until</span><span className={s.fieldVal} style={expired ? { color: ds.danger } : undefined}>{until ? formatDate(until) : '—'}</span></span>
              <span><span className={s.fieldKey}>Approved by</span><span className={s.fieldVal}>{approverNames(r)}</span></span>
              <span>
                <span className={s.fieldKey}>PO status</span>
                <span className={s.status} style={{ backgroundColor: po.bg, color: po.fg }}>{po.icon}{po.text}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
      <QuotePreview r={r} contract={contract} open={preview} onClose={() => setPreview(false)} />
    </section>
  );
}
