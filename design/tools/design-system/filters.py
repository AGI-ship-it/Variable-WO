"""Filters pattern for list and table screens (framework-free).

Output:
  CSS  -> component CSS section "Filters" (filters.css)
  JS   -> src/filters/index.js  (createFilterList, useTableFilters-style store)   [regenerated]
  DEMO -> src/filters/demo.js   (sample "Service requests" screen)               [regenerated]
  page -> Patterns > Filters (live example, behaviour, logic, accessibility, prompt)

Behaviour: toolbar (title, Sort / Filter / Search, actions), two-level filter menu in one panel
(facets -> options, date presets + custom range calendar), sentence chips (Field | is any of | values | x),
status tabs, empty state, pagination ("1-10 of 42 items - filtered from 120").
"""

CSS = r"""
/* ---------- Filters (list and table screens) ---------- */
.PFX-fl{display:grid;gap:.75rem;font-family:var(--font-body);color:var(--text);min-width:0}
.PFX-fl-bar{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .75rem}
.PFX-fl-title{margin:0;font:600 var(--text-lg) var(--font-heading);margin-inline-end:.25rem}
.PFX-fl-tools{display:flex;align-items:center;gap:.35rem}
.PFX-fl-actions{display:flex;gap:.5rem;margin-inline-start:auto}
.PFX-fl-ib{position:relative;display:inline-grid;place-items:center;width:36px;height:36px;border:1px solid transparent;border-radius:50%;background:none;color:var(--text);cursor:pointer}
.PFX-fl-ib:hover{background:var(--surface-muted)}
.PFX-fl-ib:focus-visible,.PFX-fl-mi:focus-visible,.PFX-fl-chip button:focus-visible,.PFX-fl-tab:focus-visible,.PFX-fl-pag button:focus-visible{outline:2px solid var(--focus-ring);outline-offset:2px}
.PFX-fl-ib[aria-expanded=true]{background:var(--surface-muted)}
.PFX-fl-ib.is-active{background:color-mix(in srgb,var(--color-primary) 12%,var(--surface));color:var(--primary-700)}
.PFX-fl-flip svg{transform:scaleX(-1)}
.PFX-fl-badge{position:absolute;top:-2px;inset-inline-end:-2px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--color-primary);color:var(--color-on-primary);font:700 11px/18px var(--font-body);text-align:center}
.PFX-fl-search{display:flex;align-items:center;gap:.35rem;width:36px;height:36px;border:1px solid transparent;border-radius:999px;overflow:hidden;transition:width .2s ease,border-color .2s}
.PFX-fl-search.is-open{width:260px;border-color:var(--control-border);background:var(--surface);padding-inline-start:.6rem}
.PFX-fl-search input::-webkit-search-cancel-button{display:none}
.PFX-fl-search input{flex:1;min-width:0;border:0;background:none;font:400 16px var(--font-body);color:var(--text);outline:0}
.PFX-fl-search:not(.is-open) input,.PFX-fl-search:not(.is-open) .PFX-fl-x{display:none}
.PFX-fl-search.is-open .PFX-fl-sicon{display:none}
.PFX-fl-x{display:inline-grid;place-items:center;width:30px;height:30px;border:0;border-radius:50%;background:none;color:var(--text-muted);cursor:pointer;flex:none}
.PFX-fl-search:focus-within{box-shadow:0 0 0 3px var(--focus-ring)}
/* menus */
.PFX-fl-menu{position:absolute;z-index:40;min-width:250px;max-width:min(320px,92vw);max-height:min(480px,70vh);overflow:auto;padding:.35rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg)}
.PFX-fl-menu[hidden]{display:none}
.PFX-fl-mh{margin:0;padding:.5rem .6rem .35rem;font:700 var(--text-xs) var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted)}
.PFX-fl-mi{display:flex;align-items:center;gap:.6rem;width:100%;min-height:36px;padding:.4rem .6rem;border:0;border-radius:var(--radius-md);background:none;font:400 var(--text-sm) var(--font-body);color:var(--text);text-align:start;cursor:pointer}
.PFX-fl-mi:hover,.PFX-fl-mi:focus{background:var(--surface-muted);outline:0}
.PFX-fl-mi .PFX-fl-grow{flex:1}
.PFX-fl-count{min-width:20px;padding:0 6px;border-radius:999px;background:var(--primary-100);color:var(--primary-800);font:700 11px/20px var(--font-body);text-align:center}
.PFX-fl-sep{height:1px;margin:.35rem .25rem;background:var(--border)}
.PFX-fl-sub{display:flex;align-items:center;justify-content:space-between;padding:.35rem .6rem .25rem;font:600 var(--text-sm) var(--font-body)}
.PFX-fl-link{border:0;background:none;padding:.2rem .25rem;font:600 var(--text-xs) var(--font-body);color:var(--primary-700);cursor:pointer;border-radius:4px}
.PFX-fl-link:hover{text-decoration:underline}
.PFX-fl-cb{display:inline-grid;place-items:center;width:18px;height:18px;flex:none;border:1.5px solid var(--control-border);border-radius:5px;background:var(--surface);color:transparent}
.PFX-fl-mi[aria-checked=true] .PFX-fl-cb{background:var(--color-primary);border-color:var(--color-primary);color:var(--color-on-primary)}
.PFX-fl-tick{width:16px;flex:none;color:var(--primary-700);visibility:hidden}.PFX-fl-mi[aria-checked=true] .PFX-fl-tick{visibility:visible}
/* custom range */
.PFX-fl-range{padding:.35rem .5rem .5rem}
.PFX-fl-rh{margin:.15rem 0 .5rem;font:600 var(--text-sm) var(--font-body)}
.PFX-fl-ends{display:grid;grid-template-columns:1fr 1fr;gap:.4rem;margin-bottom:.5rem}
.PFX-fl-end{display:grid;gap:.1rem;padding:.4rem .55rem;border:1px solid var(--border);border-radius:var(--radius-md);background:var(--surface);text-align:start;font:400 var(--text-sm) var(--font-body);color:var(--text);cursor:pointer}
.PFX-fl-end small{font-size:var(--text-xs);color:var(--text-muted)}.PFX-fl-end.is-picking{border-color:var(--color-primary);box-shadow:0 0 0 2px var(--focus-ring)}
.PFX-fl-cal{display:grid;gap:.25rem}
.PFX-fl-calh{display:flex;align-items:center;justify-content:space-between;font:600 var(--text-sm) var(--font-body)}
.PFX-fl-calh button{width:30px;height:30px;border:0;border-radius:50%;background:none;color:var(--text);cursor:pointer}
.PFX-fl-calh button:hover{background:var(--surface-muted)}
.PFX-fl-days{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;font-size:var(--text-xs);text-align:center}
.PFX-fl-days span{padding:.25rem 0;color:var(--text-muted)}
.PFX-fl-day{height:32px;border:0;border-radius:var(--radius-sm);background:none;font:500 var(--text-xs) var(--font-body);color:var(--text);cursor:pointer}
.PFX-fl-day:hover{background:var(--surface-muted)}.PFX-fl-day.is-in{background:var(--primary-50);border-radius:0}
.PFX-fl-day.is-end{background:var(--color-primary);color:var(--color-on-primary);border-radius:var(--radius-sm)}
.PFX-fl-day.is-today{box-shadow:inset 0 0 0 1px var(--primary-400)}
.PFX-fl-racts{display:flex;justify-content:flex-end;gap:.4rem;margin-top:.5rem}
/* chips */
.PFX-fl-chips{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
.PFX-fl-chips[hidden]{display:none}
.PFX-fl-chip{position:relative;display:inline-flex;align-items:stretch;border:1px solid var(--border);border-radius:999px;background:var(--surface);font-size:var(--text-sm);overflow:visible}
.PFX-fl-chip>*{display:inline-flex;align-items:center;padding:0 .65rem;min-height:32px}
.PFX-fl-chip>*+*{border-inline-start:1px solid var(--border)}
.PFX-fl-chip b{font-weight:600}
.PFX-fl-chip button{border:0;background:none;font:inherit;color:inherit;cursor:pointer}
.PFX-fl-chip button:hover{background:var(--surface-muted)}
.PFX-fl-chip .PFX-fl-vals{color:var(--primary-700);font-weight:500;gap:.3rem}
.PFX-fl-vals span:first-child{max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.PFX-fl-chip .PFX-fl-rm{padding:0 .5rem;border-radius:0 999px 999px 0}[dir=rtl] .PFX-fl-chip .PFX-fl-rm{border-radius:999px 0 0 999px}
.PFX-fl-chip .PFX-fl-op{color:var(--text-muted)}
/* status tabs */
.PFX-fl-tabs{display:flex;flex-wrap:wrap;gap:.5rem}
.PFX-fl-tab{display:inline-flex;align-items:center;gap:.45rem;min-height:36px;padding:0 .85rem;border:1px dashed var(--control-border);border-radius:999px;background:none;font:500 var(--text-sm) var(--font-body);color:var(--text);cursor:pointer}
.PFX-fl-tab[aria-selected=true]{border-style:solid;border-color:var(--border);background:var(--surface);box-shadow:var(--shadow-sm)}
.PFX-fl-tab[aria-selected=true] svg{color:var(--color-primary)}
.PFX-fl-tab em{font-style:normal;color:var(--text-muted);font-variant-numeric:tabular-nums}
/* table + empty + pagination */
.PFX-fl-body{border:1px solid var(--border);border-radius:var(--radius-lg);overflow:auto;background:var(--surface)}
.PFX-fl-body .PFX-table{margin:0}
.PFX-fl-th{display:inline-flex;align-items:center;gap:.3rem;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}
.PFX-fl-empty{display:grid;justify-items:center;gap:.5rem;padding:3rem 1.5rem;text-align:center}
.PFX-fl-empty h4{margin:.5rem 0 0;font:600 var(--text-base) var(--font-heading)}
.PFX-fl-empty p{margin:0;color:var(--text-muted);font-size:var(--text-sm)}
.PFX-fl-empty div{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:.5rem}
.PFX-fl-pag{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;font-size:var(--text-sm);color:var(--text-muted)}
.PFX-fl-pag div{display:flex;gap:.25rem}
.PFX-fl-pag button{min-width:36px;height:36px;padding:0 .5rem;border:1px solid var(--border);border-radius:var(--radius-md);background:var(--surface);font:500 var(--text-sm) var(--font-body);color:var(--text);cursor:pointer}
.PFX-fl-pag button[aria-current=page]{background:var(--neutral-900);color:var(--neutral-50);border-color:transparent}
.PFX-fl-pag button:disabled{opacity:.45;cursor:default}
.PFX-fl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:640px){.PFX-fl-search.is-open{width:min(260px,70vw)}.PFX-fl-actions{margin-inline-start:0}}
@media (prefers-reduced-motion:reduce){.PFX-fl-search{transition:none}}
"""

JS = r"""// GENERATED by the design-system builder: filters for list and table screens. Framework-free.
// createFilterList(el, config) renders toolbar, filter menu, chips, status tabs, table, empty state and pagination.
// createFilters() is the state store (same API as the useTableFilters hook in the spec).
const P = 'PFX';
const RANGE = 'range:';
const DAY = 864e5;

/* ---------- state store ---------- */
export function createFilters(onChange = () => {}) {
  let values = {}, ops = {};
  const emit = () => onChange(api);
  const vals = (k) => (values[k] || []).filter((v) => !v.startsWith(RANGE));
  const range = (k) => { const r = (values[k] || []).find((v) => v.startsWith(RANGE)); if (!r) return null; const [from, to] = r.slice(RANGE.length).split('..'); return { from, to }; };
  const api = {
    get values() { return values; }, get ops() { return ops; },
    get count() { return Object.values(values).reduce((n, l) => n + l.length, 0); },
    get key() { return JSON.stringify([values, ops]); },
    vals, range,
    op: (k) => ops[k] || 'is',
    toggle(k, o) { const l = values[k] || []; values = { ...values, [k]: l.includes(o) ? l.filter((x) => x !== o) : [...l, o] }; emit(); },
    remove(k, o) { values = { ...values, [k]: (values[k] || []).filter((x) => x !== o) }; emit(); },
    removeFacet(k) { const { [k]: _a, ...v } = values; const { [k]: _b, ...o } = ops; values = v; ops = o; emit(); },
    setOp(k, op) { ops = { ...ops, [k]: op }; emit(); },
    setRange(k, from, to) { const l = (values[k] || []).filter((v) => !v.startsWith(RANGE)); values = { ...values, [k]: from || to ? [...l, `${RANGE}${from || ''}..${to || ''}`] : l }; emit(); },
    clear() { values = {}; ops = {}; emit(); },
    matches(k, value) {
      const l = vals(k); if (!l.length) return true;
      const hit = l.includes(String(value)); return api.op(k) === 'not' ? !hit : hit;
    },
    matchesDate(k, iso, bucket) {
      const l = vals(k), r = range(k); if (!l.length && !r) return true;
      const inR = !!r && !!iso && (!r.from || iso >= r.from) && (!r.to || iso <= r.to);
      const hit = l.includes(bucket) || inR; return api.op(k) === 'not' ? !hit : hit;
    },
  };
  return api;
}

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, size = 16) => `<i data-lucide="${n}" style="width:${size}px;height:${size}px" aria-hidden="true"></i>`;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const lang = () => { const l = document.documentElement.lang || 'en'; return l.startsWith('en') ? 'en-GB' : l; };
export const fmtDate = (s, year = true) => (s ? parse(s).toLocaleDateString(lang(), { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }) : '');
const drawIcons = () => { try { const L = globalThis.lucide; if (L?.createIcons) L.createIcons({ icons: L.icons }); } catch (e) { /* icons are optional */ } };
/** Unique sorted values of a field in the full data (data-driven facet options). */
export const uniq = (rows, key) => [...new Set(rows.map((r) => r[key]).filter((v) => v != null && v !== ''))].sort((a, b) => String(a).localeCompare(String(b)));

/* ---------- component ---------- */
export function createFilterList(root, cfg) {
  const noun = cfg.items || 'items';
  const pageSize = cfg.pageSize || 10;
  const all = cfg.data || [];
  const facets = (cfg.facets || []).map((f) => ({ ...f, options: f.options || (f.dateRange ? [] : uniq(all, f.field || f.key)) }))
    .filter((f) => f.dateRange || f.options.length > 1);              // hide facets with one possible value
  const tabs = cfg.tabs || null;
  const ui = { q: '', open: false, tab: tabs ? tabs.items[0].value : null, sort: cfg.sort || null, page: 1, menu: null, level: null, rng: null };
  const F = createFilters(() => { ui.page = 1; render(); });
  root.classList.add(`${P}-fl`);
  root.innerHTML = `
  <div class="${P}-fl-bar">
    <h3 class="${P}-fl-title">${esc(cfg.title || '')}</h3>
    <div class="${P}-fl-tools">
      ${cfg.columns?.some((c) => c.sortable) ? `<button type="button" class="${P}-fl-ib" data-a="sort" aria-label="Sort" aria-haspopup="menu" aria-expanded="false">${ic('arrow-up-down', 18)}</button>` : ''}
      <button type="button" class="${P}-fl-ib ${P}-fl-flip" data-a="filter" aria-label="Filter" aria-haspopup="menu" aria-expanded="false">${ic('settings-2', 18)}<span class="${P}-fl-badge" hidden></span></button>
      <div class="${P}-fl-search"><button type="button" class="${P}-fl-ib ${P}-fl-sicon" data-a="search" aria-label="Search">${ic('search', 18)}</button>
        ${ic('search', 16).replace('<i ', `<i class="${P}-fl-sin" `)}<input type="search" aria-label="Search ${esc(noun)}" placeholder="Search ${esc(noun)}"><button type="button" class="${P}-fl-x" data-a="clear-q" aria-label="Clear search">${ic('x', 16)}</button></div>
    </div>
    <div class="${P}-fl-actions">${cfg.actions || ''}</div>
    <div class="${P}-fl-menu" role="menu" hidden></div>
  </div>
  <div class="${P}-fl-chips" hidden></div>
  ${tabs ? `<div class="${P}-fl-tabs" role="tablist" aria-label="${esc(tabs.label || 'Status')}"></div>` : ''}
  <div class="${P}-fl-body"></div>
  <nav class="${P}-fl-pag" aria-label="Pagination"></nav>`;
  const $ = (s) => root.querySelector(s);
  const bar = $(`.${P}-fl-bar`), menu = $(`.${P}-fl-menu`), search = $(`.${P}-fl-search`), input = search.querySelector('input');
  search.querySelector(`.${P}-fl-sin`)?.style.setProperty('display', 'none');

  /* ----- data pipeline: search AND filters -> tab -> sort -> page ----- */
  function pipeline() {
    const q = ui.q.trim().toLowerCase();
    const filtered = all.filter((r) => (!q || (cfg.search || []).some((k) => String(r[k] ?? '').toLowerCase().includes(q)))
      && facets.every((f) => (f.dateRange ? F.matchesDate(f.key, r[f.field || f.key], f.bucket ? f.bucket(r[f.field || f.key]) : '') : F.matches(f.key, r[f.field || f.key]))));
    const counts = tabs ? Object.fromEntries(tabs.items.map((t) => [t.value, filtered.filter((r) => r[tabs.key] === t.value).length])) : {};
    let rows = tabs ? filtered.filter((r) => r[tabs.key] === ui.tab) : filtered;
    if (ui.sort) { const { key, dir } = ui.sort; rows = [...rows].sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? ''), undefined, { numeric: true }) * (dir === 'desc' ? -1 : 1)); }
    const base = tabs ? all.filter((r) => r[tabs.key] === ui.tab).length : all.length;
    return { rows, counts, base, narrowed: rows.length < base };
  }

  /* ----- menus (filter: two levels in one panel; sort; chip operator / values) ----- */
  function openMenu(kind, anchor, extra = {}) {
    ui.menu = { kind, anchor, ...extra };
    if (kind === 'filter' && !extra.keep) { ui.level = null; ui.rng = null; }
    drawMenu();
    menu.hidden = false;
    const a = anchor.getBoundingClientRect(), b = bar.getBoundingClientRect();
    const rtl = getComputedStyle(root).direction === 'rtl';
    menu.style.top = `${a.bottom - b.top + 6}px`;
    menu.style.left = rtl ? '' : `${Math.max(0, Math.min(a.left - b.left, b.width - menu.offsetWidth))}px`;
    menu.style.right = rtl ? `${Math.max(0, b.right - a.right)}px` : '';
    root.querySelectorAll('[aria-expanded]').forEach((x) => x.setAttribute('aria-expanded', String(x === anchor)));
    menu.querySelector(`.${P}-fl-mi[aria-checked=true]`)?.focus() ?? menu.querySelector(`.${P}-fl-mi`)?.focus();
  }
  function closeMenu(focusBack = true) {
    if (!ui.menu) return;
    const a = ui.menu.anchor; ui.menu = null; ui.level = null; ui.rng = null; menu.hidden = true;
    root.querySelectorAll('[aria-expanded]').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    if (focusBack && a?.isConnected) a.focus();
  }
  const cb = `<span class="${P}-fl-cb">${ic('check', 13)}</span>`;
  const optRow = (k, o, label = o) => `<button type="button" role="menuitemcheckbox" class="${P}-fl-mi" data-k="${esc(k)}" data-o="${esc(o)}" aria-checked="${F.vals(k).includes(o)}">${cb}<span class="${P}-fl-grow">${esc(label)}</span></button>`;
  function optionsHtml(f, withBack) {
    const sel = F.vals(f.key).length + (F.range(f.key) ? 1 : 0);
    let h = withBack ? `<button type="button" role="menuitem" class="${P}-fl-mi" data-m="back">${ic('chevron-left')}<span>Back</span></button>` : '';
    h += `<div class="${P}-fl-sub" role="presentation"><span>${esc(f.label)}</span>${sel ? `<button type="button" class="${P}-fl-link" data-m="clear-facet" data-k="${esc(f.key)}">Clear</button>` : ''}</div>`;
    h += (f.dateRange ? f.buckets || [] : f.options).map((o) => optRow(f.key, o)).join('');
    if (f.dateRange) h += `<div class="${P}-fl-sep" role="separator"></div>` + rangeHtml(f);
    return h;
  }
  function rangeHtml(f) {
    const cur = F.range(f.key);
    if (!ui.rng || ui.rng.key !== f.key) {
      const today = new Date();
      const view = cur?.from ? parse(cur.from) : today;
      ui.rng = { key: f.key, from: cur?.from || '', to: cur?.to || '', pick: 'from', y: view.getFullYear(), m: view.getMonth() };
    }
    const r = ui.rng;
    const changed = r.from !== (cur?.from || '') || r.to !== (cur?.to || '');
    const first = new Date(r.y, r.m, 1), start = (first.getDay() + 6) % 7, n = new Date(r.y, r.m + 1, 0).getDate(), t = iso(new Date());
    let days = '';
    for (let i = 0; i < start; i++) days += '<i></i>';
    for (let d = 1; d <= n; d++) {
      const s = iso(new Date(r.y, r.m, d));
      const end = s === r.from || s === r.to, inn = r.from && r.to && s > r.from && s < r.to;
      days += `<button type="button" class="${P}-fl-day${end ? ' is-end' : ''}${inn ? ' is-in' : ''}${s === t ? ' is-today' : ''}" data-day="${s}" aria-label="${fmtDate(s)}" aria-pressed="${end}">${d}</button>`;
    }
    const month = first.toLocaleDateString(lang(), { month: 'long', year: 'numeric' });
    return `<div class="${P}-fl-range" data-range>
      <p class="${P}-fl-rh">Custom range</p>
      <div class="${P}-fl-ends">
        <button type="button" class="${P}-fl-end${r.pick === 'from' ? ' is-picking' : ''}" data-end="from"><small>From</small>${r.from ? fmtDate(r.from) : 'Pick a day'}</button>
        <button type="button" class="${P}-fl-end${r.pick === 'to' ? ' is-picking' : ''}" data-end="to"><small>To</small>${r.to ? fmtDate(r.to) : 'Pick a day'}</button>
      </div>
      <div class="${P}-fl-cal"><div class="${P}-fl-calh"><button type="button" data-mon="-1" aria-label="Previous month">${ic('chevron-left')}</button><span aria-live="polite">${month}</span><button type="button" data-mon="1" aria-label="Next month">${ic('chevron-right')}</button></div>
      <div class="${P}-fl-days">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => `<span>${d}</span>`).join('')}${days}</div></div>
      <div class="${P}-fl-racts">${cur ? `<button type="button" class="${P}-btn ${P}-btn--ghost ${P}-btn--sm" data-m="range-remove">Remove</button>` : ''}<button type="button" class="${P}-btn ${P}-btn--sm" data-m="range-apply" ${r.from && changed ? '' : 'disabled'}>Apply</button></div>
    </div>`;
  }
  function drawMenu() {
    const m = ui.menu; if (!m) return;
    let h = '';
    if (m.kind === 'filter') {
      if (!ui.level) {
        h = `<p class="${P}-fl-mh" role="presentation">Filter by</p>` + facets.map((f) => {
          const n = F.vals(f.key).length + (F.range(f.key) ? 1 : 0);
          return `<button type="button" role="menuitem" aria-haspopup="menu" class="${P}-fl-mi" data-m="facet" data-k="${esc(f.key)}"><span class="${P}-fl-grow">${esc(f.label)}</span>${n ? `<span class="${P}-fl-count">${n}</span>` : ''}${ic('chevron-right')}</button>`;
        }).join('');
        if (F.count) h += `<div class="${P}-fl-sep" role="separator"></div><button type="button" role="menuitem" class="${P}-fl-mi" data-m="clear-all">${ic('x')}<span>Clear all filters</span></button>`;
      } else h = optionsHtml(facets.find((f) => f.key === ui.level), true);
    } else if (m.kind === 'sort') {
      h = `<p class="${P}-fl-mh" role="presentation">Sort by</p>` + cfg.columns.filter((c) => c.sortable).flatMap((c) => ['asc', 'desc'].map((d) => {
        const on = ui.sort?.key === c.key && ui.sort?.dir === d;
        return `<button type="button" role="menuitemradio" class="${P}-fl-mi" data-m="sort" data-k="${esc(c.key)}" data-d="${d}" aria-checked="${on}"><span class="${P}-fl-tick">${ic('check')}</span><span class="${P}-fl-grow">${esc(c.label)}</span><small>${d === 'asc' ? 'A–Z' : 'Z–A'}</small></button>`;
      })).join('');
    } else if (m.kind === 'op') {
      const n = F.vals(m.key).length + (F.range(m.key) ? 1 : 0);
      h = [['is', n > 1 ? 'is any of' : 'is'], ['not', n > 1 ? 'is none of' : 'is not']].map(([op, l]) =>
        `<button type="button" role="menuitemradio" class="${P}-fl-mi" data-m="op" data-k="${esc(m.key)}" data-op="${op}" aria-checked="${F.op(m.key) === op}"><span class="${P}-fl-tick">${ic('check')}</span><span>${l}</span></button>`).join('');
    } else if (m.kind === 'vals') h = optionsHtml(facets.find((f) => f.key === m.key), false);
    menu.innerHTML = h;
    drawIcons();
  }

  /* ----- chips, tabs, table, empty, pagination ----- */
  function opLabel(k) { const n = F.vals(k).length + (F.range(k) ? 1 : 0); return F.op(k) === 'not' ? (n > 1 ? 'is none of' : 'is not') : (n > 1 ? 'is any of' : 'is'); }
  function valLabel(k) {
    const r = F.range(k);
    const parts = [...F.vals(k)];
    if (r) parts.push(r.from && r.to ? `${fmtDate(r.from, false)} – ${fmtDate(r.to, false)}` : r.from ? `From ${fmtDate(r.from, false)}` : `Until ${fmtDate(r.to, false)}`);
    return parts;
  }
  function render() {
    const { rows, counts, base, narrowed } = pipeline();
    // toolbar badge
    const fb = root.querySelector('[data-a=filter]'), badge = fb.querySelector(`.${P}-fl-badge`);
    fb.classList.toggle('is-active', F.count > 0); badge.hidden = !F.count; badge.textContent = F.count;
    fb.setAttribute('aria-label', F.count ? `Filter, ${F.count} selected` : 'Filter');
    // chips
    const chips = $(`.${P}-fl-chips`);
    const active = facets.filter((f) => F.vals(f.key).length || F.range(f.key));
    chips.hidden = !active.length;
    chips.innerHTML = active.map((f) => { const v = valLabel(f.key);
      return `<span class="${P}-fl-chip"><b>${esc(f.label)}</b><button type="button" class="${P}-fl-op" data-chip="op" data-k="${esc(f.key)}" aria-label="${esc(f.label)} condition" aria-haspopup="menu" aria-expanded="false">${opLabel(f.key)}</button><button type="button" class="${P}-fl-vals" data-chip="vals" data-k="${esc(f.key)}" aria-label="${esc(f.label)} values" aria-haspopup="menu" aria-expanded="false"><span>${esc(v[0])}</span>${v.length > 1 ? `<span>+${v.length - 1}</span>` : ''}</button><button type="button" class="${P}-fl-rm" data-chip="rm" data-k="${esc(f.key)}" aria-label="Remove ${esc(f.label)} filter">${ic('x', 14)}</button></span>`;
    }).join('') + (active.length ? `<button type="button" class="${P}-fl-link" data-a="clear-all">Clear all</button>` : '');
    // tabs
    if (tabs) $(`.${P}-fl-tabs`).innerHTML = tabs.items.map((t) => `<button type="button" role="tab" class="${P}-fl-tab" data-tab="${esc(t.value)}" aria-selected="${t.value === ui.tab}" tabindex="${t.value === ui.tab ? 0 : -1}">${ic(t.icon || 'circle', 16)}<span>${esc(t.label)}</span><em>${counts[t.value]}</em></button>`).join('');
    // body
    const pages = Math.max(1, Math.ceil(rows.length / pageSize)); ui.page = Math.min(ui.page, pages);
    const slice = rows.slice((ui.page - 1) * pageSize, ui.page * pageSize);
    const body = $(`.${P}-fl-body`), filtering = !!ui.q.trim() || F.count > 0;
    if (rows.length) {
      body.innerHTML = `<table class="${P}-table"><thead><tr>${cfg.columns.map((c) => `<th scope="col"${c.align === 'end' ? ' style="text-align:end"' : ''}${ui.sort?.key === c.key ? ` aria-sort="${ui.sort.dir === 'asc' ? 'ascending' : 'descending'}"` : ''}>${c.sortable ? `<button type="button" class="${P}-fl-th" data-sortcol="${esc(c.key)}">${esc(c.label)}${ic(ui.sort?.key === c.key ? (ui.sort.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down', 13)}</button>` : esc(c.label)}</th>`).join('')}</tr></thead>
        <tbody>${slice.map((r) => `<tr>${cfg.columns.map((c) => `<td${c.align === 'end' ? ' style="text-align:end"' : ''}>${c.render ? c.render(r, esc) : esc(r[c.key])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    } else if (filtering) {
      const q = ui.q.trim();
      body.innerHTML = `<div class="${P}-fl-empty" role="status">${emptyArt()}<h4>${q ? `No ${esc(noun)} match “${esc(q)}”` : `No ${esc(noun)} match these filters`}</h4>
        <p>${q ? 'Check the spelling, or try a shorter word.' : 'Try removing a filter or choosing another status.'}</p>
        <div>${q ? `<button type="button" class="${P}-btn" data-a="clear-q">Clear search</button>` : ''}${F.count ? `<button type="button" class="${P}-btn ${q ? `${P}-btn--outline` : ''}" data-a="clear-all">Clear filters</button>` : ''}</div></div>`;
    } else body.innerHTML = `<div class="${P}-fl-empty" role="status">${ic('inbox', 32)}<h4>No ${esc(noun)} yet</h4><p>${esc(cfg.emptyText || 'New items will appear here.')}</p></div>`;
    // pagination
    const from = rows.length ? (ui.page - 1) * pageSize + 1 : 0, to = Math.min(ui.page * pageSize, rows.length);
    const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - ui.page) <= 1);
    $(`.${P}-fl-pag`).innerHTML = `<span>${rows.length ? `${from}–${to} of ` : ''}${rows.length} ${esc(noun)}${narrowed && filtering ? ` · filtered from ${base}` : ''}</span>
      <div><button type="button" data-pg="${ui.page - 1}" aria-label="Previous page" ${ui.page === 1 ? 'disabled' : ''}>${ic('chevron-left')}</button>${nums.map((p, i) => `${i && p - nums[i - 1] > 1 ? '<span aria-hidden="true">…</span>' : ''}<button type="button" data-pg="${p}" ${p === ui.page ? 'aria-current="page"' : ''} aria-label="Page ${p}">${p}</button>`).join('')}<button type="button" data-pg="${ui.page + 1}" aria-label="Next page" ${ui.page === pages ? 'disabled' : ''}>${ic('chevron-right')}</button></div>`;
    if (ui.menu) drawMenu();
    drawIcons();
  }
  function emptyArt() {
    return `<svg width="120" height="84" viewBox="0 0 120 84" aria-hidden="true"><rect x="10" y="14" width="70" height="44" rx="8" fill="var(--surface-muted)" stroke="var(--border)"/><rect x="34" y="28" width="70" height="44" rx="8" fill="var(--surface)" stroke="var(--border)" opacity=".9"/><rect x="44" y="40" width="34" height="5" rx="2.5" fill="var(--border)"/><rect x="44" y="51" width="22" height="5" rx="2.5" fill="var(--border)"/><circle cx="92" cy="24" r="16" fill="var(--color-primary)"/><circle cx="90" cy="22" r="6" fill="none" stroke="var(--color-on-primary)" stroke-width="2.2"/><path d="m94.5 26.5 4 4" stroke="var(--color-on-primary)" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  }

  /* ----- events ----- */
  const openSearch = () => { search.classList.add('is-open'); input.focus(); };
  const closeSearch = () => { input.value = ''; ui.q = ''; ui.page = 1; search.classList.remove('is-open'); render(); root.querySelector('[data-a=search]').focus(); };
  input.addEventListener('input', () => { ui.q = input.value; ui.page = 1; render(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeSearch(); } });
  input.addEventListener('blur', () => setTimeout(() => { if (!input.value && !search.contains(document.activeElement)) search.classList.remove('is-open'); }, 120));

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t || !root.contains(t)) return;
    const a = t.dataset.a, m = t.dataset.m, chip = t.dataset.chip;
    if (a === 'search') return openSearch();
    if (a === 'clear-q') return closeSearch();
    if (a === 'clear-all') { closeMenu(false); return F.clear(); }
    if (a === 'filter' || a === 'sort') return ui.menu?.kind === a ? closeMenu() : openMenu(a, t);
    if (chip === 'rm') return F.removeFacet(t.dataset.k);
    if (chip === 'op' || chip === 'vals') return ui.menu?.kind === chip && ui.menu.key === t.dataset.k ? closeMenu() : openMenu(chip, t, { key: t.dataset.k });
    if (t.dataset.tab) { ui.tab = t.dataset.tab; ui.page = 1; render(); return root.querySelector(`[data-tab="${CSS.escape(t.dataset.tab)}"]`)?.focus(); }
    if (t.dataset.pg) { ui.page = Number(t.dataset.pg); render(); return; }
    if (t.dataset.sortcol) { const k = t.dataset.sortcol; ui.sort = { key: k, dir: ui.sort?.key === k && ui.sort.dir === 'asc' ? 'desc' : 'asc' }; ui.page = 1; return render(); }
    if (!menu.contains(t)) return;
    e.stopPropagation();
    if (m === 'facet') { ui.level = t.dataset.k; ui.rng = null; drawMenu(); return menu.querySelector(`.${P}-fl-mi`)?.focus(); }
    if (m === 'back') { const k = ui.level; ui.level = null; ui.rng = null; drawMenu(); return menu.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus(); }
    if (m === 'clear-all') { F.clear(); ui.level = null; drawMenu(); return; }
    if (m === 'clear-facet') { const k = t.dataset.k; F.removeFacet(k); ui.rng = null; drawMenu(); return; }
    if (m === 'sort') { ui.sort = { key: t.dataset.k, dir: t.dataset.d }; ui.page = 1; closeMenu(); return render(); }
    if (m === 'op') { F.setOp(t.dataset.k, t.dataset.op); return closeMenu(); }
    if (t.dataset.o !== undefined) { const k = t.dataset.k, o = t.dataset.o; F.toggle(k, o); menu.querySelector(`[data-k="${CSS.escape(k)}"][data-o="${CSS.escape(o)}"]`)?.focus(); return; }
    const r = ui.rng;
    if (t.dataset.end) { r.pick = t.dataset.end; return drawMenu(); }
    if (t.dataset.mon) { const d = new Date(r.y, r.m + Number(t.dataset.mon), 1); r.y = d.getFullYear(); r.m = d.getMonth(); drawMenu(); return menu.querySelector(`[data-mon="${t.dataset.mon}"]`)?.focus(); }
    if (t.dataset.day) {
      const d = t.dataset.day;
      if (r.pick === 'from') { r.from = d; if (r.to && r.to < d) r.to = ''; r.pick = 'to'; } else if (r.from && d < r.from) { r.to = r.from; r.from = d; } else r.to = d;
      drawMenu(); return menu.querySelector(`[data-day="${d}"]`)?.focus();
    }
    if (m === 'range-apply') { const k = r.key; F.setRange(k, r.from, r.to); ui.rng = null; drawMenu(); return; }
    if (m === 'range-remove') { const k = r.key; F.setRange(k, '', ''); ui.rng = null; drawMenu(); return; }
  });
  // menu keyboard: arrows, Home/End, Space/Enter, type-ahead, Esc; keys inside the range section stay there
  let typed = '', typedAt = 0;
  menu.addEventListener('keydown', (e) => {
    if (e.target.closest('[data-range]')) { if (e.key === 'Escape') { e.preventDefault(); closeMenu(); } else e.stopPropagation(); return; }
    const items = [...menu.querySelectorAll(`.${P}-fl-mi`)], i = items.indexOf(document.activeElement);
    const go = (n) => { e.preventDefault(); items[(n + items.length) % items.length]?.focus(); };
    if (e.key === 'ArrowDown') return go(i + 1);
    if (e.key === 'ArrowUp') return go(i - 1);
    if (e.key === 'Home') return go(0);
    if (e.key === 'End') return go(items.length - 1);
    if (e.key === 'Escape') { e.preventDefault(); return closeMenu(); }
    if (e.key === 'Tab') return closeMenu(false);
    const rtl = getComputedStyle(root).direction === 'rtl';
    if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) { if (document.activeElement?.dataset.m === 'facet') { e.preventDefault(); document.activeElement.click(); } return; }
    if ((e.key === 'ArrowLeft' && !rtl) || (e.key === 'ArrowRight' && rtl)) { if (ui.level && ui.menu?.kind === 'filter') { e.preventDefault(); menu.querySelector('[data-m=back]')?.click(); } return; }
    if (e.key === ' ' && document.activeElement?.matches(`.${P}-fl-mi`)) { e.preventDefault(); document.activeElement.click(); return; }
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now(); typed = now - typedAt > 700 ? e.key.toLowerCase() : typed + e.key.toLowerCase(); typedAt = now;
      const start = Math.max(i, 0), order = [...items.slice(start + (typed.length === 1 ? 1 : 0)), ...items.slice(0, start + 1)];
      order.find((x) => x.textContent.trim().toLowerCase().startsWith(typed))?.focus();
    }
  });
  // status tabs: arrow keys
  root.addEventListener('keydown', (e) => {
    const t = e.target.closest('[role=tab]'); if (!t || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const all = [...root.querySelectorAll('[role=tab]')], i = all.indexOf(t), rtl = getComputedStyle(root).direction === 'rtl';
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : i + ((e.key === 'ArrowRight') !== rtl ? 1 : -1);
    e.preventDefault(); all[(n + all.length) % all.length].click();
  });
  document.addEventListener('pointerdown', (e) => { if (ui.menu && !menu.contains(e.target) && !e.target.closest('[aria-haspopup=menu]')) closeMenu(false); });
  render();
  return { filters: F, render, get state() { return { ...ui }; } };
}
"""

DEMO_JS = r"""// GENERATED: sample "Service requests" screen for the filters pattern. Replace with your data.
import { createFilterList } from './index.js';

const SERVICES = ['Cleaning & Hygiene', 'Facility Maintenance', 'IT Support', 'Landscaping', 'Pest Control', 'Security Services'];
const EMIRATES = ['Abu Dhabi', 'Ajman', 'Dubai', 'Fujairah', 'Ras Al Khaimah', 'Sharjah'];
const STATUS = ['review', 'created', 'dismissed'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const diff = (s) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(y, m - 1, d) - t) / 864e5); };

export function demoRows(n = 120) {
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: n }, (_, i) => ({
    id: `RFQ-${String(2401 + i)}`,
    title: ['Annual contract', 'Quarterly service', 'One-off job', 'Framework agreement', 'Emergency call-out'][i % 5] + ' · ' + ['Tower A', 'Head office', 'Warehouse 3', 'Clinic', 'School campus', 'Retail mall'][Math.floor(rnd() * 6)],
    service: SERVICES[Math.floor(rnd() * SERVICES.length)],
    emirate: EMIRATES[Math.floor(rnd() * EMIRATES.length)],
    status: STATUS[i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0],
    closing: iso(addDays(Math.floor(rnd() * 60) - 12)),
    drafted: iso(addDays(-Math.floor(rnd() * 20))),
    value: Math.round(rnd() * 480 + 20) * 1000,
  }));
}

export const closingBucket = (s) => { const n = diff(s); return n < 0 ? 'Closed' : n <= 7 ? 'Next 7 days' : n <= 30 ? '8–30 days' : 'After 30 days'; };
export const draftedBucket = (s) => { const n = -diff(s); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n <= 7 ? 'Last 7 days' : 'Older'; };

export function demoConfig() {
  return {
    title: 'Service requests',
    items: 'requests',
    data: demoRows(),
    pageSize: 10,
    search: ['id', 'title', 'service', 'emirate'],
    facets: [
      { key: 'service', label: 'Service' },
      { key: 'emirate', label: 'Emirate' },
      { key: 'closing', label: 'Closing date', dateRange: true, buckets: ['Closed', 'Next 7 days', '8–30 days', 'After 30 days'], bucket: closingBucket },
      { key: 'drafted', label: 'Drafted', dateRange: true, buckets: ['Today', 'Yesterday', 'Last 7 days', 'Older'], bucket: draftedBucket },
    ],
    tabs: { key: 'status', label: 'Status', items: [
      { value: 'review', label: 'To review', icon: 'inbox' }, { value: 'created', label: 'Created', icon: 'circle-check' }, { value: 'dismissed', label: 'Dismissed', icon: 'circle-x' }] },
    columns: [
      { key: 'id', label: 'Request', sortable: true, render: (r, e) => `<b>${e(r.id)}</b><br><small style="color:var(--text-muted)">${e(r.title)}</small>` },
      { key: 'service', label: 'Service', sortable: true },
      { key: 'emirate', label: 'Emirate', sortable: true },
      { key: 'closing', label: 'Closing date', sortable: true, render: (r, e) => { const b = closingBucket(r.closing); const tone = b === 'Closed' ? 'neutral' : b === 'Next 7 days' ? 'warning' : 'success';
        return `<span class="PFX-badge PFX-badge--${tone}">${e(new Date(r.closing + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))}</span>`; } },
      { key: 'value', label: 'Value (AED)', sortable: true, align: 'end', render: (r) => r.value.toLocaleString('en-GB') },
    ],
    actions: '<button type="button" class="PFX-btn PFX-btn--sm"><i data-lucide="plus" style="width:16px;height:16px" aria-hidden="true"></i> New request</button>',
  };
}

export function mountFilterDemo(el) { return createFilterList(el, demoConfig()); }
"""

BEHAVIOUR = [
    ("Toolbar", ["Order: screen title, then icon tools (Sort, Filter, Search), then actions on the right.",
                 "Filter is a round 36px icon button with the Lucide settings-2 icon, flipped. With filters active it gets a light primary tint and a primary badge with the number of selected values.",
                 "Search starts as a magnifier button and opens a pill field (about 260px) with a short width animation. It gets focus at once. Esc or × clears and closes it. It stays open while it holds text and closes on blur when empty."]),
    ("Filter menu", ["Two levels in one panel. Level 1: FILTER BY, one row per field with a count pill and a chevron; then × Clear all filters when anything is selected.",
                     "Opening a field replaces the list in the same panel: ‹ Back, the field label with Clear, then options with real checkboxes.",
                     "The menu stays open while toggling and moving between levels. Closing it resets to level 1.",
                     "Date fields add preset buckets and a Custom range: From and To boxes, an inline range calendar, Remove (when a range exists) and Apply (disabled until From is set and something changed). Keys inside the range section never reach the menu type-ahead."]),
    ("Applied-filter chips", ["One sentence chip per field: Field | is any of | first value +N | ×.",
                              "The operator is a dropdown: is / is any of, is not / is none of. The values open the same checkboxes for editing in place. A date range reads “1 Dec – 31 Dec”, “From 1 Dec” or “Until 31 Dec”.",
                              "× removes the condition and resets its operator to “is”. A Clear all link ends the row."]),
    ("Status tabs", ["Quick views with an icon, a label and a count. Unselected tabs are dashed; the selected one is solid with a soft shadow and a primary icon.",
                     "Search and filters narrow the list first; the tabs then count what is left."]),
    ("Empty state", ["Two faded cards with a primary magnifier badge. With a search: No {items} match “{query}”. Without: No {items} match these filters.",
                     "Buttons for the ways back: Clear search (primary) and/or Clear filters (outline). A list that is simply empty shows a different empty state."]),
    ("Pagination", ["“1–10 of 42 requests · filtered from 120”: the last part only while filters hide rows.",
                    "Any change to search, filters, sort or tab goes back to page 1."]),
]

LOGIC = """interface Facet { key: string; label: string; options?: string[]; dateRange?: boolean;
                 buckets?: string[]; bucket?: (iso: string) => string }
type FilterValues = Record<string, string[]>;   // empty or missing = no filter
type FilterOp = "is" | "not";                    // per facet, default "is"

const f = createFilters(onChange);   // same API as the useTableFilters hook
f.toggle(key, option); f.remove(key, option); f.removeFacet(key); f.setOp(key, op);
f.setRange(key, from, to);           // stored as "range:YYYY-MM-DD..YYYY-MM-DD"; both empty removes it
f.clear(); f.matches(key, value); f.matchesDate(key, isoDate, bucket);
f.count;                             // total selected values
f.key;                               // JSON.stringify([values, ops]): reset pagination when it changes

// Matching: values in one field OR, fields AND, "not" inverts the field.
// Dates: preset bucket selected OR date inside the range (inclusive).
// Pipeline per screen: search (case-insensitive, several fields) AND filters -> status tab -> sort -> paginate.
// Facet options: fixed lists, or unique sorted values of the full data; facets with one value are hidden.
// Filters live in local state; nothing is saved between visits."""

A11Y = ["Every icon-only button has an aria-label: Filter, Search, Clear search, Remove {Field} filter, {Field} condition, {Field} values.",
        "Filter options are menuitemcheckbox items: arrow keys, Home/End, Space and type-ahead work; Esc closes and returns focus.",
        "Status tabs use role=tablist / role=tab with aria-selected and arrow keys.",
        "Pagination is a <nav aria-label=\"Pagination\">; the current page has aria-current.",
        "Focus rings stay visible; text and badges meet 4.5:1; toolbar targets are at least 36px."]

PROMPT = """Build a filter system for the list and table screens in this app. Use this app's own components, colours and tokens; icons from Lucide only.
Toolbar: title, then Sort / Filter / Search icon tools, then actions. Filter = round 36px settings-2 (flipped) button; primary tint + count badge when active. Search = magnifier that opens a 260px pill field with focus; Esc or × clears and closes.
Filter menu: two levels in one panel (FILTER BY facets with count pills and chevrons -> ‹ Back, field label + Clear, checkbox options). Stays open while toggling; resets to level 1 on close. Date fields: preset buckets + Custom range (From/To boxes, inline range calendar, Remove, Apply).
Chips: one sentence chip per field (Field | is / is any of / is not / is none of | first value +N | ×) with editable operator and values; Clear all at the end.
Status tabs (dashed when unselected), empty state with Clear search / Clear filters, pagination "1–10 of 42 items · filtered from 120"; every change goes back to page 1.
Logic: values OR within a field, AND across fields, "not" inverts; ranges stored as "range:from..to"; pipeline search AND filters -> tab -> sort -> page. WCAG 2.2 AA, light/dark, RTL.
Connect it to [NAME THE SCREENS], with facets for [LIST THE FIELDS AND WHICH ONES ARE DATES]."""
