#!/usr/bin/env python3
"""Build ONE self-contained HTML page of the design system in the Storybook portal layout:
grey frame, collapsible left sidebar (Welcome, Catalogue, Foundations, Components by group, Patterns,
Resources), content in a rounded card, and for every component the dark header band with tabs
(Overview with all variants, Playground with live properties, Variants, Anatomy, Guidelines,
Accessibility, Code). Charts animate; the dashboard pattern is included.

Use it to publish the design system as a Claude artifact (or any static host) next to the Storybook.

  python3 scripts/build_artifact.py design-system.config.json out/design-system.html

Libraries load from jsdelivr (Chart.js, Lucide); fonts from Google Fonts. Both are allowed in artifacts.
"""
import base64
import html
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from build import load_config, build_tokens, TYPE_SCALE, SPACING, gf_family  # noqa: E402
from build_storybook import fill, SKILL_VERSION, SKILL_AUTHOR, SKILL_AUTHOR_URL, SKILL_PRODUCT, CHARTJS_VERSION  # noqa: E402
from components import CSS as COMPONENT_CSS, COMPONENTS  # noqa: E402
from catalog import PAGES  # noqa: E402
from colors import STEPS  # noqa: E402
import charts  # noqa: E402
import dashboard  # noqa: E402
import portal  # noqa: E402
import filters as FL  # noqa: E402
import icon_gallery as IG  # noqa: E402
import principles as PR  # noqa: E402
import accessibility as AX  # noqa: E402

esc = html.escape
CHARTJS = CHARTJS_VERSION.lstrip("^")
WIDE = ("<table", "appbar", "sidenav", "PFX-nav", "PFX-breadcrumb", "data-datatable", "-empty-grid")


def data_uri(p):
    mime = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}[p.suffix.lower()]
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


def find_logo(raw, cfg_path):
    if raw.get("logo"):
        p = (cfg_path.parent / raw["logo"]).resolve()
        if p.is_file():
            return p
    if raw.get("prototype"):
        try:
            from logo_finder import find
            for c in find((cfg_path.parent / raw["prototype"]).resolve()) or []:
                p = pathlib.Path(c.get("path") or "")
                if p.is_file() and p.suffix.lower() in (".svg", ".png", ".jpg", ".jpeg", ".webp") and "icon only" not in c.get("reason", ""):
                    return p
        except Exception:  # noqa: BLE001
            pass
    return HERE.parent / "assets" / "orbit-logo.svg"


def as_classic(js, imports):
    for pat, rep in imports:
        js = re.sub(pat, rep, js)
    return re.sub(r"^export (?=(function|const|let|class)\b)", "", js, flags=re.M).replace("export { Chart };", "")


def pretty_html(s):
    """Light formatting for code views: one element per line at the top level."""
    s = re.sub(r">\s*<", ">\n<", s.strip())
    out, depth = [], 0
    for line in s.split("\n"):
        closing = line.startswith("</")
        if closing:
            depth = max(depth - 1, 0)
        out.append("  " * depth + line)
        opens = re.match(r"<([a-zA-Z][\w-]*)", line)
        if opens and not closing and not line.endswith("/>") and f"</{opens.group(1)}>" not in line and opens.group(1).lower() not in ("input", "img", "br", "hr", "meta", "link"):
            depth += 1
    return "\n".join(out)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cfg_path = pathlib.Path(sys.argv[1]).resolve()
    out = pathlib.Path(sys.argv[2])
    cfg, raw = load_config(str(cfg_path))
    tokens_css, _dt, scales, _b, _s = build_tokens(cfg, [])
    light, _dark = portal.parse_vars(tokens_css)
    pfx = cfg.get("class_prefix") or "ds"
    name = cfg["name"] if cfg.get("name") not in (None, "", "auto") else "Orbit Design System"
    cfg = dict(cfg, name=name)
    short = cfg.get("short_name") or name.replace(" Design System", "")
    P = lambda s: fill(s, pfx, cfg)  # noqa: E731
    lib = {c["slug"]: c for c in COMPONENTS}
    pages = {p["slug"]: p for p in PAGES}
    logo = data_uri(find_logo(raw, cfg_path))
    avatar = data_uri(HERE.parent / "assets" / "orbit-avatar.svg")
    f = cfg["fonts"]
    fams = [x for x in dict.fromkeys([f["heading"], f["body"], f.get("body_fallback"), f["mono"], f.get("arabic") if cfg.get("rtl", True) else None]) if x]
    gf = "&".join(gf_family(x) for x in fams)
    ic = lambda n, s=16: f'<i data-lucide="{n}" class="{pfx}-icon" style="width:{s}px;height:{s}px" aria-hidden="true"></i>'  # noqa: E731
    C = cfg.get("content") or {}
    links = cfg.get("links") or {}

    views, nav = [], {}   # nav: section -> [(id, label, group)]

    def view(vid, crumb, body):
        views.append(f'<section class="view" id="v-{vid}" data-view="{vid}" data-crumb="{esc(crumb)}" hidden>{body}</section>')

    def page_head(title, lead):
        return f'<header class="ph"><h1>{esc(title)}</h1><p class="lead">{esc(lead)}</p></header>'

    # ------------------------------------------------------------- Welcome
    n_comp = sum(len(s) for _, s in portal.COMPONENT_GROUPS)
    n_charts = len(charts.examples())
    pr = C.get("principles") or [[i["name"], i.get("tagline", "")] for i in PR.data(cfg)[2][:4]]
    tl = C.get("timeline") or [[cfg["version"], "First release", "Tokens, foundations, components and patterns."]]
    tiles = [("catalogue", "layout-grid", "Catalogue", f"{n_comp} components at a glance"), ("f-colors", "palette", "Foundations", "Colour, type, spacing, radius"),
             ("c-buttons", "component", "Components", "Variants, playground, guidelines, code"), ("p-dashboard", "layout-dashboard", "Patterns", "Dashboards and data visualization")]
    import datetime as _dtm
    _org = cfg.get("organization", "")
    _org_html = f'<span>{esc(_org)}</span>' if _org and _org not in (cfg["name"], cfg.get("short_name")) else ""
    _today = _dtm.date.today()
    _lead = C.get("welcome_lead") or cfg.get("tagline") or "Foundations, components and patterns to design and build consistent, accessible applications."
    _links = cfg.get("links") or {}
    _ext = "".join(f'<a class="mlink" href="{esc(u)}" target="_blank" rel="noopener">{lbl} ↗</a>' for lbl, u in [("Figma", _links.get("figma")), ("GitHub", _links.get("github"))] if u)
    _credit = (f'<p class="credit">Built with Orbit · design system builder by <a href="{SKILL_AUTHOR_URL}">{esc(SKILL_AUTHOR)}</a></p>'
               if cfg.get("credit", True) is not False else "")
    view("welcome", "Welcome", f"""<div class="welcome">
  <div class="w-head"><img class="w-mark" src="{logo}" alt=""><h1 class="w-title">{esc(name)}</h1></div>
  <p class="lead">{esc(_lead)}</p>
  <div class="chips"><span>v{esc(cfg['version'])}</span><span class="w-status">{esc(cfg.get('status') or 'Stable')}</span><span>Updated {_today.day} {_today:%b %Y}</span>{_org_html}{_ext}</div>
  <div class="hero-art">{portal.hero_svg(scales, (cfg.get('hero') or {}).get('tone', 'neutral'))}</div>
  <h2>Start here</h2><div class="wtiles">{''.join(f'<a class="wtile" href="#{h}">{ic(i, 18)}<b>{t}</b><span>{d}</span></a>' for h, i, t, d in tiles)}</div>
  <h2>Principles</h2><div class="wprin">{''.join(f'<div><b>{esc(a)}</b><span>{esc(b)}</span></div>' for a, b in pr)}</div><p><a href="#g-principles">All design principles →</a></p>
  <h2>What's new</h2>{''.join(f'<div class="wnews"><span class="pill">v{esc(v)}</span><b>{esc(t)}</b><span>{esc(d)}</span></div>' for v, t, d in tl)}
  {_credit}
</div>""")


    # ------------------------------------------------------------- Catalogue
    cat = ""
    for g, slugs in portal.COMPONENT_GROUPS:
        cards = ""
        for sl in slugs:
            p = pages[sl]
            demo = (portal.variant_list(p, lib) or [("", "")])[0][1]
            cards += (f'<a class="ccard" href="#c-{sl}" data-name="{esc(p["title"].lower())}"><div class="cprev"><div class="cprev-in">{P(demo)}</div></div>'
                      f'<div class="cbody"><b>{esc(p["title"])}</b><span class="st st-{p.get("maturity", "stable")}">{p.get("maturity", "stable").capitalize()}</span>'
                      f'<p>{esc(p.get("summary", ""))}</p></div></a>')
        cat += f'<div class="cgroup"><h2>{esc(portal.group_label(g))}</h2><div class="cgrid">{cards}</div></div>'
    view("catalogue", "Catalogue", page_head("Catalogue", "Every component in one place. Search, scan and open the one you need.")
         + f'<div class="csearch">{ic("search")}<input type="search" id="cat-q" placeholder="Search {n_comp} components" aria-label="Search components"><span id="cat-n">{n_comp} components</span></div>{cat}')

    # ------------------------------------------------------------- Getting started
    view("g-principles", "Getting started / Design principles", PR.artifact_view(cfg, scales, pfx))
    nav["Getting started"] = [("g-principles", "Design principles", None)]

    # ------------------------------------------------------------- Foundations
    from colors import contrast as _ctr
    _cr = ""
    for _l, _f, _b in [("Text on surface", "text", "surface"), ("Muted text on surface", "text-muted", "surface"), ("On-primary on primary", "color-on-primary", "color-primary")]:
        _a, _bb = portal.resolve(_f, light), portal.resolve(_b, light)
        if _a.startswith("#") and _bb.startswith("#"):
            _r = _ctr(_a, _bb)
            _cr += f'<tr><td>{_l}</td><td>{_r:.2f}:1</td><td>{"Pass" if _r >= 4.5 else "Check"}</td></tr>'
    view("f-accessibility", "Foundations / Accessibility", AX.artifact_view(cfg, scales, pfx, _cr))
    roles = [r for r in ["primary", "secondary", "neutral", "success", "warning", "error", "info"] if r in scales]
    rows = "".join(f'<div class="sw-row"><p>{r.capitalize()}</p><div class="sw-steps">'
                   + "".join(f'<button class="sw" type="button" data-copy="var(--{r}-{s})" style="background:{scales[r][s]};color:{"#fff" if s >= 500 else "#111"}" title="Copy var(--{r}-{s})"><b>{s}</b><span>{scales[r][s]}</span></button>' for s in STEPS)
                   + "</div></div>" for r in roles)
    chart_pal = "".join(f'<div class="cp"><span style="background:var(--chart-{i})"></span><code>--chart-{i}</code></div>' for i in range(1, 9))
    view("f-colors", "Foundations / Colors", page_head("Colors", "Scales are generated from the brand colours in OKLCH (11 steps). Dark mode mirrors every scale. Click a swatch to copy its token.")
         + rows + "<h2>System colours</h2>" + portal.system_colors_html(light, _dark, scales, copy=False)
         + f'<h2>Chart palette</h2><div class="cps">{chart_pal}</div>')
    type_rows = "".join(f'<div class="ty"><code>--text-{n}</code><span style="font-size:{v}rem;font-family:var(--font-{"heading" if v >= 1.25 else "body"});font-weight:{600 if v >= 1.25 else 400}">The quick brown fox jumps</span><small>{v * 16:g}px</small></div>'
                        for n, v in reversed(TYPE_SCALE))
    fonts = "".join(f'<div class="font"><span style="font-family:var(--font-{k})">Aa</span><b>{esc(f[v])}</b><small>{t} · <code>--font-{k}</code></small></div>'
                    for k, v, t in [("heading", "heading", "Headings"), ("body", "body", "Paragraphs"), ("mono", "mono", "Code")])
    view("f-typography", "Foundations / Typography", page_head("Typography", "Three families and one type scale. Arabic switches to the Arabic family automatically.")
         + f'<div class="fonts">{fonts}</div><h2>Type scale</h2>{type_rows}')
    space_rows = "".join(f'<div class="sp"><code>--space-{n}</code><span style="width:{n * 4}px"></span><small>{n * 4}px</small></div>' for n in SPACING if n)
    view("f-spacing", "Foundations / Spacing", page_head("Spacing", "A 4px grid. Use the tokens for padding, gaps and layout.") + space_rows)
    radius = "".join(f'<div class="rd"><span style="border-radius:var(--radius-{k})"></span><code>--radius-{k}</code></div>' for k in ("sm", "md", "lg", "xl", "full"))
    elev = "".join(f'<div class="rd"><span style="box-shadow:var(--shadow-{k});background:var(--surface);border:0"></span><code>--shadow-{k}</code></div>' for k in ("sm", "md", "lg"))
    view("f-radius", "Foundations / Radius and elevation", page_head("Radius and elevation", "Corner radius and shadow tokens.")
         + f'<div class="rds">{radius}</div><h2>Elevation</h2><div class="rds">{elev}</div>')
    lu = IG.names()
    view("f-icons", "Foundations / Iconography", page_head("Iconography", f"Lucide is the one icon set: {len(lu['names']):,} outline icons, 2 px stroke, 24 px grid. Open an icon for its page on lucide.dev, or copy its name.")
         + '<div data-lucide-gallery></div>'
         + f'<h2>Usage</h2><div class="codebox"><button class="copy" type="button">Copy</button><pre><code>{esc(chr(60))}i data-lucide="plus" class="{pfx}-icon" aria-hidden="true"{esc(chr(62))}{esc(chr(60))}/i{esc(chr(62))}</code></pre></div>'
         + '<h2>Rules</h2><ul><li>Pair icons with text.</li><li>Icon-only buttons need an aria-label.</li><li>Flip direction icons in RTL.</li><li>Don&#39;t mix icon sets.</li></ul>')
    nav["Foundations"] = [("f-accessibility", "Accessibility", None), ("f-colors", "Colors", None), ("f-typography", "Typography", None), ("f-spacing", "Spacing", None), ("f-radius", "Radius and elevation", None), ("f-icons", "Iconography", None)]

    # ------------------------------------------------------------- Components
    nav["Components"] = []
    play = {}
    tabs = ["Overview", "Playground", "Variants", "Anatomy", "Guidelines", "Accessibility", "Code"]
    for g, slugs in portal.COMPONENT_GROUPS:
        for sl in slugs:
            p = pages[sl]
            demos = [(t, P(h)) for t, h in portal.variant_list(p, lib)]
            mat = p.get("maturity", "stable")
            nav["Components"].append((f"c-{sl}", p["title"], g))
            gal = "".join(f'<figure class="tile{" wide" if len(demos) == 1 or any(k.replace("PFX-", pfx + "-") in h for k in WIDE) else ""}"><div class="stage">{h}</div><figcaption>{esc(t)}</figcaption></figure>' for t, h in demos)
            rel = "".join(f'<li><a href="#c-{r}">{esc(pages[r]["title"])}</a></li>' for r in p.get("related", []) if r in pages) or "<li>None</li>"
            var = "".join(f'<h3>{esc(t)}</h3><figure class="tile wide"><div class="stage">{h}</div></figure><details class="src"><summary>Show code</summary><div class="codebox"><button class="copy" type="button">Copy</button><pre><code>{esc(pretty_html(h))}</code></pre></div></details>' for t, h in demos)
            states = '<h3>Interaction states</h3><div class="states" data-states></div>' if p.get("states") else ""
            anat = "".join(f"<li>{esc(x)}</li>" for x in p.get("anatomy", []))
            style_rows = portal.STYLE_MAP.get(sl) or [("Component", "", t) for t in p.get("tokens", [])]
            stbl = "".join(f'<tr><td>{esc(e)}</td><td>{esc(pp)}</td><td>{portal.swatch(portal.resolve(t[2:], light)) if t.startswith("--") else ""}<code>{esc(t)}</code></td></tr>' for e, pp, t in style_rows)
            do = "".join(f"<li>{esc(x)}</li>" for x in p.get("do", []))
            dont = "".join(f"<li>{esc(x)}</li>" for x in p.get("dont", []))
            a11y = "".join(f"<li>{esc(x)}</li>" for x in p.get("a11y", []))
            keys = "".join(f"<tr><td><kbd>{esc(k)}</kbd></td><td>{esc(v)}</td></tr>" for k, v in p.get("keys", []))
            first = demos[0][1] if demos else ""
            react = portal.html_to_jsx(first, pfx) if first else ""
            classes = " ".join(f"<code>{esc(c.replace('PFX-', pfx + '-'))}</code>" for c in p.get("classes", []))
            tabbar = "".join(f'<button role="tab" type="button" data-tab="{t.lower()}" aria-selected="{"true" if i == 0 else "false"}">{t}</button>' for i, t in enumerate(tabs))
            meta = (f'<button type="button" class="mlink" data-jump="playground">{ic("square-play", 14)}Open playground</button>'
                    + (f'<a class="mlink" href="{esc(links["figma"])}" target="_blank" rel="noopener">{ic("figma", 14)}Figma</a>' if links.get("figma") else "")
                    + (f'<a class="mlink" href="{esc(links["github"])}" target="_blank" rel="noopener">{ic("github", 14)}Source</a>' if links.get("github") else ""))
            body = f"""<div class="band"><p class="eyebrow"><span>Components</span><span aria-hidden="true">/</span><span>{esc(g)}</span><span class="st st-{mat}">{mat.capitalize()}</span></p><h1>{esc(p['title'])}</h1><p class="blead">{esc(p.get('summary', ''))}</p><div class="meta">{meta}</div>
<div class="tabs" role="tablist" aria-label="{esc(p['title'])}">{tabbar}</div></div>
<div class="tp" data-panel="overview"><h2>All variants</h2><div class="tiles">{gal}</div><h2>When to use</h2><ul>{''.join(f'<li>{esc(x)}</li>' for x in p.get('when', []))}</ul><h2>Related components</h2><ul>{rel}</ul></div>
<div class="tp" data-panel="playground" hidden><div class="play" data-play="{sl}"><div class="pmain"><div class="pbar"><span>Preview</span><div class="seg" data-pdir><button type="button" aria-pressed="true" data-v="ltr">LTR</button><button type="button" aria-pressed="false" data-v="rtl">RTL</button></div><div class="seg" data-ptheme><button type="button" aria-pressed="true" data-v="light">Light</button><button type="button" aria-pressed="false" data-v="dark">Dark</button></div></div><div class="pstage"></div><div class="codebox"><button class="copy" type="button">Copy</button><pre><code class="pcode"></code></pre></div></div>
<aside class="props"><div class="props-h"><b>Properties</b><button type="button" class="reset" aria-label="Reset properties" title="Reset">{ic("rotate-ccw", 15)}</button></div><div class="pctl"></div></aside></div></div>
<div class="tp" data-panel="variants" hidden>{states}<h2>Variants and sizes</h2>{var}</div>
<div class="tp" data-panel="anatomy" hidden><h2>Parts</h2><ol>{anat}</ol><h2>Styles</h2><table class="tbl"><thead><tr><th>Element</th><th>Property</th><th>Token</th></tr></thead><tbody>{stbl}</tbody></table></div>
<div class="tp" data-panel="guidelines" hidden><div class="dd"><div class="do"><h3>Do</h3><ul>{do}</ul></div><div class="dont"><h3>Don&#39;t</h3><ul>{dont}</ul></div></div></div>
<div class="tp" data-panel="accessibility" hidden><h2>Requirements</h2><ul>{a11y}</ul>{f'<h2>Keyboard</h2><table class="tbl"><thead><tr><th>Key</th><th>Action</th></tr></thead><tbody>{keys}</tbody></table>' if keys else ''}<p class="note">Meets WCAG 2.2 AA when used as shown: contrast from the tokens, visible focus, labels on every control.</p></div>
<div class="tp" data-panel="code" hidden><h2>HTML</h2><div class="codebox"><button class="copy" type="button">Copy</button><pre><code>{esc(pretty_html(first))}</code></pre></div>
<h2>React</h2><div class="codebox"><button class="copy" type="button">Copy</button><pre><code>{esc(react)}</code></pre></div>
<h2>Properties</h2>{P(portal.props_table(p)).replace('ds-table', 'tbl').replace('ds-props', 'props-t')}<h2>Classes</h2><p class="classes">{classes}</p></div>"""
            view(f"c-{sl}", f"Components / {g.replace('/', ' / ')} / {p['title']}", body)
            if p.get("template"):
                play[sl] = {"tpl": P(p["template"]).replace("AVATAR_URL", "AVATAR_URL"), "args": p.get("args", []), "states": p.get("states") or []}

    # ------------------------------------------------------------- Patterns
    view("p-dashboard", "Patterns / Dashboards", page_head("Dashboards", "Show what needs attention first, then detail on demand. Operations dashboard, sample content.")
         + f'<div class="dashwrap">{P(dashboard.operations_dashboard())}</div>')
    ch, sec = "", None
    for section, _t, h in charts.examples():
        if section != sec:
            ch += ("</div>" if sec else "") + f'<h2>{esc(section)}</h2><div class="{pfx}-viz-grid">'
            sec = section
        ch += P(h)
    ch += "</div>"
    chooser = "".join(f"<tr><td>{esc(a)}</td><td><b>{esc(b)}</b></td><td>{esc(c)}</td></tr>" for a, b, c in charts.CHOOSER)
    view("p-dataviz", "Patterns / Data visualization", page_head("Data visualization", f"Charts on Chart.js {CHARTJS}, themed by the chart tokens. They animate into view; click a legend item to hide a series. Sample data.")
         + f'<h2>Choose a chart</h2><table class="tbl"><thead><tr><th>You want to show</th><th>Use</th><th>Example</th></tr></thead><tbody>{chooser}</tbody></table>' + ch)
    beh = "".join(f"<h3>{esc(t)}</h3><ul>" + "".join(f"<li>{esc(x)}</li>" for x in items) + "</ul>" for t, items in FL.BEHAVIOUR)
    cbox = lambda code: f'<div class="codebox"><button class="copy" type="button">Copy</button><pre><code>{esc(code)}</code></pre></div>'  # noqa: E731
    view("p-filters", "Patterns / Search and filters", page_head("Search and filters", "A filter system for list and table screens: toolbar search, a two-level filter menu with date ranges, sentence chips, status tabs, an empty state and pagination. Sample data.")
         + '<div class="flwrap" data-filter-demo></div>'
         + f"<h2>Behaviour</h2>{beh}<h2>State and logic</h2>{cbox(FL.LOGIC)}<h2>Accessibility</h2><ul>{''.join(f'<li>{esc(x)}</li>' for x in FL.A11Y)}</ul>"
         + f"<h2>Prompt for other apps</h2><p>Use this prompt to build the same behaviour in another app with its own components. Fill in the two brackets.</p>{cbox(FL.PROMPT)}")
    import emails as EM
    _ts = EM.build(cfg, scales, logo, preview=True, mark=True)
    _mail = "".join(f'<h2>{g}</h2>' + "".join(
        f'<h3 style="margin:1.5rem 0 .4rem">{esc(t["name"])}</h3><p class="note" style="margin:0 0 .6rem"><b>Subject:</b> {esc(t["subject"])} · <b>Preheader:</b> {esc(t["preheader"])} · <code>src/emails/{t["key"]}.html</code></p>{t["body"]}'
        for t in _ts if t["group"] == g) for g in EM.GROUPS)
    view("p-emails", "Patterns / Email templates", page_head("Email templates", "Every account, sign-in, password and notification email, in the brand style. Email-safe HTML with inline styles; production files with merge tags are in src/emails/.")
         + '<h2>Rules</h2><ul>' + "".join(f"<li>{esc(r)}</li>" for r in EM.RULES) + "</ul>" + _mail)
    nav["Patterns"] = [("p-dashboard", "Dashboards", None), ("p-filters", "Search and filters", None), ("p-emails", "Email templates", None), ("p-dataviz", "Data visualization", None)]

    # ------------------------------------------------------------- Resources
    view("r-install", "Resources / Installation", page_head("Installation", "Set up the design system from scratch, then use it in any web app.")
         + "<h2>Set up from scratch</h2>" + "".join(f"<h3>{esc(h)}</h3><p>{t}</p>" + cbox(code) for h, t, code, _ in portal.setup_steps(cfg))
         + f"""
<h2>Use it in your app</h2><h3>1. Tokens and styles</h3><p>Copy <code>src/tokens/tokens.css</code> and <code>src/styles/components/</code> into your app and load them once.</p>
<div class="codebox"><button class="copy" type="button">Copy</button><pre><code>&lt;link rel="stylesheet" href="/tokens/tokens.css"&gt;
&lt;link rel="stylesheet" href="/styles/components/index.css"&gt;</code></pre></div>
<h3>2. Icons and charts</h3><div class="codebox"><button class="copy" type="button">Copy</button><pre><code>npm i lucide chart.js</code></pre></div>
<h3>3. Use the classes</h3><div class="codebox"><button class="copy" type="button">Copy</button><pre><code>&lt;button class="{pfx}-btn"&gt;Continue&lt;/button&gt;</code></pre></div>
<h3>Dark mode and Arabic</h3><p>Set <code>data-theme="dark"</code> on any element for dark mode, and <code>dir="rtl"</code> for Arabic.</p>""")
    nav["Resources"] = [("r-install", "Installation", None)]

    # ------------------------------------------------------------- sidebar
    def item(vid, label):
        return f'<a class="ni" href="#{vid}" data-nav="{vid}">{ic("file-text", 15)}<span>{esc(label)}</span></a>'
    side = item("welcome", "Welcome") + item("catalogue", "Catalogue")
    for secn, items in nav.items():
        inner = ""
        if secn == "Components":
            tops = list(dict.fromkeys(g.split("/")[0] for g, _ in portal.COMPONENT_GROUPS))
            for top in tops:
                body_ = ""
                for g, _ in portal.COMPONENT_GROUPS:
                    if g.split("/")[0] != top:
                        continue
                    gi = "".join(item(v, l) for v, l, gg in items if gg == g)
                    if "/" in g:
                        body_ += f'<details class="folder sub" open><summary>{ic("folder", 15)}<span>{esc(g.split("/", 1)[1])}</span></summary><div class="fitems">{gi}</div></details>'
                    else:
                        body_ += gi
                inner += f'<details class="folder" open><summary>{ic("folder", 15)}<span>{esc(top)}</span></summary><div class="fitems">{body_}</div></details>'
        else:
            inner = "".join(item(v, l) for v, l, _ in items)
        side += f'<details class="nsec" open><summary>{esc(secn)}</summary>{inner}</details>'

    charts_js = as_classic(charts.JS.replace("'PFX'", f"'{pfx}'"),
                           [(r"import \{ Chart, registerables \} from 'chart\.js';", "const Chart = window.Chart; const registerables = [];")])
    _dt_src = (HERE / "datatable.js").read_text(encoding="utf-8").replace("const P = 'PFX';", f"const P = '{pfx}';")
    _dt_smp = (HERE / "datatable-samples.js").read_text(encoding="utf-8")
    inter_js = as_classic((HERE / "interactions.js").read_text(encoding="utf-8").replace("PFX-", pfx + "-"),
                          [(r"import \{ createIcons, icons \} from 'lucide';", "const { createIcons, icons } = window.lucide || { createIcons() {}, icons: {} };"),
                           (r"import \{ createDataTable \} from './datatable\.js';", lambda m: _dt_src),
                           (r"import \{ missionOptions, cellTypeTables \} from './datatable-samples\.js';", lambda m: _dt_smp)])
    filters_js = as_classic(FL.JS.replace("const P = 'PFX';", f"const P = '{pfx}';"), [])
    demo_js = as_classic(FL.DEMO_JS.replace("PFX-", pfx + "-"), [(r"import \{ createFilterList \} from './index\.js';", "")])
    play_js = "const PLAY = {" + ",".join(
        f'{json.dumps(k)}:{{tpl:{v["tpl"]},args:{json.dumps(v["args"])},states:{json.dumps(v["states"])}}}' for k, v in play.items()) + "};"

    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(name)}</title>
<meta name="claude:search" content="{esc(name)} documentation portal in a Storybook-style layout: a collapsible sidebar of foundations, {n_comp} components and patterns, and pages with a dark header band and tabs for overview, live playground, variants, anatomy, guidelines, accessibility and code. Includes animated charts and an operations dashboard. Similar to Storybook or a design system docs site.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?{gf}&display=swap">
<style>
/* VOICE: calm product documentation, like the Storybook portal.
   IDEA: the design system portal itself: frame, sidebar, card, header band with tabs.
   PICTURE: live components, playground and charts. COLOUR/TYPE: brand tokens; neutral greys for the chrome.
   LAYOUT: grey frame, 264px sidebar, rounded content card; sidebar becomes a drawer under 860px. */
{tokens_css}
:root{{color-scheme:light;--frame:#F4F4F5;--line:#ECECEC;--ink:#18181B;--mut:#71717A;--sel:#18181B;--hov:#E9E9EB}}
:root[data-theme=dark]{{color-scheme:dark;--frame:#0E0F11;--line:#26282C;--ink:#F4F4F5;--mut:#A1A1AA;--sel:#F4F4F5;--hov:#1C1D20}}
*{{box-sizing:border-box;min-width:0}}
html,body{{height:100%}}
body{{margin:0;background:var(--frame);color:var(--ink);font:15px/1.55 var(--font-body);overflow:hidden}}
code,kbd,pre{{font-family:var(--font-mono)}}code{{font-size:.82em;overflow-wrap:anywhere}}
.sr-only{{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style>
</head>
<body>
<style>
.app{{display:grid;grid-template-columns:264px minmax(0,1fr);height:100vh}}
body.nav-off .app{{grid-template-columns:0 minmax(0,1fr)}}
.side{{display:flex;flex-direction:column;overflow:hidden;padding:12px 10px 10px 12px}}
body.nav-off .side{{visibility:hidden}}
.shead{{display:flex;align-items:center;gap:.6rem;padding:6px 4px 12px}}
.shead img{{width:32px;height:32px;border-radius:8px}}.shead b{{font:600 15px var(--font-heading)}}.shead small{{color:var(--mut);font-size:12px}}
.ibtn{{display:inline-grid;place-items:center;width:32px;height:32px;margin-inline-start:auto;border:0;border-radius:8px;background:none;color:var(--mut);cursor:pointer}}
.ibtn:hover{{background:var(--hov);color:var(--ink)}}.ibtn:focus-visible,.ni:focus-visible{{outline:2px solid var(--ink);outline-offset:1px}}
.sfind{{display:flex;align-items:center;gap:.4rem;margin:0 2px 10px;padding:0 10px;height:36px;border:1px solid var(--line);border-radius:10px;background:color-mix(in srgb,var(--frame) 60%,#fff);color:var(--mut)}}
:root[data-theme=dark] .sfind{{background:#17181B}}
.sfind input{{flex:1;border:0;background:none;font:14px var(--font-body);color:var(--ink);outline:0}}
.stree{{overflow:auto;flex:1;padding-bottom:12px}}
.nsec{{margin-top:10px}}.nsec>summary{{list-style:none;cursor:pointer;padding:6px 8px;font:500 13px var(--font-body);color:var(--mut);display:flex;gap:.35rem;align-items:center}}
.nsec>summary::before,.folder>summary::before{{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg) translate(-2px,-1px);transition:transform .15s;opacity:.7}}
.nsec:not([open])>summary::before,.folder:not([open])>summary::before{{transform:rotate(-45deg)}}
summary::-webkit-details-marker{{display:none}}
.folder>summary{{list-style:none;cursor:pointer;display:flex;gap:.45rem;align-items:center;padding:6px 8px 6px 14px;font-size:14px;border-radius:8px}}
.folder>summary:hover{{background:var(--hov)}}.folder.sub>summary{{padding-inline-start:8px}}.fitems{{margin-inline-start:22px;border-inline-start:1px solid var(--line);padding-inline-start:4px}}
.ni{{display:flex;gap:.55rem;align-items:center;padding:6px 10px;margin:1px 0;border-radius:8px;color:var(--ink);text-decoration:none;font-size:14px}}
.nsec>.ni{{padding-inline-start:14px}}
.ni svg{{color:var(--mut);flex:none}}.ni:hover{{background:var(--hov)}}
.ni[aria-current=page]{{background:var(--sel);color:var(--frame);font-weight:600}}.ni[aria-current=page] svg{{color:var(--frame)}}
.card{{display:flex;flex-direction:column;margin:10px 10px 10px 0;border:1px solid var(--line);border-radius:16px;background:var(--surface);overflow:hidden}}
body.nav-off .card{{margin-inline-start:10px}}
.bar{{display:flex;align-items:center;gap:.5rem;min-height:48px;padding:6px 12px;border-bottom:1px solid var(--line)}}
.bar .crumb{{font-size:13px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.bar .grow{{flex:1}}
.pill{{display:inline-flex;align-items:center;height:28px;padding:0 10px;border:1px solid var(--line);border-radius:7px;font:600 12px var(--font-body);color:var(--ink);background:none}}
.seg{{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--line);border-radius:8px}}
.seg button{{height:26px;padding:0 10px;border:0;border-radius:6px;background:none;font:600 12px var(--font-body);color:var(--mut);cursor:pointer}}
.seg button[aria-pressed=true]{{background:var(--hov);color:var(--ink)}}
#show-nav{{display:none;margin:0}}body.nav-off #show-nav{{display:inline-grid}}
.scroll{{flex:1;overflow:auto;scroll-behavior:smooth}}
.page{{max-width:1120px;margin:0 auto;padding:28px clamp(16px,3vw,40px) 56px}}
.scrim{{display:none}}
@media (max-width:860px){{
  .app,body.nav-off .app{{grid-template-columns:minmax(0,1fr)}}
  .side{{position:fixed;inset:0 auto 0 0;width:min(300px,86vw);z-index:30;background:var(--frame);transform:translateX(-100%);transition:transform .2s;visibility:visible!important}}
  body.nav-open .side{{transform:none}}body.nav-open .scrim{{display:block;position:fixed;inset:0;z-index:25;background:rgb(0 0 0/.3)}}
  .card{{margin:0!important;border:0;border-radius:0}}#show-nav{{display:inline-grid!important}}#hide-nav{{display:none}}
}}
</style>
<div class="app">
<aside class="side" aria-label="Design system navigation">
  <div class="shead"><img src="{logo}" alt=""><b>{esc(short)}</b><small>v{esc(cfg['version'])}</small>
    <button class="ibtn" id="hide-nav" type="button" aria-label="Collapse sidebar" title="Collapse sidebar">{ic("panel-left", 18)}</button></div>
  <label class="sfind">{ic("search", 15)}<input id="nav-q" type="search" placeholder="Find components" aria-label="Find in navigation"></label>
  <nav class="stree">{side}</nav>
</aside>
<div class="scrim" id="scrim"></div>
<main class="card">
  <div class="bar"><button class="ibtn" id="show-nav" type="button" aria-label="Expand sidebar" title="Expand sidebar">{ic("panel-left", 18)}</button>
    <span class="crumb" id="crumb"></span><span class="grow"></span><span class="pill">v{esc(cfg['version'])}</span>
    <div class="seg" id="dir-seg" role="group" aria-label="Text direction"><button type="button" aria-pressed="true" data-v="ltr">LTR</button><button type="button" aria-pressed="false" data-v="rtl">RTL</button></div>
  </div>
  <div class="scroll" id="scroll"><div class="page" id="page">
<style>
{COMPONENT_CSS.replace("PFX-", pfx + "-")}
.ph h1,.band h1{{font:700 clamp(28px,3.4vw,40px)/1.1 var(--font-heading);margin:0 0 .4rem;text-wrap:balance}}
.lead{{font-size:1.05rem;color:var(--text-muted);margin:0 0 1.5rem;max-width:68ch}}
.page h2{{font:600 1.2rem var(--font-heading);margin:2rem 0 .85rem}}.page h3{{font:600 1rem var(--font-heading);margin:1.5rem 0 .6rem}}
.page ul,.page ol{{padding-inline-start:1.2rem}}.page li{{margin:.25rem 0}}.page a{{color:var(--primary-700)}}
.welcome .lockup{{display:inline-flex;align-items:center;gap:.8rem;padding:.6rem 1rem .6rem .6rem;border:1px solid var(--line);border-radius:14px}}
.lockup img{{width:44px;height:44px;border-radius:10px}}.lockup b{{display:block;font:600 1.05rem var(--font-heading)}}.lockup span{{font-size:.85rem;color:var(--text-muted)}}
.w-title{{font:700 clamp(32px,4vw,48px)/1.05 var(--font-heading);margin:1.25rem 0 .6rem}}
.chips{{display:flex;flex-wrap:wrap;gap:.5rem}}.chips span{{padding:.3rem .7rem;border-radius:999px;background:var(--surface-muted);font-size:.82rem;font-weight:500}}
.hero-art svg{{width:100%;height:auto;margin-top:1.5rem;border-radius:16px}}
.wtiles{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:.75rem}}
.wtile{{display:grid;gap:.2rem;padding:1rem;border:1px solid var(--line);border-radius:12px;text-decoration:none;color:var(--text)!important;transition:border-color .15s}}
.wtile:hover{{border-color:var(--ink)}}.wtile span{{font-size:.85rem;color:var(--text-muted)}}
.wprin{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:.75rem}}
.wprin div{{display:grid;gap:.2rem;padding:.9rem 1rem;border-radius:12px;background:var(--surface-muted);border-inline-start:3px solid var(--ink)}}.wprin span{{font-size:.88rem;color:var(--text-muted)}}
.wnews{{display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;padding:.8rem 1rem;border:1px solid var(--line);border-radius:12px;font-size:.9rem}}
.credit{{margin:2rem 0 0;padding-top:1rem;border-top:1px solid var(--line);font-size:.75rem;color:var(--text-muted)}}.w-head{{display:flex;align-items:center;gap:.85rem;margin-bottom:.5rem}}.w-head .w-title{{margin:0}}.w-mark{{width:40px;height:40px;border-radius:10px;object-fit:contain}}.w-status::before{{content:"";display:inline-block;width:7px;height:7px;margin-inline-end:.35rem;border-radius:50%;background:#16a34a;vertical-align:middle}}.mlink{{color:inherit}}.credit a{{color:inherit!important;text-decoration:none}}.credit a:hover{{text-decoration:underline}}
.csearch{{display:flex;align-items:center;gap:.6rem;max-width:520px;height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;margin-bottom:.5rem}}
.csearch input{{flex:1;border:0;background:none;font:16px var(--font-body);color:var(--text);outline:0}}#cat-n{{font-size:.85rem;color:var(--text-muted);white-space:nowrap}}
.cgrid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:1rem}}
.ccard{{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;overflow:hidden;text-decoration:none;color:var(--text)!important;transition:border-color .15s}}
.ccard:hover{{border-color:#D4D4D8}}
.cprev{{height:150px;overflow:hidden;background:var(--surface-muted);border-bottom:1px solid var(--line);display:flex;justify-content:center;padding-top:1rem;pointer-events:none}}
.cprev-in{{transform:scale(.72);transform-origin:top center;width:139%;display:flex;justify-content:center}}
.cbody{{padding:.85rem 1rem}}.cbody b{{font-weight:600}}.cbody p{{margin:.35rem 0 0;font-size:.85rem;color:var(--text-muted)}}
.st{{display:inline-block;margin-inline-start:.4rem;padding:.1rem .5rem;border-radius:999px;font:600 .72rem var(--font-body);background:var(--success-50);color:var(--success-800);vertical-align:middle}}
.st-beta{{background:var(--warning-50);color:var(--warning-800)}}
.sw-row{{display:grid;grid-template-columns:100px minmax(0,1fr);gap:1rem;align-items:center;margin-bottom:.5rem}}.sw-row p{{margin:0;font-weight:600}}
.sw-steps{{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px}}
.ds-swatches{{display:grid;grid-template-columns:repeat(11,1fr);gap:4px;margin:.5rem 0 1.25rem}}
.ds-swatch{{border:0;border-radius:8px;min-height:118px;padding:.45rem .35rem;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;font:500 .64rem/1.25 var(--font-body);text-align:start;cursor:pointer;box-shadow:inset 0 0 0 1px rgb(0 0 0/.06)}}
.ds-swatch small{{font-size:.58rem;opacity:.8;font-weight:400}}.ds-h3{{margin:1.5rem 0 .5rem}}.ds-hint{{color:var(--text-muted);margin:0 0 .75rem}}
@media(max-width:800px){{.ds-swatches{{grid-template-columns:repeat(4,1fr)}}}}
.sw{{display:flex;flex-direction:column;justify-content:flex-end;min-height:62px;padding:.35rem;border:0;border-radius:8px;font:500 .64rem/1.25 var(--font-body);text-align:start;cursor:pointer}}
.cps,.rds{{display:flex;flex-wrap:wrap;gap:1.25rem}}.cp,.rd{{display:grid;justify-items:center;gap:.4rem}}
.cp span{{width:44px;height:44px;border-radius:10px}}.rd span{{width:72px;height:72px;background:var(--primary-100);border:1px solid var(--primary-300)}}
.fonts{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:.75rem}}
.font{{display:grid;gap:.15rem;padding:1rem;border:1px solid var(--line);border-radius:12px}}.font span{{font-size:2.4rem;line-height:1}}.font small{{color:var(--text-muted)}}
.ty,.sp{{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:.75rem;align-items:center;padding:.4rem 0;border-bottom:1px solid var(--line)}}
.ty span{{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}.ty small,.sp small{{color:var(--text-muted);font-size:.75rem}}
.sp span{{height:10px;border-radius:3px;background:var(--primary-400);max-width:100%}}
.band{{margin-bottom:1.5rem}}
.eyebrow{{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:0 0 .6rem;font-size:.8125rem;color:var(--text-muted)}}.eyebrow .st{{margin-inline-start:.25rem}}
.band h1{{font:600 2rem/1.15 var(--font-heading);letter-spacing:-.02em;margin:0 0 .4rem;color:var(--text)}}
.blead{{margin:0 0 1rem;font-size:1rem;color:var(--text-muted);max-width:68ch}}
.meta{{display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:1.1rem}}
.mlink{{display:inline-flex;align-items:center;gap:.4rem;height:30px;padding:0 .75rem;border:1px solid var(--line);border-radius:8px;background:var(--surface);font:500 .8125rem var(--font-body);color:var(--text)!important;text-decoration:none;cursor:pointer}}
.mlink:hover{{border-color:#D4D4D8;background:var(--surface-muted)}}.mlink svg{{color:var(--text-muted)}}
.tabs{{position:sticky;top:0;z-index:5;display:flex;gap:.25rem;overflow-x:auto;scrollbar-width:none;background:var(--surface);border-bottom:1px solid var(--line)}}
.tabs button{{position:relative;flex:none;padding:.75rem .7rem .7rem;border:0;background:none;color:var(--text-muted);font:500 .875rem var(--font-body);cursor:pointer}}
.tabs button::after{{content:"";position:absolute;inset-inline:.7rem;bottom:-1px;height:2px;border-radius:2px;background:transparent}}
.tabs button:hover{{color:var(--text)}}.tabs button[aria-selected=true]{{color:var(--text);font-weight:600}}.tabs button[aria-selected=true]::after{{background:var(--text)}}
.tabs button:focus-visible{{outline:2px solid var(--focus-ring);outline-offset:-2px}}
.tiles{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:1rem}}
.tile{{margin:0;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;overflow:hidden}}
.tile:has([data-datepicker]),.tile:has([data-datepicker]) .stage,.pmain:has([data-datepicker]){{overflow:visible}}.tile:has([data-datepicker]){{position:relative;z-index:2}}.tile.wide{{grid-column:1/-1}}.tile.wide .stage>*{{width:100%}}
.stage{{flex:1;display:flex;align-items:center;justify-content:center;padding:1.75rem 1.25rem;background:var(--surface-muted);overflow:auto;min-height:130px}}.stage>*{{max-width:100%}}
.tile figcaption{{padding:.55rem .9rem;font-size:.82rem;font-weight:500;border-top:1px solid var(--line)}}
.states{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,180px),1fr));gap:.75rem}}
.states figure{{margin:0;border:1px solid var(--line);border-radius:12px;overflow:hidden}}.states .stage{{min-height:110px;padding:1rem}}
.states figcaption{{padding:.45rem .75rem;font-size:.8rem;border-top:1px solid var(--line)}}
.src summary{{cursor:pointer;margin:.5rem 0;font-size:.85rem;font-weight:600;color:var(--text-muted)}}
.codebox{{position:relative;border-radius:10px;background:#16181C;color:#E4E4E7;margin:.5rem 0 1rem}}
.codebox pre{{margin:0;padding:1rem 1.1rem;overflow:auto;font-size:.8rem;line-height:1.55;max-height:420px}}
.copy{{position:absolute;top:8px;inset-inline-end:8px;padding:.2rem .6rem;border:1px solid rgb(255 255 255/.2);border-radius:6px;background:#26282C;color:#E4E4E7;font:600 .72rem var(--font-body);cursor:pointer}}
.copy.ok{{background:var(--success-600);border-color:transparent}}
.play{{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:1.25rem;align-items:start}}
@media (max-width:1100px){{.play{{grid-template-columns:1fr}}}}
.pmain{{border:1px solid var(--line);border-radius:12px;overflow:hidden}}
.pbar{{display:flex;gap:.5rem;align-items:center;padding:.5rem .75rem;border-bottom:1px solid var(--line);font-size:.8rem;font-weight:600;color:var(--text-muted)}}.pbar span{{flex:1}}
.pstage{{display:flex;align-items:center;justify-content:center;min-height:220px;padding:2rem;background:var(--surface)}}.pstage>*{{max-width:100%}}
.pmain .codebox{{margin:0;border-radius:0}}
.props{{position:sticky;top:0;border:1px solid var(--line);border-radius:12px;padding:.25rem 1rem .75rem}}
.props-h{{display:flex;align-items:center;justify-content:space-between;padding:.6rem 0}}.props-h b{{font:600 .9rem var(--font-heading)}}
.reset{{display:inline-grid;place-items:center;width:28px;height:28px;border:1px solid var(--line);border-radius:6px;background:none;color:var(--text-muted);cursor:pointer}}
.pcat{{margin:.8rem 0 .2rem;font:600 .75rem var(--font-body);color:var(--text-muted)}}
.prow{{display:grid;grid-template-columns:96px minmax(0,1fr);gap:.75rem;align-items:center;padding:.45rem 0;border-bottom:1px solid var(--line)}}
.prow>label,.prow>span{{font-size:.82rem;font-weight:500;word-break:break-word}}
.prow input[type=text],.prow select{{width:100%;height:32px;padding:0 .6rem;border:1px solid var(--line);border-radius:8px;background:#FAFAFA;font:16px var(--font-body);font-size:.82rem;color:var(--text)}}
:root[data-theme=dark] .prow input[type=text],:root[data-theme=dark] .prow select{{background:#17181B}}
.prow input:focus,.prow select:focus{{outline:0;border-color:var(--color-primary)}}
.prow input[type=range]{{width:100%}}
.sw2{{position:relative;width:34px;height:20px;border:0;border-radius:999px;background:#D4D4D8;cursor:pointer;padding:0}}
.sw2::after{{content:"";position:absolute;top:2px;inset-inline-start:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}}
.sw2[aria-checked=true]{{background:var(--color-primary)}}.sw2[aria-checked=true]::after{{transform:translateX(14px)}}[dir=rtl] .sw2[aria-checked=true]::after{{transform:translateX(-14px)}}
.prow .seg{{flex-wrap:wrap}}
.tbl,.ds-table{{width:100%;border-collapse:separate;border-spacing:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;font-size:.875rem;margin:.5rem 0 1.25rem;background:var(--surface)}}
.tbl th,.tbl td,.ds-table th,.ds-table td{{text-align:start;padding:.75rem 1rem;border-bottom:1px solid var(--line);vertical-align:middle}}
.tbl td+td,.tbl th+th,.ds-table td+td,.ds-table th+th{{border-inline-start:1px solid var(--line)}}
.tbl thead th,.ds-table thead th{{background:var(--surface-muted);color:var(--text-muted);font:600 .72rem/1.3 var(--font-body);text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}}
.tbl tbody tr:last-child td,.ds-table tbody tr:last-child td{{border-bottom:0}}
.tbl tbody tr:hover td,.ds-table tbody tr:hover td{{background:var(--surface-muted)}}
.props-t .ds-props-cat td,.tbl .ds-props-cat td{{background:var(--surface-muted);font:600 .72rem var(--font-body);color:var(--text-muted)}}
.ds-opt{{display:inline-block;margin:0 .25rem .25rem 0;padding:0 .45rem;border:1px solid var(--line);border-radius:999px;font:500 .75rem/1.6 var(--font-mono)}}
.ds-sw{{display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid rgb(0 0 0/.1);vertical-align:middle;margin-inline-end:.4rem}}
.dd{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:1rem}}
.dd>div{{padding:1rem 1.25rem;border-radius:10px;border-top:4px solid}}.do{{background:var(--success-50);border-color:var(--success-600)!important}}.dont{{background:var(--error-50);border-color:var(--error-600)!important}}
.dd h3{{margin:0 0 .25rem}}
.note{{padding:.75rem 1rem;border-radius:10px;background:var(--surface-muted);font-size:.9rem}}
.classes code{{display:inline-block;margin:.15rem;padding:.1rem .4rem;border-radius:4px;background:var(--surface-muted)}}
kbd{{font-size:.75rem;padding:.1rem .4rem;border:1px solid var(--line);border-bottom-width:2px;border-radius:4px}}
{IG.CSS}
.flwrap{{padding:clamp(12px,2vw,20px);border:1px solid var(--line);border-radius:14px;margin-bottom:1rem}}
.dashwrap{{padding:clamp(12px,2vw,20px);border:1px solid var(--line);border-radius:14px;background:var(--surface)}}
@media (max-width:640px){{.sw-row{{grid-template-columns:1fr}}.sw-steps{{grid-template-columns:repeat(6,minmax(0,1fr))}}}}
</style>
{''.join(views)}
  </div></div>
</main>
</div>
<script src="https://cdn.jsdelivr.net/npm/lucide@{cfg['icons'].get('version', '1.89.0')}/dist/umd/lucide.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@{CHARTJS}/dist/chart.umd.min.js"></script>
<script>
{{
{IG.JS}
const LUCIDE_NAMES = {json.dumps(lu["names"])};
const IN = (() => {{
{inter_js}
return {{ init }};
}})();
const CH = (() => {{
{charts_js}
return {{ mountCharts, autoMountCharts }};
}})();
const FLT = (() => {{
{filters_js}
const DEMO = (() => {{
{demo_js}
return {{ mountFilterDemo }};
}})();
return DEMO;
}})();
const ic = (n, x = '') => `<i data-lucide="${{n}}" class="{pfx}-icon${{x ? ' ' + x : ''}}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const AVATAR = {json.dumps(avatar)};
{play_js.replace("./AVATAR_URL", "' + AVATAR + '")}
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const drawIcons = () => {{ try {{ window.lucide.createIcons({{ icons: window.lucide.icons }}); }} catch (e) {{}} }};
const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]));
const pretty = (s) => s.trim().replace(/>\\s*</g, '>\\n<');

/* ---- routing ---- */
function show(id) {{
  const v = document.getElementById('v-' + id) ? id : 'welcome';
  $$('.view').forEach((s) => {{ s.hidden = s.dataset.view !== v; }});
  const cur = document.getElementById('v-' + v);
  $('#crumb').textContent = cur.dataset.crumb;
  $$('.ni').forEach((a) => {{ if (a.dataset.nav === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }});
  $('#scroll').scrollTop = 0;
  document.body.classList.remove('nav-open');
  document.title = cur.dataset.crumb.split(' / ').pop() + ' · {esc(short)}';
  CH.mountCharts(document);
  const ig = cur.querySelector('[data-lucide-gallery]');
  if (ig && !ig.dataset.ready && window.lucide) {{ ig.dataset.ready = '1'; mountIconGallery(ig, {{ icons: window.lucide.icons, names: LUCIDE_NAMES, version: {json.dumps(lu["version"])} }}); }}
  const fd = cur.querySelector('[data-filter-demo]');
  if (fd && !fd.dataset.ready) {{ fd.dataset.ready = '1'; FLT.mountFilterDemo(fd); }}
}}
window.addEventListener('hashchange', () => show(location.hash.slice(1)));
document.addEventListener('click', (e) => {{ const a = e.target.closest('[data-pr]'); if (!a) return; e.preventDefault(); e.stopPropagation(); const t = document.getElementById('pr-' + a.dataset.pr); if (t) t.scrollIntoView({{ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }}); }}, true);

/* ---- sidebar ---- */
$('#hide-nav').addEventListener('click', () => document.body.classList.add('nav-off'));
$('#show-nav').addEventListener('click', () => {{ document.body.classList.remove('nav-off'); document.body.classList.toggle('nav-open'); }});
$('#scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));
document.addEventListener('keydown', (e) => {{ if (e.altKey && (e.key === 's' || e.key === 'S' || e.code === 'KeyS')) document.body.classList.toggle('nav-off'); }});
$('#nav-q').addEventListener('input', (e) => {{
  const q = e.target.value.trim().toLowerCase();
  $$('.ni').forEach((a) => {{ a.hidden = q && !a.textContent.toLowerCase().includes(q); }});
  $$('.folder,.nsec').forEach((d) => {{ if (q) d.open = true; d.hidden = q && !d.querySelector('.ni:not([hidden])'); }});
}});

/* ---- direction ---- */
$('#dir-seg').addEventListener('click', (e) => {{
  const b = e.target.closest('button'); if (!b) return;
  $$('#dir-seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('#page').dir = b.dataset.v;
}});

/* ---- catalogue search ---- */
$('#cat-q').addEventListener('input', (e) => {{
  const q = e.target.value.trim().toLowerCase(); let n = 0;
  $$('.ccard').forEach((c) => {{ const on = !q || c.dataset.name.includes(q); c.hidden = !on; if (on) n++; }});
  $$('.cgroup').forEach((g) => {{ g.hidden = !g.querySelector('.ccard:not([hidden])'); }});
  $('#cat-n').textContent = n + (n === 1 ? ' component' : ' components');
}});

/* ---- copy ---- */
document.addEventListener('click', (e) => {{
  const b = e.target.closest('.copy,[data-copy]'); if (!b) return;
  const text = b.dataset.copy || b.parentElement.querySelector('code')?.textContent || '';
  navigator.clipboard?.writeText(text).then(() => {{ if (b.classList.contains('copy')) {{ b.classList.add('ok'); b.textContent = 'Copied'; setTimeout(() => {{ b.classList.remove('ok'); b.textContent = 'Copy'; }}, 1200); }} }}).catch(() => {{}});
}});

/* ---- component tabs ---- */
document.addEventListener('click', (e) => {{
  const j = e.target.closest('[data-jump]'); if (j) {{ j.closest('.view').querySelector(`.tabs [data-tab="${{j.dataset.jump}}"]`)?.click(); return; }}
  const t = e.target.closest('.tabs [role=tab]'); if (!t) return;
  const view = t.closest('.view');
  $$('.tabs [role=tab]', view).forEach((x) => x.setAttribute('aria-selected', String(x === t)));
  $$('.tp', view).forEach((p) => {{ p.hidden = p.dataset.panel !== t.dataset.tab; }});
  if (t.dataset.tab === 'playground') playground(view.querySelector('[data-play]'));
  if (t.dataset.tab === 'variants') states(view);
}});
document.addEventListener('keydown', (e) => {{
  const t = e.target.closest('.tabs [role=tab]'); if (!t || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const all = $$('[role=tab]', t.parentElement), i = all.indexOf(t);
  const fwd = (e.key === 'ArrowRight') !== (getComputedStyle(t).direction === 'rtl');
  const n = all[(i + (fwd ? 1 : -1) + all.length) % all.length]; n.focus(); n.click();
}});

/* ---- playground: live properties ---- */
function playground(root) {{
  if (!root || root.dataset.ready) return; root.dataset.ready = '1';
  const spec = PLAY[root.dataset.play]; if (!spec) return;
  const def = Object.fromEntries(spec.args.map((a) => [a.name, a.default]));
  let state = {{ ...def }};
  const stage = $('.pstage', root), code = $('.pcode', root), ctl = $('.pctl', root);
  const render = () => {{ let h = ''; try {{ h = spec.tpl(state); }} catch (e) {{ h = '<p>Preview error</p>'; }}
    stage.innerHTML = h; code.textContent = pretty(h); drawIcons(); try {{ IN.init(stage); }} catch (e) {{}} }};
  const draw = () => {{
    let cat = null, out = '';
    spec.args.forEach((a) => {{
      if (a.cat !== cat) {{ cat = a.cat; out += `<p class="pcat">${{escH(cat)}}</p>`; }}
      const id = `pc-${{root.dataset.play}}-${{a.name}}`, v = state[a.name];
      let field;
      if (a.control === 'boolean') field = `<button type="button" class="sw2" role="switch" aria-checked="${{!!v}}" id="${{id}}" data-k="${{a.name}}" aria-label="${{escH(a.name)}}"></button>`;
      else if ((a.control === 'inline-radio' || a.control === 'radio') && a.options.length <= 4) field = `<div class="seg" role="group" aria-label="${{escH(a.name)}}">${{a.options.map((o) => `<button type="button" data-k="${{a.name}}" data-v="${{escH(o)}}" aria-pressed="${{o === v}}">${{escH(o)}}</button>`).join('')}}</div>`;
      else if (a.options) field = `<select id="${{id}}" data-k="${{a.name}}">${{a.options.map((o) => `<option ${{o === v ? 'selected' : ''}}>${{escH(o)}}</option>`).join('')}}</select>`;
      else if (a.control === 'range') field = `<input type="range" id="${{id}}" data-k="${{a.name}}" min="0" max="100" step="5" value="${{v}}">`;
      else if (a.control === 'number') field = `<input type="number" id="${{id}}" data-k="${{a.name}}" value="${{escH(v)}}">`;
      else field = `<input type="text" id="${{id}}" data-k="${{a.name}}" value="${{escH(v)}}">`;
      out += `<div class="prow" title="${{escH(a.desc)}}"><label for="${{id}}">${{escH(a.name)}}</label>${{field}}</div>`;
    }});
    ctl.innerHTML = out;
  }};
  ctl.addEventListener('input', (e) => {{ const k = e.target.dataset.k; if (!k) return; const a = spec.args.find((x) => x.name === k);
    state[k] = a.control === 'range' || a.control === 'number' ? Number(e.target.value) : e.target.value; render(); }});
  ctl.addEventListener('click', (e) => {{ const b = e.target.closest('button[data-k]'); if (!b) return;
    if (b.classList.contains('sw2')) {{ state[b.dataset.k] = !state[b.dataset.k]; b.setAttribute('aria-checked', String(state[b.dataset.k])); }}
    else {{ state[b.dataset.k] = b.dataset.v; $$(`button[data-k="${{b.dataset.k}}"]`, ctl).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }}
    render(); }});
  $('.reset', root).addEventListener('click', () => {{ state = {{ ...def }}; draw(); render(); }});
  root.addEventListener('click', (e) => {{ const b = e.target.closest('[data-pdir] button,[data-ptheme] button'); if (!b) return;
    $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (b.parentElement.hasAttribute('data-pdir')) stage.dir = b.dataset.v; else {{ stage.dataset.theme = b.dataset.v; stage.style.background = 'var(--surface)'; }} }});
  draw(); render();
}}
function states(view) {{
  const box = view.querySelector('[data-states]'); if (!box || box.dataset.ready) return; box.dataset.ready = '1';
  const spec = PLAY[view.dataset.view.slice(2)]; if (!spec) return;
  const def = Object.fromEntries(spec.args.map((a) => [a.name, a.default]));
  box.innerHTML = spec.states.map(([t, s]) => `<figure><div class="stage">${{spec.tpl({{ ...def, ...s }})}}</div><figcaption>${{escH(t)}}</figcaption></figure>`).join('');
  drawIcons();
}}

try {{ IN.init(document); }} catch (e) {{ console.error(e); }}
try {{ CH.autoMountCharts(); }} catch (e) {{ console.error(e); }}
show(location.hash.slice(1) || 'welcome');
drawIcons();
}}
</script>
</body>
</html>
"""
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"{out}  ({len(page) // 1024} KB) - {name} v{cfg['version']} - skill v{SKILL_VERSION}")


if __name__ == "__main__":
    main()
