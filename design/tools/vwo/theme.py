"""Dark mode for the whole portal: documentation pages, sidebar and toolbar, not only single stories.
The component colours come from the dark tokens in src/tokens/tokens.css and src/styles/custom.css."""
import re

import portal

# Fixed light colours in the portal styles -> tokens that follow the theme
GREYS = {"171717": "--z900", "262626": "--z800", "525252": "--z600", "737373": "--z500", "a3a3a3": "--z400", "d4d4d8": "--z300", "e5e5e5": "--z200", "ececec": "--ds-line", "fafafa": "--ds-fill"}
DARK_DOCS = """
/* Dark theme for the portal pages */
[data-theme=dark]{--z50:#18181B;--z100:#1F1F23;--z200:#2E2E33;--z300:#3F3F46;--z400:#71717A;--z500:#A1A1AA;--z600:#B4B4BB;--z700:#D4D4D8;--z800:#E4E4E7;--z900:#F4F4F5;--z950:#FAFAFA;--ds-line:#27272A;--ds-fill:#18181B}
html[data-theme=dark],html[data-theme=dark] body,[data-theme=dark] :is(.sbdocs-wrapper,.docs-story){background:var(--surface)!important;color:var(--text)}
[data-theme=dark] .sbdocs :is(.sbdocs-h1,.sbdocs-h2,.sbdocs-h3,.sbdocs-h4,.sbdocs-p,.sbdocs-li,.sbdocs-td,.sbdocs-th){color:var(--text)}
[data-theme=dark] .sbdocs :is(.sbdocs-h2,.sbdocs-hr,.sbdocs-tr,.sbdocs-td,.sbdocs-th){border-color:var(--ds-line)}
[data-theme=dark] .sbdocs .ds-wnews a{color:var(--primary-600)!important}
[data-theme=dark] .ds-a11y-toast button{color:#18181B!important}
"""


def docs_css(css):
    css = re.sub(r"background:#fff(?![0-9a-f])", "background:var(--surface)", css, flags=re.I)
    css = css.replace('width:16px;height:16px;border-radius:50%;background:var(--surface)', 'width:16px;height:16px;border-radius:50%;background:#fff')  # knob of the switch
    css = css.replace("background:var(--z900,#18181b);color:#fff", "background:var(--z900,#18181b);color:var(--surface)").replace("background:var(--z950);color:#fff", "background:var(--z950);color:var(--surface)")
    css = css.replace("background-color:#fff", "background-color:var(--surface)")
    for grey, token in GREYS.items():  # keep fallbacks such as var(--text,#171717)
        css = re.sub(rf"(?<!,)(?<!{token}:)#{grey}\b", f"var({token})", css, flags=re.I)
    css = css.replace("--ds-line:#f7f7f7;--ds-fill:var(--ds-fill)", "--ds-line:#f7f7f7;--ds-fill:#fafafa")
    css = re.sub(r":root\{--z50:[^}]*\}", ":root{--z50:#FAFAFA;--z100:#F4F4F5;--z200:#E4E4E7;--z300:#D4D4D8;--z400:#A1A1AA;--z500:#71717A;--z600:#52525B;--z700:#3F3F46;--z800:#27272A;--z900:#18181B;--z950:#09090B}", css)
    return css + DARK_DOCS


PREVIEW = """
// Theme: one switch for documentation pages and stories. The choice is kept on this device.
const THEME_KEY = 'vwo-ds-theme';
const isDark = () => document.documentElement.dataset.theme === 'dark';
const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
  try { localStorage.setItem(THEME_KEY, document.documentElement.dataset.theme); } catch { /* private window */ }
};
let savedTheme = 'light';
try { savedTheme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch { /* private window */ }
const startTheme = /theme:(dark|light)/.exec(decodeURIComponent(window.location.search))?.[1] || savedTheme;
applyTheme(startTheme);
addons.ready().then((channel) => channel.on('globalsUpdated', ({ globals }) => { if (globals?.theme) applyTheme(globals.theme); }));

const docsTheme = (base) => create({ base, fontBase: 'var(--font-body)', fontCode: 'var(--font-mono)', ...(base === 'dark' ? { appContentBg: '#09090B', appPreviewBg: '#09090B', appBg: '#18181B', barBg: '#18181B', textColor: '#EDE7E3' } : {}) });
const DOCS_THEMES = { light: docsTheme('light'), dark: docsTheme('dark') };
function ThemedDocs(props) {
  const [dark, setDark] = React.useState(isDark);
  React.useEffect(() => {
    const seen = new MutationObserver(() => setDark(isDark()));
    seen.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => seen.disconnect();
  }, []);
  return React.createElement(DocsContainer, { ...props, theme: DOCS_THEMES[dark ? 'dark' : 'light'] });
}

export default {"""

DARK_HEAD = """<style>
  html.ds-dark { color-scheme: dark; }
  .ds-dark .sidebar-item svg, .ds-dark .ds-navtoggle, .ds-dark .ds-navshow { color: #A1A1AA !important; }
  .ds-dark .sidebar-item[aria-selected="true"] svg { color: #18181B !important; }
  .ds-dark .sidebar-item[aria-selected="true"], .ds-dark .sidebar-item[aria-selected="true"] :is(a, button) { color: #18181B !important; }
  .ds-dark :is(.ds-navtoggle, .ds-navshow):hover { background: #27272A; color: #F4F4F5 !important; }
  .ds-dark :is(.ds-navtoggle, .ds-navshow):focus-visible { outline-color: #F4F4F5; }
  .ds-dark div:has(> .sb-bar + #storybook-preview-region) { border-color: #27272A; background: #09090B; }
  .ds-dark div:has(> .sb-bar + #storybook-preview-region) > .sb-bar { border-bottom-color: #27272A; }
</style>
"""


def swap(text, old, new):
    assert old in text, f"theme.py: not found in the portal source: {old[:60]}"
    return text.replace(old, new, 1)


def preview_js(js):
    js = swap(js, "import { createIcons, icons } from 'lucide';", "import React from 'react';\nimport { addons } from 'storybook/preview-api';\nimport { create } from 'storybook/theming';\nimport { DocsContainer } from '@storybook/addon-docs/blocks';\nimport { createIcons, icons } from 'lucide';")
    js = swap(js, "\nexport default {", PREVIEW)
    js = swap(js, "docs: { toc:", "docs: { container: ThemedDocs, toc:")
    js = swap(js, "theme: 'light' }", "theme: startTheme }")
    return swap(js, "        document.body.dataset.theme = theme;\n", "").replace("      const theme = ctx.globals.theme || 'light';\n", "")


def manager_js(js):
    js = swap(js, "addons.setConfig({", "const portalTheme = (dark) => create({")
    js = swap(js, "  panelPosition: 'right',\n  sidebar: { showRoots: true, collapsedRoots: [] },\n  theme: create({\n    base: 'light',", "    base: dark ? 'dark' : 'light',")
    js = swap(js, "    colorSecondary: '#18181B',\n", "    colorSecondary: dark ? '#F4F4F5' : '#18181B',\n")
    a, b = js.index("    appBg: '#F4F4F5'"), js.index("    fontBase:")
    light = js[a:b]
    js = js[:a] + ("    ...(dark\n      ? { appBg: '#0E0F11', appContentBg: '#09090B', appPreviewBg: '#09090B', appBorderColor: '#27272A', appBorderRadius: 8, textColor: '#F4F4F5', textInverseColor: '#18181B', textMutedColor: '#A1A1AA', barBg: '#09090B', barSelectedColor: '#F4F4F5', barHoverColor: '#F4F4F5', barTextColor: '#B4B4BB', inputBg: '#18181B', inputBorder: '#3F3F46', inputTextColor: '#F4F4F5' }\n      : { "
                   + " ".join(light.split()).rstrip(",") + " }),\n") + js[b:]
    js = swap(js, "  }),\n});", """});
const setTheme = (dark) => {
  document.documentElement.classList.toggle('ds-dark', dark);
  addons.setConfig({ panelPosition: 'right', sidebar: { showRoots: true, collapsedRoots: [] }, theme: portalTheme(dark) });
};
let startDark = false;
try { startDark = localStorage.getItem('vwo-ds-theme') === 'dark'; } catch { /* private window */ }
const inUrl = /theme:(dark|light)/.exec(decodeURIComponent(window.location.search));
setTheme(inUrl ? inUrl[1] === 'dark' : startDark);""")
    js = js.replace("1px solid #ececec", "1px solid color-mix(in srgb, currentColor 18%, transparent)")
    return swap(js, "addons.register('ds/portal', (api) => {", """addons.register('ds/portal', (api) => {
  // The Theme switch in the toolbar also changes the sidebar and toolbar
  let last;
  const follow = ({ globals }) => { const dark = globals?.theme === 'dark'; if (globals?.theme && dark !== last) { last = dark; setTheme(dark); } };
  api.on('setGlobals', follow);
  api.on('globalsUpdated', follow);""")


def one_page(page):
    """index.html: a dark mode button in the sidebar header. The choice is kept on this device."""
    button = ('<button type="button" class="ibtn" id="theme-btn" aria-pressed="false" aria-label="Dark mode" title="Dark mode"><i data-lucide="moon" class="vwo-icon" style="width:18px;height:18px" aria-hidden="true"></i></button>')
    at = page.index('class="ibtn"', page.index('class="shead"'))
    at = page.rindex("<button", 0, at)
    page = page[:at] + button + page[at:]
    page = swap(page, "</head>", "<style>.shead small{flex:none}#theme-btn+.ibtn{margin-inline-start:0}#theme-btn[aria-pressed=true]{background:var(--hov);color:var(--ink)}</style>\n<script>try{if(localStorage.getItem('vwo-ds-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>\n</head>")
    return page.replace("</body>", """<script>(function(){var r=document.documentElement,b=document.getElementById('theme-btn');function s(){b.setAttribute('aria-pressed',String(r.dataset.theme==='dark'))}s();
b.addEventListener('click',function(){r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('vwo-ds-theme',r.dataset.theme)}catch(e){}s()})})();</script>\n</body>""")


def apply():
    portal.DOCS_CSS = docs_css(portal.DOCS_CSS)
    portal.MANAGER_HEAD += DARK_HEAD
    preview, manager = portal.preview_js, portal.manager_js
    portal.preview_js = lambda cfg: preview_js(preview(cfg))
    portal.manager_js = lambda cfg: manager_js(manager(cfg))
