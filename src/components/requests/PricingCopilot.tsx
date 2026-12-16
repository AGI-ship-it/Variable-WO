/** Varia on the pricing step: draft quote lines from the site survey, and a margin check against similar jobs. */
import { Button, Checkbox, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { PackageSearch, RotateCw } from 'lucide-react';
import { EmptyState } from '../EmptyState';
import { useEffect, useState } from 'react';
import { ITEM_MASTER, MARGIN_FLOOR } from '../../data/mockM365Data';
import { adviseOnMargin, briefOf, photosForAi, suggestPriceLines, useAi } from '../../lib/copilot';
import { formatAED } from '../../lib/format';
import { quoteExpired, requestCost, requestMargin, requestValue, stageIndex } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { ActivityType, PricingLine, Proposal, VariableRequest } from '../../types/crm';
import { AiButton, AiPanel, useCopilotStyles } from './Copilot';
import { ds } from '../../design/colors';

type Update = (patch: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType }) => void;
type Notify = (title: string, body?: string) => void;

const NAVY = ds.neutral1000;
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const useStyles = makeStyles({
  wrap: { display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0 },
  bar: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', flexWrap: 'wrap' },
  small: { height: '30px', minWidth: 'auto', padding: '0 10px', fontSize: '12.5px' },
  barLabel: { fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.inkMuted, marginRight: '2px' },
  card: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px 18px', borderRadius: '12px', border: `1px solid ${ds.neutral300}`, backgroundColor: tokens.colorNeutralBackground1, minWidth: 0 },
  block: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 },
  divider: { height: '1px', backgroundColor: ds.neutral300 },
  head: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  icon: { width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: ds.purple600, backgroundImage: `linear-gradient(135deg, ${ds.purple50} 0%, ${ds.magenta25} 100%)`, border: `1px solid ${ds.purple100}` },
  text: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: '200px' },
  title: { fontSize: '14px', fontWeight: 600, color: ds.ink },
  sub: { fontSize: '12px', lineHeight: '17px', color: ds.inkMuted },
  line: { display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', columnGap: '8px', padding: '6px 10px 6px 4px', borderRadius: '8px', backgroundColor: ds.white },
  lineName: { display: 'block', fontSize: '13px', fontWeight: 600, color: ds.ink },
  lineWhy: { display: 'block', fontSize: '12px', lineHeight: '17px', color: ds.inkMuted },
  code: { fontFamily: tokens.fontFamilyMonospace, fontSize: '11px', fontWeight: 400, color: ds.inkMuted },
  amount: { textAlign: 'right', fontSize: '13px', fontWeight: 600, color: ds.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  qty: { display: 'block', fontSize: '12px', fontWeight: 400, color: ds.inkMuted },
  list: { margin: 0, paddingLeft: '18px', fontSize: '12px', lineHeight: '18px', color: ds.purple800 },
  // Margin range
  range: { position: 'relative', height: '10px', borderRadius: '999px', backgroundColor: ds.purple100, margin: '14px 4px 4px' },
  band: { position: 'absolute', top: 0, bottom: 0, borderRadius: '999px', backgroundColor: ds.purple200 },
  mark: { position: 'absolute', top: '-5px', width: '4px', height: '20px', borderRadius: '2px', marginLeft: '-2px' },
  legend: { display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '12px', color: ds.purple800 },
  swatch: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '4px', marginRight: '6px', verticalAlign: '-1px' },
});

/** In the line editor, Varia works on the draft being edited: suggestions go straight into its lines. */
export interface EditingDraft { name: string; editable: boolean; onAdd: (lines: PricingLine[]) => void }

export function PricingCopilot({ r, update, notify, onEdit, draft }: { r: VariableRequest; update: Update; notify: Notify; onEdit: () => void; draft?: EditingDraft }) {
  const s = useStyles();
  const c = useCopilotStyles();
  const { requests } = useCrm();
  const value = requestValue(r);
  const cost = requestCost(r);
  const margin = requestMargin(r);
  const lines = useAi(suggestPriceLines, `lines:${r.id}`);
  const advice = useAi(adviseOnMargin, `margin:${r.id}:${value}:${cost}`);

  const editable = draft ? draft.editable : stageIndex(r.stage) <= stageIndex('Pricing & Quotation') && !r.quote.number;
  const all = r.pricing.proposals ?? [];
  const open = draft ? { name: draft.name } : all.find((x) => x.id === r.pricing.activeId && !x.archived);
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
      notify('Items not suggested', 'The survey photos could not be prepared for Varia. Try again.');
    }
  };

  const addChosen = () => {
    if (!chosen.length || !editable) return;
    const stamp = Date.now().toString(36);
    const fresh: PricingLine[] = chosen.map(({ item, qty }, i) => ({ id: `L${stamp}${i}`, cat: item.cat, code: item.code, name: item.name, desc: item.desc, unit: item.unit, qty, cost: item.cost, sell: item.sell }));
    const what = fresh.map((l) => `${l.code} × ${l.qty} ${l.unit}`).join(', ');
    if (draft) {
      draft.onAdd(fresh);
      notify('Items added', `Check the quantities and prices in ${draft.name}`);
      return;
    }
    if (open && 'id' in open) {
      const next = [...r.pricing.lines, ...fresh];
      update({ pricing: { ...r.pricing, lines: next, proposals: all.map((x) => (x.id === open.id ? { ...x, lines: next } : x)) } }, `Varia suggested ${fresh.length} item${fresh.length === 1 ? '' : 's'} from the site survey, added to ${open.name}: ${what}.`);
      notify('Items added', `Check the quantities and prices in ${open.name}`);
    } else {
      const no = all.reduce((n, p) => Math.max(n, p.no), 0) + 1;
      const p: Proposal = { id: `P${no}-${stamp}`, no, name: `Draft ${no}`, note: 'Suggested by Varia from the site survey', lines: fresh, createdOn: new Date().toISOString() };
      update({ pricing: { ...r.pricing, proposals: [...all, p], activeId: p.id, lines: fresh } }, `Draft ${no} created from Varia's suggested items: ${what}.`);
      notify('Draft created', 'Check the quantities and prices');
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

  const anyOpen = !!(lines.busy || lines.error || lines.data || advice.busy || advice.error || a);
  return (
    <section className={mergeClasses(s.wrap, anyOpen && s.card)} aria-label="Varia for pricing">
      {/* Compact Varia tools, tucked in the corner; their answers open below */}
      <div className={s.bar}>
        <span className={s.barLabel}>Varia</span>
        <AiButton className={s.small} busy={lines.busy} busyLabel="Reading the survey…" disabled={noFindings} title={noFindings ? 'Record the site survey findings first' : 'Suggest items from the survey findings and photos, using the item master'} onClick={suggest}>Suggested items</AiButton>
        <AiButton className={s.small} busy={advice.busy} busyLabel="Comparing…" disabled={!value} title={value ? `This quote is at ${pct(margin)} margin. Compare it with similar past jobs.` : 'Add price lines first'} onClick={checkMargin}>Check margin</AiButton>
      </div>
      {(lines.busy || lines.error || lines.data) && (
          <AiPanel
            label="Suggested items"
            title={lines.error ? 'Varia could not suggest items' : `${suggested.length} item${suggested.length === 1 ? '' : 's'} suggested from the survey`}
            note="AI-generated · check quantities and prices"
            busy={lines.busy}
            busyText="Varia is reading the survey and the item master…"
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
                    <span className={s.lineName}>{x.item.name} <span className={s.code}>{x.code}</span>{added && <span className={mergeClasses(c.tag, c.tagGood)} style={{ marginLeft: 8 }}>In the draft</span>}</span>
                    <span className={s.lineWhy}>{x.reason}</span>
                  </span>
                  <span className={s.amount}>{formatAED(x.qty * x.item.sell)}<span className={s.qty}>{x.qty} {x.item.unit} × {formatAED(x.item.sell)}</span></span>
                </span>
              );
            })}
            {suggested.length === 0 && <EmptyState size="sm" tone="ai" icon={PackageSearch} title="No items to suggest">Nothing in the findings matches the item master. Add sizes or quantities to the findings, or add the items yourself.</EmptyState>}
            {!!lines.data?.assumptions.length && (
              <div><span className={c.muted} style={{ fontWeight: 600 }}>Assumptions to check</span><ul className={s.list}>{lines.data.assumptions.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            )}
            {!!lines.data?.notCovered.length && (
              <div><span className={c.muted} style={{ fontWeight: 600 }}>Not in the item master</span><ul className={s.list}>{lines.data.notCovered.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            )}
            <span className={c.actions}>
              {editable
                ? suggested.length > 0 && suggested.every((x) => have.has(x.code))
                  ? <span className={c.muted}>All suggested items are in the draft.</span>
                  : <Button appearance="primary" size="small" disabled={!chosen.length} onClick={addChosen}>{open ? `Add ${chosen.length} item${chosen.length === 1 ? '' : 's'} to ${open.name}` : `Create a draft with ${chosen.length} item${chosen.length === 1 ? '' : 's'}`}</Button>
                : <span className={c.muted}>The quote is already generated, so these are for reference.</span>}
              {editable && chosen.length > 0 && <span className={c.muted}>{formatAED(chosenTotal)} before VAT</span>}
              <Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={suggest}>Suggest again</Button>
            </span>
          </AiPanel>
        )}
      {(advice.busy || advice.error || a) && (
          <AiPanel
            label="Margin guidance"
            title={advice.error ? 'Varia could not check the margin' : 'Compared with similar past jobs'}
            note="AI-generated · a guide, not a rule"
            busy={advice.busy}
            busyText="Varia is comparing with similar past jobs…"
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
                    <span className={s.mark} style={{ left: at(MARGIN_FLOOR), backgroundColor: ds.orange600 }} title="Margin floor" />
                    <span className={s.mark} style={{ left: at(margin), backgroundColor: NAVY }} title="This quote" />
                  </div>
                </div>
                <span className={s.legend}>
                  <span><span className={s.swatch} style={{ backgroundColor: NAVY }} />This quote {pct(margin)}</span>
                  <span><span className={s.swatch} style={{ backgroundColor: ds.purple200 }} />Similar jobs {pct(a.typicalLow)} to {pct(a.typicalHigh)}</span>
                  <span><span className={s.swatch} style={{ backgroundColor: ds.orange600 }} />Floor {pct(MARGIN_FLOOR)}</span>
                </span>
                {a.points.map((x, i) => <span key={i} className={c.row}><span className={c.rowText}>{x}</span></span>)}
                <span className={c.row}><span className={c.rowText}><span className={c.key}>Suggestion. </span>{a.suggestion}</span></span>
                <span className={c.actions}><Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={checkMargin}>Check again</Button></span>
              </>
            )}
          </AiPanel>
        )}
    </section>
  );
}
