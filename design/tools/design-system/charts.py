"""Charts for the design system: Chart.js 4 + token-driven theme + declarative HTML.

Output:
  CSS       -> appended to the component CSS ("Charts" section, file charts.css)
  JS        -> src/charts/index.js (regenerated). Works in plain HTML, React, Vue, Angular, Svelte.
  examples  -> Patterns > Data visualization (stories + page)

Declarative use (any framework, or none):
  <div data-chart='{"kind":"line","labels":["Jan","Feb"],"series":[{"label":"Sales","data":[3,5]}]}'></div>
  import { mountCharts } from './charts'; mountCharts(document);
"""
import html
import json

CSS = r"""
/* ---------- Charts (data visualization) ---------- */
.PFX-viz{display:flex;flex-direction:column;gap:1rem;min-width:0;font-family:var(--font-body);color:var(--text)}
.PFX-viz[data-legend=right]{flex-direction:row;align-items:center;gap:2.5rem}
.PFX-viz[data-legend=left]{flex-direction:row-reverse;justify-content:flex-end;align-items:center;gap:2.5rem}
.PFX-viz[data-legend=bottom]>.PFX-viz__legend{order:2}
.PFX-viz__plot{position:relative;min-width:0;width:100%}
.PFX-viz[data-legend=right]>.PFX-viz__plot,.PFX-viz[data-legend=left]>.PFX-viz__plot{flex:1 1 auto}
.PFX-viz[data-round]>.PFX-viz__plot{flex:none;width:var(--_size,220px)}
.PFX-viz__plot canvas{display:block}
.PFX-viz__legend{display:flex;flex-direction:column;gap:.75rem;min-width:0}
.PFX-viz__legend-title{margin:0;font:600 var(--text-sm) var(--font-body);color:var(--text-muted)}
.PFX-viz__legend-list{display:grid;grid-template-columns:auto minmax(0,auto) auto auto;column-gap:.75rem;row-gap:.35rem;margin:0;padding:0;list-style:none}
.PFX-viz__legend-list>li{display:grid;grid-column:1/-1;grid-template-columns:subgrid}
.PFX-viz__item{display:grid;grid-column:1/-1;grid-template-columns:subgrid;align-items:center;padding:.3rem .25rem;margin:0 -.25rem;border:0;border-radius:var(--radius-sm);background:none;font:400 var(--text-sm) var(--font-body);color:var(--text);text-align:start;cursor:pointer}
.PFX-viz__item:hover{background:var(--surface-muted)}
.PFX-viz__item:focus-visible{outline:2px solid var(--focus-ring);outline-offset:1px}
.PFX-viz__dot{width:12px;height:12px;border-radius:50%;background:var(--_c);flex:none}
.PFX-viz__label{min-width:0;white-space:nowrap}
.PFX-viz__note{color:var(--text-muted)}
.PFX-viz__value{font-weight:600;font-variant-numeric:tabular-nums;text-align:end}
.PFX-viz__pct{font-variant-numeric:tabular-nums;text-align:end;color:var(--text-muted);min-width:3ch}
.PFX-viz__item.is-off{color:var(--text-muted)}
.PFX-viz__item.is-off .PFX-viz__dot{background:transparent;box-shadow:inset 0 0 0 2px var(--_c)}
.PFX-viz__item.is-off .PFX-viz__label{text-decoration:line-through}
/* inline legend (top of line/bar charts) */
.PFX-viz__legend--inline .PFX-viz__legend-list{display:flex;flex-wrap:wrap;gap:.25rem 1.25rem;padding-bottom:.75rem;border-bottom:1px dashed var(--border)}
.PFX-viz[data-legend=bottom] .PFX-viz__legend--inline .PFX-viz__legend-list{padding:.75rem 0 0;border-bottom:0;border-top:1px dashed var(--border)}
.PFX-viz__legend--inline .PFX-viz__legend-list>li,.PFX-viz__legend--inline .PFX-viz__item{display:inline-flex;gap:.5rem}
/* two-column legend */
.PFX-viz__legend--grid .PFX-viz__legend-list{grid-template-columns:repeat(2,auto minmax(0,auto));column-gap:.75rem}
.PFX-viz__legend--grid .PFX-viz__legend-list>li{grid-column:auto/span 2}
.PFX-viz__legend--grid .PFX-viz__legend-list>li:nth-child(2n){margin-inline-start:1.25rem}
/* cards */
.PFX-viz-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:1.25rem 1.5rem;min-width:0}
.PFX-viz-card__head{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;margin-bottom:1.25rem}
.PFX-viz-card__title{margin:0;font:600 var(--text-base) var(--font-heading);color:var(--text)}
.PFX-viz-card__sub{margin:.15rem 0 0;font-size:var(--text-sm);color:var(--text-muted)}
.PFX-viz-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:1rem}
/* KPI with sparkline */
.PFX-kpi{display:grid;gap:.35rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:1rem 1.25rem;min-width:0}
.PFX-kpi__label{font-size:var(--text-sm);color:var(--text-muted)}
.PFX-kpi__row{display:flex;align-items:baseline;gap:.5rem;flex-wrap:wrap}
.PFX-kpi__value{font:600 var(--text-2xl) var(--font-heading);font-variant-numeric:tabular-nums;color:var(--text)}
.PFX-kpi__delta{display:inline-flex;align-items:center;gap:.2rem;font:600 var(--text-xs) var(--font-body);padding:.1rem .45rem;border-radius:var(--radius-full)}
.PFX-kpi__delta--up{color:var(--success-700);background:var(--success-50)}
.PFX-kpi__delta--down{color:var(--error-700);background:var(--error-50)}
.PFX-kpi .PFX-viz{gap:0}
/* heatmap */
.PFX-heat{display:grid;grid-template-columns:auto repeat(var(--_cols),minmax(0,1fr));gap:3px;align-items:center;font-size:var(--text-xs);color:var(--text-muted)}
.PFX-heat__cell{aspect-ratio:1.6;border-radius:3px;background:color-mix(in srgb,var(--chart-1) calc(var(--_v) * 100%),var(--chart-track))}
.PFX-heat__x{text-align:center}.PFX-heat__y{padding-inline-end:.5rem;white-space:nowrap}
.PFX-heat__scale{display:flex;align-items:center;gap:.35rem;justify-content:flex-end;margin-top:.75rem;font-size:var(--text-xs);color:var(--text-muted)}
.PFX-heat__scale i{width:14px;height:10px;border-radius:2px;background:color-mix(in srgb,var(--chart-1) calc(var(--_v) * 100%),var(--chart-track))}
/* motion */
@keyframes PFX-viz-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes PFX-heat-in{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
.PFX-viz__legend-list>li{animation:PFX-viz-in .45s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(.25s + var(--_n,0) * 70ms)}
.PFX-heat__cell{animation:PFX-heat-in .4s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--_i,0) * 25ms)}
.PFX-kpi__value,.PFX-kpi__delta{animation:PFX-viz-in .5s cubic-bezier(.2,.7,.2,1) both}
.PFX-viz--static *,.PFX-viz--static{animation:none!important}
@media (prefers-reduced-motion:reduce){.PFX-viz *,.PFX-kpi *{animation:none!important}}
@media (max-width:640px){.PFX-viz[data-legend=right],.PFX-viz[data-legend=left]{flex-direction:column;align-items:flex-start}}
"""

JS = r"""// GENERATED by the design-system builder: charts on Chart.js 4, themed by the design tokens.
// Works anywhere: plain HTML (data-chart), React, Vue, Angular, Svelte (createChart).
import { Chart, registerables } from 'chart.js';

const P = 'PFX';
const SLOTS = 8;
const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- theme from CSS tokens ---------- */
const read = (el, name, fb = '') => (getComputedStyle(el).getPropertyValue(name) || '').trim() || fb;
export function chartTheme(el = document.documentElement) {
  return {
    palette: Array.from({ length: SLOTS }, (_, i) => read(el, `--chart-${i + 1}`, '#737373')),
    grid: read(el, '--chart-grid', '#f0f0f0'), axis: read(el, '--chart-axis', '#a3a3a3'),
    label: read(el, '--chart-label', '#525252'), track: read(el, '--chart-track', '#f5f5f5'),
    text: read(el, '--text', '#171717'), muted: read(el, '--text-muted', '#737373'), surface: read(el, '--surface', '#ffffff'),
    positive: read(el, '--chart-positive', '#16a34a'), negative: read(el, '--chart-negative', '#dc2626'),
    font: read(el, '--font-body', 'system-ui, sans-serif'),
  };
}

// 1..8 -> palette slot, "--token" -> CSS variable, anything else -> as given
function colorOf(t, c, i, el) {
  if (typeof c === 'number') return t.palette[(c - 1) % SLOTS];
  if (typeof c === 'string' && c.startsWith('--')) return read(el, c, t.palette[i % SLOTS]);
  return c || t.palette[i % SLOTS];
}
let probe;
function alpha(c, a) {
  probe = probe || document.createElement('canvas').getContext('2d');
  probe.fillStyle = '#000'; probe.fillStyle = c;
  const v = probe.fillStyle;
  if (v.startsWith('#')) { const n = parseInt(v.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  return v.replace(/rgba?\(([^)]+?)(?:,\s*[\d.]+)?\)/, `rgba($1,${a})`);
}
function fmt(v, cfg = {}) {
  if (v == null || Number.isNaN(v)) return '';
  const lang = document.documentElement.lang || undefined;
  const f = cfg.format || 'number';
  if (f === 'percent') return new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(v) + '%';
  if (f === 'currency') return new Intl.NumberFormat(lang, { style: 'currency', currency: cfg.currency || 'USD', maximumFractionDigits: 0 }).format(v);
  if (f === 'compact') return new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }).format(v);
  return new Intl.NumberFormat(lang).format(v) + (cfg.unit ? ' ' + cfg.unit : '');
}

/* ---------- centre label (doughnut, rings, gauge) ---------- */
const centre = {
  id: 'dsCentre',
  afterDraw(chart, _a, o) {
    if (!o || (!o.value && !o.label)) return;
    const arc = chart.getDatasetMeta(0).data[0];
    if (!arc) return;
    const { ctx } = chart;
    const y0 = o.gauge ? arc.y - 14 : arc.y;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let text = o.value;
    if (o.countTo != null && chart.$dsCfg) {
      const p = chart.$dsProgress ?? 1;
      const n = o.countTo * p;
      text = fmt(Number.isInteger(o.countTo) ? Math.round(n) : Math.round(n * 10) / 10, chart.$dsCfg);
    }
    if (text) { ctx.font = `600 ${o.size || 22}px ${o.font}`; ctx.fillStyle = o.color; ctx.fillText(text, arc.x, o.label ? y0 - 10 : y0); }
    if (o.label) { ctx.font = `500 13px ${o.font}`; ctx.fillStyle = o.muted; ctx.fillText(o.label, arc.x, o.value ? y0 + 13 : y0); }
    ctx.restore();
  },
};
Chart.register(...registerables, centre);

/* ---------- options ---------- */
function tooltip(t, cfg, rtl) {
  return {
    rtl, backgroundColor: '#171717', titleColor: '#ffffff', bodyColor: '#e5e5e5', padding: 10, cornerRadius: 8,
    boxPadding: 4, usePointStyle: true, caretSize: 5,
    titleFont: { family: t.font, size: 12, weight: '600' }, bodyFont: { family: t.font, size: 12 },
    callbacks: {
      label: (c) => {
        const raw = c.raw && typeof c.raw === 'object' ? (c.raw.y ?? c.raw.r ?? c.raw.v) : c.raw;
        return ` ${c.dataset.label && !['pie', 'doughnut', 'polarArea'].includes(c.chart.config.type) ? c.dataset.label : c.label}: ${fmt(raw, cfg)}`;
      },
    },
  };
}
function axis(t, cfg, valueAxis, extra = {}) {
  return {
    grid: { display: valueAxis, color: t.grid, drawTicks: false }, border: { display: false },
    ticks: { color: t.axis, padding: 8, font: { family: t.font, size: 12 }, ...(valueAxis ? { callback: (v) => fmt(v, cfg), maxTicksLimit: 6 } : {}) },
    beginAtZero: valueAxis, ...extra,
  };
}

const ROUND = ['doughnut', 'pie', 'rings', 'gauge', 'polar', 'radar'];

/* ---------- motion: entry animations per chart kind ---------- */
const EASE = 'easeOutQuart';
function motion(kind, cfg, animate) {
  if (!animate || reduceMotion || cfg.animate === false) return { animation: false };
  const progress = { onProgress: (a) => { a.chart.$dsProgress = a.currentStep / a.numSteps; }, onComplete: (a) => { if (a.chart.$dsProgress !== 1) { a.chart.$dsProgress = 1; requestAnimationFrame(() => a.chart.draw()); } } };
  const stagger = (step, perSet = 0) => (c) => (c.type === 'data' && c.mode === 'default' ? c.dataIndex * step + c.datasetIndex * perSet : 0);
  // points rise from the baseline, one after another (lines, areas, bars)
  const rise = { y: { from: (c) => (c.type === 'data' && c.mode === 'default' ? c.chart.chartArea?.bottom : undefined) } };
  switch (kind) {
    case 'line': case 'area':
      return { animation: { duration: 900, easing: EASE, delay: stagger(55, 140), ...progress }, animations: rise };
    case 'sparkline':
      return { animation: { duration: 700, easing: EASE, delay: stagger(35), ...progress }, animations: rise };
    case 'bar': case 'stacked-bar': case 'combo':
      return { animation: { duration: 750, easing: EASE, delay: stagger(70, 110), ...progress } };
    case 'horizontal-bar':
      return { animation: { duration: 750, easing: EASE, delay: stagger(70), ...progress } };
    case 'doughnut': case 'pie':
      return { animation: { animateRotate: true, animateScale: kind === 'pie', duration: 1000, easing: 'easeOutCubic', ...progress } };
    case 'polar':
      return { animation: { animateRotate: true, animateScale: true, duration: 1000, easing: 'easeOutCubic', ...progress } };
    case 'rings':
      return { animation: { animateRotate: true, duration: 1100, easing: 'easeOutCubic', delay: (c) => (c.type === 'data' && c.mode === 'default' ? (c.chart.data.datasets.length - 1 - c.datasetIndex) * 160 : 0), ...progress } };
    case 'gauge':
      return { animation: { animateRotate: true, duration: 1200, easing: 'easeOutCubic', ...progress } };
    case 'scatter': case 'bubble':
      return { animation: { duration: 600, easing: 'easeOutBack', delay: stagger(45, 120), ...progress }, animations: { radius: { from: 0, duration: 600, easing: 'easeOutBack' } } };
    case 'radar':
      return { animation: { duration: 900, easing: EASE, ...progress }, animations: { r: { from: 0 } } };
    default:
      return { animation: { duration: 600, easing: EASE, ...progress } };
  }
}

function build(el, cfg, t, animate = true) {
  const rtl = (el.closest('[dir]')?.getAttribute('dir') || document.documentElement.dir) === 'rtl';
  const kind = cfg.kind || 'line';
  const labels = cfg.labels || [];
  const series = cfg.series || [];
  const col = (s, i) => colorOf(t, s.color, i, el);
  const opts = {
    responsive: true, maintainAspectRatio: false, ...motion(cfg.kind || 'line', cfg, animate),
    layout: { padding: 4 }, interaction: { mode: 'index', intersect: false },
    plugins: { legend: { display: false }, tooltip: tooltip(t, cfg, rtl), dsCentre: false },
  };
  const cart = (indexValue = 'y') => {
    opts.scales = { x: axis(t, cfg, indexValue === 'x', { reverse: rtl && indexValue !== 'x', stacked: !!cfg.stacked }),
                    y: axis(t, cfg, indexValue === 'y', { stacked: !!cfg.stacked, position: rtl ? 'right' : 'left' }) };
    if (cfg.max != null) opts.scales[indexValue].max = cfg.max;
  };
  const centreOpts = (o) => ({ font: t.font, color: t.text, muted: t.muted, ...o });

  if (kind === 'line' || kind === 'area' || kind === 'sparkline') {
    const spark = kind === 'sparkline';
    const datasets = series.map((s, i) => {
      const c = col(s, i);
      return { label: s.label, data: s.data, borderColor: c, backgroundColor: kind === 'line' ? c : alpha(c, spark ? 0.12 : 0.18),
        fill: kind !== 'line' ? (cfg.stacked && i ? '-1' : 'origin') : false, tension: cfg.curve === false ? 0 : 0.4, borderWidth: 2,
        pointRadius: kind === 'line' ? 3 : 0, pointHoverRadius: spark ? 0 : 5, pointBackgroundColor: c, pointBorderWidth: 0, borderDash: s.dashed ? [5, 4] : undefined };
    });
    if (spark) {
      opts.scales = { x: { display: false, reverse: rtl }, y: { display: false, beginAtZero: false } };
      opts.plugins.tooltip = { enabled: false }; opts.layout.padding = 2;
    } else cart('y');
    return { type: 'line', data: { labels, datasets }, options: opts };
  }
  if (kind === 'bar' || kind === 'stacked-bar' || kind === 'horizontal-bar') {
    const horizontal = kind === 'horizontal-bar' || cfg.horizontal;
    if (kind === 'stacked-bar') cfg.stacked = true;
    const datasets = series.map((s, i) => ({ label: s.label, data: s.data,
      backgroundColor: s.colors ? s.colors.map((c, j) => colorOf(t, c, j, el)) : col(s, i),
      borderRadius: cfg.stacked ? 3 : 6, borderSkipped: cfg.stacked ? false : 'start', maxBarThickness: horizontal ? 20 : 32,
      categoryPercentage: 0.7, barPercentage: series.length > 1 && !cfg.stacked ? 0.85 : 0.7 }));
    if (horizontal) opts.indexAxis = 'y';
    cart(horizontal ? 'x' : 'y');
    if (horizontal) opts.scales.y.reverse = false;
    return { type: 'bar', data: { labels, datasets }, options: opts };
  }
  if (kind === 'combo') {
    const datasets = series.map((s, i) => {
      const c = col(s, i);
      return s.type === 'line'
        ? { type: 'line', label: s.label, data: s.data, borderColor: c, backgroundColor: c, tension: 0.4, borderWidth: 2, pointRadius: 3, pointBorderWidth: 0, yAxisID: s.axis === 'right' ? 'y1' : 'y', order: 0 }
        : { type: 'bar', label: s.label, data: s.data, backgroundColor: c, borderRadius: 6, borderSkipped: 'start', maxBarThickness: 28, yAxisID: s.axis === 'right' ? 'y1' : 'y', order: 1 };
    });
    cart('y');
    if (series.some((s) => s.axis === 'right')) opts.scales.y1 = axis(t, { ...cfg, format: cfg.rightFormat || cfg.format }, true, { position: rtl ? 'left' : 'right', grid: { display: false } });
    return { type: 'bar', data: { labels, datasets }, options: opts };
  }
  if (kind === 'doughnut' || kind === 'pie' || kind === 'polar') {
    const s = series[0] || { data: [] };
    const colors = labels.map((_, i) => colorOf(t, (s.colors || [])[i], i, el));
    opts.interaction = { mode: 'nearest', intersect: true };
    if (kind === 'polar') {
      opts.scales = { r: { grid: { color: t.grid }, angleLines: { color: t.grid }, ticks: { display: false }, pointLabels: { display: false } } };
      return { type: 'polarArea', data: { labels, datasets: [{ label: s.label, data: s.data, backgroundColor: colors.map((c) => alpha(c, 0.8)), borderColor: t.surface, borderWidth: 2 }] }, options: opts };
    }
    if (kind === 'doughnut') {
      opts.cutout = cfg.cutout || '72%';
      const total = s.data.reduce((a, b) => a + (+b || 0), 0);
      if (cfg.centre !== false) opts.plugins.dsCentre = centreOpts({ value: cfg.centre?.value ?? fmt(total, cfg), countTo: cfg.centre?.value == null ? total : null, label: cfg.centre?.label ?? 'Total' });
    }
    return { type: kind, data: { labels, datasets: [{ label: s.label, data: s.data, backgroundColor: colors, borderColor: t.surface, borderWidth: 2, hoverOffset: 4 }] }, options: opts };
  }
  if (kind === 'rings') {
    // one ring per item, outermost = last legend item (matches reading order inside-out)
    const items = cfg.items || [];
    opts.cutout = cfg.cutout || '42%';
    opts.interaction = { mode: 'nearest', intersect: true };
    opts.plugins.tooltip.callbacks = { label: (c) => (c.dataIndex ? '' : ` ${items[items.length - 1 - c.datasetIndex].label}: ${fmt(c.raw, cfg)} of ${fmt(items[items.length - 1 - c.datasetIndex].max, cfg)}`) };
    opts.plugins.tooltip.filter = (c) => c.dataIndex === 0;
    opts.plugins.dsCentre = centreOpts({ label: cfg.centre?.label || '', value: cfg.centre?.value || '', size: 18 });
    const datasets = [...items].reverse().map((it, k) => {
      const i = items.length - 1 - k;
      return { label: it.label, data: [it.value, Math.max(0, it.max - it.value)], backgroundColor: [colorOf(t, it.color, i, el), t.track],
        borderColor: t.surface, borderWidth: 3, borderRadius: 0, weight: 1 };
    });
    return { type: 'doughnut', data: { labels: ['Value', 'Remaining'], datasets }, options: opts };
  }
  if (kind === 'gauge') {
    const max = cfg.max ?? 100;
    const c = colorOf(t, cfg.color, 0, el);
    opts.circumference = 180; opts.rotation = -90; opts.cutout = '78%';
    opts.plugins.tooltip = { enabled: false };
    opts.plugins.dsCentre = centreOpts({ value: fmt(cfg.value, cfg), countTo: cfg.value, label: cfg.label || '', gauge: true, size: 24 });
    return { type: 'doughnut', data: { labels: ['Value', 'Remaining'], datasets: [{ data: [cfg.value, Math.max(0, max - cfg.value)], backgroundColor: [c, t.track], borderWidth: 0, borderRadius: 6 }] }, options: opts };
  }
  if (kind === 'radar') {
    opts.scales = { r: { grid: { color: t.grid }, angleLines: { color: t.grid }, ticks: { display: false, maxTicksLimit: 5 }, beginAtZero: true,
      pointLabels: { color: t.label, font: { family: t.font, size: 12 } } } };
    const datasets = series.map((s, i) => { const c = col(s, i); return { label: s.label, data: s.data, borderColor: c, backgroundColor: alpha(c, 0.15), borderWidth: 2, pointRadius: 2, pointBackgroundColor: c }; });
    return { type: 'radar', data: { labels, datasets }, options: opts };
  }
  if (kind === 'scatter' || kind === 'bubble') {
    opts.interaction = { mode: 'nearest', intersect: true };
    opts.scales = { x: axis(t, { format: cfg.xFormat }, true, { type: 'linear', reverse: rtl, title: cfg.xTitle ? { display: true, text: cfg.xTitle, color: t.axis } : undefined }),
                    y: axis(t, cfg, true, { title: cfg.yTitle ? { display: true, text: cfg.yTitle, color: t.axis } : undefined, position: rtl ? 'right' : 'left' }) };
    opts.scales.x.beginAtZero = false; opts.scales.y.beginAtZero = false;
    opts.plugins.tooltip.callbacks.label = (c) => ` ${c.dataset.label}: ${fmt(c.raw.x, { format: cfg.xFormat })}, ${fmt(c.raw.y, cfg)}`;
    const datasets = series.map((s, i) => { const c = col(s, i); return { label: s.label, data: s.data, backgroundColor: alpha(c, kind === 'bubble' ? 0.45 : 0.85), borderColor: c, borderWidth: kind === 'bubble' ? 1.5 : 0, pointRadius: 4, pointHoverRadius: 6 }; });
    return { type: kind, data: { datasets }, options: opts };
  }
  throw new Error(`Unknown chart kind: ${kind}`);
}

/* ---------- legend ---------- */
function legendItems(cfg, t, el) {
  const kind = cfg.kind || 'line';
  if (kind === 'rings') return (cfg.items || []).map((it, i) => ({ label: it.label, color: colorOf(t, it.color, i, el), note: it.note ?? `(${fmt(it.value, cfg)} of ${fmt(it.max, cfg)}${cfg.noteUnit ? ' ' + cfg.noteUnit : ''})`, ds: (cfg.items.length - 1 - i) }));
  if (['doughnut', 'pie', 'polar'].includes(kind)) {
    const s = (cfg.series || [])[0] || { data: [] };
    const total = s.data.reduce((a, b) => a + (+b || 0), 0) || 1;
    return (cfg.labels || []).map((l, i) => ({ label: l, color: colorOf(t, (s.colors || [])[i], i, el), value: fmt(s.data[i], cfg), pct: Math.round((s.data[i] / total) * 100) + '%', point: i }));
  }
  return (cfg.series || []).map((s, i) => ({ label: s.label, color: colorOf(t, s.color, i, el), ds: i }));
}
function renderLegend(host, chart, cfg, t, el) {
  const style = cfg.legend || (['doughnut', 'pie', 'polar', 'rings'].includes(cfg.kind) ? 'list' : 'inline');
  if (style === 'none') return;
  const showValues = style === 'values' || (cfg.values !== false && style !== 'inline' && ['doughnut', 'pie', 'polar'].includes(cfg.kind) && cfg.values);
  const box = document.createElement('div');
  box.className = `${P}-viz__legend ${P}-viz__legend--${style === 'values' ? 'list' : style}`;
  if (cfg.legendTitle) { const h = document.createElement('p'); h.className = `${P}-viz__legend-title`; h.textContent = cfg.legendTitle; box.append(h); }
  const ul = document.createElement('ul');
  ul.className = `${P}-viz__legend-list`;
  for (const it of legendItems(cfg, t, el)) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.className = `${P}-viz__item`; b.style.setProperty('--_c', it.color); b.setAttribute('aria-pressed', 'true');
    b.innerHTML = `<span class="${P}-viz__dot" aria-hidden="true"></span><span class="${P}-viz__label"></span>` +
      (showValues ? `<span class="${P}-viz__value"></span><span class="${P}-viz__pct"></span>` : '');
    b.querySelector(`.${P}-viz__label`).textContent = it.label;
    if (it.note) { const n = document.createElement('span'); n.className = `${P}-viz__note`; n.textContent = ' ' + it.note; b.querySelector(`.${P}-viz__label`).append(n); }
    if (showValues) { b.querySelector(`.${P}-viz__value`).textContent = it.value; b.querySelector(`.${P}-viz__pct`).textContent = it.pct; }
    b.addEventListener('click', () => {
      if (it.point != null) chart.toggleDataVisibility(it.point);
      else chart.setDatasetVisibility(it.ds, !chart.isDatasetVisible(it.ds));
      const on = it.point != null ? chart.getDataVisibility(it.point) : chart.isDatasetVisible(it.ds);
      b.classList.toggle('is-off', !on); b.setAttribute('aria-pressed', String(on));
      chart.update();
    });
    li.style.setProperty('--_n', ul.children.length); li.append(b); ul.append(li);
  }
  box.append(ul);
  host.append(box);
}

/* ---------- accessible data table ---------- */
function dataTable(cfg) {
  const tb = document.createElement('table');
  tb.className = 'sr-only';
  const cap = document.createElement('caption'); cap.textContent = cfg.title || 'Chart data'; tb.append(cap);
  const row = (cells, th) => { const tr = document.createElement('tr'); cells.forEach((c) => { const d = document.createElement(th ? 'th' : 'td'); d.textContent = c; tr.append(d); }); tb.append(tr); };
  const kind = cfg.kind;
  if (kind === 'rings') (cfg.items || []).forEach((it) => row([it.label, `${fmt(it.value, cfg)} of ${fmt(it.max, cfg)}`]));
  else if (kind === 'gauge') row([cfg.label || 'Value', fmt(cfg.value, cfg)]);
  else if (kind === 'scatter' || kind === 'bubble') (cfg.series || []).forEach((s) => s.data.forEach((p) => row([s.label, fmt(p.x), fmt(p.y, cfg)])));
  else {
    row(['', ...(cfg.series || []).map((s) => s.label || 'Value')], true);
    (cfg.labels || []).forEach((l, i) => row([l, ...(cfg.series || []).map((s) => fmt(s.data[i], cfg))]));
  }
  return tb;
}

/* ---------- heatmap (CSS grid, no canvas) ---------- */
function heatmap(el, cfg) {
  const rows = cfg.rows || [], cols = cfg.labels || [], data = cfg.data || [];
  const max = Math.max(...data.flat(), 1);
  const g = document.createElement('div');
  g.className = `${P}-heat`; g.style.setProperty('--_cols', cols.length); g.setAttribute('role', 'table'); g.setAttribute('aria-label', cfg.title || 'Heatmap');
  g.append(Object.assign(document.createElement('span'), { ariaHidden: 'true' }));
  cols.forEach((c) => { const s = document.createElement('span'); s.className = `${P}-heat__x`; s.textContent = c; s.setAttribute('role', 'columnheader'); g.append(s); });
  rows.forEach((r, i) => {
    const y = document.createElement('span'); y.className = `${P}-heat__y`; y.textContent = r; y.setAttribute('role', 'rowheader'); g.append(y);
    cols.forEach((c, j) => {
      const v = (data[i] || [])[j] ?? 0;
      const d = document.createElement('span'); d.className = `${P}-heat__cell`; d.style.setProperty('--_v', (0.08 + 0.92 * (v / max)).toFixed(3)); d.style.setProperty('--_i', i + j);
      d.title = `${r}, ${c}: ${fmt(v, cfg)}`; d.setAttribute('role', 'cell'); d.setAttribute('aria-label', d.title); g.append(d);
    });
  });
  el.append(g);
  const sc = document.createElement('div'); sc.className = `${P}-heat__scale`; sc.setAttribute('aria-hidden', 'true');
  sc.innerHTML = 'Less' + [0.1, 0.3, 0.55, 0.8, 1].map((v) => `<i style="--_v:${v}"></i>`).join('') + 'More';
  el.append(sc);
}

/* ---------- public API ---------- */
/** Render a chart into `el` from a declarative config. Returns the Chart.js instance (null for heatmaps). */
export function createChart(el, cfg = JSON.parse(el.dataset.chart || '{}'), { animate = true } = {}) {
  destroyChart(el);
  el.__dsPending?.disconnect(); el.__dsPending = null;
  el.replaceChildren();
  el.classList.add(`${P}-viz`);
  el.dataset.chartReady = '';
  const t = chartTheme(el);
  el.classList.toggle(`${P}-viz--static`, !animate);
  if (cfg.kind === 'heatmap') { heatmap(el, cfg); return null; }
  const round = ROUND.includes(cfg.kind || 'line') && cfg.kind !== 'radar';
  const legendPos = cfg.legendPosition || (round ? 'right' : 'top');
  el.dataset.legend = legendPos;
  if (round) { el.dataset.round = ''; el.style.setProperty('--_size', (cfg.size || (cfg.kind === 'gauge' ? 240 : 220)) + 'px'); } else delete el.dataset.round;
  const plot = document.createElement('div');
  plot.className = `${P}-viz__plot`;
  const h = cfg.height || (cfg.kind === 'sparkline' ? 44 : cfg.kind === 'gauge' ? (cfg.size || 240) / 2 + 16 : round ? cfg.size || 220 : cfg.kind === 'radar' ? 300 : 280);
  plot.style.height = h + 'px';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', cfg.title || cfg.ariaLabel || 'Chart');
  plot.append(canvas);
  el.append(plot);
  const chart = new Chart(canvas, build(el, cfg, t, animate));
  chart.$dsCfg = cfg;
  if (cfg.kind !== 'sparkline' && cfg.kind !== 'gauge') {
    renderLegend(el, chart, cfg, t, el);
    const lg = el.querySelector(`.${P}-viz__legend`);
    if (lg && legendPos === 'top') el.prepend(lg);
    el.append(dataTable(cfg));
  }
  el.__dsChart = chart;
  return chart;
}
export function destroyChart(el) { el.__dsChart?.destroy(); el.__dsChart = null; }
/** Render every [data-chart] inside root that is not rendered yet. Pass { force: true } to re-render (e.g. after a theme change). */
let seen;
function whenVisible(el, fn) {
  if (typeof IntersectionObserver !== 'function') return fn();
  seen = seen || new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { seen.unobserve(e.target); const f = e.target.__dsStart; e.target.__dsStart = null; f?.(); }
  }), { threshold: 0.25 });
  el.__dsStart = fn;
  seen.observe(el);
}
export function mountCharts(root = document, { force = false } = {}) {
  root.querySelectorAll(force ? '[data-chart]' : '[data-chart]:not([data-chart-ready]):not([data-chart-waiting])').forEach((el) => {
    const run = (animate) => { try { delete el.dataset.chartWaiting; createChart(el, undefined, { animate }); } catch (e) { console.error('[charts]', e); } };
    if (force && el.dataset.chartReady !== undefined) return run(false); // re-theme: no replay
    el.dataset.chartWaiting = '';
    whenVisible(el, () => run(true)); // animate when it scrolls into view
  });
}
/** Keep charts in sync: mounts new ones and re-themes when data-theme / dir changes. Call once at app start. */
export function autoMountCharts(root = document.documentElement) {
  mountCharts(document);
  let t, retheme = false;
  new MutationObserver((muts) => {
    retheme = retheme || muts.some((m) => m.type === 'attributes');
    clearTimeout(t);
    t = setTimeout(() => { const f = retheme; retheme = false; mountCharts(document, { force: f }); }, 50);
  }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-theme', 'dir'] });
}
export { Chart };
"""


def attr(cfg):
    return html.escape(json.dumps(cfg, separators=(",", ":")), quote=True)


def chart(cfg):
    return f'<div data-chart="{attr(cfg)}"></div>'


def card(title, sub, body, wide=False):
    span = ' style="grid-column:1/-1"' if wide else ""
    return (f'<section class="PFX-viz-card"{span}><header class="PFX-viz-card__head"><div>'
            f'<h3 class="PFX-viz-card__title">{html.escape(title)}</h3>' + (f'<p class="PFX-viz-card__sub">{html.escape(sub)}</p>' if sub else "")
            + f"</div></header>{body}</section>")


MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]
MONTHS12 = MONTHS + ["Sep", "Oct", "Nov", "Dec"]


def kpi(label, value, delta, up, data, color):
    arrow = "arrow-up-right" if up else "arrow-down-right"
    return (f'<div class="PFX-kpi"><span class="PFX-kpi__label">{label}</span><div class="PFX-kpi__row"><span class="PFX-kpi__value">{value}</span>'
            f'<span class="PFX-kpi__delta PFX-kpi__delta--{"up" if up else "down"}"><i data-lucide="{arrow}" class="PFX-icon" style="width:14px;height:14px" aria-hidden="true"></i>{delta}</span></div>'
            + chart({"kind": "sparkline", "title": f"{label} trend", "labels": MONTHS12, "series": [{"label": label, "data": data, "color": color}]}) + "</div>")


def examples():
    """(section, title, html) for Patterns > Data visualization."""
    E = []
    add = lambda sec, t, h: E.append((sec, t, h))
    # Trends
    add("Trends", "Line chart", card("Environments", "Active instances per month", chart({
        "kind": "line", "title": "Active instances per month", "labels": MONTHS,
        "series": [{"label": "Production", "data": [65, 59, 80, 81, 56, 55, 40, 60], "color": 6},
                   {"label": "POC", "data": [28, 48, 40, 19, 86, 27, 90, 40], "color": 3},
                   {"label": "Sandbox", "data": [28, 28, 40, 59, 86, 87, 30, 80], "color": 4}]})))
    add("Trends", "Area chart", card("Calls handled", "Inbound and outbound, stacked", chart({
        "kind": "area", "stacked": True, "format": "compact", "title": "Calls handled per month", "labels": MONTHS12,
        "series": [{"label": "Inbound", "data": [1200, 1350, 1280, 1500, 1720, 1650, 1800, 1950, 1880, 2100, 2250, 2400], "color": 1},
                   {"label": "Outbound", "data": [600, 640, 700, 680, 760, 820, 800, 900, 950, 980, 1050, 1100], "color": 2}]})))
    add("Trends", "KPI cards with sparklines", '<div style="grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem">'
        + kpi("Revenue", "$48.2k", "12%", True, [20, 24, 22, 28, 30, 29, 34, 38, 36, 41, 44, 48], 1)
        + kpi("Active users", "3,415", "8%", True, [12, 14, 13, 17, 16, 18, 21, 22, 24, 23, 27, 30], 2)
        + kpi("Churn", "2.4%", "0.6%", False, [3.1, 3.0, 3.3, 2.9, 2.8, 3.0, 2.7, 2.6, 2.8, 2.5, 2.6, 2.4], 4)
        + kpi("Avg. handle time", "4m 12s", "5%", False, [5, 4.8, 4.9, 4.7, 4.6, 4.7, 4.5, 4.4, 4.5, 4.3, 4.2, 4.2], 3) + "</div>")
    # Comparison
    add("Comparison", "Bar chart", card("Tickets by channel", "This quarter vs last quarter", chart({
        "kind": "bar", "title": "Tickets by channel", "labels": ["Email", "Phone", "Chat", "Social", "Web form"],
        "series": [{"label": "Last quarter", "data": [420, 380, 290, 120, 160], "color": 5}, {"label": "This quarter", "data": [480, 350, 410, 140, 190], "color": 1}]})))
    add("Comparison", "Stacked bar chart", card("Tasks by status", "Per team", chart({
        "kind": "stacked-bar", "title": "Tasks by status per team", "labels": ["Sales", "Support", "Billing", "Onboarding", "Ops"],
        "series": [{"label": "Done", "data": [40, 55, 30, 22, 35], "color": "--chart-positive"},
                   {"label": "In progress", "data": [18, 22, 12, 15, 10], "color": 3},
                   {"label": "Blocked", "data": [4, 6, 3, 8, 2], "color": "--chart-negative"}]})))
    add("Comparison", "Horizontal bar chart", card("Top agents", "Resolved tickets this month", chart({
        "kind": "horizontal-bar", "title": "Resolved tickets per agent", "legend": "none", "height": 240,
        "labels": ["Sara M.", "Omar K.", "Lina H.", "Rahul P.", "Nadia A.", "Chen W."],
        "series": [{"label": "Resolved", "data": [182, 164, 151, 133, 120, 98], "color": 1}]})))
    add("Comparison", "Bar and line (combo)", card("Orders and conversion", "Bars: orders. Line: conversion rate (right axis)", chart({
        "kind": "combo", "title": "Orders and conversion rate per month", "labels": MONTHS, "rightFormat": "percent",
        "series": [{"label": "Orders", "type": "bar", "data": [320, 410, 380, 450, 520, 490, 560, 610], "color": 1},
                   {"label": "Conversion", "type": "line", "axis": "right", "data": [2.1, 2.4, 2.2, 2.8, 3.1, 2.9, 3.4, 3.6], "color": 3}]})))
    # Part to whole
    add("Part to whole", "Doughnut with values", card("Contacts", "Reachability", chart({
        "kind": "doughnut", "title": "Contacts by reachability", "legend": "values", "legendTitle": "Type", "values": True,
        "labels": ["Unreachable", "Reachable"], "centre": {"label": "Contacts"},
        "series": [{"label": "Contacts", "data": [3415, 812], "colors": [4, 6]}]})))
    add("Part to whole", "Pie chart", card("Campaigns", "By status", chart({
        "kind": "pie", "title": "Campaigns by status", "legend": "grid", "legendTitle": "Total 60", "legendPosition": "left",
        "labels": ["Completed", "Scheduled", "Stopped", "Cancelled", "Failed", "In progress"],
        "series": [{"label": "Campaigns", "data": [22, 8, 5, 10, 7, 8], "colors": [6, 5, 8, 4, "--error-500", 3]}]})))
    add("Part to whole", "Pie with values", card("Subscriptions", "By state", chart({
        "kind": "pie", "title": "Subscriptions by state", "legend": "values", "legendTitle": "Type", "values": True,
        "labels": ["Active", "Cancelled", "Hold"], "series": [{"label": "Subscriptions", "data": [43, 15, 6], "colors": [1, 4, 3]}]})))
    add("Part to whole", "Concentric rings (progress)", card("Licenses", "Assigned of purchased, per plan", chart({
        "kind": "rings", "title": "Licenses assigned per plan", "legendTitle": "Plans", "legendPosition": "left", "noteUnit": "assigned",
        "centre": {"label": "Licenses"},
        "items": [{"label": "Contact Center", "value": 20, "max": 30, "color": 3}, {"label": "Phone System", "value": 25, "max": 35, "color": 1},
                  {"label": "View 360", "value": 30, "max": 40, "color": 2}]})))
    add("Part to whole", "Gauge", card("Service level", "Answered within 20 seconds (target 80%)", chart({
        "kind": "gauge", "title": "Service level 87 percent", "value": 87, "max": 100, "format": "percent", "label": "of calls", "color": 2})))
    # Distribution and relationship
    add("Distribution and relationship", "Scatter plot", card("Handle time vs satisfaction", "Each dot is an agent", chart({
        "kind": "scatter", "title": "Handle time versus satisfaction", "xTitle": "Avg. handle time (min)", "yTitle": "CSAT", "format": "percent",
        "series": [{"label": "Team A", "color": 1, "data": [{"x": 3.2, "y": 92}, {"x": 4.1, "y": 88}, {"x": 5.0, "y": 81}, {"x": 3.8, "y": 90}, {"x": 6.2, "y": 74}, {"x": 4.6, "y": 85}]},
                   {"label": "Team B", "color": 2, "data": [{"x": 2.9, "y": 86}, {"x": 3.5, "y": 84}, {"x": 4.4, "y": 79}, {"x": 5.6, "y": 77}, {"x": 3.1, "y": 89}, {"x": 5.1, "y": 72}]}]})))
    add("Distribution and relationship", "Bubble chart", card("Accounts", "Revenue (x), growth (y), seats (size)", chart({
        "kind": "bubble", "title": "Accounts by revenue, growth and seats", "xFormat": "compact", "format": "percent",
        "series": [{"label": "Enterprise", "color": 1, "data": [{"x": 120000, "y": 18, "r": 18}, {"x": 90000, "y": 9, "r": 14}, {"x": 150000, "y": 24, "r": 22}]},
                   {"label": "Mid-market", "color": 3, "data": [{"x": 40000, "y": 30, "r": 10}, {"x": 55000, "y": 12, "r": 8}, {"x": 30000, "y": 21, "r": 7}]}]})))
    add("Distribution and relationship", "Radar chart", card("Product scores", "Compared on five qualities", chart({
        "kind": "radar", "title": "Product scores", "labels": ["Speed", "Reliability", "Ease of use", "Support", "Value"],
        "series": [{"label": "Current", "data": [82, 90, 70, 76, 68], "color": 1}, {"label": "Target", "data": [90, 95, 85, 85, 80], "color": 2}]})))
    add("Distribution and relationship", "Polar area chart", card("Requests by region", "", chart({
        "kind": "polar", "title": "Requests by region", "legend": "values", "values": True,
        "labels": ["Dubai", "Abu Dhabi", "Sharjah", "Riyadh", "Cairo"], "series": [{"label": "Requests", "data": [420, 310, 180, 260, 140]}]})))
    add("Distribution and relationship", "Heatmap", card("Call volume", "By weekday and hour", chart({
        "kind": "heatmap", "title": "Call volume by weekday and hour", "labels": ["8", "9", "10", "11", "12", "13", "14", "15", "16", "17"],
        "rows": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        "data": [[12, 30, 44, 50, 38, 34, 46, 40, 28, 14], [10, 28, 40, 48, 36, 30, 42, 38, 26, 12], [14, 32, 46, 52, 40, 36, 48, 44, 30, 16],
                 [11, 26, 38, 45, 35, 31, 40, 36, 25, 11], [9, 22, 30, 36, 28, 22, 26, 20, 14, 8], [4, 8, 12, 14, 10, 8, 6, 5, 4, 3], [2, 4, 6, 8, 6, 5, 4, 3, 2, 2]]}), wide=True))
    return E


CHOOSER = [
    ("Change over time", "Line, area, sparkline", "Revenue per month, calls per day"),
    ("Compare categories", "Bar, horizontal bar, combo", "Tickets per channel, top agents"),
    ("Composition", "Stacked bar, doughnut, pie", "Tasks by status, contacts by type"),
    ("Progress to a target", "Concentric rings, gauge, meter", "Licenses assigned, service level"),
    ("Relationship", "Scatter, bubble", "Handle time vs satisfaction"),
    ("Profile across qualities", "Radar", "Product scores vs target"),
    ("Patterns by two dimensions", "Heatmap", "Volume by weekday and hour"),
]
