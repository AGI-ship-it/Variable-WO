/** Dashboard: which contracts will run short of variation budget, from the quotes already out and the work being priced. */
import { Button, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { RotateCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAi, warnOnBudgets } from '../../lib/copilot';
import { formatAED, formatAEDCompact } from '../../lib/format';
import { budgetOutlook, type BudgetOutlook } from '../../lib/poInsights';
import { useCrm } from '../../state/CrmContext';
import { AiButton, AiPanel, useCopilotStyles } from './Copilot';

const NAVY = '#1B2433';
const AWAIT = '#E07A1F';
const PRICING = '#B9A8FB';
const SHORT_STRIPES = 'repeating-linear-gradient(135deg, #C4314B 0 5px, #EBA3AF 5px 10px)';

const useStyles = makeStyles({
  section: { backgroundColor: '#FAFAFA', borderRadius: '16px', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 },
  head: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  title: { fontSize: '13px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.08em', textTransform: 'uppercase' },
  sub: { fontSize: '13px', color: tokens.colorNeutralForeground3, flex: 1, minWidth: '160px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  item: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px 16px', borderRadius: '12px', backgroundColor: tokens.colorNeutralBackground1, border: '1px solid #ECECEC', minWidth: 0 },
  itemBad: { border: '1px solid #F1C4CB' },
  top: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  name: { flex: 1, minWidth: 0, fontSize: '14px', fontWeight: 600, color: tokens.colorNeutralForeground1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  line: { fontSize: '13px', lineHeight: '19px', color: tokens.colorNeutralForeground2 },
  stack: { display: 'flex', height: '10px', borderRadius: '999px', overflow: 'hidden', backgroundColor: '#E6E8EC' },
  seg: { display: 'block', height: '100%' },
  legend: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '12px', color: tokens.colorNeutralForeground3 },
  swatch: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '3px', marginRight: '5px', verticalAlign: '-1px' },
  advice: { display: 'flex', flexDirection: 'column', gap: '2px', padding: '8px 10px', borderRadius: '8px', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)', fontSize: '13px', lineHeight: '19px', color: '#242424' },
  adviceKey: { fontWeight: 600, color: '#3B2F86' },
});

const LEVEL = { short: 'Will run short', tight: 'Getting tight', ok: 'Enough budget' } as const;

function headline(o: BudgetOutlook): string {
  const n = o.awaitingPo.length;
  if (o.level === 'short') {
    return o.contract.varExists
      ? `Short by ${formatAED(o.shortBy)} if the ${n === 1 ? 'quote' : `${n} quotes`} waiting for a PO come${n === 1 ? 's' : ''} in. ${formatAED(o.available)} is left.`
      : `No variation job code yet. ${formatAED(o.awaitingTotal)} of quotes are waiting for a PO.`;
  }
  if (o.level === 'tight') return `${formatAED(o.available)} left. The work being priced (${formatAED(o.pricingTotal)}) would take it over.`;
  return `${formatAED(o.available)} left${o.awaitingTotal + o.pricingTotal > 0 ? `, with ${formatAED(o.awaitingTotal + o.pricingTotal)} of work on the way` : ''}.`;
}

export function BudgetWatch() {
  const s = useStyles();
  const c = useCopilotStyles();
  const { contracts, requests } = useCrm();
  const outlook = useMemo(() => budgetOutlook(contracts, requests), [contracts, requests]);
  const [showAll, setShowAll] = useState(false);
  const atRisk = outlook.filter((o) => o.level !== 'ok');
  const shown = showAll ? outlook : (atRisk.length ? atRisk : outlook.slice(0, 2));
  const ai = useAi(warnOnBudgets, 'budgets');
  const advice = new Map((ai.data?.contracts ?? []).map((x) => [x.code, x]));

  const askCopilot = () => ai.run({
    contracts: outlook.map((o) => ({
      code: o.contract.code, name: o.contract.name, end: o.contract.end, exists: o.contract.varExists, budget: o.contract.varBudget, used: o.contract.varUsed,
      awaitingPo: o.awaitingPo.slice(0, 20), inPricing: o.inPricing.slice(0, 20),
    })),
  });

  return (
    <section className={s.section} aria-label="Variation budget early warning">
      <div className={s.head}>
        <span className={s.title}>Budget early warning</span>
        <span className={s.sub}>· {atRisk.length ? `${atRisk.length} contract${atRisk.length === 1 ? '' : 's'} may run short of variation budget` : 'All variation budgets have room'}</span>
        {!ai.data && <AiButton busy={ai.busy} busyLabel="Looking ahead…" onClick={askCopilot}>Ask Copilot what to do</AiButton>}
      </div>

      {(ai.busy || ai.error || ai.data) && (
        <AiPanel
          label="Budget advice"
          title={ai.error ? 'Copilot could not review the budgets' : 'Copilot on the budgets'}
          note="AI-generated · amounts come from the records"
          busy={ai.busy}
          busyText="Copilot is looking at the quotes on the way…"
          error={ai.error}
          onRetry={askCopilot}
          onClose={ai.clear}
        >
          {ai.data && (
            <>
              <span className={c.row}><span className={c.rowText}>{ai.data.summary}</span></span>
              <span className={c.actions}><Button size="small" appearance="subtle" icon={<RotateCw size={13} />} onClick={askCopilot}>Ask again</Button></span>
            </>
          )}
        </AiPanel>
      )}

      <div className={s.grid}>
        {shown.map((o) => {
          const total = Math.max(o.contract.varBudget, o.contract.varUsed + o.awaitingTotal + o.pricingTotal, 1);
          const w = (n: number) => `${(n / total) * 100}%`;
          const inBudget = Math.min(o.awaitingTotal, o.available);
          const tip = advice.get(o.contract.code);
          return (
            <div key={o.contract.code} className={mergeClasses(s.item, o.level === 'short' && s.itemBad)}>
              <div className={s.top}>
                <span className={s.name} title={o.contract.name}>{o.contract.name}</span>
                <span className={mergeClasses(c.tag, o.level === 'short' ? c.tagBad : o.level === 'tight' ? c.tagWarn : c.tagGood)}>{LEVEL[o.level]}</span>
              </div>
              <span className={s.line}>{headline(o)}</span>
              <div className={s.stack} role="img" aria-label={`${formatAED(o.contract.varUsed)} used of ${formatAED(o.contract.varBudget)}; ${formatAED(o.awaitingTotal)} waiting for a PO; ${formatAED(o.pricingTotal)} being priced`}>
                <span className={s.seg} style={{ width: w(o.contract.varUsed), backgroundColor: NAVY }} />
                <span className={s.seg} style={{ width: w(inBudget), backgroundColor: AWAIT }} />
                <span className={s.seg} style={{ width: w(o.shortBy), backgroundImage: SHORT_STRIPES }} />
                <span className={s.seg} style={{ width: w(o.pricingTotal), backgroundColor: PRICING }} />
              </div>
              <div className={s.legend}>
                <span><span className={s.swatch} style={{ backgroundColor: NAVY }} />Used {formatAEDCompact(o.contract.varUsed)} of {formatAEDCompact(o.contract.varBudget)}</span>
                {o.awaitingTotal > 0 && <span><span className={s.swatch} style={{ backgroundColor: AWAIT }} />Waiting for a PO {formatAEDCompact(o.awaitingTotal)}</span>}
                {o.shortBy > 0 && <span><span className={s.swatch} style={{ backgroundImage: SHORT_STRIPES }} />Short {formatAEDCompact(o.shortBy)}</span>}
                {o.pricingTotal > 0 && <span><span className={s.swatch} style={{ backgroundColor: PRICING }} />Being priced {formatAEDCompact(o.pricingTotal)}</span>}
              </div>
              {tip && (
                <div className={s.advice}>
                  <span>{tip.why}</span>
                  <span><span className={s.adviceKey}>Copilot suggests: </span>{tip.action}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {outlook.length > shown.length || showAll ? (
        <Button appearance="subtle" style={{ alignSelf: 'flex-start' }} onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show only contracts at risk' : `Show all ${outlook.length} contracts`}</Button>
      ) : null}
    </section>
  );
}
