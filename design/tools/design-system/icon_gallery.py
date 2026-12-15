"""Iconography: a gallery of every Lucide icon, each linked to its page on lucide.dev.

Names come from assets/lucide-icons.json (the canonical kebab-case names of the Lucide version the
skill ships with). SVGs come from the installed `lucide` package (Storybook) or the Lucide UMD build
(one-page HTML), so the gallery always draws the real icons.
"""
import json
import pathlib

ASSET = pathlib.Path(__file__).resolve().parent.parent / "assets" / "lucide-icons.json"


def names():
    """{"version", "source", "names"} from the skill's assets (or the copy next to this script in a project)."""
    for p in (ASSET, pathlib.Path(__file__).resolve().parent / "lucide-icons.json"):
        if p.is_file():
            return json.loads(p.read_text(encoding="utf-8"))
    return {"version": "", "source": "https://lucide.dev/icons/", "names": []}


CSS = r"""
/* Iconography gallery: all Lucide icons */
.ds-ig{display:grid;gap:.75rem}
.ds-ig-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem}
.ds-ig-find{display:flex;align-items:center;gap:.5rem;flex:1 1 280px;max-width:420px;height:40px;padding:0 .75rem;border:1px solid var(--ds-line,#ececec);border-radius:10px;background:var(--surface,#fff);color:var(--text-muted,#737373)}
.ds-ig-find input{flex:1;min-width:0;border:0;background:none;outline:0;font:400 15px var(--font-body);color:var(--text,#171717)}
.ds-ig-find input::-webkit-search-cancel-button{display:none}
.ds-ig-count{font-size:.85rem;color:var(--text-muted,#737373);font-variant-numeric:tabular-nums}
.ds-ig-seg{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--ds-line,#ececec);border-radius:8px}
.ds-ig-seg button{height:30px;padding:0 .65rem;border:0;border-radius:6px;background:none;font:600 .78rem var(--font-body);color:var(--text-muted,#737373);cursor:pointer}
.ds-ig-seg button[aria-pressed=true]{background:var(--surface-muted,#f4f4f5);color:var(--text,#171717)}
.ds-ig-link{margin-inline-start:auto;display:inline-flex;align-items:center;gap:.35rem;font:600 .85rem var(--font-body);color:var(--text,#171717)!important;text-decoration:none}
.ds-ig-link:hover{text-decoration:underline}
.ds-ig-link{white-space:nowrap}
.ds-ig-bar svg{width:16px;height:16px;flex:none}
.ds-ig-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:.5rem}
.ds-ig-tile{position:relative;content-visibility:auto;contain-intrinsic-size:auto 104px}
.ds-ig-tile a{display:grid;justify-items:center;align-content:center;gap:.55rem;height:104px;padding:.75rem .4rem .6rem;border:1px solid var(--ds-line,#ececec);border-radius:10px;background:var(--surface,#fff);color:var(--text,#171717)!important;text-decoration:none!important;transition:border-color .12s,background .12s}
.ds-ig-tile a:hover{border-color:var(--text,#171717);background:var(--ds-fill,#fafafa)}
.ds-ig-tile a:focus-visible,.ds-ig-copy:focus-visible,.ds-ig-seg button:focus-visible{outline:2px solid var(--focus-ring,#2563eb);outline-offset:2px}
.ds-ig-tile svg{width:var(--ds-ig-size,24px);height:var(--ds-ig-size,24px);flex:none}
.ds-ig-tile span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:400 .72rem var(--font-body)!important;color:var(--text-muted,#737373)}
.ds-ig-copy{position:absolute;top:4px;inset-inline-end:4px;display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:6px;background:var(--surface-muted,#f4f4f5);color:var(--text-muted,#737373);opacity:0;cursor:pointer;transition:opacity .12s}
.ds-ig-tile:hover .ds-ig-copy,.ds-ig-copy:focus-visible,.ds-ig-copy.is-done{opacity:1}
.ds-ig-copy.is-done{background:var(--success-600,#16a34a);color:#fff}
.ds-ig-copy svg{width:14px;height:14px}
.ds-ig-more{justify-self:center;height:38px;padding:0 1rem;border:1px solid var(--ds-line,#ececec);border-radius:8px;background:var(--surface,#fff);font:600 .85rem var(--font-body);color:var(--text,#171717);cursor:pointer}
.ds-ig-empty{padding:2rem;text-align:center;color:var(--text-muted,#737373)}
@media (prefers-reduced-motion:reduce){.ds-ig-tile a,.ds-ig-copy{transition:none}}
"""

# Plain function (no imports): works as an ES module body and as a classic script.
JS = r"""
function mountIconGallery(el, opts) {
  const { icons, names, version = '' } = opts;
  const pascal = (n) => n.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
  const all = names.map((n) => [n, icons[pascal(n)]]).filter(([, node]) => node);
  const PAGE = 360;
  const attr = (a) => Object.entries(a).map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`).join(' ');
  const svg = (node) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${node.map(([t, a]) => `<${t} ${attr(a)}/>`).join('')}</svg>`;
  const COPY = svg([['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2' }], ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }]]);
  const LINK = svg([['path', { d: 'M15 3h6v6' }], ['path', { d: 'M10 14 21 3' }], ['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }]]);
  const SEARCH = svg([['circle', { cx: '11', cy: '11', r: '8' }], ['path', { d: 'm21 21-4.3-4.3' }]]);
  el.classList.add('ds-ig');
  el.innerHTML = `<div class="ds-ig-bar">
      <label class="ds-ig-find">${SEARCH}<input type="search" placeholder="Search ${all.length.toLocaleString('en')} icons" aria-label="Search icons"></label>
      <span class="ds-ig-count" aria-live="polite"></span>
      <div class="ds-ig-seg" role="group" aria-label="Icon size"><button type="button" data-s="16" aria-pressed="false">16</button><button type="button" data-s="20" aria-pressed="false">20</button><button type="button" data-s="24" aria-pressed="true">24</button><button type="button" data-s="32" aria-pressed="false">32</button></div>
      <a class="ds-ig-link" href="https://lucide.dev/icons/" target="_blank" rel="noopener">All icons on lucide.dev ${LINK}</a>
    </div>
    <div class="ds-ig-grid" role="list"></div>
    <button type="button" class="ds-ig-more" hidden>Show more icons</button>
    <p class="ds-ig-count" style="margin:0">Lucide ${version ? 'v' + version + ' ' : ''}· ISC license · Open an icon for its page on lucide.dev, or use the copy button for its name.</p>`;
  const grid = el.querySelector('.ds-ig-grid'), input = el.querySelector('input'), count = el.querySelector('.ds-ig-count'), more = el.querySelector('.ds-ig-more');
  let list = all, shown = 0;
  const tile = ([n, node]) => `<div class="ds-ig-tile" role="listitem"><a href="https://lucide.dev/icons/${n}" target="_blank" rel="noopener" title="${n} on lucide.dev">${svg(node)}<span>${n}</span></a><button type="button" class="ds-ig-copy" data-name="${n}" aria-label="Copy ${n}" title="Copy name">${COPY}</button></div>`;
  const draw = (reset) => {
    if (reset) { grid.innerHTML = ''; shown = 0; }
    const next = list.slice(shown, shown + PAGE);
    grid.insertAdjacentHTML('beforeend', next.map(tile).join(''));
    shown += next.length;
    more.hidden = shown >= list.length;
    more.textContent = `Show more icons (${(list.length - shown).toLocaleString('en')} left)`;
    count.textContent = list.length ? `${list.length.toLocaleString('en')} icons` : '';
    if (!list.length) grid.innerHTML = `<p class="ds-ig-empty">No icons match “${input.value.replace(/[<>&]/g, '')}”. Try another word, or search on lucide.dev.</p>`;
  };
  let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => {
    const q = input.value.trim().toLowerCase().replace(/\s+/g, '-');
    list = q ? all.filter(([n]) => n.includes(q)) : all; draw(true);
  }, 120); });
  more.addEventListener('click', () => draw(false));
  // load the rest when the end of the grid comes into view
  if (typeof IntersectionObserver === 'function') new IntersectionObserver((e) => { if (e[0].isIntersecting && !more.hidden) draw(false); }, { rootMargin: '600px' }).observe(more);
  el.querySelector('.ds-ig-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    el.querySelectorAll('.ds-ig-seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    el.style.setProperty('--ds-ig-size', b.dataset.s + 'px');
  });
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.ds-ig-copy'); if (!b) return;
    e.preventDefault();
    navigator.clipboard?.writeText(b.dataset.name).then(() => { b.classList.add('is-done'); setTimeout(() => b.classList.remove('is-done'), 1000); }).catch(() => {});
  });
  draw(true);
}
"""
