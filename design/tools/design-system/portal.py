"""Storybook design-system portal generator.

Navigation (fixed):  Welcome / Catalogue / Foundations / Components / Patterns / Resources
Component pages:      MDX docs with tabs (Overview, Playground, Variants, Anatomy, Guidelines,
                      Accessibility, Code) + a stories file with Playground args/argTypes,
                      States and Variants stories.
"""
import json, re, html as H
from catalog import PAGES
import principles as PR
import accessibility as AX
from colors import STEPS, contrast, SYSTEM

TOP_ORDER = ["Welcome", "Catalogue"]
FOUNDATION_ORDER = ["Accessibility", "Colors", "Typography", "Spacing", "Grid and layout", "Elevation and shadows", "Border radius",
                    "Iconography", "Design tokens"]
PATTERN_ORDER = ["App shell", "Forms", "Dashboards", "Search and filters", "Email templates", "Data visualization", "AI and Copilot interactions",
                 "Error handling", "Loading experiences"]
RESOURCE_ORDER = ["Installation", "Figma library", "Developer resources", "Release notes", "Contribution guidelines"]
# Element / property / token tables (Anatomy tab). Pages not listed fall back to their token list.
STYLE_MAP = {
    "buttons": [("Container", "background", "--color-primary"), ("Container:hover", "background", "color-mix(--color-primary, 18% black)"),
                ("Container:focus", "outline", "--focus-ring"), ("Container:disabled", "background", "--neutral-200"),
                ("Label", "color", "--color-on-primary"), ("Label", "font-weight", "--btn-weight"), ("Icon", "size", "--icon-size"),
                ("Container", "radius", "--btn-radius"), ("Container", "height", "--control-height"), ("Container", "padding", "--btn-py / --btn-px")],
    "inputs": [("Label", "color", "--text"), ("Hint", "color", "--text-muted"), ("Field", "background", "--surface"),
               ("Field", "border", "--control-border"), ("Field:hover", "border", "--neutral-600"), ("Field:focus", "border", "--color-primary"),
               ("Field:focus", "ring", "--focus-ring"), ("Field:error", "border", "--error-600"), ("Error message", "color", "--error-700"),
               ("Field", "radius", "--control-radius"), ("Field", "height", "--control-height")],
    "select-and-dropdown": [("Field", "border", "--control-border"), ("Field", "radius", "--control-radius"), ("Menu", "background", "--surface"),
                            ("Menu", "shadow", "--shadow-lg"), ("Item:hover", "background", "--primary-50"), ("Item:hover", "color", "--primary-800")],
    "checkbox-and-radio": [("Control:checked", "accent", "--color-primary"), ("Control:focus", "outline", "--focus-ring"), ("Label", "color", "--text")],
    "toggle-and-switch": [("Track:off", "background", "--neutral-300"), ("Track:on", "background", "--color-primary"), ("Thumb", "background", "#FFFFFF"), ("Focus", "outline", "--focus-ring")],
    "badges-and-tags": [("Container", "radius", "--badge-radius"), ("Success", "background / text", "--success-100 / --success-800"),
                        ("Warning", "background / text", "--warning-100 / --warning-900"), ("Error", "background / text", "--error-100 / --error-800"),
                        ("Solid", "background / text", "--color-primary / --color-on-primary")],
    "cards": [("Container", "background", "--surface"), ("Container", "border", "--card-border"), ("Container", "radius", "--card-radius"),
              ("Container", "shadow", "--card-shadow"), ("Container:hover", "shadow", "--card-shadow-hover"), ("Container", "padding", "--card-pad"),
              ("Body", "color", "--text-muted")],
    "tabs": [("Tab", "color", "--text-muted"), ("Tab:selected", "color", "--primary-700"), ("Indicator", "border", "--color-primary"), ("Tab list", "border", "--border")],
    "tables-and-data-grids": [("Header", "background", "--table-header-bg"), ("Header", "color", "--table-header-color"), ("Header", "type", "--text-xs, --weight-semibold, --tracking-wide"),
                              ("Cell", "padding", "--table-cell-py --table-cell-px"), ("Row", "border", "--border"), ("Row:hover", "background", "--table-row-hover"),
                              ("Row:selected", "background", "--table-row-selected"), ("Row:warning", "background / edge", "--table-row-warning / --table-row-warning-edge"),
                              ("Row:disabled", "color", "--text-muted"), ("Select, input, chip", "height", "--table-control-height"), ("Pinned edge", "shadow", "--table-pin-shadow"),
                              ("Container", "radius / max height", "--radius-lg / --table-max-height"), ("Menu", "z-index", "--z-popover"), ("Header", "z-index", "--z-sticky")],
    "toast-notifications": [("Toast", "background", "--neutral-900"), ("Toast", "shadow", "--shadow-lg"), ("Success accent", "border", "--success-500"),
                            ("Error accent", "border", "--error-500"), ("Action", "color", "--primary-300")],
    "dialogs-and-modals": [("Backdrop", "background", "rgb(10 15 20 / .55)"), ("Panel", "background", "--surface"), ("Panel", "radius", "--radius-lg"),
                           ("Panel", "shadow", "--shadow-lg"), ("Footer", "background", "--surface-muted")],
    "navigation": [("Rail", "background", "--surface-muted"), ("Item", "color", "--text"), ("Item:hover", "background", "--neutral-100"),
                   ("Item:current", "background", "--primary-100"), ("Item:current", "color", "--primary-800"), ("Item", "radius", "--radius-md")],
    "progress-indicators": [("Track", "background", "--neutral-200"), ("Bar", "background", "--color-primary"), ("Step:done", "border", "--color-primary"),
                            ("Step:current", "border", "--color-secondary")],
    "segmented-meters": [("Segment", "background", "--neutral-200"), ("Segment:on", "background", "tone: --success-600 / --warning-500 / --error-600")],
    "chips": [("Container", "background", "--neutral-100"), ("Container (hover)", "background", "--neutral-200"), ("Container (selected)", "background", "--primary-50"),
              ("Container (selected)", "border", "--primary-200"), ("Label (selected)", "color", "--primary-800"), ("Container", "radius", "999px")],
    "skeleton-loaders": [("Block", "background", "--neutral-200"), ("Shimmer", "highlight", "--neutral-100"), ("Block", "radius", "--radius-sm")],
    "empty-states": [("Icon", "background", "--primary-50"), ("Icon", "color", "--primary-700"), ("Container", "border", "--neutral-300 (dashed)")],
}

# Grouped by purpose: one level, one obvious home per component. Order = sidebar and Catalogue order.
COMPONENT_GROUPS = [
    ("Actions", ["buttons"]),
    ("Forms", ["inputs", "select-and-dropdown", "checkbox-and-radio", "toggle-and-switch", "date-picker"]),
    ("Navigation", ["navigation", "tabs"]),
    ("Data display", ["tables-and-data-grids", "cards", "badges-and-tags", "chips", "avatars", "accordion"]),
    ("Feedback", ["progress-indicators", "segmented-meters", "skeleton-loaders", "toast-notifications", "empty-states"]),
    ("Overlays", ["dialogs-and-modals", "tooltips"]),
]
GROUP_LEVELS = [g for g, _ in COMPONENT_GROUPS]
_GROUP_OF = {sl: g for g, sls in COMPONENT_GROUPS for sl in sls}


def comp_group(page):
    if page["slug"] in _GROUP_OF:
        return _GROUP_OF[page["slug"]]
    return {"actions": "Actions", "forms": "Forms", "navigation": "Navigation", "data": "Data display", "display": "Data display",
            "feedback": "Feedback", "overlays": "Overlays", "common": "Data display", "app": "Navigation"}.get(page.get("group", ""), "Custom")


def group_label(g):
    """'Atoms/Forms' -> 'Atoms · Forms' for headings."""
    return g.replace("/", " · ")


def comp_title(page):
    """Sidebar path of a component's docs page, e.g. Components/Actions/Buttons."""
    return f"Components/{comp_group(page)}/{page['title']}"


def comp_doc_id(page):
    return slug(comp_title(page)) + "--docs"


MATURITY = {"stable": "Stable", "beta": "Beta", "experimental": "Experimental", "deprecated": "Deprecated"}


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def pascal(s):
    p = "".join(w.capitalize() for w in re.split(r"[^A-Za-z0-9]+", s) if w)
    return p if p and not p[0].isdigit() else "S" + p


def esc(s):
    return H.escape(str(s))


def jtext(s):
    """Text safe for JSX children."""
    return esc(s).replace("{", "&#123;").replace("}", "&#125;")


def html_block(markup, cls="dsdoc-html"):
    return f'<div className="{cls}" dangerouslySetInnerHTML={{{{ __html: {json.dumps(markup)} }}}} />'


def doc_link(kind, title, label=None):
    return f'<a href="./?path=/docs/{slug(kind)}-{slug(title)}--docs" target="_top">{esc(label or title)}</a>'


def parse_vars(css):
    root = css.split("[dir=rtl]")[0]
    light = dict(re.findall(r"--([\w-]+):([^;{}]+);", root))
    m = re.search(r"\[data-theme=dark\]\{(.*?)\}", css, re.S)
    dark = dict(re.findall(r"--([\w-]+):([^;{}]+);", m.group(1))) if m else {}
    return light, dark


def resolve(name, vars_, depth=0):
    v = vars_.get(name, "")
    m = re.fullmatch(r"var\(--([\w-]+)\)", v.strip())
    return resolve(m.group(1), vars_, depth + 1) if m and depth < 6 else v


def swatch(val):
    return f'<span class="ds-sw" style="background:{esc(val)}"></span>' if re.match(r"#[0-9A-Fa-f]{6}", val.strip()) else ""


# ------------------------------------------------------------------ HTML -> JSX (React snippet)
def html_to_jsx(markup, pfx):
    icons = set()

    def icon_sub(m):
        name = m.group(1)
        comp = "".join(w.capitalize() for w in name.split("-"))
        icons.add(comp)
        return f'<{comp} className="{pfx}-icon" aria-hidden />'
    s = re.sub(r'<i data-lucide="([\w-]+)"[^>]*></i>', icon_sub, markup)
    s = re.sub(r'\sstyle="[^"]*"', "", s)
    s = s.replace(' class="', ' className="').replace(' for="', ' htmlFor="').replace(' tabindex="', ' tabIndex="')
    s = re.sub(r"<(input|img|br|hr)([^>]*?)\s*/?>", lambda m: f"<{m.group(1)}{m.group(2)} />", s)
    s = re.sub(r"\schecked(?=[\s/>])", " defaultChecked", s)
    s = re.sub(r"\sopen(?=[\s>])", " open", s)
    s = re.sub(r'(<(?:input|textarea|select)[^>]*?)\svalue="', r'\1 defaultValue="', s)
    s = s.replace(" disabled>", " disabled>").replace("&times;", "×")
    s = re.sub(r"<!--.*?-->", "", s)
    from build import pretty
    s = "\n      ".join(pretty(s).splitlines())
    head = f"import {{ {', '.join(sorted(icons))} }} from 'lucide-react';\n\n" if icons else ""
    return head + "export function Example() {\n  return (\n    <>\n      " + s + "\n    </>\n  );\n}"


# ------------------------------------------------------------------ component stories
STORY_HEAD = """// {title}: stories. Yours to edit: the generator never overwrites this file.
import {{ init }} from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${{n}}" class="PFX-icon${{x ? ' ' + x : ''}}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\\/div>\\s*$/, '').trim();

const template = {template};

const defaults = {defaults};
"""


def component_stories(page, demos, pfx, cfg):
    args = page.get("args", [])
    defaults = {a["name"]: a["default"] for a in args}
    arg_types = {}
    for a in args:
        t = {"description": a["desc"], "table": {"type": {"summary": a["type"]}, "defaultValue": {"summary": json.dumps(a["default"])}, "category": a["cat"]}}
        if a["control"] in ("select", "inline-radio", "radio"):
            t["control"] = a["control"]
            t["options"] = a["options"]
            t["table"]["type"]["summary"] = " | ".join(f"'{o}'" for o in a["options"])
        elif a["control"] == "range":
            t["control"] = {"type": "range", "min": 0, "max": 100, "step": 5}
        else:
            t["control"] = a["control"]
        arg_types[a["name"]] = t
    arg_types["dir"] = {"control": "inline-radio", "options": ["auto", "ltr", "rtl"], "description": "Preview direction (LTR / RTL).",
                        "table": {"category": "Preview", "defaultValue": {"summary": "'auto'"}}}
    arg_types["theme"] = {"control": "inline-radio", "options": ["auto", "light", "dark"], "description": "Preview theme.",
                          "table": {"category": "Preview", "defaultValue": {"summary": "'auto'"}}}
    tpl = page.get("template") or "(a) => " + json.dumps(demos[0][1] if demos else "<div></div>")
    title = "Stories/" + comp_title(page)  # hidden ('!dev'); the docs page is the sidebar item
    out = [STORY_HEAD.format(title=page["title"], template=tpl, defaults=json.dumps(defaults, indent=2))]
    out.append(f"""export default {{
  title: {json.dumps(title)},
  tags: ['!dev', '!autodocs', {json.dumps(page.get('maturity', 'stable'))}],
  args: {{ ...defaults, dir: 'auto', theme: 'auto' }},
  argTypes: {json.dumps(arg_types, indent=2)},
  render: (a) => template(a),
  parameters: {{
    docs: {{ toc: {{ disable: true }}, source: {{ transform: strip }}, description: {{ component: {json.dumps(page['summary'])} }} }},
  }},
  decorators: [
    (story, ctx) => {{
      const html = story();
      requestAnimationFrame(() => init());
      const a = ctx.args || {{}};
      const dir = a.dir && a.dir !== 'auto' ? ` dir="${{a.dir}}"` : '';
      const th = a.theme && a.theme !== 'auto' ? ` data-theme="${{a.theme}}"` : '';
      return `<div class="ds-preview"${{dir}}${{th}}>${{html}}</div>`;
    }},
  ],
}};

export const Playground = {{}};
""")
    if page.get("states"):
        items = ", ".join(f"[{json.dumps(lbl)}, {json.dumps(ov)}]" for lbl, ov in page["states"])
        out.append(f"""export const States = {{
  name: 'Interaction states',
  parameters: {{ controls: {{ disable: true }} }},
  render: () => `<div class="ds-states">${{[{items}].map(([l, o]) => `<figure><div>${{template({{ ...defaults, ...o }})}}</div><figcaption>${{l}}</figcaption></figure>`).join('')}}</div>`,
}};
""")
    used = {"Playground", "States"}
    for vt, vh in demos:
        name = "V" + pascal(vt)
        while name in used:
            name += "2"
        used.add(name)
        out.append(f"""export const {name} = {{
  name: {json.dumps(vt)},
  parameters: {{ controls: {{ disable: true }} }},
  render: () => {json.dumps(vh)},
}};
""")
    return "\n".join(out).replace("PFX-", pfx + "-"), [n for n in used if n.startswith("V")]


def variant_list(page, lib):
    """[(title, html)] from starter demos by slug, plus inline (title, html)."""
    out = []
    multi = sum(1 for v in page.get("variants", []) if isinstance(v, str)) > 1
    for v in page.get("variants", []):
        if isinstance(v, str):
            c = lib.get(v)
            if not c:
                continue
            for t, m in c["demos"]:
                out.append(((c["name"] + ": " + t) if multi else t, m))
        else:
            out.append(v)
    return out


def props_table(page):
    """Readable properties/API table: grouped by category, options as chips."""
    args = page.get("args") or []
    if not args:
        return '<p class="ds-hint">This component has no properties. Use the classes below.</p>'
    cats = []
    for a in args:
        if a["cat"] not in cats:
            cats.append(a["cat"])
    rows = ""
    for c in cats:
        rows += f'<tr class="ds-props-cat"><td colspan="4">{esc(c)}</td></tr>'
        for a in (x for x in args if x["cat"] == c):
            typ = "".join(f'<span class="ds-opt">{esc(o)}</span>' for o in a["options"]) if a.get("options") else f'<code>{esc(a["type"])}</code>'
            dflt = json.dumps(a["default"]) if not isinstance(a["default"], str) else (f'"{a["default"]}"' if a["default"] else "—")
            rows += (f'<tr><td><code class="ds-prop">{esc(a["name"])}</code></td><td>{typ}</td>'
                     f'<td><code>{esc(dflt)}</code></td><td>{esc(a["desc"])}</td></tr>')
    return (f'<table class="ds-table ds-props"><thead><tr><th>Property</th><th>Type / options</th><th>Default</th><th>Description</th></tr></thead>'
            f'<tbody>{rows}</tbody></table>')


def component_mdx(page, story_names, demos, cfg, light, pfx, titles):
    """story_names: {"variants": [export names in demo order], "States": 1 if present}"""
    s, sid = page["slug"], "stories-" + slug(comp_title(page))
    mat = page.get("maturity", "stable")
    links = cfg.get("links") or {}
    related = [r for r in page.get("related", []) if r in titles]  # titles: slug -> page
    rel_html = "".join(f'<li><a href="./?path=/docs/{comp_doc_id(titles[r])}" target="_top">{esc(titles[r]["title"])}</a></li>' for r in related) or "<li>None</li>"
    when = "".join(f"<li>{esc(x)}</li>" for x in page.get("when", []))
    anat = "".join(f"<li>{esc(x)}</li>" for x in page.get("anatomy", []))
    do = "".join(f"<li>{esc(x)}</li>" for x in page.get("do", []))
    dont = "".join(f"<li>{esc(x)}</li>" for x in page.get("dont", []))
    a11y = "".join(f"<li>{esc(x)}</li>" for x in page.get("a11y", []))
    keys = "".join(f"<tr><td><kbd>{esc(k)}</kbd></td><td>{esc(v)}</td></tr>" for k, v in page.get("keys", []))
    tok_rows = "".join(
        f'<tr><td><code>{esc(t)}</code></td><td>{swatch(resolve(t[2:], light))}<code>{esc(light.get(t[2:], "—"))}</code></td>'
        f'<td><button class="ds-copy" data-copy="var({esc(t)})">Copy</button></td></tr>' for t in page.get("tokens", []))
    classes = " ".join(f"<code>{esc(c.replace('PFX-', pfx + '-'))}</code>" for c in page.get("classes", []))
    style_rows = STYLE_MAP.get(page["slug"]) or [("Component", "", t) for t in page.get("tokens", [])]
    style_tbl = "".join(
        f'<tr><td>{esc(e)}</td><td>{esc(p)}</td><td>{swatch(resolve(t[2:], light)) if t.startswith("--") else ""}<code class="ds-token">{esc(t)}</code></td></tr>' for e, p, t in style_rows)
    react = page.get("react") or (html_to_jsx(demos[0][1].replace("PFX-", pfx + "-"), pfx) if demos else "")
    api_rows = "".join(f'<tr><td><code class="ds-prop">{esc(n)}</code></td><td><code>{esc(t)}</code></td><td><code>{esc(d)}</code></td><td>{esc(x)}</td></tr>' for n, t, d, x in page.get("api", []))
    api_html = (f'<h2>Component props (React and TypeScript)</h2>\n' + html_block(f'<table class="ds-table ds-props"><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>{api_rows}</tbody></table><p class="ds-hint">Types: <code>src/components/data-table/data-table.d.ts</code>. The same module runs without React: <code>createDataTable(element, props)</code>.</p>') + "\n") if api_rows else ""
    figma = f'<a href="{esc(links["figma"])}" target="_blank" rel="noopener"><i data-lucide="figma" aria-hidden="true"></i>Figma</a>' if links.get("figma") else ""
    github = f'<a href="{esc(links["github"])}" target="_blank" rel="noopener"><i data-lucide="github" aria-hidden="true"></i>Source</a>' if links.get("github") else ""
    tabs = ["Overview", "Playground", "Variants", "Anatomy", "Guidelines", "Accessibility", "Code"]
    radios = "\n".join(f'<input type="radio" name="dstab" id="dst-{t.lower()}" {"defaultChecked " if i == 0 else ""}/>' for i, t in enumerate(tabs))
    bar = "".join(f'<label htmlFor="dst-{t.lower()}">{t}</label>' for t in tabs)
    has_states = "States" in story_names
    variants = "\n".join(f'<h3>{jtext(t)}</h3>\n<Canvas of={{S.{n}}} />' for (t, _), n in zip(demos, story_names["variants"]))
    gallery = ('<div class="ds-gallery">' + "".join(
        f'<figure class="ds-gallery__item{" ds-gallery__item--wide" if len(demos) == 1 or any(k in h for k in ("<table", "appbar", "sidenav", "PFX-nav", "PFX-breadcrumb", "data-datatable", "-empty-grid")) else ""}"><div class="ds-gallery__stage sb-unstyled">{h}</div><figcaption>{esc(t)}</figcaption></figure>' for t, h in demos)
        + "</div>") if demos else ""
    return f"""{{/* {page['title']}: docs page. Yours to edit: the generator never overwrites this file. */}}
import {{ Meta, Canvas, Controls, Source, ArgTypes }} from '@storybook/addon-docs/blocks';
import * as S from './{s}.stories.js';

<Meta title="{comp_title(page)}" parameters={{{{ docs: {{ toc: {{ disable: true }} }} }}}} />

<div className="dsdoc">
<div className="dstabs">
{radios}
<div className="dsband">
<div className="dsband-top">
<p className="dsband-eyebrow"><span>Components</span><span aria-hidden="true">/</span><span>{jtext(comp_group(page))}</span><span className="ds-status ds-status--{mat}">{MATURITY.get(mat, mat)}</span></p>
<h1 className="dsband-title">{jtext(page['title'])}</h1>
<p className="dsband-lead">{jtext(page['summary'])}</p>
<p className="dsband-meta"><a href="./?path=/story/{sid}--playground" target="_top"><i data-lucide="square-play" aria-hidden="true"></i>Open playground</a>{figma}{github}</p>
</div>
<div className="dstabs-bar" role="presentation">{bar}</div>
</div>
<div className="dstabs-panels">

<div className="dstabs-panel p-overview">
<h2>All variants</h2>
{html_block(gallery) if gallery else '<Canvas of={S.Playground} sourceState="none" />'}
<h2>When to use</h2>
{html_block(f'<ul class="ds-list">{when}</ul>')}
<h2>Related components</h2>
{html_block(f'<ul class="ds-list">{rel_html}</ul>')}
</div>

<div className="dstabs-panel p-playground">
<div className="ds-play">
<div className="ds-play-stage">
<Canvas of={{S.Playground}} sourceState="shown" />
<p className="ds-hint">The preview and the code update as you change properties. For viewport, background and fullscreen, open the full playground.</p>
</div>
<div className="ds-play-props">
<p className="ds-play-h">Properties</p>
<Controls of={{S.Playground}} />
</div>
</div>
</div>

<div className="dstabs-panel p-variants">
{'<h2>Interaction states</h2>' + chr(10) + '<Canvas of={S.States} />' if has_states else ''}
<h2>Variants and sizes</h2>
{variants}
</div>

<div className="dstabs-panel p-anatomy">
<Canvas of={{S.Playground}} sourceState="none" />
<h2>Parts</h2>
{html_block(f'<ol class="ds-list ds-anatomy">{anat}</ol>')}
<h2>Style</h2>
{html_block(f'<table class="ds-table ds-style"><thead><tr><th>Element</th><th>Property</th><th>Token</th></tr></thead><tbody>{style_tbl}</tbody></table>')}
</div>

<div className="dstabs-panel p-guidelines">
<h2>Usage</h2>
{html_block(f'<ul class="ds-list">{when}</ul>')}
<h2>Do's and Don'ts</h2>
{html_block(f'<div class="ds-dd"><div class="ds-do"><h4>Do</h4><ul>{do}</ul></div><div class="ds-dont"><h4>Don&#39;t</h4><ul>{dont}</ul></div></div>')}
</div>

<div className="dstabs-panel p-accessibility">
<h2>Requirements</h2>
{html_block(f'<ul class="ds-list ds-checks">{a11y}<li>Meets WCAG 2.2 AA colour contrast.</li><li>Checked in RTL.</li></ul>')}
<h2>Keyboard</h2>
{html_block(f'<table class="ds-table"><thead><tr><th>Key</th><th>Action</th></tr></thead><tbody>{keys or "<tr><td colspan=2>No keyboard interaction.</td></tr>"}</tbody></table>')}
</div>

<div className="dstabs-panel p-code">
<h2>HTML (synced with the playground)</h2>
<Source of={{S.Playground}} />
<h2>React</h2>
<Source language="jsx" code={{{json.dumps(react)}}} />
{api_html}<h2>{"Playground properties" if api_rows else "Properties"}</h2>
{html_block(props_table(page))}
<h2>Design tokens</h2>
{html_block(f'<table class="ds-table"><thead><tr><th>Token</th><th>Value</th><th></th></tr></thead><tbody>{tok_rows}</tbody></table>')}
<h2>Classes</h2>
{html_block(f'<p class="ds-classes">{classes}</p>')}
</div>

</div>
</div>
</div>
"""


# ------------------------------------------------------------------ static MDX pages
def mdx_page(title, intro, sections, toc=True, hero=False):
    """sections: list of (heading, html or ('md', text))."""
    body = []
    for head, content in sections:
        if head:
            body.append(f"## {head}\n")
        if isinstance(content, tuple):
            body.append(content[1] + "\n")
        else:
            body.append(html_block(content) + "\n")
    return f"""{{/* GENERATED from design-system.config.json. Run `npm run tokens` to update. */}}
import {{ Meta }} from '@storybook/addon-docs/blocks';

<Meta title={json.dumps(title)} parameters={{{{ docs: {{ toc: {json.dumps({'disable': not toc})} }} }}}} />

# {title.split('/')[-1]}

<p className="dsdoc-lead">{jtext(intro)}</p>

""".replace(f"# {title.split('/')[-1]}\n\n<p className=\"dsdoc-lead\">{jtext(intro)}</p>\n\n" if hero else "@@none@@", "") + "\n".join(body)


def system_colors_html(light, dark, scales, copy=True):
    """Foundations > Colors: the grey scale and the system colours for backgrounds, borders, text and icons."""
    both = {**light, **dark}
    n = scales["neutral"]
    use = {50: "canvas, subtle", 100: "hover, subtle border", 200: "selected, border", 300: "input border", 400: "hover border, disabled text",
           500: "muted icon", 600: "tertiary text", 700: "secondary text, icon", 800: "", 900: "inverse background", 950: "primary text"}
    greys = "".join(f'<button class="ds-swatch" data-copy="var(--neutral-{s_})" style="background:{n[s_]};color:{"#fff" if contrast(n[s_], "#FFFFFF") >= 4.5 else "#0B0F14"}">'
                    f'<b>{s_}</b><span>{n[s_]}</span><small>{use.get(s_, "")}</small></button>' for s_ in STEPS)
    out = ('<p class="ds-hint">Use these tokens, not raw greys, for every background, border, text and icon. '
           'They switch to the mirrored step in dark mode.</p>'
           f'<h3 class="ds-h3">Grey scale</h3><div class="ds-swatches ds-swatches--grey">{greys}</div>')
    for group, items in SYSTEM:
        rows = ""
        for t, v, u in items:
            lv, dv = resolve(t, light), resolve(t, both)
            src = f"neutral-{v}" if isinstance(v, int) else {"canvas": "neutral-50", "surface": "surface", "muted": "surface-muted", "primary": "color-primary", "overlay": "scrim"}[v]
            cell = lambda val: (swatch(val) or f'<span class="ds-sw" style="background:{esc(val)}"></span>') + f"<code>{esc(val)}</code>"  # noqa: E731
            rows += (f'<tr><td><code>--{t}</code></td><td>{cell(lv)}</td><td>{cell(dv)}</td><td><code>{src}</code></td><td>{esc(u)}</td>'
                     + (f'<td>{copy_btn("var(--" + t + ")")}</td>' if copy else "") + "</tr>")
        out += (f'<h3 class="ds-h3">{group}</h3><table class="ds-table"><thead><tr><th>Token</th><th>Light</th><th>Dark</th><th>From</th><th>Use for</th>'
                + ("<th></th>" if copy else "") + f"</tr></thead><tbody>{rows}</tbody></table>")
    return out


def copy_btn(val):
    return f'<button class="ds-copy" data-copy="{esc(val)}">Copy</button>'


def foundations(cfg, scales, light, dark, pfx):
    F = {}
    roles = list(scales)
    # Colors
    sw = ""
    for r in roles:
        cells = "".join(f'<button class="ds-swatch" data-copy="var(--{r}-{s})" style="background:{scales[r][s]};color:{"#fff" if contrast(scales[r][s], "#FFFFFF") >= 4.5 else "#0B0F14"}">'
                        f'<b>{s}</b><span>{scales[r][s]}</span></button>' for s in STEPS)
        sw += f'<h3 class="ds-h3">{esc(r.capitalize())}</h3><div class="ds-swatches">{cells}</div>'
    sem_names = ["surface", "surface-muted", "text", "text-muted", "border", "control-border", "color-primary", "color-on-primary", "color-secondary", "focus-ring"]
    sem_rows = "".join(f'<tr><td><code>--{n}</code></td><td>{swatch(resolve(n, light))}<code>{esc(resolve(n, light))}</code></td>'
                       f'<td>{swatch(resolve(n, {**light, **dark}))}<code>{esc(resolve(n, {**light, **dark}))}</code></td><td>{copy_btn("var(--" + n + ")")}</td></tr>' for n in sem_names)
    F["Colors"] = ("Brand, system grey, neutral and status colours. Click a swatch to copy its token.", [
        ("Brand", f'<div class="ds-grid3"><div class="ds-tile ds-big" style="background:{cfg["colors"]["primary"]};color:#fff">Primary<br><b>{cfg["colors"]["primary"]}</b></div>'
                  f'<div class="ds-tile ds-big" style="background:{cfg["colors"]["secondary"]}">Secondary<br><b>{cfg["colors"]["secondary"]}</b></div></div>'),
        ("Palettes", '<p class="ds-hint">11 steps per colour. White or black text shows which step passes 4.5:1.</p>' + sw),
        ("System colours", system_colors_html(light, dark, scales)),
        ("Semantic colours (light and dark)", f'<table class="ds-table"><thead><tr><th>Token</th><th>Light</th><th>Dark</th><th></th></tr></thead><tbody>{sem_rows}</tbody></table>'),
        ("Usage", '<div class="ds-dd"><div class="ds-do"><h4>Do</h4><ul><li>Use semantic tokens (--text, --surface) in components.</li><li>Use primary for main actions and links.</li><li>Text on white: step 700 or darker.</li></ul></div><div class="ds-dont"><h4>Don&#39;t</h4><ul><li>Don&#39;t hard-code hex values.</li><li>Don&#39;t use colour alone to show meaning.</li></ul></div></div>')])
    # Typography
    f = cfg["fonts"]
    from figma_export import TEXT_STYLES
    rows = "".join(f'<tr><td>{esc(n)}</td><td><span style="font-family:var(--font-{"heading" if fam == "heading" else "mono" if fam == "mono" else "body"});font-size:{sz}rem;font-weight:{w};line-height:{lh}">Clear services</span></td><td><code>{round(sz * 16)}px / {w} / {lh}</code></td></tr>' for n, fam, sz, w, lh in TEXT_STYLES)
    F["Typography"] = ("Type families and text styles. Body text is 16 px or larger.", [
        ("Typefaces", f'<div class="ds-grid3"><div class="ds-tile"><small>Headings</small><div style="font:600 1.75rem var(--font-heading)">{esc(f["heading"])}</div><code>--font-heading</code></div>'
                      f'<div class="ds-tile"><small>Paragraphs</small><div style="font:400 1.75rem var(--font-body)">{esc(f["body"])}</div><code>--font-body</code>{" · fallback " + esc(f["body_fallback"]) if f.get("body_fallback") else ""}</div>'
                      f'<div class="ds-tile"><small>Code</small><div style="font:400 1.5rem var(--font-mono)">{esc(f["mono"])}</div><code>--font-mono</code></div></div>'),
        ("Text styles", f'<table class="ds-table"><thead><tr><th>Style</th><th>Sample</th><th>Size / weight / line height</th></tr></thead><tbody>{rows}</tbody></table>'),
        ("Arabic", f'<p dir="rtl" lang="ar" style="font:500 1.5rem var(--font-arabic)">خدمات واضحة وسهلة — {esc(f.get("arabic") or "")}</p>'),
        ("Rules", '<ul class="ds-list"><li>Line height 1.5–1.6 for paragraphs, 1.1–1.3 for headings.</li><li>Line length 60–80 characters.</li><li>Sentence case for headings and buttons.</li></ul>')])
    # Spacing
    sp = "".join(f'<tr><td><code>--{k}</code></td><td>{v} ({round(float(v[:-3]) * 16)}px)</td><td><span class="ds-bar" style="width:{v}"></span></td><td>{copy_btn("var(--" + k + ")")}</td></tr>'
                 for k, v in light.items() if k.startswith("space-") and v.endswith("rem"))
    F["Spacing"] = ("A 4 px spacing scale. Use tokens for padding, gaps and margins.", [
        ("Scale", f'<table class="ds-table"><tbody>{sp}</tbody></table>'),
        ("Rules", '<ul class="ds-list"><li>Related items: 4–8 px. Groups: 16–24 px. Sections: 32–48 px.</li><li>Use gap in flex and grid layouts.</li></ul>')])
    F["Grid and layout"] = ("Breakpoints, columns, containers and dividers.", [
        ("Breakpoints", '<table class="ds-table"><thead><tr><th>Name</th><th>Min width</th><th>Columns</th></tr></thead><tbody><tr><td>sm</td><td>640px</td><td>4</td></tr><tr><td>md</td><td>768px</td><td>8</td></tr><tr><td>lg</td><td>1024px</td><td>12</td></tr><tr><td>xl</td><td>1280px</td><td>12</td></tr></tbody></table>'),
        ("Grid", '<div class="ds-cols">' + "<span></span>" * 12 + '</div><p class="ds-hint">12 columns, 24 px gutter, max container 1280 px. App shell: 248 px side navigation + fluid content.</p>'),
        ("Aspect ratios", f'<div class="ds-grid3"><div class="{pfx}-ratio {pfx}-ratio--16x9"></div><div class="{pfx}-ratio {pfx}-ratio--4x3"></div><div class="{pfx}-ratio {pfx}-ratio--1x1" style="max-width:160px"></div></div>'),
        ("Separator", f'<p>Section one</p><hr class="{pfx}-separator"><p>Section two</p><div class="{pfx}-separator--text" role="separator">or</div>'),
        ("Mobile apps", '<ul class="ds-list"><li>Touch targets 44 × 44 pt.</li><li>Bottom tab bar with 3–5 items.</li><li>Primary actions within thumb reach.</li></ul>')])
    sh = "".join(f'<div class="ds-tile" style="box-shadow:var(--shadow-{k});border:none"><b>Shadow {k}</b><p><code>--shadow-{k}</code></p>{copy_btn("var(--shadow-" + k + ")")}<p class="ds-hint">{u}</p></div>'
                 for k, u in [("sm", "Cards, inputs"), ("md", "Hover, sticky headers"), ("lg", "Menus, dialogs, toasts")])
    F["Elevation and shadows"] = ("Three shadow levels. Use borders first; add shadow only for layers.", [
        ("Levels", f'<div class="ds-grid3">{sh}</div>'),
        ("Rules", '<ul class="ds-list"><li>Higher layers get larger shadows.</li><li>In dark theme, shadows are darker and surfaces lighter for depth.</li></ul>')])
    rd = "".join(f'<div class="ds-tile" style="border-radius:var(--radius-{k});border:2px solid var(--primary-500);text-align:center"><b>{k}</b><p><code>{light.get("radius-" + k, "")}</code></p></div>' for k in ["sm", "md", "lg", "xl", "full"])
    comp_r = "".join(f'<tr><td><code>--{k}</code></td><td><code>{esc(light.get(k, ""))}</code></td><td>{copy_btn("var(--" + k + ")")}</td></tr>' for k in ["btn-radius", "control-radius", "card-radius", "badge-radius"])
    F["Border radius"] = ("Corner radius scale and component radius tokens.", [
        ("Scale", f'<div class="ds-grid5">{rd}</div>'), ("Component radius", f'<table class="ds-table"><tbody>{comp_r}</tbody></table>')])
    import icon_gallery
    n_icons = len(icon_gallery.names()["names"])
    F["Iconography"] = (f"Lucide is the one icon set: {n_icons:,} outline icons, 2 px stroke, 24 px grid. Search them all below. Open an icon for its page on lucide.dev, or copy its name.", [
        ("All icons", '<div data-lucide-gallery></div>'),
        ("Sizes", f'<p><code>{pfx}-icon--sm</code> 16 · default 20 · <code>{pfx}-icon--lg</code> 24 · <code>{pfx}-icon--xl</code> 32. Token: <code>--icon-size</code>, <code>--icon-stroke</code>.</p>'),
        ("Usage", ('md', f'```html\n<i data-lucide="plus" class="{pfx}-icon" aria-hidden="true"></i>\n```\n\n```jsx\nimport {{ Plus }} from \'lucide-react\';\n<Plus className="{pfx}-icon" aria-hidden />\n```')),
        ("Rules", '<ul class="ds-list"><li>Pair icons with text.</li><li>Icon-only buttons need aria-label.</li><li>Flip direction icons in RTL.</li><li>Don&#39;t mix icon sets.</li></ul>')])
    prim = "".join(f'<tr><td><code>--{r}-{s}</code></td><td>{swatch(scales[r][s])}<code>{scales[r][s]}</code></td><td>{copy_btn("var(--" + r + "-" + str(s) + ")")}</td></tr>' for r in roles[:2] for s in STEPS)
    comp_names = ["btn-radius", "btn-weight", "btn-px", "btn-py", "control-height", "control-radius", "border-width", "card-radius", "card-shadow", "card-pad", "badge-radius", "icon-size", "icon-stroke"]
    comp = "".join(f'<tr><td><code>--{n}</code></td><td><code>{esc(light.get(n, ""))}</code></td><td>{copy_btn("var(--" + n + ")")}</td></tr>' for n in comp_names)
    F["Design tokens"] = ("Three tiers: primitive values, semantic roles, component decisions. Components use semantic and component tokens only.", [
        ("Architecture", '<div class="ds-tiers"><div><b>Primitive</b><code>--primary-600</code><p>Raw values: colour steps, spacing, radius.</p></div><span>→</span><div><b>Semantic</b><code>--color-primary · --text</code><p>Roles. Change per theme (light / dark).</p></div><span>→</span><div><b>Component</b><code>--btn-radius</code><p>Decisions for one component.</p></div></div>'),
        ("Semantic tokens", f'<table class="ds-table"><thead><tr><th>Token</th><th>Light</th><th>Dark</th><th></th></tr></thead><tbody>{sem_rows}</tbody></table>'),
        ("Component tokens", f'<table class="ds-table"><tbody>{comp}</tbody></table>'),
        ("Primitive tokens (primary, secondary)", f'<table class="ds-table"><tbody>{prim}</tbody></table><p class="ds-hint">All primitives: <code>src/tokens/tokens.css</code>, <code>tokens.json</code> (W3C), <code>figma-variables.json</code>.</p>'),
        ("Themes", ('md', '```html\n<div data-theme="dark"> … </div>\n```\nDark theme mirrors every colour scale, so semantic tokens and components switch with no extra code.'))])
    pairs = [("Text on surface", "text", "surface"), ("Muted text on surface", "text-muted", "surface"), ("On-primary on primary", "color-on-primary", "color-primary")]
    cr = ""
    for lbl, fg, bg in pairs:
        r = contrast(resolve(fg, light), resolve(bg, light)) if resolve(fg, light).startswith("#") and resolve(bg, light).startswith("#") else 0
        cr += f'<tr><td>{lbl}</td><td>{r:.2f}:1</td><td>{"Pass" if r >= 4.5 else "Check"}</td></tr>'
    F["Accessibility"] = AX.sections(cfg, scales, pfx, cr)
    return F


ZINC = {50: '#FAFAFA', 100: '#F4F4F5', 200: '#E4E4E7', 300: '#D4D4D8', 400: '#A1A1AA', 500: '#71717A', 600: '#52525B', 700: '#3F3F46', 800: '#27272A', 900: '#18181B', 950: '#09090B'}


def hero_svg(scales, tone="neutral"):
    """Flat cover scene: the design system as a small solar system. A ringed core planet, three orbits, and the
    building blocks as planets (colour, type, components). True neutral greys, solid shapes, no gradients;
    the brand primary is the one accent. Everything sits inside the rounded panel."""
    import math
    p = scales["primary"]
    n = ZINC  # true neutral greys, not tinted by the brand
    sec = scales.get("secondary") or p
    # tone "brand": the scene (panel, orbits, planet, ring, accent planet) takes the brand scales; props stay neutral.
    # CSS variables (with hex fallbacks) so the dark theme uses the mirrored steps.
    V = lambda role, step, hexv: f"var(--{role}-{step}, {hexv})"  # noqa: E731
    if tone == "brand":
        T = dict(bg=V("primary", 50, p[50]), deco=V("primary", 100, p[100]), orbit=V("primary", 200, p[200]), ring=V("primary", 300, p[300]),
                 planet=V("primary", 900, p[900]), crater=V("primary", 700, p[700]), acc=V("secondary", 500, sec[500]), acc_hi=V("secondary", 300, sec[300]))
    else:
        T = dict(bg=n[100], deco=n[200], orbit=n[300], ring=n[400], planet=n[900], crater=n[700], acc=p[600], acc_hi=p[300])
    W, H, top = 960, 260, 20
    cx, cy, tilt = 500, 152, -10
    orbits = [(168, 44), (290, 76), (408, 106)]

    def at(o, deg):
        rx, ry = orbits[o]
        a, t = math.radians(deg), math.radians(tilt)
        x, y = rx * math.cos(a), ry * math.sin(a)
        return cx + x * math.cos(t) - y * math.sin(t), cy + x * math.sin(t) + y * math.cos(t)

    rot = f'transform="rotate({tilt} {cx} {cy})"'
    ring_rx, ring_ry = 108, 23
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{n[300]}"/>' for x, y, r in
                   [(70, 70), (150, 228, 2), (232, 48, 2), (318, 252, 1.6), (402, 36, 2), (612, 40, 1.6), (708, 252, 2), (790, 46, 2), (880, 120, 2), (914, 236, 1.6), (52, 150, 1.6)][1:]) + f'<circle cx="70" cy="70" r="2" fill="{n[300]}"/>'
    spark = lambda x, y, r: f'<path d="M{x} {y - r}C{x} {y - r * .25} {x + r * .25} {y} {x + r} {y}C{x + r * .25} {y} {x} {y + r * .25} {x} {y + r}C{x} {y + r * .25} {x - r * .25} {y} {x - r} {y}C{x - r * .25} {y} {x} {y - r * .25} {x} {y - r}z" fill="{n[400]}"/>'  # noqa: E731
    sparks = spark(122, 62, 7) + spark(668, 52, 8) + spark(250, 236, 5) + spark(880, 196, 6)

    px1, py1 = at(0, 205)   # colour planet (accent)
    px2, py2 = at(1, 318)   # type planet "Aa"
    px3, py3 = at(1, 128)   # small grey moon
    px4, py4 = at(2, 160)   # component planet (toggle)
    px5, py5 = at(2, 238)   # satellite
    px6, py6 = at(0, 40)    # tiny moon

    return f"""<svg class="ds-hero-art" viewBox="0 {top} {W} {H}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
<defs><clipPath id="dshc"><rect y="{top}" width="{W}" height="{H}" rx="16"/></clipPath>
<clipPath id="dshf"><rect x="{cx - 200}" y="{cy}" width="400" height="200" {rot}/></clipPath></defs>
<g clip-path="url(#dshc)">
<rect y="{top}" width="{W}" height="{H}" fill="{T['bg']}"/>
<circle cx="{W - 40}" cy="{top + 10}" r="120" fill="{T['deco']}" opacity=".7"/><circle cx="60" cy="{top + H + 30}" r="110" fill="{T['deco']}" opacity=".7"/>
{dots}{sparks}
<g fill="none" stroke="{T['orbit']}" stroke-width="1.5" stroke-linecap="round">
<ellipse cx="{cx}" cy="{cy}" rx="{orbits[0][0]}" ry="{orbits[0][1]}" {rot}/>
<ellipse cx="{cx}" cy="{cy}" rx="{orbits[1][0]}" ry="{orbits[1][1]}" {rot} stroke-dasharray="2 7"/>
<ellipse cx="{cx}" cy="{cy}" rx="{orbits[2][0]}" ry="{orbits[2][1]}" {rot}/></g>
<path d="M{cx + 196} {cy + 104}C{cx + 290} {cy + 60} {cx + 340} {cy - 10} {cx + 352} {cy - 70}" fill="none" stroke="{n[400]}" stroke-width="1.5" stroke-dasharray="1 6" stroke-linecap="round"/>
<ellipse cx="{cx}" cy="{cy}" rx="{ring_rx}" ry="{ring_ry}" {rot} fill="none" stroke="{T['ring']}" stroke-width="8"/>
<circle cx="{cx}" cy="{cy}" r="60" fill="{T['planet']}"/>
<path d="M{cx - 52} {cy}a52 52 0 0 0 52 52" fill="none" stroke="{n[800]}" stroke-width="0"/>
<circle cx="{cx + 18}" cy="{cy - 26}" r="10" fill="{T['crater']}"/><circle cx="{cx - 24}" cy="{cy - 10}" r="6" fill="{T['crater']}"/><circle cx="{cx + 30}" cy="{cy + 6}" r="4" fill="{T['crater']}"/>
<ellipse cx="{cx}" cy="{cy}" rx="{ring_rx}" ry="{ring_ry}" {rot} fill="none" stroke="{T['ring']}" stroke-width="8" clip-path="url(#dshf)"/>
<circle cx="{px1:.1f}" cy="{py1:.1f}" r="22" fill="{T['acc']}"/><circle cx="{px1 - 7:.1f}" cy="{py1 - 7:.1f}" r="5" fill="{T['acc_hi']}"/>
<circle cx="{px2:.1f}" cy="{py2:.1f}" r="25" fill="#fff" stroke="{n[300]}" stroke-width="1.5"/>
<text x="{px2:.1f}" y="{py2 + 7:.1f}" text-anchor="middle" font-family="var(--font-heading), sans-serif" font-size="19" font-weight="700" fill="{n[900]}">Aa</text>
<circle cx="{px3:.1f}" cy="{py3:.1f}" r="13" fill="{n[300]}"/><circle cx="{px3 - 4:.1f}" cy="{py3 - 3:.1f}" r="3" fill="{n[200]}"/><circle cx="{px3 + 4:.1f}" cy="{py3 + 4:.1f}" r="2" fill="{n[200]}"/>
<circle cx="{px6:.1f}" cy="{py6:.1f}" r="6" fill="{n[400]}"/>
<g transform="translate({px4:.1f} {py4:.1f})"><rect x="-34" y="-17" width="68" height="34" rx="17" fill="#fff" stroke="{n[300]}" stroke-width="1.5"/>
<rect x="-24" y="-9" width="32" height="18" rx="9" fill="{n[900]}"/><circle cx="-1" cy="0" r="6" fill="#fff"/><rect x="13" y="-3" width="12" height="6" rx="3" fill="{n[300]}"/></g>
<g transform="translate({px5:.1f} {py5:.1f}) rotate(-18)">
<rect x="-42" y="-8" width="26" height="16" rx="2.5" fill="#fff" stroke="{n[900]}" stroke-width="1.5"/><path d="M-33 -8v16M-25 -8v16" stroke="{n[300]}" stroke-width="1.5"/>
<rect x="16" y="-8" width="26" height="16" rx="2.5" fill="#fff" stroke="{n[900]}" stroke-width="1.5"/><path d="M25 -8v16M33 -8v16" stroke="{n[300]}" stroke-width="1.5"/>
<path d="M-16 0h32" stroke="{n[900]}" stroke-width="2"/><rect x="-9" y="-11" width="18" height="22" rx="4" fill="{n[900]}"/><path d="M0 -11v-8" stroke="{n[900]}" stroke-width="2"/><circle cx="0" cy="-21" r="3" fill="{n[900]}"/></g>
<g transform="translate({cx + 356} {cy - 92}) rotate(16)">
<path d="M0 -28c10 8 13 21 11 37h-22c-2-16 1-29 11-37z" fill="#fff" stroke="{n[900]}" stroke-width="1.8" stroke-linejoin="round"/>
<circle cx="0" cy="-6" r="4.5" fill="{n[900]}"/>
<path d="M-11 3l-8 11h8zM11 3l8 11h-8z" fill="{n[900]}"/>
<path d="M-5 11l5 12 5-12z" fill="{n[400]}"/></g>
</g>
</svg>"""


def setup_steps(cfg):
    """Start-from-scratch steps, shared by Storybook and the HTML page: (heading, text, code, lang)."""
    c = cfg.get("colors", {})
    name, short = cfg["name"], cfg.get("short_name") or cfg["name"]
    org = cfg.get("organization") or short
    prompt = (f"Use the design-system-builder skill to start a new design system from scratch in this folder.\n"
              f"Name: <{name}>. Short name: <{short}>. Organization: <{org}>.\n"
              f"Tagline: <{cfg.get('tagline') or 'One line about the system'}>.\n"
              f"Primary <{c.get('primary', '#2A3B8F')}>, secondary <{c.get('secondary', '#4F6BED')}>. Logo: <logo.svg>.\n"
              "Font: Geist (Geist Mono for code). Icons: Lucide.\n"
              "Status: Stable. Hero tone: brand. Keep the credit on.\n"
              "Show me the approval table first. Then build it, run the build check and give me the report.")
    return [
        ("What you need", "Python 3.10+ and Node 20+. Two downloads: <code>design-system-builder.skill</code> (the skill, to build a new system) "
         "and the portal zip (this ready project).", "python3 --version\nnode --version", "bash"),
        ("1. Add the skill to Claude (once)", "In a Claude chat, upload <code>design-system-builder.skill</code> in your skills settings. "
         "In Claude Code, unzip it into your skills folder and start a new session.",
         "mkdir -p ~/.claude/skills\nunzip design-system-builder.skill -d ~/.claude/skills/", "bash"),
        ("2. Start a new design system", "Make an empty folder, put your logo in it, open Claude there and paste this prompt. Fill in the brackets.", prompt, "text"),
        ("3. Run it", "Claude writes <code>design-system.config.json</code> and builds the portal. Then:",
         "npm install\nnpm run storybook        # http://localhost:6006", "bash"),
        ("Or run this ready portal", "Unzip the portal zip and run it. To make it yours, edit <code>design-system.config.json</code> "
         "(name, colours, logo, tagline, status, hero) and run <code>npm run tokens</code>.",
         "unzip <portal>.zip -d my-design-system\ncd my-design-system\nnpm install\nnpm run storybook", "bash"),
        ("Keep it up to date", "Change the config, then rebuild. After a new skill version, upgrade: your edited files are kept. Publish the static site anywhere.",
         "npm run tokens\nnpm run upgrade\nnpm run build-storybook   # upload storybook-static/", "bash"),
    ]


def installation(cfg, pfx):
    setup = [(h, ('md', f"{t}\n\n```{lang}\n{code}\n```")) for h, t, code, lang in setup_steps(cfg)]
    return ("Set up the design system from scratch, then add it to any app. Same files for HTML, React, Vue and Angular.", setup + [
        ("Use it in your app: 1. Add the styles", ('md', '```html\n<link rel="stylesheet" href="tokens/tokens.css">\n<link rel="stylesheet" href="styles/components/index.css">\n```')),
        ("2. Add fonts and icons", ('md', '```bash\nnpm install lucide        # or lucide-react\n```\nFonts load from Google Fonts: see `.storybook/preview-head.html`.')),
        ("3. Use components", ('md', f'```html\n<button class="{pfx}-btn"><i data-lucide="plus" class="{pfx}-icon" aria-hidden="true"></i>Add item</button>\n```')),
        ("4. Use tokens in your CSS", ('md', '```css\n.panel {\n  background: var(--surface-muted);\n  padding: var(--space-6);\n  border-radius: var(--card-radius);\n}\n```')),
        ("Dark theme and RTL", ('md', '```html\n<html dir="rtl" lang="ar">\n<body data-theme="dark">\n```')),
        ("Tailwind CSS v4", ('md', '```css\n@import "tailwindcss";\n@import "./tokens.css";\n@theme {\n  --color-primary: var(--color-primary);\n  --font-heading: var(--font-heading);\n  --radius-md: var(--radius-md);\n}\n```'))])


def welcome(cfg, scales, n_components):
    """Landing page: compact, neutral (black + light greys), brand primary as accent only."""
    C = cfg.get("content", {})
    links = cfg.get("links") or {}
    short = cfg.get("short_name") or cfg["name"]
    pr = C.get("principles") or [[i["name"], i.get("tagline", "")] for i in PR.data(cfg)[2][:4]]
    tl = C.get("timeline") or [[cfg["version"], "First release", "Tokens, foundations, components and patterns."]]
    ext = "".join(f'<a class="ds-pill" href="{esc(u)}" target="_blank" rel="noopener">{lbl} ↗</a>' for lbl, u in [("Figma", links.get("figma")), ("GitHub", links.get("github"))] if u)
    mark = (f'<img class="ds-w-mark" src="./{cfg["_logo_url"]}" alt="">' if cfg.get("_logo_url") else f'<span class="ds-w-mark ds-lockup-initial" aria-hidden="true">{esc(short[:1])}</span>')
    org = cfg.get("organization", "")
    org_html = f'<span>{esc(org)}</span>' if org and org not in (cfg["name"], cfg.get("short_name")) else ""
    status = cfg.get("status") or "Stable"
    built = cfg.get("_built") or __import__("datetime").date.today()
    updated = f'{built.day} {built:%b %Y}'
    dot = '<span class="ds-wdot" aria-hidden="true">·</span>'
    meta = (f'<div class="ds-wmeta"><span class="ds-chip">v{esc(cfg["version"])}</span>{dot}<span class="ds-wstatus ds-wstatus--{slug(status)}">{esc(status)}</span>'
            f'{dot}<span>Updated {updated}</span>{(dot + org_html) if org_html else ""}{ext}</div>')
    lead = C.get("welcome_lead") or cfg.get("tagline") or "Foundations, components and patterns to design and build consistent, accessible applications."
    tone = (cfg.get("hero") or {}).get("tone", "neutral")
    hero = (f'<div class="ds-welcome"><div class="ds-w-head">{mark}<h1 class="ds-w-title">{esc(cfg["name"])}</h1></div>'
            f'<p class="ds-w-lead">{esc(lead)}</p>{meta}'
            f'<div class="ds-w-banner">{hero_svg(scales, tone)}</div></div>')
    tiles = [("catalogue", "Catalogue", f"{n_components} components at a glance"), ("foundations-colors", "Foundations", "Colour, type, spacing, tokens"),
             (comp_doc_id({"slug": "buttons", "title": "Buttons"})[:-6], "Components", "Actions, forms, data display, feedback"), ("patterns-app-shell", "Patterns", "App shell, forms, AI, errors"),
             ("resources-installation", "Installation", "Add it to your app"), ("resources-figma-library", "Figma library", "Variables, styles, icons")]
    quick = '<div class="ds-wgrid">' + "".join(f'<a class="ds-wtile" href="./?path=/docs/{p}--docs" target="_top"><b>{t}</b><span>{d}</span></a>' for p, t, d in tiles) + "</div>"
    princ = ('<div class="ds-wprinciples">' + "".join(f'<div><b>{esc(a)}</b><span>{esc(b)}</span></div>' for a, b in pr) + "</div>"
             + f'<p class="ds-wmore">{doc_link("getting-started", "Design principles", "All design principles →")}</p>')
    v, t, d = tl[-1]
    news = f'<div class="ds-wnews"><span class="ds-chip">v{esc(v)}</span><b>{esc(t)}</b><span>{esc(d)}</span>{doc_link("resources", "Release notes", "All releases →")}</div>'
    if cfg.get("_author") and cfg.get("credit", True) is not False:
        news += (f'<p class="ds-credit">Built with {esc(cfg.get("_product_short") or "Orbit")} · design system builder by '
                 f'<a href="{esc(cfg.get("_author_url") or "#")}" target="_blank" rel="noopener">{esc(cfg["_author"])}</a></p>')
    return ("", [(None, hero), ("Start here", quick), ("Principles", princ), ("What's new", news)])


CAT_GROUPS = COMPONENT_GROUPS


def catalogue(pages, previews, pfx):
    """Every component as a card with a live mini preview, status and summary; searchable."""
    by = {p["slug"]: p for p in pages}
    grouped = [s for _, sl in CAT_GROUPS for s in sl]
    groups = CAT_GROUPS + ([("Custom", [p["slug"] for p in pages if p["slug"] not in grouped])] if any(p["slug"] not in grouped for p in pages) else [])
    html = [f'<div class="ds-cat-tools"><label class="sr-only" for="ds-cat-q">Search components</label>'
            f'<input id="ds-cat-q" class="{pfx}-input ds-cat-search" type="search" placeholder="Search {len(pages)} components…">'
            f'<span class="ds-hint ds-cat-count" aria-live="polite">{len(pages)} components</span></div>']
    for g, slugs in groups:
        cards = ""
        for s in slugs:
            p = by.get(s)
            if not p:
                continue
            mat = p.get("maturity", "stable")
            cards += (f'<div class="ds-cat-card" data-name="{esc((p["title"] + " " + p["summary"] + " " + g).lower())}">'
                      f'<div class="ds-cat-prev" inert><div class="ds-cat-inner">{previews.get(s, "")}</div></div>'
                      f'<div class="ds-cat-meta"><div class="ds-cat-row"><a class="ds-cat-link" href="./?path=/docs/{comp_doc_id(p)}" target="_top">{esc(p["title"])}</a>'
                      f'<span class="ds-status ds-status--{mat}">{MATURITY.get(mat, mat)}</span></div><p>{esc(p["summary"])}</p></div></div>')
        if cards:
            html.append(f'<section class="ds-cat-group"><h2 class="ds-cat-h">{esc(group_label(g))}</h2><div class="ds-cat-grid">{cards}</div></section>')
    html.append('<p class="ds-hint ds-cat-empty" hidden>No components match. Try another word.</p>')
    return "".join(html)


def resources(cfg, pfx):
    links = cfg.get("links") or {}
    fig = f'<p><a class="ds-pill" href="{esc(links["figma"])}" target="_blank" rel="noopener">Open the Figma library ↗</a></p>' if links.get("figma") else '<p class="ds-hint">Add the library link to <code>links.figma</code> in the config.</p>'
    gh = f'<p><a class="ds-pill" href="{esc(links["github"])}" target="_blank" rel="noopener">Open on GitHub ↗</a></p>' if links.get("github") else '<p class="ds-hint">Add the repo link to <code>links.github</code> in the config.</p>'
    R = {"Installation": installation(cfg, pfx)}
    R["Figma library"] = ("The same tokens and components, as a Figma library.", [
        (None, fig),
        ("What is in the library", '<table class="ds-table"><thead><tr><th>Code</th><th>Figma</th></tr></thead><tbody><tr><td><code>--primary-500</code></td><td>Variable Primitives/primary/500</td></tr><tr><td><code>--text</code>, <code>--surface</code></td><td>Semantic/color/* (Light and Dark modes)</td></tr><tr><td><code>--btn-radius</code></td><td>Components/button/radius</td></tr><tr><td>Text styles</td><td>Display, Heading/H1–H4, Body, Label, Caption, Code</td></tr><tr><td>Lucide icons</td><td>Icon/&lt;name&gt; components</td></tr></tbody></table>'),
        ("How to update", ('md', '1. Change the config, then run `npm run tokens`.\n2. Ask Claude to update the Figma library from `src/tokens/figma-variables.json`.\n3. Without the Figma connector: import `src/tokens/tokens.json` with the Tokens Studio plugin.'))])
    R["Developer resources"] = ("Files, scripts and conventions for engineers.", [
        (None, gh),
        ("Files", '<table class="ds-table"><tbody><tr><td><code>src/tokens/tokens.css</code></td><td>All tokens + dark theme (generated)</td></tr><tr><td><code>src/tokens/tokens.json</code></td><td>W3C design tokens</td></tr><tr><td><code>src/tokens/figma-variables.json</code></td><td>Figma variables, styles, components</td></tr><tr><td><code>src/styles/components/</code></td><td>Component CSS (yours to edit)</td></tr><tr><td><code>src/components/</code></td><td>Stories and docs pages (yours to edit)</td></tr><tr><td><code>design-system.config.json</code></td><td>Foundations: colours, fonts, style, links</td></tr></tbody></table>'),
        ("Scripts", ('md', '```bash\nnpm run storybook        # local portal\nnpm run build-storybook  # static site\nnpm run tokens           # regenerate tokens + foundations\nnpm run icons            # export Lucide SVGs for Figma\n```')),
        ("Conventions", f'<ul class="ds-list"><li>Class prefix: <code>{pfx}-</code>. Modifiers: <code>{pfx}-btn--outline</code>.</li><li>Use tokens, never raw hex.</li><li>Icons: Lucide only.</li></ul>')])
    tl = cfg.get("content", {}).get("timeline") or [[cfg["version"], "First release", "Tokens, foundations, components and patterns."]]
    R["Release notes"] = ("Every release, newest first.", [
        (None, '<ol class="ds-timeline">' + "".join(f"<li><b>v{esc(v)}</b> · {esc(t)}<p>{esc(d)}</p></li>" for v, t, d in reversed(tl)) + "</ol>")])
    R["Contribution guidelines"] = ("How to propose, build and release a change.", [
        ("Maturity levels", '<table class="ds-table"><tbody><tr><td><span class="ds-status ds-status--experimental">Experimental</span></td><td>Try it; it may change.</td></tr><tr><td><span class="ds-status ds-status--beta">Beta</span></td><td>Ready to use; small changes possible.</td></tr><tr><td><span class="ds-status ds-status--stable">Stable</span></td><td>Safe for production.</td></tr><tr><td><span class="ds-status ds-status--deprecated">Deprecated</span></td><td>Being removed; see the replacement.</td></tr></tbody></table>'),
        ("Process", '<ol class="ds-list"><li>Check it does not exist already.</li><li>Open an issue with the problem and examples.</li><li>Design it with existing tokens.</li><li>Build the story and docs page.</li><li>Review: accessibility, RTL, dark theme.</li><li>Release as Beta, then Stable.</li></ol>'),
        ("Checklist", '<ul class="ds-list ds-checks"><li>Uses tokens only.</li><li>Keyboard and screen reader tested.</li><li>Works in RTL and dark theme.</li><li>Playground with all properties.</li><li>Guidelines with Do&#39;s and Don&#39;ts.</li></ul>')])
    return R


# ------------------------------------------------------------------ patterns
def patterns(cfg, pfx, scales, blocks, formats):
    def b(name):
        return blocks.get(name, "")
    ic = lambda n, x="": f'<i data-lucide="{n}" class="PFX-icon{(" " + x) if x else ""}" aria-hidden="true"></i>'
    chart_colors = [("primary", 600), ("secondary", 500), ("info", 500), ("success", 500), ("warning", 400)]
    bars = "".join(f'<div class="PFX-chart__row"><span>{l}</span><span class="PFX-chart__bar" style="--_c:var(--{c}-{s});width:{w}%"></span><span class="PFX-chart__val">{v}</span></div>'
                   for (l, w, v), (c, s) in zip([("Licences", 86, "1,240"), ("Permits", 64, "920"), ("Renewals", 48, "690"), ("Appeals", 22, "310"), ("Other", 12, "170")], chart_colors))
    legend = "".join(f'<span style="--_c:var(--{c}-{s})">{c.capitalize()}</span>' for c, s in chart_colors)
    chat = (f'<div class="PFX-chat" role="log" aria-label="Copilot conversation">'
            f'<div class="PFX-chat__msg PFX-chat__msg--user"><div class="PFX-chat__bubble">Summarise the pending requests for this week.</div></div>'
            f'<div class="PFX-chat__msg"><span class="PFX-chat__ai">{ic("sparkles")}</span><div><div class="PFX-chat__bubble">You have <b>12 pending requests</b>. 8 are waiting for documents, 3 need approval, 1 is overdue (REQ-1029).'
            f'<div class="PFX-chat__meta"><span class="PFX-badge PFX-badge--neutral">{ic("sparkles")}AI generated</span><span>Sources: Requests table</span></div></div>'
            f'<div class="PFX-chat__meta"><button class="PFX-btn PFX-btn--ghost PFX-btn--sm" aria-label="Copy">{ic("copy")}</button><button class="PFX-btn PFX-btn--ghost PFX-btn--sm" aria-label="Good answer">{ic("thumbs-up")}</button><button class="PFX-btn PFX-btn--ghost PFX-btn--sm" aria-label="Bad answer">{ic("thumbs-down")}</button><button class="PFX-btn PFX-btn--ghost PFX-btn--sm">{ic("refresh-cw")}Regenerate</button></div></div></div>'
            f'<div class="PFX-chat__suggestions"><button class="PFX-chip">{ic("sparkles")}Show the overdue request</button><button class="PFX-chip">Draft a reminder email</button><button class="PFX-chip">Group by owner</button></div>'
            f'<div class="PFX-chat__composer"><label class="sr-only" for="ai-in">Ask Copilot</label><textarea id="ai-in" rows="1" placeholder="Ask about your requests…"></textarea><button class="PFX-btn PFX-btn--icon" aria-label="Send">{ic("send")}</button></div>'
            f'<p class="PFX-hint" style="margin:0">AI can make mistakes. Check important information.</p></div>')
    ai_card = (f'<div class="PFX-card" style="max-width:520px"><div style="display:flex;gap:.5rem;align-items:center"><span class="PFX-chat__ai">{ic("sparkles")}</span><h3 style="margin:0">Summary</h3><span class="PFX-badge PFX-badge--neutral" style="margin-inline-start:auto">AI generated</span></div>'
               f'<p>The applicant meets 4 of 5 requirements. The trade licence expires in 12 days.</p><div style="display:flex;gap:.5rem"><button class="PFX-btn PFX-btn--sm">Use summary</button><button class="PFX-btn PFX-btn--outline PFX-btn--sm">Edit</button><button class="PFX-btn PFX-btn--ghost PFX-btn--sm">Dismiss</button></div></div>')
    err_summary = f'<div class="PFX-callout PFX-callout--error" role="alert" tabindex="-1">{ic("circle-x")}<div><strong>There are 2 problems</strong><ul style="margin:.25rem 0 0;padding-inline-start:1.2rem"><li><a class="PFX-link" href="#">Enter your full name</a></li><li><a class="PFX-link" href="#">Enter an email address like name@example.com</a></li></ul></div></div>'
    field_err = '<div class="PFX-field"><label class="PFX-label" for="e1">Email address</label><span class="PFX-error-msg" id="e1e">Enter an email address like name@example.com</span><input class="PFX-input" id="e1" aria-invalid="true" aria-describedby="e1e" value="name@"></div>'
    page_err = f'<div class="PFX-empty"><div class="PFX-empty__icon">{ic("triangle-alert")}</div><h3>We could not load your requests</h3><p>Check your connection and try again. Your data is safe.</p><button class="PFX-btn">{ic("refresh-cw")}Try again</button></div>'
    toast_err = f'<div class="PFX-toast PFX-toast--inline PFX-toast--error" role="alert">{ic("circle-x")}<span>Could not save changes</span><button class="PFX-toast__action">Retry</button></div>'
    sk = lambda w: f'<span class="PFX-skeleton PFX-skeleton--animated" style="width:{w}%"></span>'
    sk_list = '<div role="status" aria-label="Loading" style="display:grid;gap:1rem;max-width:420px">' + "".join(f'<div style="display:flex;gap:.75rem;align-items:center"><span class="PFX-skeleton PFX-skeleton--animated PFX-skeleton--circle" style="width:40px;height:40px"></span><div style="flex:1;display:grid;gap:.4rem">{sk(70)}{sk(40)}</div></div>' for _ in range(3)) + '</div>'
    search = (f'<div style="display:grid;gap:.75rem;max-width:640px"><div class="PFX-input-icon">{ic("search")}<input class="PFX-input" type="search" aria-label="Search requests" value="licence"></div>'
              f'<div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center"><span class="PFX-hint">Filters:</span><span class="PFX-badge PFX-badge--neutral">Pending<button class="PFX-tag-remove" aria-label="Remove Pending">{ic("x")}</button></span><span class="PFX-badge PFX-badge--neutral">Dubai<button class="PFX-tag-remove" aria-label="Remove Dubai">{ic("x")}</button></span><button class="PFX-btn PFX-btn--ghost PFX-btn--sm">Clear all</button></div>'
              f'<p class="PFX-hint" role="status">24 results for “licence”</p></div>')
    no_results = f'<div class="PFX-empty"><div class="PFX-empty__icon">{ic("search")}</div><h3>No results for “permit 2019”</h3><p>Check the spelling, use fewer words or clear the filters.</p><button class="PFX-btn PFX-btn--outline">Clear filters</button></div>'
    stats = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:1rem"><div class="PFX-stat"><div class="v">128</div><div class="l">Open requests</div></div><div class="PFX-stat"><div class="v">3.2 days</div><div class="l">Average time</div></div><div class="PFX-stat"><div class="v">97%</div><div class="l">On time</div></div></div>'
    upload = '<div style="max-width:420px"><div class="PFX-hint" id="up1">Uploading 3 files: 45%</div><div class="PFX-progress" role="progressbar" aria-labelledby="up1" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100"><span style="width:45%"></span></div></div>'
    # extra layouts for Patterns > Search and filters (built in filters_files)
    SEARCH_EXTRAS[:] = [("Search with active filters", search), ("List page", b("list-page")), ("Filter drawer", b("filters")), ("No results", no_results)]
    P = {
        "Forms": ("Collect information with clear labels, simple steps and helpful errors.", [
            ("Form page", b("form-page")), ("Input formats", formats), ("Sign in", b("auth")), ("Settings", b("settings"))],
            ["One question or topic per page for long flows.", "Labels above fields; hints under labels.", "Validate on submit, not while typing.", "Show an error summary at the top and an error at each field."],
            ["Don't use placeholders as labels.", "Don't ask for data you already have."]),
        "Dashboards": ("Show what needs attention first, then detail on demand.", [
            ("Operations dashboard", __import__("dashboard").operations_dashboard()), ("App shell", b("app-shell")), ("Dashboard", b("dashboard")), ("Key numbers", stats)],
            ["Lead with 3–6 key numbers.", "Each widget answers one question.", "Link every number to its detail."],
            ["Don't fill the screen with charts nobody uses.", "Don't auto-refresh while people read."]),
        "AI and Copilot interactions": ("Make AI help visible, checkable and under the user's control.", [
            ("Copilot conversation", chat), ("AI summary in context", ai_card)],
            ["Label AI-generated content.", "Show sources.", "Let people edit, undo and give feedback.", "Offer suggested prompts.", "Show a stop button while generating."],
            ["Don't present AI output as fact without sources.", "Don't apply AI changes without confirmation.", "Don't give the assistant a human persona."]),
        "Error handling": ("Prevent errors first. When they happen, say what went wrong and how to fix it.", [
            ("Error summary", err_summary), ("Field error", field_err), ("Page error", page_err), ("Toast error", toast_err), ("Destructive confirmation", b("confirm"))],
            ["Say what happened and what to do next.", "Keep the user's input.", "Move focus to the error summary on submit."],
            ["Don't blame the user.", "Don't show error codes alone.", "Don't use a toast for errors that need action."]),
        "Loading experiences": ("Keep people informed while things load.", [
            ("Skeleton", sk_list), ("Button loading", '<button class="PFX-btn is-loading" aria-busy="true">Saving</button>'), ("Upload progress", upload),
            ("Spinner", '<div style="display:flex;gap:.75rem;align-items:center"><div class="PFX-spinner" role="status" aria-label="Loading"></div><span>Loading…</span></div>')],
            ["Under 300 ms: show nothing.", "300 ms – 2 s: skeleton or spinner.", "Over 2 s: progress with a label.", "Over 10 s: let people leave and notify them."],
            ["Don't block the whole screen for a small update.", "Don't animate when reduced motion is on."]),
    }
    return P


def shell_html(shell, cfg, collapsed=False, active=0, rtl=False, mobile=False):
    """App shell from the prototype (or defaults): app bar + side navigation (or top navigation) + content."""
    ic = lambda n: f'<i data-lucide="{n}" class="PFX-icon" aria-hidden="true"></i>'
    nav = shell.get("nav") or [{"label": "Dashboard", "icon": "layout-dashboard"}, {"label": "Requests", "icon": "inbox"},
                                {"label": "Reports", "icon": "chart-column"}, {"label": "Settings", "icon": "settings"}]
    h = shell.get("header") or {}
    product = esc(shell.get("product") or cfg.get("short_name") or cfg["name"])
    brand = (f'<img src="./{cfg["_logo_url"]}" alt="" style="height:28px;width:auto">' if cfg.get("_logo_url") else "<i></i>") + f"<span>{product}</span>"
    tools = []
    if h.get("search") and not mobile:
        tools.append(f'<div class="PFX-appbar__search"><div class="PFX-input-icon">{ic("search")}<input class="PFX-input" type="search" aria-label="Search" placeholder="Search"></div></div>')
    acts = []
    if h.get("language"):
        acts.append(f'<button class="PFX-btn PFX-btn--ghost PFX-btn--sm">{"English" if rtl else "عربي"}</button>')
    if h.get("help"):
        acts.append(f'<button class="PFX-btn PFX-btn--ghost PFX-btn--icon" aria-label="Help">{ic("circle-help")}</button>')
    if h.get("notifications", True):
        acts.append(f'<button class="PFX-btn PFX-btn--ghost PFX-btn--icon" aria-label="Notifications">{ic("bell")}</button>')
    if h.get("avatar", True):
        ini = esc(cfg.get("_avatar_initials") or "AK")
        use_img = cfg.get("_avatar_url") and not (shell.get("avatar_initials") and not shell.get("avatar_src"))
        acts.append(f'<span class="PFX-avatar PFX-avatar--sm" role="img" aria-label="Your account"><img src="./{cfg["_avatar_url"]}" alt=""></span>' if use_img
                    else f'<span class="PFX-avatar PFX-avatar--sm" role="img" aria-label="Your account">{ini}</span>')
    menu = f'<button class="PFX-btn PFX-btn--ghost PFX-btn--icon" aria-label="Open menu">{ic("menu")}</button>' if mobile else ""
    appbar = f'<header class="PFX-appbar" style="height:{shell.get("header_height") or 64}px">{menu}<div class="PFX-appbar__title">{brand}</div>{"".join(tools)}<div class="PFX-appbar__actions">{"".join(acts)}</div></header>'
    title = esc(nav[min(active, len(nav) - 1)]["label"])
    main = (f'<main style="flex:1;padding:1.5rem;min-width:0"><h2 style="margin:0 0 1rem;font-family:var(--font-heading)">{title}</h2>'
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:1rem"><div class="PFX-stat"><div class="v">128</div><div class="l">Open</div></div><div class="PFX-stat"><div class="v">3.2 days</div><div class="l">Average time</div></div><div class="PFX-stat"><div class="v">97%</div><div class="l">On time</div></div></div>'
            f'<div class="PFX-empty"><h3>Page content</h3><p>Each screen renders here.</p></div></main>')
    def link(i, it, with_icon=True):
        cur = ' aria-current="page"' if i == active else ""
        lab = esc(it["label"])
        aria = f' aria-label="{lab}"' if collapsed and with_icon else ""
        icon = ic(it.get("icon") or "circle") if with_icon else ""
        text = f"<span>{lab}</span>" if with_icon else lab
        return f'<a href="#"{cur}{aria}>{icon}{text}</a>'
    if (shell.get("layout") or "sidebar") == "topnav":
        top = f'<nav class="PFX-navbar" aria-label="Main" style="border-radius:0;padding:.25rem 1rem">{"".join(link(i, it, False) for i, it in enumerate(nav))}</nav>'
        body = f'{appbar}{top}<div style="display:flex">{main}</div>'
    else:
        width = "" if collapsed else f'width:{shell.get("sidebar_width") or 248}px'
        cls = "PFX-sidenav PFX-sidenav--collapsed" if collapsed else "PFX-sidenav"
        side = "" if mobile else f'<nav class="{cls}" aria-label="Main" style="{width}">{"".join(link(i, it) for i, it in enumerate(nav))}</nav>'
        body = f'{appbar}<div style="display:flex;min-height:380px">{side}{main}</div>'
    w = "max-width:390px;" if mobile else ""
    rtl_attr = 'dir="rtl" lang="ar" ' if rtl else ""
    return f'<div class="ds-shell" {rtl_attr}style="{w}border:1px solid var(--ds-line);border-radius:var(--radius-lg);overflow:hidden;background:var(--surface)">{body}</div>'


def shell_pattern(shell, cfg):
    src = shell.get("sources") or []
    found = shell.get("found")
    intro = ("The application frame, taken from the prototype: " + ", ".join(src) + ".") if found else "The application frame: app bar, navigation and content area. Default layout (no prototype shell found)."
    nav = shell.get("nav") or []
    spec = ('<table class="ds-table"><tbody>'
            f'<tr><td>Product name</td><td>{esc(shell.get("product") or cfg.get("short_name"))}</td></tr>'
            f'<tr><td>Layout</td><td>{esc(shell.get("layout") or "sidebar")}</td></tr>'
            f'<tr><td>Navigation</td><td>{esc(", ".join(i["label"] for i in nav) or "default items")}</td></tr>'
            f'<tr><td>Header</td><td>{esc(", ".join(k for k, v in (shell.get("header") or {}).items() if v) or "notifications, avatar")}</td></tr>'
            f'<tr><td>Sidebar width</td><td>{shell.get("sidebar_width") or 248}px</td></tr><tr><td>Header height</td><td>{shell.get("header_height") or 64}px</td></tr></tbody></table>')
    ex = [("Desktop", shell_html(shell, cfg)), ("Collapsed navigation", shell_html(shell, cfg, collapsed=True, active=1)),
          ("Mobile", shell_html(shell, cfg, mobile=True)), ("Arabic (RTL)", shell_html(shell, cfg, rtl=True))]
    do = ["Keep the same shell on every screen.", "Mark the current page in the navigation.", "Keep 5–9 top-level items.", "Collapse to icons on narrow screens; use a menu button on mobile."]
    dont = ["Don't put page actions in the app bar.", "Don't change navigation order between screens.", "Don't hide the current location."]
    return intro, [("Shell specification", spec)] + ex, do, dont


def pattern_files(title, intro, examples, do, dont, pfx):
    s = slug(title)
    names, js = [], [f"// {title}: pattern examples. Yours to edit: never overwritten.\nimport {{ init }} from '../../.storybook/interactions.js';\n\n"
                     f"export default {{\n  title: {json.dumps('Stories/Patterns/' + title)},\n  tags: ['!dev', '!autodocs'],\n  parameters: {{ layout: 'padded', docs: {{ toc: true }} }},\n"
                     f"  decorators: [(story) => {{ const h = story(); requestAnimationFrame(() => init()); return h; }}],\n}};\n"]
    for t, m in examples:
        n = pascal(t)
        while n in names:
            n += "2"
        names.append(n)
        js.append(f"export const {n} = {{ name: {json.dumps(t)}, render: () => {json.dumps(m)} }};\n")
    mdx = [f"{{/* {title}: pattern page. Yours to edit: never overwritten. */}}",
           "import { Meta, Canvas } from '@storybook/addon-docs/blocks';", f"import * as P from './{s}.stories.js';", "", f'<Meta title="Patterns/{title}" />', "",
           f"# {title}", "", f'<p className="dsdoc-lead">{jtext(intro)}</p>', "", "## Guidelines", "",
           html_block('<div class="ds-dd"><div class="ds-do"><h4>Do</h4><ul>' + "".join(f"<li>{esc(x)}</li>" for x in do) + '</ul></div><div class="ds-dont"><h4>Don&#39;t</h4><ul>' + "".join(f"<li>{esc(x)}</li>" for x in dont) + "</ul></div></div>"), ""]
    for (t, _), n in zip(examples, names):
        mdx += [f"## {t}", "", f"<Canvas of={{P.{n}}} />", ""]
    return s, "\n".join(js).replace("PFX-", pfx + "-"), "\n".join(mdx).replace("PFX-", pfx + "-")


def email_page(cfg, scales, mark=True):
    """Patterns > Email templates: previews of every email, grouped, with subject and preheader."""
    import emails as EM
    logo = f"./{cfg['_logo_url']}" if cfg.get("_logo_url") else ""
    ts = EM.build(cfg, scales, logo, preview=True, mark=mark)
    parts = []
    for g in EM.GROUPS:
        parts.append(f"## {g}\n")
        for t in (x for x in ts if x["group"] == g):
            meta = (f'<div class="ds-mail-meta"><span><b>Subject</b>{esc(t["subject"])}</span><span><b>Preheader</b>{esc(t["preheader"])}</span>'
                    f'<span><b>File</b><code>src/emails/{t["key"]}.html</code></span></div>')
            parts.append(f"### {t['name']}\n")
            parts.append(html_block(f'{meta}<div class="ds-preview sb-unstyled ds-mail">{t["body"]}</div>') + "\n")
    rules = '<ul class="ds-list">' + "".join(f"<li>{esc(r)}</li>" for r in EM.RULES) + "</ul>"
    tags = '<table class="ds-table"><thead><tr><th>Merge tag</th><th>Used for</th></tr></thead><tbody>' + "".join(
        f"<tr><td><code>{{{{{k}}}}}</code></td><td>{esc(d)}</td></tr>" for k, d in [
            ("first_name", "Greeting"), ("workspace_name", "Invitation, notifications"), ("email", "Verify email"), ("code", "Sign-in code"),
            ("verify_url", "Fallback link"), ("device / location / time", "Security emails"), ("item_id / item_title / due_date / amount", "Notifications"),
            ("logo_url / watermark_url", "Hosted PNG images"), ("company_address", "Notification footer")]) + "</tbody></table>"
    anat = '<ol class="ds-list ds-anatomy"><li>Preheader (hidden preview text)</li><li>Page: light grey background</li><li>Card: white, rounded, 560 px max, faint logo mark as a watermark</li><li>Logo and product name</li><li>Heading or greeting</li><li>Short copy, and details as a table when needed</li><li>One primary button (a second action is a secondary button or a link)</li><li>Help line and sign-off</li><li>Footer: copyright; notifications add address and unsubscribe</li></ol>'
    secs = [("Anatomy", anat), ("Rules", rules)] + [(None, ("md", "\n".join(parts)))] + [
        ("Use in your app", ("md", "Production files are in `src/emails/` as full HTML documents with merge tags. Load one in your email service (SendGrid, SES, Postmark…), "
                                   "replace the tags, and host the logo as PNG.\n\n" + html_block(tags)))]
    return mdx_page("Patterns/Email templates", f"Email templates for every account, sign-in, password and notification case, in the {cfg.get('short_name') or cfg['name']} style. Email-safe HTML with inline styles.", secs)


SEARCH_EXTRAS = []
SEARCH_DO = ["Show the result count.", "Show active filters as removable chips.", "Keep the search text after filtering.", "Offer a clear way to reset everything."]
SEARCH_DONT = ["Don't clear filters without asking.", "Don't show an empty table with no message.", "Don't hide the search behind a menu on list screens."]


def filters_files(pfx):
    """Patterns > Search and filters: live filter system for list and table screens (src/filters), plus static layouts."""
    import filters as FL
    js = ("// Filters: pattern examples. Yours to edit: never overwritten.\n"
          "import { mountFilterDemo } from '../filters/demo.js';\n\n"
          "export default {\n  title: 'Stories/Patterns/Search and filters',\n  tags: ['!dev', '!autodocs'],\n  parameters: { layout: 'padded' },\n};\n\n"
          "const mount = (setup) => { const el = document.createElement('div'); const api = mountFilterDemo(el); setup?.(api.filters); return el; };\n"
          "export const ServiceRequests = { name: 'Service requests', render: () => mount() };\n"
          "export const WithFilters = { name: 'With filters applied', render: () => mount((f) => { f.toggle('service', 'Cleaning & Hygiene'); f.toggle('service', 'IT Support'); f.toggle('closing', 'Next 7 days'); f.setOp('emirate', 'not'); f.toggle('emirate', 'Sharjah'); }) };\n"
          "export const NoResults = { name: 'No results', render: () => mount((f) => { f.toggle('closing', 'Closed'); f.toggle('drafted', 'Today'); f.toggle('service', 'Pest Control'); f.toggle('emirate', 'Fujairah'); }) };\n")
    beh = "".join(f"<h3>{esc(t)}</h3><ul>" + "".join(f"<li>{esc(x)}</li>" for x in items) + "</ul>" for t, items in FL.BEHAVIOUR)
    a11y = "<ul>" + "".join(f"<li>{esc(x)}</li>" for x in FL.A11Y) + "</ul>"
    use = ("import { createFilterList, createFilters, uniq } from './filters/index.js';\n\n"
           "createFilterList(document.querySelector('#requests'), {\n  title: 'Service requests', items: 'requests', data: rows, pageSize: 10,\n"
           "  search: ['id', 'title', 'service'],\n  facets: [\n    { key: 'service', label: 'Service' },                     // options from the data\n"
           "    { key: 'closing', label: 'Closing date', dateRange: true,\n      buckets: ['Closed', 'Next 7 days', '8–30 days', 'After 30 days'], bucket: closingBucket },\n  ],\n"
           "  tabs: { key: 'status', items: [{ value: 'review', label: 'To review', icon: 'inbox' }] },\n"
           "  columns: [{ key: 'id', label: 'Request', sortable: true }, { key: 'service', label: 'Service', sortable: true }],\n});")
    mdx = ["{/* Search and filters: pattern page. Yours to edit: never overwritten. */}",
           "import { Meta, Canvas, Source } from '@storybook/addon-docs/blocks';", "import * as P from './filters.stories.js';", "",
           '<Meta title="Patterns/Search and filters" />', "", "# Search and filters", "",
           '<p className="dsdoc-lead">A filter system for list and table screens: toolbar search, a two-level filter menu with date ranges, sentence chips, status tabs, an empty state and pagination. Framework-free, themed by the tokens, light/dark and RTL.</p>', "",
           "## Live example", "", "<Canvas of={P.ServiceRequests} />", "", "## With filters applied", "", "<Canvas of={P.WithFilters} />", "",
           "## No results", "", "<Canvas of={P.NoResults} />", "",
           "## Other layouts", "",
           *[x for t, h in SEARCH_EXTRAS for x in (f"### {t}", "", html_block(f'<div class="ds-preview sb-unstyled">{h.replace("PFX-", pfx + "-")}</div>'), "")],
           "## Do and don't", "", html_block('<div class="ds-dd"><div class="ds-do"><h4>Do</h4><ul>' + "".join(f"<li>{esc(x)}</li>" for x in SEARCH_DO) + '</ul></div><div class="ds-dont"><h4>Don&#39;t</h4><ul>' + "".join(f"<li>{esc(x)}</li>" for x in SEARCH_DONT) + "</ul></div></div>"), "",
           "## Behaviour", "", html_block(beh), "", "## State and logic", "", f"<Source language=\"ts\" code={{{json.dumps(FL.LOGIC)}}} />", "",
           "## Accessibility", "", html_block(a11y), "",
           "## Use in your app", "", "Copy `src/filters/index.js` and the filters CSS (`src/styles/components/filters.css`). Icons come from Lucide.", "",
           f"<Source language=\"js\" code={{{json.dumps(use)}}} />", "",
           "## Prompt for other apps", "", "Use this prompt to build the same behaviour in another app with its own components. Fill in the two brackets.", "",
           f"<Source language=\"text\" code={{{json.dumps(FL.PROMPT)}}} />", ""]
    return js, "\n".join(mdx)


def dataviz_files(pfx, cfg):
    """Patterns > Data visualization: every common dashboard chart, live on Chart.js (src/charts)."""
    import charts as C
    ex = C.examples()
    names, js = [], ["// Data visualization: chart examples. Yours to edit: never overwritten.\n"
                     "// Charts render from data-chart configs (see src/charts/index.js).\n\n"
                     f"export default {{\n  title: 'Stories/Patterns/Data visualization',\n  tags: ['!dev', '!autodocs'],\n  parameters: {{ layout: 'padded' }},\n}};\n"]
    for _, t, h in ex:
        n = pascal(t)
        names.append(n)
        js.append(f"export const {n} = {{ name: {json.dumps(t)}, render: () => {json.dumps(h)} }};\n")
    pal = "".join(f'<div class="ds-tile" style="display:flex;gap:.6rem;align-items:center;padding:.6rem .75rem"><span style="width:28px;height:28px;border-radius:8px;background:var(--chart-{i})"></span>'
                  f'<span><b style="display:block;font-size:.8rem">Series {i}</b><code style="font-size:.72rem">--chart-{i}</code></span></div>' for i in range(1, 9))
    sem = "".join(f'<div class="ds-tile" style="display:flex;gap:.6rem;align-items:center;padding:.6rem .75rem"><span style="width:28px;height:28px;border-radius:8px;background:var(--chart-{k});border:1px solid var(--ds-line)"></span>'
                  f'<span><b style="display:block;font-size:.8rem">{l}</b><code style="font-size:.72rem">--chart-{k}</code></span></div>'
                  for k, l in [("positive", "Positive"), ("negative", "Negative"), ("warning", "Warning"), ("track", "Track / remaining"), ("grid", "Grid lines"), ("axis", "Axis labels")])
    chooser = ('<table class="ds-table"><thead><tr><th>You want to show</th><th>Use</th><th>Example</th></tr></thead><tbody>'
               + "".join(f"<tr><td>{esc(a)}</td><td><b>{esc(b)}</b></td><td>{esc(c)}</td></tr>" for a, b, c in C.CHOOSER) + "</tbody></table>")
    ref = [("kind", "line, area, sparkline, bar, stacked-bar, horizontal-bar, combo, doughnut, pie, polar, rings, gauge, radar, scatter, bubble, heatmap"),
           ("title", "Accessible name of the chart (also the caption of the hidden data table)"),
           ("labels", "Category labels (x axis, slices, or heatmap columns)"),
           ("series", "[{ label, data, color, colors, type: 'bar'|'line', axis: 'right', dashed }]"),
           ("color / colors", "1-8 = palette slot, '--token' = any CSS variable, or a colour"),
           ("items", "Rings: [{ label, value, max, color }]"),
           ("value, max, label", "Gauge"), ("rows, data", "Heatmap: row labels and a 2D array"),
           ("legend", "inline, list, values, grid or none"), ("legendTitle, legendPosition", "Title above the legend; top, bottom, left or right"),
           ("format", "number, percent, currency, compact (+ unit, currency)"), ("stacked", "Stack bars or areas"),
           ("centre", "Doughnut / rings centre text: { label, value }"), ("height, size", "Plot height; size of round charts in px")]
    reft = ('<table class="ds-table"><thead><tr><th>Option</th><th>Values</th></tr></thead><tbody>'
            + "".join(f"<tr><td><code>{esc(a)}</code></td><td>{esc(b)}</td></tr>" for a, b in ref) + "</tbody></table>")
    do = ["Pick the chart from the question it answers.", "Label values directly or show them in the legend.", "Start bar charts at zero.",
          "Use the palette in order; use positive / negative only for good / bad.", "Keep the hidden data table (it is added for screen readers)."]
    dont = ["Don't use colour alone to tell series apart.", "Don't put more than 6 slices in a pie; group the rest as Other.",
            "Don't use 3D, shadows or heavy gradients.", "Don't use two value axes unless the units differ."]
    mdx = ["{/* Data visualization: pattern page. Yours to edit: never overwritten. */}",
           "import { Meta, Canvas, Source } from '@storybook/addon-docs/blocks';", "import * as P from './data-visualization.stories.js';", "",
           '<Meta title="Patterns/Data visualization" />', "", "# Data visualization", "",
           '<p className="dsdoc-lead">Charts for dashboards and statistics, built on Chart.js and themed by your tokens. They follow light and dark, RTL, and the brand palette.</p>', "",
           "## Choose a chart", "", html_block(chooser), "",
           "## Colour palette", "", html_block(f'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:.5rem;margin-bottom:.75rem">{pal}</div>'
                                             f'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:.5rem">{sem}</div>'), "",
           "## Guidelines", "",
           html_block('<div class="ds-dd"><div class="ds-do"><h4>Do</h4><ul>' + "".join(f"<li>{esc(x)}</li>" for x in do) + '</ul></div><div class="ds-dont"><h4>Don&#39;t</h4><ul>' + "".join(f"<li>{esc(x)}</li>" for x in dont) + "</ul></div></div>"), ""]
    sec = None
    for (section, t, _), n in zip(ex, names):
        if section != sec:
            mdx += [f"## {section}", ""]
            sec = section
        mdx += [f"### {t}", "", f"<Canvas of={{P.{n}}} />", ""]
    usage_html = '<div data-chart=\'{"kind":"line","title":"Sales","labels":["Jan","Feb","Mar"],"series":[{"label":"Sales","data":[12,19,15]}]}\'></div>\n\n<script type="module">\n  import { autoMountCharts } from \'./charts/index.js\';\n  autoMountCharts(); // renders every [data-chart], follows theme and direction\n</script>'
    usage_react = "import { useEffect, useRef } from 'react';\nimport { createChart, destroyChart } from './charts/index.js';\n\nexport function DsChart({ config }) {\n  const ref = useRef(null);\n  useEffect(() => {\n    createChart(ref.current, config);\n    return () => destroyChart(ref.current);\n  }, [config]);\n  return <div ref={ref} />;\n}"
    usage_vue = "<script setup>\nimport { ref, onMounted, onBeforeUnmount, watch } from 'vue';\nimport { createChart, destroyChart } from './charts/index.js';\nconst props = defineProps({ config: Object });\nconst el = ref(null);\nonMounted(() => createChart(el.value, props.config));\nwatch(() => props.config, (c) => createChart(el.value, c), { deep: true });\nonBeforeUnmount(() => destroyChart(el.value));\n</script>\n\n<template><div ref=\"el\" /></template>"
    mdx += ["## Use in your app", "",
            "Install once: `npm i chart.js`. Copy `src/charts/index.js` and the chart CSS (`src/styles/components/charts.css`) with your tokens. "
            "Every chart reads its colours and fonts from the CSS tokens, so it follows your brand, dark mode and RTL.", "",
            "### HTML (no framework)", "", f"<Source language=\"html\" code={{{json.dumps(usage_html)}}} />", "",
            "### React", "", f"<Source language=\"jsx\" code={{{json.dumps(usage_react)}}} />", "",
            "### Vue", "", f"<Source language=\"html\" code={{{json.dumps(usage_vue)}}} />", "",
            "Angular and Svelte work the same way: call `createChart(element, config)` after the view renders and `destroyChart(element)` when it is removed. "
            "For anything not covered, `Chart` (Chart.js) and `chartTheme()` are exported too.", "",
            "### Options", "", html_block(reft), ""]
    return "\n".join(js).replace("PFX-", pfx + "-"), "\n".join(mdx).replace("PFX-", pfx + "-")


# ------------------------------------------------------------------ storybook config
DOCS_CSS = PR.CSS + AX.CSS + r"""
.ds-mail-meta{display:flex;flex-wrap:wrap;gap:.4rem 1.25rem;margin:.25rem 0 .75rem;font-size:.8rem;color:var(--z600)}.ds-mail-meta span{display:inline-flex;gap:.4rem;align-items:baseline}.ds-mail-meta b{font-weight:600;color:var(--z900)}
.ds-mail{padding:0!important;margin:0 0 1.5rem}

/* One font family everywhere: Storybook's own docs blocks follow the design-system fonts */
.sb-show-main,.sbdocs-wrapper,.sbdocs-content,.docs-story,.sbdocs-toc--custom,.sbdocs-toc--custom *,.docblock-argstable,.docblock-argstable *:not(code),
.sbdocs :is(.sbdocs-p,.sbdocs-li,.sbdocs-a,.sbdocs-ul,.sbdocs-ol,.sbdocs-table,.sbdocs-td,.sbdocs-th,.sbdocs-blockquote),.docblock-code-toggle,.ds-play-props *:not(code){font-family:var(--font-body)!important}
.sbdocs :is(.sbdocs-h1,.sbdocs-h2,.sbdocs-h3,.sbdocs-h4,.sbdocs-h5,.sbdocs-h6){font-family:var(--font-heading)!important}
.sbdocs-content :is(div,p,span,a,li,small,b,strong,em,label,button,figcaption,td,th,dt,dd,summary):not(.docs-story *):not(code *):not(pre *):not(:is(h1,h2,h3,h4,h5,h6) *){font-family:var(--font-body)!important}
.sbdocs-content :is(h1,h2,h3,h4,h5,h6):not(.docs-story *),.sbdocs-content :is(h1,h2,h3,h4,h5,h6):not(.docs-story *) *{font-family:var(--font-heading)!important}
.sbdocs button[class*="css-"]{font-family:var(--font-body)!important}
.sbdocs :is(code,pre,kbd,samp),.sbdocs pre *,.docblock-source,.docblock-source *,.docblock-argstable code{font-family:var(--font-mono)!important}

/* Portal docs styles (generated). Uses the design-system tokens. */
.sbdocs-wrapper:has(.dsdoc) .sbdocs-toc--custom{display:none}
body,.docs-story{font-family:var(--font-body)}
#storybook-root{color:var(--text)}
.sbdocs a.ds-card,.sbdocs a.ds-card *{text-decoration:none!important}.sbdocs a.ds-card b{color:var(--text)}
.sbdocs a.ds-pill{text-decoration:none!important}
.ds-cards{margin-bottom:2rem}
.sbdocs .ds-swatch b,.sbdocs .ds-swatch span{font-size:.7rem!important;line-height:1.2}
.sbdocs .ds-icon code{font-size:.68rem!important}
.sbdocs .dsdoc-lead{font-size:1.125rem;color:var(--text-muted);margin:.25rem 0 1rem;max-width:70ch}
.dsdoc-head{display:flex;align-items:center;gap:.75rem;flex-wrap:wrap}.dsdoc-head h1{margin:0!important}
.dsdoc-meta{font-size:.875rem;color:var(--text-muted)}.dsdoc-meta a{color:var(--primary-700)}
.ds-status{display:inline-flex;align-items:center;padding:.2rem .6rem;border-radius:999px;font:600 .75rem var(--font-body);background:var(--neutral-100);color:var(--neutral-800)}
.ds-status--stable{background:var(--success-100);color:var(--success-800)}.ds-status--beta{background:var(--info-100);color:var(--info-800)}
.ds-status--experimental{background:var(--warning-100);color:var(--warning-900)}.ds-status--deprecated{background:var(--error-100);color:var(--error-800)}
.dstabs{position:relative}.dstabs>input{position:absolute;opacity:0;pointer-events:none}
/* component header: light, calm; underline tabs that stick while scrolling */
.dsband{margin:-1rem 0 1.5rem;padding:1.5rem 0 0;background:none;color:var(--text)}
.dsband-top{max-width:80ch;padding-bottom:1.1rem}
.sbdocs p.dsband-eyebrow{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:0 0 .6rem!important;font-size:.8125rem!important;color:var(--text-muted)!important}
.dsband-eyebrow .ds-status{margin-inline-start:.25rem}
.sbdocs h1.dsband-title{font:600 2rem/1.15 var(--font-heading)!important;color:var(--text)!important;margin:0 0 .4rem!important;letter-spacing:-.02em;border:0!important}
.sbdocs p.dsband-lead{font-size:1rem!important;line-height:1.55;color:var(--text-muted)!important;margin:0 0 1rem!important;max-width:68ch}
.sbdocs p.dsband-meta{display:flex;flex-wrap:wrap;gap:.5rem;margin:0!important}
.sbdocs .dsband-meta a{display:inline-flex;align-items:center;gap:.4rem;height:30px;padding:0 .75rem;border:1px solid var(--ds-line,#ececec);border-radius:8px;background:var(--surface);font:500 .8125rem var(--font-body)!important;color:var(--text)!important;text-decoration:none!important;transition:border-color .15s,background .15s}
.sbdocs .dsband-meta a:hover{border-color:#d4d4d8;background:var(--ds-fill,#fafafa)}
.dsband-meta svg{width:14px;height:14px;color:var(--text-muted)}
.dstabs-bar{position:sticky;top:0;z-index:5;display:flex;gap:.25rem;overflow-x:auto;border-bottom:1px solid var(--ds-line,#ececec);background:var(--surface);scrollbar-width:none}
.dstabs-bar label{position:relative;padding:.75rem .7rem .7rem;font:500 .875rem var(--font-body)!important;color:var(--text-muted);white-space:nowrap;cursor:pointer;border-radius:6px 6px 0 0;transition:color .15s}
.dstabs-bar label:hover{color:var(--text)}
.dstabs-bar label::after{content:"";position:absolute;inset-inline:.7rem;bottom:-1px;height:2px;border-radius:2px;background:transparent;transition:background .15s}
.dstabs-panel{display:none}.dstabs-panels{padding-top:1.25rem}

.ds-wmore{margin:.5rem 0 0;font-size:.875rem}
""" + "\n".join(f"#dst-{t}:checked~.dstabs-panels .p-{t}{{display:block}}#dst-{t}:checked~.dsband label[for=dst-{t}]{{color:var(--text);font-weight:600!important}}#dst-{t}:checked~.dsband label[for=dst-{t}]::after{{background:var(--text)}}#dst-{t}:focus-visible~.dsband label[for=dst-{t}]{{outline:2px solid var(--focus-ring);outline-offset:-2px}}"
                for t in ["overview", "playground", "variants", "anatomy", "guidelines", "accessibility", "code"]) + r"""
.ds-hint{font-size:.875rem;color:var(--text-muted)}
.ds-list{margin:.25rem 0 1rem;padding-inline-start:1.25rem;line-height:1.7}.ds-checks{list-style:none;padding:0}.ds-checks li::before{content:"✓  ";color:var(--success-600);font-weight:700}
.ds-dd{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.ds-dd>div{padding:1rem 1.25rem;border-radius:8px;border-top:4px solid}.ds-dd h4{margin:0 0 .5rem}.ds-dd ul{margin:0;padding-inline-start:1.2rem;line-height:1.7}
.ds-do{background:var(--success-50);border-color:var(--success-600)!important}.ds-dont{background:var(--error-50);border-color:var(--error-600)!important}
.ds-table{width:100%;border-collapse:separate!important;border-spacing:0;border:1px solid var(--ds-line)!important;border-radius:12px;overflow:hidden;font-size:.875rem;margin:.5rem 0 1.25rem!important;background:#fff}.ds-table th,.ds-table td{text-align:start;padding:.75rem 1rem!important;border:0!important;border-bottom:1px solid var(--ds-line)!important;vertical-align:middle;background:transparent}.ds-table thead th{background:var(--z50)!important;color:var(--z600)!important;font:600 .72rem/1.3 var(--font-body)!important;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}.ds-table tbody tr,.ds-table tbody tr:nth-of-type(2n){background:transparent!important}.ds-table tbody tr:last-child td{border-bottom:0!important}.ds-table tbody tr:hover td{background:var(--z50)!important}.ds-table td+td,.ds-table th+th{border-inline-start:1px solid var(--ds-line)!important}
.ds-sw{display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid rgb(0 0 0/.1);vertical-align:middle;margin-inline-end:.4rem}
.ds-copy{border:1px solid var(--ds-line);background:var(--surface);border-radius:6px;padding:.2rem .55rem;font:500 .75rem var(--font-body);cursor:pointer;color:var(--text)}.ds-copy:hover{border-color:var(--primary-400)}
.ds-copied{border-color:var(--success-600)!important;color:var(--success-700)!important}
.ds-swatches{display:grid;grid-template-columns:repeat(11,1fr);gap:4px;margin-bottom:1rem}
.ds-swatches--grey .ds-swatch{min-height:118px;box-shadow:inset 0 0 0 1px rgb(0 0 0/.06)}
.ds-swatch small{font-size:.6rem;line-height:1.25;opacity:.8;font-weight:400}
.sbdocs .ds-swatch small{font-size:.6rem!important;line-height:1.25!important}
.ds-swatch{border:none;border-radius:6px;min-height:84px;padding:.5rem .35rem;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;font:500 .68rem var(--font-body);text-align:start;cursor:pointer}
.ds-h3{margin:1rem 0 .5rem;font-size:1rem}
.ds-grid2,.ds-grid3,.ds-grid5{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.ds-grid5{grid-template-columns:repeat(auto-fit,minmax(110px,1fr))}
.ds-tile{padding:1.1rem;border:1px solid var(--ds-line);border-radius:10px;background:var(--surface)}.ds-tile p{margin:.35rem 0 0;color:var(--text-muted)}.ds-tile small{color:var(--text-muted)}
.ds-big{min-height:110px;border:none;font-size:1rem}.ds-principle{border-top:3px solid var(--color-secondary)}
.ds-bar{display:inline-block;height:10px;background:var(--primary-400);border-radius:3px}
.ds-cols{display:grid;grid-template-columns:repeat(12,1fr);gap:8px;margin-bottom:.5rem}.ds-cols span{height:48px;background:var(--primary-100);border-radius:4px}
.ds-icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:.5rem}
.ds-icon{display:flex;flex-direction:column;align-items:center;gap:.4rem;padding:.9rem .4rem;border:1px solid var(--ds-line);border-radius:8px;background:var(--surface);cursor:pointer;color:var(--text)}.ds-icon code{font-size:.68rem;color:var(--text-muted)}.ds-icon:hover{border-color:var(--primary-400)}
.ds-tiers{display:flex;align-items:stretch;gap:.75rem;flex-wrap:wrap}.ds-tiers>div{flex:1;min-width:180px;padding:1rem;border:1px solid var(--ds-line);border-radius:10px}.ds-tiers code{display:block;margin:.35rem 0}.ds-tiers p{margin:0;color:var(--text-muted);font-size:.875rem}.ds-tiers>span{align-self:center;color:var(--text-muted)}
.sbdocs .ds-intro{margin-bottom:3rem!important}.ds-intro-logo{display:block;height:48px;width:auto;margin-bottom:1.25rem}
:root{--z50:#FAFAFA;--z100:#F4F4F5;--z200:#E4E4E7;--z300:#D4D4D8;--z400:#A1A1AA;--z500:#71717A;--z600:#52525B;--z700:#3F3F46;--z800:#27272A;--z900:#18181B;--z950:#09090B;}
.ds-w-head{display:flex;align-items:center;gap:.85rem;margin:0 0 .5rem}
.sbdocs .ds-w-head{margin:0 0 .6rem!important}
.sbdocs .ds-welcome p.ds-w-lead{margin:0 0 1rem!important;font-size:1.0625rem!important}
.sbdocs .ds-welcome .ds-wmeta{margin:0 0 1.5rem!important;font-size:.85rem!important;line-height:1.4!important}
.sbdocs .ds-wmeta span,.sbdocs .ds-wmeta a{font-size:.85rem!important}
.sbdocs .ds-wmeta .ds-chip{font-size:.75rem!important}
.ds-w-mark{width:40px;height:40px;border-radius:10px;flex:none;object-fit:contain}
.sbdocs .ds-w-head h1.ds-w-title{margin:0!important}
.ds-wdot{color:var(--z400)}
.ds-wstatus{display:inline-flex;align-items:center;gap:.35rem;font-weight:600;color:var(--z800)}
.ds-wstatus::before{content:"";width:7px;height:7px;border-radius:50%;background:#16a34a}
.ds-wstatus--beta::before{background:#d97706}.ds-wstatus--deprecated::before{background:#dc2626}
.ds-lockup{display:inline-flex;align-items:center;gap:.9rem;padding:.75rem 1.25rem .75rem .75rem;border:1px solid var(--ds-line);border-radius:14px;background:#fff}
.sbdocs .ds-lockup{margin:0 0 1.25rem!important}
.ds-lockup img,.ds-lockup-initial{width:48px;height:48px;border-radius:11px;flex:none;object-fit:contain}
.ds-lockup-initial{display:grid;place-items:center;background:var(--z950);color:#fff;font:700 1.4rem var(--font-heading)}
.ds-lockup b{display:block;font:700 1.25rem/1.2 var(--font-heading);color:var(--z950)}
.ds-lockup span{display:block;margin-top:.15rem;font-size:.9rem;color:var(--z600)}
.sbdocs h1.ds-w-title{font:700 2.25rem/1.15 var(--font-heading)!important;letter-spacing:-.015em;margin:0 0 .4rem!important;color:var(--z950)!important}
.sbdocs p.ds-w-lead{font-size:1rem!important;line-height:1.55;color:var(--z600)!important;max-width:64ch;margin:0 0 1rem!important}
.ds-wmeta{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;font-size:.85rem;color:var(--z600);margin:0 0 1.5rem}
.ds-chip{display:inline-flex;padding:.15rem .55rem;border-radius:999px;background:var(--z100);color:var(--z800);font:600 .75rem var(--font-body);border:1px solid var(--ds-line)}
.ds-w-banner{margin:0;padding:0}
.ds-hero-art{width:100%;height:auto;display:block;margin:0;border-radius:16px}
.sbdocs p.ds-credit{margin:2rem 0 0!important;padding-top:1rem!important;border-top:1px solid var(--ds-line);font-size:.75rem!important;line-height:1.4!important;color:var(--z500)!important}
.sbdocs p.ds-credit a{color:inherit!important;text-decoration:none!important;border:0!important}
.sbdocs p.ds-credit a:hover{text-decoration:underline!important}
.ds-welcome{margin-bottom:.5rem}
.sbdocs .ds-welcome~h2,.sbdocs h2#start-here,.sbdocs h2#principles,.sbdocs h2#whats-new{font:600 1rem var(--font-heading)!important;color:var(--z950)!important;border:none!important;margin:1.75rem 0 .75rem!important;padding:0!important}
.ds-wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.6rem}
.sbdocs a.ds-wtile{display:flex;flex-direction:column;gap:.15rem;padding:.8rem .95rem;border:1px solid var(--ds-line);border-radius:10px;background:#fff;text-decoration:none!important;transition:border-color .15s,background .15s}
.sbdocs a.ds-wtile:hover{border-color:var(--z900);background:var(--z50)}
.ds-wtile b{font:600 .95rem var(--font-heading);color:var(--z950)}.ds-wtile span{font-size:.8rem;color:var(--z600)}
.ds-wtile:focus-visible{outline:3px solid var(--color-primary);outline-offset:2px}
.ds-wprinciples{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.6rem}
.ds-wprinciples>div{padding:.8rem .95rem;border-radius:10px;background:var(--z50);border-inline-start:3px solid var(--z950)}
.ds-wprinciples b{display:block;font:600 .9rem var(--font-heading);color:var(--z950)}.ds-wprinciples span{font-size:.8rem;color:var(--z600)}
.ds-wnews{display:flex;gap:.75rem;align-items:center;flex-wrap:wrap;padding:.8rem .95rem;border:1px solid var(--ds-line);border-radius:10px;font-size:.875rem}
.ds-wnews b{color:var(--z950)}.ds-wnews>span:not(.ds-chip){color:var(--z600)}
.sbdocs .ds-wnews a{margin-inline-start:auto;color:var(--color-primary)!important;text-decoration:none!important;font-weight:600}
.ds-hero{display:flex;gap:.75rem;align-items:center;flex-wrap:wrap;margin-bottom:1.25rem}.ds-hero p{margin:0;color:var(--text-muted)}
.ds-pill{display:inline-flex;padding:.35rem .8rem;border:1px solid var(--ds-line);border-radius:999px;color:var(--text);text-decoration:none;font-size:.875rem}.ds-pill:hover{border-color:var(--primary-400)}
.ds-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem}
.ds-card{display:flex;flex-direction:column;gap:.35rem;padding:1.25rem;border:1px solid var(--ds-line);border-radius:10px;text-decoration:none;color:var(--text)}.ds-card:hover{border-color:var(--primary-400);background:var(--primary-50)}.ds-card span{color:var(--text-muted);font-size:.875rem}
.ds-timeline{list-style:none;padding:0;border-inline-start:2px solid var(--primary-200)}.ds-timeline li{padding:0 0 1rem 1.25rem;position:relative}.ds-timeline li::before{content:"";position:absolute;inset-inline-start:-6px;top:.45rem;width:10px;height:10px;border-radius:50%;background:var(--color-primary)}.ds-timeline p{margin:.2rem 0 0;color:var(--text-muted)}
.ds-classes code{margin:0 .35rem .35rem 0;display:inline-block}
.ds-states{display:flex;gap:1.5rem;flex-wrap:wrap;align-items:flex-start}.ds-states figure{margin:0;display:grid;gap:.5rem}.ds-states figcaption{font:500 .75rem var(--font-body);color:var(--text-muted)}
.ds-preview[data-theme=dark]{padding:1.5rem;border-radius:8px}
:root{--ds-line:#f7f7f7;--ds-fill:#fafafa}
.sbdocs .sbdocs-preview,.sbdocs .docblock-source,.sbdocs .docblock-argstable tbody,.sbdocs pre{box-shadow:none!important;filter:none!important}
.sbdocs .sbdocs-preview{border:1px solid var(--ds-line)!important;border-radius:12px!important}
.sbdocs .docblock-source{border:1px solid var(--ds-line)!important;border-radius:10px!important}

.ds-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:1rem;margin:.5rem 0 1.5rem}
.ds-gallery__item{margin:0;display:flex;flex-direction:column;min-width:0;border:1px solid var(--ds-line);border-radius:12px;overflow:hidden;background:#fff}
.ds-gallery__stage{flex:1;display:flex;align-items:center;justify-content:center;padding:1.75rem 1.25rem;background:var(--ds-fill);overflow:auto;min-height:140px}
.ds-gallery__stage>*{max-width:100%}.ds-gallery__item:has([data-datepicker],[data-select],.PFX-dropdown),.ds-gallery__stage:has([data-datepicker],[data-select],.PFX-dropdown),.docs-story:has([data-datepicker],[data-select]) *:has(>[data-datepicker]),.docs-story *:has(>.PFX-field [data-select]),.ds-play-stage .docs-story,.ds-play-stage .docs-story>div{overflow:visible!important}.ds-gallery__item:has([data-datepicker],[data-select],.PFX-dropdown){z-index:2;position:relative}.ds-gallery__item:has([aria-expanded=true]),.ds-gallery__item:has(details[open]){z-index:5}.ds-gallery__item--wide{grid-column:1/-1}.ds-gallery__item--wide .ds-gallery__stage>*{width:100%}
.sbdocs .ds-gallery__item figcaption{padding:.6rem .9rem;font:500 .8125rem var(--font-body);color:var(--text);border-top:1px solid var(--ds-line)}
.ds-play{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:1.25rem;align-items:start}
@media(max-width:1100px){.ds-play{grid-template-columns:1fr}}
.ds-play-props{position:sticky;top:.5rem;border:1px solid var(--ds-line);border-radius:12px;padding:.25rem 1rem .75rem;background:#fff;max-height:calc(100vh - 2rem);overflow:auto}
.sbdocs p.ds-play-h{font:600 .875rem var(--font-heading)!important;color:#171717!important;margin:.75rem 0 .25rem!important;text-transform:none;letter-spacing:0}
.ds-play-props>div{margin:0!important}.ds-play-props>div>div{position:relative}
.ds-play-props button[aria-label="Reset controls"]{position:absolute;top:-2rem;inset-inline-end:0;width:28px;height:28px;border-radius:6px;border:1px solid var(--ds-line);background:#fff;color:#737373;box-shadow:none}
.ds-play-props .docblock-argstable{display:block;margin:0!important;width:100%!important;min-width:0!important;font-size:.8125rem;border:0}
.ds-play-props .docblock-argstable thead{display:none}
.ds-play-props .docblock-argstable tbody{display:block;box-shadow:none!important;filter:none!important;border:0!important;background:none!important}
.ds-play-props .docblock-argstable tbody tr{display:grid;grid-template-columns:96px minmax(0,1fr);gap:.75rem;align-items:center;padding:.5rem 0;border:0!important;border-bottom:1px solid var(--ds-line)!important;background:none!important}
.ds-play-props .docblock-argstable tbody tr>td{display:block;width:auto!important;max-width:none!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;min-width:0}
.ds-play-props .docblock-argstable tbody tr:not([title])>td:last-child{display:flex;align-items:center;min-height:32px}
.ds-play-props .docblock-argstable tbody tr>td:nth-child(2),.ds-play-props .docblock-argstable tbody tr>td:nth-child(3){display:none}
.ds-play-props .docblock-argstable tbody tr[title]{display:block;padding:.9rem 0 .15rem;border-bottom:0!important}
.ds-play-props .docblock-argstable tbody tr[title] td:first-child{display:block;width:100%!important}
.ds-play-props .docblock-argstable tbody tr[title] td:first-child span{font:600 .75rem var(--font-body)!important;letter-spacing:0!important;text-transform:none!important;color:#737373!important;display:inline-flex;gap:.25rem;align-items:center}
.ds-play-props .docblock-argstable tbody tr[title] td:first-child span svg{width:10px;height:10px;color:#a3a3a3}
.ds-play-props .docblock-argstable tbody tr td:first-child>span{font:500 .8125rem var(--font-body)!important;color:#262626!important;word-break:break-word}
/* text, number, select */
.ds-play-props textarea,.ds-play-props input[type=text],.ds-play-props input[type=number],.ds-play-props select{box-sizing:border-box;width:100%!important;max-width:100%!important;height:32px!important;min-height:32px!important;padding:0 .625rem!important;font:400 .8125rem/30px var(--font-body)!important;color:#171717!important;background-color:var(--ds-fill)!important;border:1px solid var(--ds-line)!important;border-radius:8px!important;box-shadow:none!important;outline:0;resize:none;transition:border-color .15s}
.ds-play-props textarea{line-height:30px!important;overflow:hidden;white-space:nowrap}
.ds-play-props textarea:hover,.ds-play-props input:hover,.ds-play-props select:hover{border-color:#e5e5e5!important}
.ds-play-props textarea:focus,.ds-play-props input[type=text]:focus,.ds-play-props input[type=number]:focus,.ds-play-props select:focus{border-color:var(--color-primary)!important;background-color:#fff!important}
.ds-play-props select{appearance:none!important;-webkit-appearance:none!important;padding-inline-end:2rem!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23737373' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right .55rem center!important;background-size:14px!important;cursor:pointer}
.ds-play-props select+svg,.ds-play-props span:has(>select)>svg{display:none!important}
.ds-play-props span:has(>select),.ds-play-props label:has(>textarea),.ds-play-props label:has(>input[type=text]),.ds-play-props label:has(>input[type=number]){display:block;width:100%;position:relative}
/* boolean: switch */
.ds-play-props label:has(>input[role=switch]){position:relative;display:inline-block;width:34px;height:20px;padding:0!important;border:0!important;border-radius:999px;background:#e5e5e5!important;box-shadow:none!important;cursor:pointer;transition:background .15s}
.ds-play-props label:has(>input[role=switch])>span{display:none!important}
.ds-play-props label:has(>input[role=switch])>input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.ds-play-props label:has(>input[role=switch])::after{content:"";position:absolute;top:2px;inset-inline-start:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}
.ds-play-props label:has(>input[role=switch]:checked){background:var(--color-primary)!important}
.ds-play-props label:has(>input[role=switch]:checked)::after{transform:translateX(14px)}
[dir=rtl] .ds-play-props label:has(>input[role=switch]:checked)::after{transform:translateX(-14px)}
.ds-play-props label:has(>input[role=switch]:focus-visible){outline:2px solid var(--focus-ring);outline-offset:2px}
/* radio: segmented control */
.ds-play-props fieldset{display:inline-flex;flex-wrap:wrap;gap:2px;margin:0;padding:2px!important;border:1px solid var(--ds-line)!important;border-radius:8px;background:var(--ds-fill)}
.ds-play-props fieldset label{position:relative;display:inline-flex;margin:0!important;padding:0!important;cursor:pointer}
.ds-play-props fieldset input[type=radio]{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.ds-play-props fieldset label span{display:block;padding:.2rem .6rem!important;margin:0!important;border-radius:6px;font:500 .75rem/1.4 var(--font-body)!important;color:#525252!important;border:1px solid transparent}
.ds-play-props fieldset label:has(input:checked) span{background:#fff;color:#171717!important;border-color:#ececec}
.ds-play-props fieldset label:has(input:focus-visible) span{outline:2px solid var(--focus-ring);outline-offset:1px}
.ds-play-props fieldset label::before,.ds-play-props fieldset label::after{display:none!important}
.ds-props td{vertical-align:top}.ds-props-cat td{background:var(--surface-muted);font:600 .7rem var(--font-body);text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);padding:.4rem .75rem!important}
.ds-prop{font-weight:600;color:var(--text)}.sbdocs .ds-opt{display:inline-block;margin:0 .25rem .25rem 0;padding:0 .45rem;border:1px solid var(--ds-line);border-radius:999px;font:500 .75rem/1.6 var(--font-mono)!important;background:var(--surface)}
.ds-cat-tools{display:flex;gap:1rem;align-items:center;margin:0 0 1.5rem;position:sticky;top:0;background:var(--surface);padding:.75rem 0;z-index:5}
.ds-cat-tools .ds-cat-search{max-width:420px}
.sbdocs h2.ds-cat-h{font:600 1.125rem var(--font-heading)!important;border:none!important;margin:2rem 0 .75rem!important;color:var(--text-muted)!important;text-transform:none}
.ds-cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:1rem}
.ds-cat-card{position:relative;border:1px solid var(--ds-line);border-radius:12px;overflow:hidden;background:var(--surface);transition:border-color .15s}
.ds-cat-card:hover{border-color:#e5e5e5}
.ds-cat-card:focus-within{outline:3px solid var(--focus-ring);outline-offset:2px}
.ds-cat-prev{height:170px;overflow:hidden;background:var(--ds-fill);border-bottom:1px solid var(--ds-line);display:flex;align-items:flex-start;justify-content:center;padding-top:1.25rem}
.ds-cat-inner{transform:scale(.72);transform-origin:top center;width:139%;max-width:139%;display:flex;justify-content:center;pointer-events:none}
.ds-cat-inner>*{max-width:100%}
.ds-cat-meta{padding:.9rem 1rem 1rem}.ds-cat-meta p{margin:.35rem 0 0;font-size:.85rem;color:var(--text-muted);line-height:1.45}
.ds-cat-row{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
.sbdocs a.ds-cat-link{font:600 1rem var(--font-heading);color:var(--text)!important;text-decoration:none!important}
.ds-cat-link::after{content:"";position:absolute;inset:0}
.ds-cat-link:focus{outline:none}
.ds-style td:first-child{font-weight:500}.ds-token{background:var(--surface-muted);padding:.1rem .4rem;border-radius:4px}
kbd{font:500 .75rem var(--font-mono);padding:.1rem .4rem;border:1px solid var(--ds-line);border-bottom-width:2px;border-radius:4px}
@media(max-width:800px){.ds-swatches{grid-template-columns:repeat(4,1fr)}.ds-dd{grid-template-columns:1fr}}
"""


def preview_js(cfg):
    return """// GENERATED by the design-system builder.
import '../src/tokens/tokens.css';
import '../src/styles/components/index.css';
import '../src/styles/custom.css';
import './docs.css';
import { createIcons, icons } from 'lucide';
import { mountIconGallery } from '../src/icons/gallery.js';
import LUCIDE_NAMES, { version as LUCIDE_VERSION } from '../src/icons/lucide-names.js';
import { autoMountCharts } from '../src/charts/index.js';
import { init } from './interactions.js';

// Charts: render every [data-chart]; re-theme on light/dark and LTR/RTL.
autoMountCharts();

// Icons in docs pages + copy-to-clipboard for tokens.
let t;
const mountGalleries = () => document.querySelectorAll('[data-lucide-gallery]:not([data-ready])').forEach((el) => {
  el.dataset.ready = '';
  mountIconGallery(el, { icons, names: LUCIDE_NAMES, version: LUCIDE_VERSION });
});
new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { mountGalleries(); createIcons({ icons }); if (document.querySelector('[data-datepicker]:not([data-bound]),[data-select]:not([data-bound]),[data-datatable]:not([data-bound])')) init(); }, 60); })
  .observe(document.documentElement, { childList: true, subtree: true });
// Design principles: cards scroll to their section on the same page (no navigation).
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-pr]');
  if (!a) return;
  e.preventDefault(); e.stopPropagation();
  const id = a.dataset.pr;
  const t = document.getElementById(id) || document.getElementById('pr-' + id)
    || [...document.querySelectorAll('h2')].find((h) => h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') === id);
  if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}, true);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  navigator.clipboard?.writeText(b.dataset.copy);
  b.classList.add('ds-copied');
  const old = b.tagName === 'BUTTON' && b.classList.contains('ds-copy') ? b.textContent : null;
  if (old) b.textContent = 'Copied';
  setTimeout(() => { b.classList.remove('ds-copied'); if (old) b.textContent = old; }, 1200);
});

// Catalogue search.
document.addEventListener('input', (e) => {
  if (!e.target.matches('.ds-cat-search')) return;
  const q = e.target.value.trim().toLowerCase();
  let n = 0;
  document.querySelectorAll('.ds-cat-card').forEach((c) => { const on = !q || c.dataset.name.includes(q); c.hidden = !on; if (on) n++; });
  document.querySelectorAll('.ds-cat-group').forEach((g) => { g.hidden = !g.querySelector('.ds-cat-card:not([hidden])'); });
  const cnt = document.querySelector('.ds-cat-count'); if (cnt) cnt.textContent = n + (n === 1 ? ' component' : ' components');
  const empty = document.querySelector('.ds-cat-empty'); if (empty) empty.hidden = n > 0;
});

export default {
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'none' },
    a11y: { test: 'todo' },
    docs: { toc: { headingSelector: 'h2, h3', ignoreSelector: '.docs-story h2, .docs-story h3, .ds-preview h2, .ds-preview h3, .ds-preview h4, .ds-cat-prev h2, .ds-cat-prev h3, .dsdoc-html .ds-cat-card h3', title: 'On this page', disable: false } },
    backgrounds: { options: { light: { name: 'Light', value: '#FFFFFF' }, muted: { name: 'Muted', value: 'var(--surface-muted)' }, dark: { name: 'Dark', value: '#0B0F14' } } },
  },
  globalTypes: {
    direction: { description: 'Text direction', toolbar: { title: 'Direction', icon: 'transfer', items: [{ value: 'ltr', title: 'LTR (English)' }, { value: 'rtl', title: 'RTL (Arabic)' }], dynamicTitle: true } },
    theme: { description: 'Theme', toolbar: { title: 'Theme', icon: 'mirror', items: [{ value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }], dynamicTitle: true } },
  },
  initialGlobals: { direction: 'ltr', theme: 'light' },
  decorators: [
    (story, ctx) => {
      const html = story();
      const dir = ctx.globals.direction || 'ltr';
      const theme = ctx.globals.theme || 'light';
      if (ctx.viewMode === 'story') {
        document.documentElement.dir = dir;
        document.documentElement.lang = dir === 'rtl' ? 'ar' : 'en';
        document.body.dataset.theme = theme;
        return html;
      }
      return html;
    },
  ],
};
"""


def story_sorts():
    """Storybook 11: sidebar order lives in main.js (storySorts)."""
    title_of = lambda sl: next(p["title"] for p in PAGES if p["slug"] == sl)  # noqa: E731
    tree = {}
    for g, sls in COMPONENT_GROUPS:
        top, _, sub = g.partition("/")
        node = tree.setdefault(top, {})
        if sub:
            node.setdefault(sub, []).extend(title_of(x) for x in sls)
        else:
            node.setdefault("", []).extend(title_of(x) for x in sls)
    comp_order = []
    for top in GROUP_LEVELS + [t for t in tree if t not in GROUP_LEVELS]:
        if top not in tree:
            continue
        inner = []
        for sub, titles in tree[top].items():
            inner += titles if sub == "" else [sub, titles]
        comp_order += [top, inner + ["*"]]
    order = [*TOP_ORDER, "Getting started", ["Design principles", "*"], "Foundations", FOUNDATION_ORDER, "Components", comp_order + ["Custom", "*"],
             "Patterns", PATTERN_ORDER, "Resources", RESOURCE_ORDER, "*"]
    return json.dumps([{"order": order}])


MANAGER_HEAD = """<!-- GENERATED: portal chrome. Grey app frame, content in a rounded card, sidebar toggle. -->
<style>
  .sidebar-item svg { color: #71717A !important; }
  .sidebar-item[aria-selected="true"] svg { color: #FFFFFF !important; }
  /* no settings menu: the sidebar toggle replaces it */
  .sidebar-header button[aria-label="Settings"] { display: none !important; }
  .sidebar-header { align-items: center; }
  .ds-navtoggle, .ds-navshow { display: inline-grid; place-items: center; width: 30px; height: 30px; flex: none; padding: 0;
    border: 0; border-radius: 8px; background: transparent; color: #52525B; cursor: pointer; transition: background .15s, color .15s; }
  .ds-navtoggle:hover, .ds-navshow:hover { background: #E9E9EB; color: #18181B; }
  .ds-navtoggle:focus-visible, .ds-navshow:focus-visible { outline: 2px solid #18181B; outline-offset: 1px; }
  /* content area (toolbar + page) as a rounded card on the grey frame */
  div:has(> .sb-bar + #storybook-preview-region) { margin: 10px 10px 10px 0; height: calc(100% - 20px); width: calc(100% - 10px);
    border: 1px solid #ECECEC; border-radius: 16px; overflow: hidden; background: #FFFFFF; box-sizing: border-box; }
  body.ds-nav-hidden div:has(> .sb-bar + #storybook-preview-region) { margin-left: 10px; width: calc(100% - 20px); }
  div:has(> .sb-bar + #storybook-preview-region) > .sb-bar { box-shadow: none !important; border-bottom: 1px solid #F2F2F2; }
  /* the built-in "Show sidebar" button uses the same panel icon */
  button[aria-label="Show sidebar"] svg { display: none; }
  button[aria-label="Show sidebar"]::before { content: ""; width: 18px; height: 18px; background: currentColor;
    -webkit-mask: var(--ds-panel-icon) center / contain no-repeat; mask: var(--ds-panel-icon) center / contain no-repeat; }
  :root { --ds-panel-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='3' rx='3'/%3E%3Cpath d='M9 3v18'/%3E%3C/svg%3E"); }
  @media (max-width: 599px) { div:has(> .sb-bar + #storybook-preview-region) { margin: 0; width: 100%; height: 100%; border: 0; border-radius: 0; } }
</style>
"""


def manager_js(cfg):
    links = cfg.get("links") or {}
    versions = cfg.get("versions") or []
    return f"""// GENERATED: portal chrome (brand, version, links, panel on the right).
import React from 'react';
import {{ addons, types }} from 'storybook/manager-api';
import {{ create }} from 'storybook/theming';

const LINKS = {json.dumps({k: v for k, v in links.items() if v})};
const VERSION = {json.dumps(cfg['version'])};
const VERSIONS = {json.dumps(versions)};

addons.setConfig({{
  panelPosition: 'right',
  sidebar: {{ showRoots: true, collapsedRoots: [] }},
  theme: create({{
    base: 'light',
    brandTitle: {json.dumps(('<span style="display:inline-flex;align-items:center;gap:12px;padding:6px 2px"><img src="./' + cfg['_logo_url'] + '" alt="" style="height:32px;width:auto;max-width:120px;border-radius:8px">') if cfg.get('_logo_url') else '<span>')} + {json.dumps(esc(cfg.get('short_name') or cfg['name']))} + ' <small style="opacity:.6;font-weight:500">v' + VERSION + '</small></span>',
    brandUrl: LINKS.docs || './',

    colorPrimary: {json.dumps(cfg['colors']['primary'])},
    colorSecondary: '#18181B',
    appBg: '#F4F4F5', appContentBg: '#FFFFFF', appBorderColor: '#ECECEC', appBorderRadius: 8,
    textColor: '#18181B', textMutedColor: '#71717A', barBg: '#FFFFFF', barSelectedColor: '#18181B', barTextColor: '#52525B',
    fontBase: {json.dumps("'" + cfg['fonts']['body'] + "', system-ui, sans-serif")},
    fontCode: {json.dumps("'" + cfg['fonts']['mono'] + "', monospace")},
  }}),
}});

const h = React.createElement;
const PANEL_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="3"/><path d="M9 3v18"/></svg>';
const pill = {{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 10px', margin: '0 2px', borderRadius: 6, fontSize: 12, fontWeight: 600, textDecoration: 'none', color: 'inherit', border: '1px solid #ececec' }};

addons.register('ds/portal', (api) => {{
  // Sidebar toggle in the sidebar header (replaces the settings menu). Alt+S works too.
  const ensureToggle = () => {{
    document.body.classList.toggle('ds-nav-hidden', !api.getIsNavShown());
    const hdr = document.querySelector('.sidebar-header');
    if (!hdr || hdr.querySelector('.ds-navtoggle')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ds-navtoggle'; b.innerHTML = PANEL_ICON;
    b.setAttribute('aria-label', 'Collapse sidebar'); b.title = 'Collapse sidebar (Alt+S)';
    b.addEventListener('click', () => api.toggleNav(false));
    hdr.append(b);
  }};
  new MutationObserver(ensureToggle).observe(document.body, {{ childList: true, subtree: true }});
  ensureToggle();

  // When collapsed, Storybook's own "Show sidebar" button (first in the toolbar) brings it back; it uses the same icon.
  addons.add('ds/portal/links', {{
    type: types.TOOL,
    title: 'Design system links',
    render: () => h('div', {{ style: {{ display: 'flex', alignItems: 'center' }} }},
      VERSIONS.length
        ? h('select', {{ 'aria-label': 'Version', style: {{ ...pill, appearance: 'none', WebkitAppearance: 'none', paddingRight: 26, cursor: 'pointer', background: `transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23737373' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 8px center` }}, defaultValue: VERSION,
            onChange: (e) => {{ const v = VERSIONS.find((x) => x.label === e.target.value); if (v && v.url) window.location.href = v.url; }} }},
            VERSIONS.map((v) => h('option', {{ key: v.label, value: v.label }}, 'v' + v.label)))
        : h('span', {{ style: pill }}, 'v' + VERSION),
      LINKS.figma ? h('a', {{ href: LINKS.figma, target: '_blank', rel: 'noopener', style: pill }}, 'Figma ↗') : null,
      LINKS.github ? h('a', {{ href: LINKS.github, target: '_blank', rel: 'noopener', style: pill }}, 'GitHub ↗') : null,
    ),
  }});
}});
"""


# Iconography gallery styles join the docs CSS.
import icon_gallery as _IG  # noqa: E402
DOCS_CSS += _IG.CSS
