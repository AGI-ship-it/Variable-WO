/** Copilot on the pricing step: draft quote lines from the site survey, and a margin check against similar jobs. */
import { Button, Checkbox, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { ListPlus, RotateCw, Scale } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ITEM_MASTER, MARGIN_FLOOR } from '../../data/mockM365Data';
import { adviseOnMargin, briefOf, photosForAi, suggestPriceLines, useAi } from '../../lib/copilot';
import { formatAED } from '../../lib/format';
import { quoteExpired, requestCost, requestMargin, requestValue, stageIndex } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { ActivityType, PricingLine, Proposal, VariableRequest } from '../../types/crm';
import { AiButton, AiPanel, useCopilotStyles } from './Copilot';

type Update = (patch: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType }) => void;
type Notify = (title: string, body?: string) => void;

const NAVY = '#1B2433';
const pad = (n: number) => String(n).padStart(2, '0');
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const useStyles = makeStyles({
  card: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px 18px', borderRadius: '12px', border: '1px solid #ECECEC', backgroundColor: tokens.colorNeutralBackground1, minWidth: 0 },
  block: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 },
  divider: { height: '1px', backgroundColor: '#EEEEEE' },
  head: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  icon: { width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#4B3BA8', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)', border: '1px solid #E4DDFE' },
  text: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: '200px' },
  title: { fontSize: '14px', fontWeight: 600, color: '#1B1B1B' },
  sub: { fontSize: '12px', lineHeight: '17px', color: '#707070' },
  line: { display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', columnGap: '8px', padding: '6px 10px 6px 4px', borderRadius: '8px', backgroundColor: '#FFFFFF' },
  lineName: { display: 'block', fontSize: '13px', fontWeight: 600, color: '#242424' },
  lineWhy: { display: 'block', fontSize: '12px', lineHeight: '17px', color: '#6B6B8A' },
  code: { fontFamily: tokens.fontFamilyMonospace, fontSize: '11px', fontWeight: 400, color: '#707070' },
  amount: { textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#242424', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  qty: { display: 'block', fontSize: '12px', fontWeight: 400, color: '#707070' },
  list: { margin: 0, paddingLeft: '18px', fontSize: '12px', lineHeight: '18px', color: '#4A4A68' },
  // Margin range
  range: { position: 'relative', height: '10px', borderRadius: '999px', backgroundColor: '#E3E3EC', margin: '14px 4px 4px' },
  band: { position: 'absolute', top: 0, bottom: 0, borderRadius: '999px', backgroundColor: '#B9A8FB' },
  mark: { position: 'absolute', top: '-5px', width: '4px', height: '20px', borderRadius: '2px', marginLeft: '-2px' },
  legend: { display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '12px', color: '#4A4A68' },
  swatch: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '3px', marginRight: '6px', verticalAlign: '-1px' },
});

export function PricingCopilot({ r, update, notify, onEdit }: { r: VariableRequest; update: Update; notify: Notify; onEdit: () => void }) {
  const s = useStyles();
  const c = useCopilotStyles();
  const { requests } = useCrm();
  const value = requestValue(r);
  const cost = requestCost(r);
  const margin = requestMargin(r);
  const lines = useAi(suggestPriceLines, `lines:${r.id}`);
  const advice = useAi(adviseOnMargin, `margin:${r.id}:${value}:${cost}`);

  const editable = stageIndex(r.stage) <= stageIndex('Pricing & Quotation') && !r.quote.number;
  const all = r.pricing.proposals ?? [];
  const open = all.find((x) => x.id === r.pricing.activeId && !x.archived);
  const have = new Set(r.pricing.lines.map((l) => l.code));

  const suggested = (lines.data?.lines ?? []).flatMap((l) => {
    const item = ITEM_MASTER.find((i) => i.code === l.code);
    return item ? [{ ...l, item }] : [];
  });
  const [picked, setPicked] = useState<Set<string>>(new Set());
  useEffect(() => setPicked(new Set((lines.data?.lines ?? []).map((l) => l.code))), [lines.data]);
  const chosen = suggested.filter((x) => picked.has(x.code) && !have.has(x.code));
  const chosenTotal = chosen.reduce((n, x) => n + x.qty * x.item.sell, 0);

  const suggest = async () => {
    try {
      await lines.run({
        brief: briefOf(r),
        findings: r.survey.notes,
        catalog: ITEM_MASTER.map(({ code, cat, name, desc, unit, sell }) => ({ code, cat, name, desc, unit, sell })),
        photos: await photosForAi((r.survey.photoFiles ?? []).map((x) => x.url), 3),
      });
    } catch {
      notify('Lines not suggested', 'The survey photos could not be prepared for Copilot. Try again.');
    }
  };

  const addChosen = () => {
    if (!chosen.length || !editable) return;
    const stamp = Date.now().toString(36);
    const fresh: PricingLine[] = chosen.map(({ item, qty }, i) => ({ id: `L${stamp}${i}`, cat: item.cat, code: item.code, name: item.name, desc: item.desc, unit: item.unit, qty, cost: item.cost, sell: item.sell }));
    const what = fresh.map((l) => `${l.code} × ${l.qty} ${l.unit}`).join(', ');
    if (open) {
      const next = [...r.pricing.lines, ...fresh];
      update({ pricing: { ...r.pricing, lines: next, proposals: all.map((x) => (x.id === open.id ? { ...x, lines: next } : x)) } }, `Copilot suggested ${fresh.length} line${fresh.length === 1 ? '' : 's'} from the site survey, added to ${open.name}: ${what}.`);
      notify('Lines added', `Check the quantities and prices in ${open.name}`);
    } else {
      const no = all.reduce((n, p) => Math.max(n, p.no), 0) + 1;
      const p: Proposal = { id: `P${no}-${stamp}`, no, name: `Proposal ${pad(no)}`, note: 'Suggested by Copilot from the site survey', lines: fresh, createdOn: new Date().toISOString() };
      update({ pricing: { ...r.pricing, proposals: [...all, p], activeId: p.id, lines: fresh } }, `Proposal ${pad(no)} created from Copilot's suggested lines: ${what}.`);
      notify('Proposal created', 'Check the quantities and prices');
    }
    setTimeout(onEdit, 150);
  };

  const checkMargin = () => advice.run({
    brief: briefOf(r), floor: MARGIN_FLOOR, value, cost, margin,
    lines: r.pricing.lines.slice(0, 60).map(({ code, name, cat, qty, unit, cost: lc, sell }) => ({ code, name, cat, qty, unit, cost: lc, sell })),
    similar: requests.filter((x) => x.id !== r.id && x.pricing.lines.length > 0).slice(0, 25).map((x) => ({
      title: x.title, client: x.client, value: requestValue(x), margin: requestMargin(x),
      outcome: x.po.number ? 'PO received' : quoteExpired(x) ? 'quote expired, no PO' : x.quote.sentOn ? 'quote sent, waiting' : 'still in pricing',
    })),
  });

  const a = advice.data;
  const scale = a ? Math.max(a.typicalHigh, margin, MARGIN_FLOOR) * 1.25 || 1 : 1;
  const at = (n: number) => `${Math.max(0, Math.min(1, n / scale)) * 100}%`;
  const noFindings = !r.survey.notes.trim();

  return (
    <section className={s.card} aria-label="Copilot for pricing">
      {/* Suggested price lines */}
      <div className={s.block}>
        <div className={s.head}>
          <span className={s.icon}><ListPlus size={18} /></span>
          <span className={s.text}>
            <span className={s.title}>Suggested price lines</span>
            <span className={s.sub}>{noFindings ? 'Record the site survey findings first; Copilot prices from them.' : 'Copilot drafts quote lines from the survey findings and photos, using the item master.'}</span>
          </span>
          {!lines.data && <AiButton busy={lines.busy} busyLabel="Reading the survey…" disabled={noFindings} onClick={suggest}>Suggest lines from the survey</AiButton>}
        </div>
        {(lines.busy || lines.error || lines.data) && (
          <AiPanel
            label="Suggested price lines"
            title={lines.error ? 'Copilot could not suggest lines' : `${suggested.length} line${suggested.length === 1 ? '' : 's'} suggested from the survey`}
            note="AI-generated · check quantities and prices"
            busy={lines.busy}
            busyText="Copilot is reading the survey and the item master…"
            error={lines.error}
            onRetry={suggest}
            onClose={lines.clear}
          >
            {suggested.map((x) => {
              const added = have.has(x.code);
              return (
                <span key={x.code} className={s.line}>
                  <Checkbox checked={added || picked.has(x.code)} disabled={added || !editable} aria-label={`Include ${x.item.name}`} onChange={(_, d) => setPicked((prev) => { const n = new Set(prev); if (d.checked) n.add(x.code); else n.delete(x.code); return n; })} />
                  <span style={{ minWidth: 0 }}>
                    <span className={s.lineName}>{x.item.name} <span className={s.code}>{x.code}</span>{added && <span className={mergeClasses(c.tag, c.tagGood)} style={{ marginLeft: 8 }}>In the proposal</span>}</span>
                    <span className={s.lineWhy}>{x.reason}</span>
                  </span>
                  <span className={s.amount}>{formatAED(x.qty * x.item.sell)}<span className={s.qty}>{x.qty} {x.item.unit} × {formatAED(x.item.sell)}</span></span>
                </span>
              );
            })}
            {suggested.length === 0 && <span className={c.muted}>Copilot found nothing in the findings it could price from the item master.</span>}
            {!!lines.data?.assumptions.length && (
              <div><span className={c.muted} style={{ fontWeight: 600 }}>Assumptions to check</span><ul className={s.list}>{lines.data.assumptions.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            )}
            {!!lines.data?.notCovered.length && (
              <div><span className={c.muted} style={{ fontWeight: 600 }}>Not in the item master</span><ul className={s.list}>{lines.data.notCovered.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            )}
            <span className={c.actions}>
              {editable
                ? suggested.length > 0 && suggested.every((x) => have.has(x.code))
                  ? <span className={c.muted}>All suggested lines are in the proposal.</span>
                  : <Button appearance="primary" size="small" disabled={!chosen.length} onClick={addChosen}>{open ? `Add ${chosen.length} line${chosen.length === 1 ? '' : 's'} to ${open.name}` : `Create a proposal with ${chosen.length} line${chosen.length === 1 ? '' : 's'}`}</Button>
                : <span className={c.muted}>The quote is already generated, so these are for reference.</span>}
              {editable && chosen.length > 0 && <span className={c.muted}>{formatAED(chosenTotal)} before VAT</span>}
              <Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={suggest}>Suggest again</Button>
            </span>
          </AiPanel>
        )}
      </div>

      <span className={s.divider} aria-hidden />

      {/* Margin guidance */}
      <div className={s.block}>
        <div className={s.head}>
          <span className={s.icon}><Scale size={18} /></span>
          <span className={s.text}>
            <span className={s.title}>Margin guidance</span>
            <span className={s.sub}>{value ? `This quote is at ${pct(margin)} margin. Copilot compares it with similar past jobs before approval.` : 'Add price lines first; Copilot then compares the margin with similar past jobs.'}</span>
          </span>
          {!a && <AiButton busy={advice.busy} busyLabel="Comparing…" disabled={!value} onClick={checkMargin}>Check the margin</AiButton>}
        </div>
        {(advice.busy || advice.error || a) && (
          <AiPanel
            label="Margin guidance"
            title={advice.error ? 'Copilot could not check the margin' : 'Compared with similar past jobs'}
            note="AI-generated · a guide, not a rule"
            busy={advice.busy}
            busyText="Copilot is comparing with similar past jobs…"
            error={advice.error}
            onRetry={checkMargin}
            onClose={advice.clear}
          >
            {a && (
              <>
                <span className={c.row}><span className={c.rowText}><span className={c.key}>{a.verdict.charAt(0).toUpperCase() + a.verdict.slice(1)}. </span>{a.headline}</span></span>
                <div>
                  <div className={s.range} role="img" aria-label={`This quote ${pct(margin)}; similar jobs ${pct(a.typicalLow)} to ${pct(a.typicalHigh)}; floor ${pct(MARGIN_FLOOR)}`}>
                    <span className={s.band} style={{ left: at(a.typicalLow), width: `calc(${at(a.typicalHigh)} - ${at(a.typicalLow)})` }} />
                    <span className={s.mark} style={{ left: at(MARGIN_FLOOR), backgroundColor: '#E07A1F' }} title="Margin floor" />
                    <span className={s.mark} style={{ left: at(margin), backgroundColor: NAVY }} title="This quote" />
                  </div>
                </div>
                <span className={s.legend}>
                  <span><span className={s.swatch} style={{ backgroundColor: NAVY }} />This quote {pct(margin)}</span>
                  <span><span className={s.swatch} style={{ backgroundColor: '#B9A8FB' }} />Similar jobs {pct(a.typicalLow)} to {pct(a.typicalHigh)}</span>
                  <span><span className={s.swatch} style={{ backgroundColor: '#E07A1F' }} />Floor {pct(MARGIN_FLOOR)}</span>
                </span>
                {a.points.map((x, i) => <span key={i} className={c.row}><span className={c.rowText}>{x}</span></span>)}
                <span className={c.row}><span className={c.rowText}><span className={c.key}>Suggestion. </span>{a.suggestion}</span></span>
                <span className={c.actions}><Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={checkMargin}>Check again</Button></span>
              </>
            )}
          </AiPanel>
        )}
      </div>
    </section>
  );
}
