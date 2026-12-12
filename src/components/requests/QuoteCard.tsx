import { Button, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { BadgeCheck, Download, Eye, Hourglass, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { PEOPLE } from '../../data/mockM365Data';
import { formatAED, formatDate } from '../../lib/format';
import { needsG2, quoteExpired, quoteExpiry, requestValue, VAT_RATE } from '../../lib/vr';
import type { Contract, PriceCategory, VariableRequest } from '../../types/crm';
import { Mono } from '../ui';
import { downloadQuote, QuotePreview } from './QuotePreview';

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
  Draft: { bg: '#F4F4F4', fg: '#424242', border: '#D6D6D6' },
  'Pending approval': { bg: '#FFF4E5', fg: '#8A4B00', border: '#F7D9A8' },
  'Approved quote': { bg: '#E7F4EA', fg: '#2E7D4F', border: '#E7F4EA' },
  'Sent to client': { bg: '#E7F4EA', fg: '#2E7D4F', border: '#E7F4EA' },
  Expired: { bg: '#FDE7E9', fg: '#A4262C', border: '#FDE7E9' },
};

const CATS: PriceCategory[] = ['Services', 'Materials', 'Subcontractor'];

const useStyles = makeStyles({
  // Panel around the card, like a Dynamics sub-grid
  panel: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', borderRadius: '12px', backgroundColor: '#FAFAFA' },
  panelHead: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' },
  panelText: { flex: 1, minWidth: 0 },
  panelTitle: { fontSize: '15px', fontWeight: 600, color: '#1B1B1B' },
  panelSub: { fontSize: '13px', color: '#707070', marginTop: '2px' },
  panelActs: { display: 'flex', gap: '8px', flexShrink: 0 },

  card: {
    display: 'grid', gridTemplateColumns: '164px minmax(0, 1fr)', borderRadius: '12px', overflow: 'hidden',
    backgroundColor: '#FFFFFF', border: '1px solid #ECECEC', boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)',
    '@media (max-width: 640px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  cardOk: { border: '2px solid #5BA374', boxShadow: '0 0 0 4px rgba(91, 163, 116, 0.15)' },
  cardBad: { border: `2px solid ${tokens.colorStatusDangerBorder2}` },

  media: {
    position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '28px 16px',
    backgroundImage: 'repeating-linear-gradient(135deg, #EEF0F3 0 10px, #F6F7F9 10px 20px)',
  },
  mediaTag: {
    position: 'absolute', top: '10px', left: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 9px',
    borderRadius: '999px', backgroundColor: '#4F8F65', color: '#FFFFFF', fontSize: '11px', fontWeight: 600,
  },

  body: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '16px 20px', minWidth: 0 },
  top: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' },
  ref: { fontSize: '13px', color: '#616161' },
  pill: { padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid', whiteSpace: 'nowrap' },
  title: { fontSize: '18px', fontWeight: 700, color: '#1B1B1B', lineHeight: '24px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  sub: { fontSize: '13px', color: '#616161', marginTop: '-6px' },
  amount: { display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' },
  amountVal: { fontSize: '24px', fontWeight: 700, color: '#1B1B1B', fontVariantNumeric: 'tabular-nums' },
  amountNote: { fontSize: '12px', color: '#707070' },
  validity: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#424242' },
  validityBad: { color: tokens.colorStatusDangerForeground1, fontWeight: 600 },
  chips: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  chip: { padding: '3px 10px', borderRadius: '999px', backgroundColor: '#F0F0F0', fontSize: '12px', fontWeight: 500, color: '#424242' },
  acts: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  dark: {
    width: '100%', height: '40px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, backgroundColor: '#1B2433', color: '#FFFFFF', border: 'none',
    ':hover': { backgroundColor: '#2B3647', color: '#FFFFFF' }, ':hover:active': { backgroundColor: '#111827', color: '#FFFFFF' },
    ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled },
  },
  banner: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, textAlign: 'center' },
  bannerOk: { backgroundColor: '#F0F8F2', color: '#2E7D4F' },
  bannerBad: { backgroundColor: '#FDF3F4', color: '#A4262C' },
  approvals: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#FAFAFA', border: `1px solid ${tokens.colorNeutralStroke3}` },
  approvalsTitle: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#707070' },

  // Page thumbnail
  thumb: {
    position: 'relative', width: '104px', height: '138px', flexShrink: 0, padding: 0, overflow: 'hidden', cursor: 'pointer',
    borderRadius: '4px', border: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: '#FFFFFF', boxShadow: tokens.shadow8,
    ':hover > span:last-child': { opacity: 1 },
  },
  thumbLg: { width: '132px', height: '176px' },
  thumbSm: { width: '66px', height: '88px', ':hover > span:last-child': { opacity: 1 } },
  band: { position: 'absolute', left: 0, right: 0, top: 0, height: '13%', backgroundColor: '#1B2433' },
  bandTitle: { position: 'absolute', right: '6%', top: '38%', width: '28%', height: '4px', borderRadius: '2px', backgroundColor: '#FFFFFF' },
  bandName: { position: 'absolute', left: '6%', top: '38%', width: '22%', height: '4px', borderRadius: '2px', backgroundColor: '#9FB0CC' },
  rows: { position: 'absolute', left: '8%', right: '8%', top: '20%', display: 'flex', flexDirection: 'column', gap: '4px' },
  row: { height: '3px', borderRadius: '2px', backgroundColor: '#E3E3E3' },
  total: { position: 'absolute', right: '8%', bottom: '10%', width: '36%', height: '7px', borderRadius: '1px', backgroundColor: '#1B2433' },
  stamp: { position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%, -50%) rotate(-30deg)', fontSize: '16px', fontWeight: 800, letterSpacing: '0.04em' },
  hover: {
    position: 'absolute', inset: 0, opacity: 0, transitionProperty: 'opacity', transitionDuration: '120ms',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
    backgroundColor: 'rgba(27, 36, 51, 0.55)', color: '#FFFFFF', fontSize: '11px', fontWeight: 600,
  },
  pdfTag: { position: 'absolute', left: '6px', bottom: '6px', padding: '1px 4px', borderRadius: '2px', backgroundColor: '#C4314B', color: '#fff', fontSize: '8px', fontWeight: 700 },

  // Confirm dialog
  dlg: { width: '420px', maxWidth: '92vw', padding: '28px 28px 24px', borderRadius: '16px' },
  dlgBody: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' },
  dlgIcon: { width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#E8ECF2', color: '#1B2433', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  dlgTitle: { fontSize: '18px', fontWeight: 700, color: '#1B1B1B', margin: 0 },
  dlgText: { fontSize: '13px', color: '#616161', lineHeight: '19px' },
  dlgActs: { display: 'flex', gap: '10px', marginTop: '8px' },
  dlgBtn: { minWidth: '110px', height: '38px', borderRadius: '6px', fontSize: '14px', fontWeight: 600 },

  // Confirmed summary (PO step)
  conf: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '18px 20px', borderRadius: '12px', border: '1px solid #ECECEC', boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', backgroundImage: 'linear-gradient(180deg, #F3FAF5 0%, #FFFFFF 60%)' },
  confBad: { backgroundImage: 'linear-gradient(180deg, #FDF3F4 0%, #FFFFFF 60%)' },
  confTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' },
  confTag: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '999px', fontSize: '13px', fontWeight: 600 },
  confMain: { display: 'flex', gap: '20px', alignItems: 'flex-start', '@media (max-width: 640px)': { flexDirection: 'column' } },
  confInfo: { display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0, flex: 1 },
  fields: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 20px' },
  fieldKey: { display: 'block', fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#707070' },
  fieldVal: { display: 'block', marginTop: '3px', fontSize: '15px', fontWeight: 600, color: '#1B1B1B', fontVariantNumeric: 'tabular-nums' },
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
      {stamp && <span className={s.stamp} style={{ color: stamp === 'EXPIRED' ? 'rgba(196, 49, 75, 0.35)' : 'rgba(0, 0, 0, 0.12)' }}>{stamp}</span>}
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
export function QuoteSummary({ r, contract }: { r: VariableRequest; contract?: Contract }) {
  const s = useStyles();
  const [preview, setPreview] = useState(false);
  const expired = quoteExpired(r);
  const value = requestValue(r);
  const until = quoteExpiry(r);
  const cats = CATS.filter((c) => r.pricing.lines.some((l) => l.cat === c));
  const po = r.po.number
    ? { text: `PO ${r.po.number} received`, bg: '#E7F4EA', fg: '#2E7D4F', icon: <BadgeCheck size={15} /> }
    : expired
      ? { text: 'Quote expired, no PO', bg: '#FDE7E9', fg: '#A4262C', icon: <TriangleAlert size={15} /> }
      : { text: 'Awaiting the client PO', bg: '#FFF4E5', fg: '#8A4B00', icon: <Hourglass size={15} /> };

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
          <span className={s.confTag} style={expired ? { backgroundColor: '#FDE7E9', color: '#A4262C' } : { backgroundColor: '#E7F4EA', color: '#2E7D4F' }}>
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
              <span><span className={s.fieldKey}>Valid until</span><span className={s.fieldVal} style={expired ? { color: '#A4262C' } : undefined}>{until ? formatDate(until) : '—'}</span></span>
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
