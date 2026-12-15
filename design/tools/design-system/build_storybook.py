#!/usr/bin/env python3
"""Generate (or update) a Storybook project for the design system.

Usage:
  python3 build_storybook.py config.json PROJECT_DIR            # create, or update if it exists
  python3 build_storybook.py config.json PROJECT_DIR --force    # overwrite everything, edits lost

File ownership (so teams can change components safely):
  ALWAYS regenerated  src/tokens/*, src/foundations/*, .storybook/*
                      (driven by foundations in the config: colours, fonts, shape, style)
  WRITTEN ONCE        src/styles/components/*.css, src/components/**, src/patterns/*,
                      src/blocks/*, src/styles/custom.css, README.md, deploy files
                      (yours to edit; a rerun never overwrites them, it only adds new ones)

Result: npm install && npm run storybook      -> local docs at http://localhost:6006
        npm run build-storybook               -> static site in storybook-static/ for any domain
"""
import json, re, sys, shutil, pathlib, datetime
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import (DEFAULTS, deep_merge, build_tokens, load_config, guideline_pages, pattern_pages, gf_family,  # noqa: E402
                   block_pages, SITE_CSS, pretty, esc)
from components import CSS as COMPONENT_CSS, COMPONENTS, GROUPS  # noqa: E402
import portal  # noqa: E402

SB_VERSION = "^11.0.3"
CHARTJS_VERSION = "^4.5.0"
SKILL_VERSION = "4.2"
SKILL_AUTHOR = "Priyamvada Khanolkar"
SKILL_PRODUCT = "Orbit Design System"
SKILL_AUTHOR_URL = "https://priyauxd.github.io/2026/"
HERE = pathlib.Path(__file__).parent
GROUP_TITLES = dict(GROUPS) | {"common": "Common", "forms": "Forms", "app": "App layout"}


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def pascal(s):
    p = "".join(w.capitalize() for w in re.split(r"[^A-Za-z0-9]+", s) if w)
    return p if p and not p[0].isdigit() else "S" + p


class Writer:
    """gen(): always regenerated.  once(): yours to edit.
    A manifest (.design-system/manifest.json) remembers what the builder last wrote. On a rebuild,
    a 'once' file you never touched is updated to the new skill version; a file you edited is kept."""

    def __init__(self, root, force):
        import hashlib
        self._h = lambda t: hashlib.sha256(t.encode("utf-8")).hexdigest()
        self.root, self.force = pathlib.Path(root), force
        self.log = {"generated": 0, "created": 0, "updated": 0, "kept": 0}
        self.kept_files = []
        self.mpath = self.root / ".design-system" / "manifest.json"
        try:
            self.manifest = json.loads(self.mpath.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            self.manifest = {}

    def gen(self, rel, text):
        """Always overwrite."""
        p = self.root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        self.log["generated"] += 1

    def once(self, rel, text):
        """Create if missing; update if untouched since the last build; keep if edited (unless --force)."""
        p = self.root / rel
        if p.exists() and not self.force:
            cur = p.read_text(encoding="utf-8", errors="ignore")
            if cur == text:
                self.manifest[rel] = self._h(text)
                return
            if self.manifest.get(rel) != self._h(cur):  # edited by you (or built before manifests existed)
                self.log["kept"] += 1
                self.kept_files.append(rel)
                return
            p.write_text(text, encoding="utf-8")
            self.manifest[rel] = self._h(text)
            self.log["updated"] += 1
            return
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        self.manifest[rel] = self._h(text)
        self.log["created"] += 1

    def retire(self, rel):
        """Remove a file the builder no longer makes, but only if you never edited it."""
        p = self.root / rel
        if not p.exists():
            return
        cur = p.read_text(encoding="utf-8", errors="ignore")
        if self.force or self.manifest.get(rel) == self._h(cur):
            p.unlink()
            self.manifest.pop(rel, None)
        else:
            self.kept_files.append(rel + " (no longer generated: merge or delete it)")

    def save(self):
        self.mpath.parent.mkdir(parents=True, exist_ok=True)
        self.mpath.write_text(json.dumps(self.manifest, indent=1, sort_keys=True), encoding="utf-8")


def split_component_css(css):
    """Split the starter CSS on its section headers -> {file_slug: css}."""
    parts = re.split(r"/\* -{5,} (.+?) -{5,} \*/", css)
    out = {}
    for i in range(1, len(parts), 2):
        out[slug(re.split(r"[:(]", parts[i])[0])] = f"/* {parts[i]} */\n" + parts[i + 1].strip() + "\n"
    return out


def fill(s, pfx, cfg):
    return (s.replace("PFX-", pfx + "-").replace("{SHORT}", esc(cfg["short_name"])).replace("{NAME}", esc(cfg["name"]))
            .replace("{TAGLINE}", esc(cfg["tagline"])).replace("{ORG}", esc(cfg["organization"]))
            .replace("{YEAR}", str(datetime.date.today().year)))


def story_file(c, pfx, depth, cfg):
    sub = lambda s: fill(s, pfx, cfg)
    md = [f"{c['summary']}", "", "**Anatomy**", ""] + [f"{i}. {a}" for i, a in enumerate(c["anatomy"], 1)]
    md += ["", "**Do**", ""] + [f"- {x}" for x in c["do"]] + ["", "**Don't**", ""] + [f"- {x}" for x in c["dont"]]
    md += ["", "**Accessibility**", ""] + [f"- {x}" for x in c["a11y"]]
    md += ["", "**Classes**: " + ", ".join(f"`{sub(x)}`" for x in c["classes"])]
    grp = GROUP_TITLES.get(c["group"], c["group"].title())
    up = "../" * depth
    lines = [f"// {c['name']} stories. Edit freely: this file is never overwritten by the generator.",
             f"import {{ init }} from '{up}.storybook/interactions.js';", "",
             "export default {",
             f"  title: {json.dumps(f'Components/{grp}/' + c['name'])},",
             "  tags: ['autodocs'],",
             f"  parameters: {{ docs: {{ description: {{ component: {json.dumps(sub(chr(10).join(md)))} }} }} }},",
             "  decorators: [(story) => { const html = story(); requestAnimationFrame(() => init()); return html; }],",
             "};", ""]
    used = set()
    for title, markup in c["demos"]:
        name = pascal(title)
        while name in used:
            name += "2"
        used.add(name)
        lines += [f"export const {name} = {{",
                  f"  name: {json.dumps(title)},",
                  f"  render: () => {json.dumps(pretty(sub(markup)))},",
                  "};", ""]
    lines += ["export const RTL = {",
              f"  render: () => `<div dir=\"rtl\" lang=\"ar\">${{{json.dumps(pretty(sub(c['demos'][0][1])))}}}</div>`,",
              "};", ""]
    if c["slug"] == "button":
        lines += PLAYGROUND_BUTTON.replace("PFX-", pfx + "-").splitlines()
    if c["slug"] == "badge":
        lines += PLAYGROUND_BADGE.replace("PFX-", pfx + "-").splitlines()
    return "\n".join(lines) + "\n"


PLAYGROUND_BUTTON = """
export const Playground = {
  args: { label: 'Continue', variant: 'primary', size: 'md', disabled: false, block: false },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'ghost', 'neutral', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: ({ label, variant, size, disabled, block }) => {
    const cls = ['PFX-btn', variant !== 'primary' && `PFX-btn--${variant}`, size !== 'md' && `PFX-btn--${size}`, block && 'PFX-btn--block']
      .filter(Boolean).join(' ');
    return `<button class="${cls}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  },
};
"""
PLAYGROUND_BADGE = """
export const Playground = {
  args: { label: 'Approved', tone: 'success' },
  argTypes: { tone: { control: 'select', options: ['primary', 'secondary', 'success', 'warning', 'error', 'neutral', 'solid'] } },
  render: ({ label, tone }) => `<span class="PFX-badge ${tone === 'primary' ? '' : 'PFX-badge--' + tone}">${label}</span>`,
};
"""


def html_story(title, stories, pfx, note):
    """A story file whose stories render HTML pages (foundations/patterns/blocks)."""
    sub = lambda s: s.replace("PFX-", pfx + "-")
    lines = [f"// {note}", "import { init } from '../../.storybook/interactions.js';", "",
             "export default {",
             f"  title: {json.dumps(title)},",
             "  parameters: { layout: 'padded' },",
             "  decorators: [(story) => { const html = story(); requestAnimationFrame(() => init()); return html; }],",
             "};", ""]
    for name, label, body in stories:
        page_html = json.dumps('<div class="page">' + sub(body) + '</div>')
        lines += [f"export const {name} = {{", f"  name: {json.dumps(label)},",
                  f"  render: () => {page_html},", "};", ""]
    return "\n".join(lines)


def _variant_names(demos):
    used, out = {"Playground", "States"}, []
    for t, _ in demos:
        n = "V" + portal.pascal(t)
        while n in used:
            n += "2"
        used.add(n)
        out.append(n)
    return out


def main(cfg_path, root, force=False):
    report = []
    cfg, raw = load_config(cfg_path, report)
    pfx = cfg["class_prefix"].strip("-") or "ds"
    W = Writer(root, force)
    report.insert(0, f"{cfg['name']} v{cfg['version']} - storybook build {datetime.date.today()} - design-system-builder skill v{SKILL_VERSION} by {SKILL_AUTHOR}")
    tokens_css, dtcg, scales, bases, st = build_tokens(cfg, report)
    sub = lambda s: s.replace("PFX-", pfx + "-")

    # ---- components config (exclude / override / add)
    cc = cfg["components"]
    comps = [dict(c) for c in COMPONENTS if c["slug"] not in set(cc.get("exclude", []))]
    for c in comps:
        c.update(cc.get("override", {}).get(c["slug"], {}))
    for a in cc.get("add", []):
        a = dict(a)
        for k in ("anatomy", "do", "dont", "a11y", "classes"):
            a.setdefault(k, [])
        a.setdefault("summary", "")
        a["demos"] = [tuple(d) for d in a.get("demos", [])] or [("Default", f'<div class="PFX-{a["slug"]}">{esc(a["name"])}</div>')]
        comps.append(a)

    # ---- ALWAYS regenerated: tokens + foundations + storybook config
    # keep the source tokens file inside the project so `npm run tokens` can re-import it
    if raw.get("tokens_file"):
        src = pathlib.Path(raw["tokens_file"])
        src = src if src.is_absolute() else pathlib.Path(cfg_path).parent / src
        dst = W.root / "tokens" / src.name
        if src.resolve() != dst.resolve():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
        raw = dict(raw, tokens_file=f"tokens/{src.name}")
    # prototype root: config "prototype", else the git repo the project sits in
    proto_root = None
    if raw.get("prototype"):
        proto_root = (pathlib.Path(cfg_path).parent / raw["prototype"]).resolve()
    else:
        gr = next((p for p in [W.root.resolve(), *W.root.resolve().parents] if (p / ".git").exists()), None)
        proto_root = gr if gr and gr != W.root.resolve() else None
    # app shell: config "app_shell", else extracted from the prototype
    from shell_finder import find_shell, fill_icons
    shell = raw.get("app_shell")
    if not shell and proto_root and proto_root.exists():
        shell = find_shell(proto_root)
        if shell.get("found"):
            report.append(f"app shell extracted from the prototype: {', '.join(shell['sources'])} ({len(shell['nav'])} nav items, {shell['layout']})")
        else:
            report.append("No app shell found in the prototype: default shell used.")
    shell = shell or {}
    fill_icons(shell.get("nav") or [])
    cfg["_shell"] = shell
    # name: the config's, else the prototype's product name, else the Orbit default
    named = raw.get("name") not in (None, "", "auto")
    if not named and cfg["name"] in ("", "auto"):  # "auto" with no prototype name: Orbit default
        cfg["name"], cfg["short_name"] = "Orbit Design System", raw.get("short_name") or "Orbit"
        cfg["organization"] = raw.get("organization") or "Orbit"
    if not named and shell.get("product"):
        prod = shell["product"].strip()
        cfg["name"] = prod if re.search(r"design system", prod, re.I) else f"{prod} Design System"
        cfg["short_name"] = raw.get("short_name") or re.sub(r"\s*design system\s*$", "", prod, flags=re.I) or prod
        if not raw.get("organization"):
            cfg["organization"] = cfg["short_name"]
        report.append(f"name taken from the prototype: {cfg['name']}")
    report[0] = f"{cfg['name']} v{cfg['version']} - storybook build {datetime.date.today()} - design-system-builder skill v{SKILL_VERSION} by {SKILL_AUTHOR}"
    cfg["_figma"]["system"]["name"] = cfg["name"]
    # logo: from the config, else fetched from the prototype (config "prototype", or the git repo around the project)
    logo_rel = None
    if not raw.get("logo"):
        from logo_finder import find as find_logo, save_best
        proto = proto_root
        if proto and proto.exists():
            found = find_logo(proto)
            if found:
                out, c = save_best(found, W.root / "src/brand", "logo")
                report.append(f"logo fetched from the prototype: {c['reason']} -> {out.relative_to(W.root)}" + (" (icon only: ask for the full logo)" if "icon only" in c["reason"] else ""))
                raw = dict(raw, logo=str(out.resolve()))
            else:
                report.append("No logo found in the prototype. Add one with \"logo\" in the config.")
    if not raw.get("logo") and cfg["name"] == "Orbit Design System":  # untouched default: ship the Orbit mark
        for cand in (HERE.parent / "assets" / "orbit-logo.svg", W.root / "src/brand/logo.svg"):
            if cand.exists():
                raw = dict(raw, logo=str(cand.resolve()))
                break
    if raw.get("logo"):
        src = pathlib.Path(raw["logo"])
        src = src if src.is_absolute() else pathlib.Path(cfg_path).parent / src
        if src.exists():
            dst = W.root / "src/brand" / ("logo" + src.suffix.lower())
            if src.resolve() != dst.resolve():
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, dst)
            logo_rel = "brand/" + dst.name
            raw = dict(raw, logo="src/brand/" + dst.name)
            report.append(f"logo: {src.name} -> src/brand/{dst.name}")
        else:
            report.append(f"WARNING: logo not found: {src}")
    cfg["_logo_url"] = logo_rel
    cfg["_author"], cfg["_author_url"] = SKILL_AUTHOR, SKILL_AUTHOR_URL
    cfg["_product"], cfg["_skill_version"], cfg["_product_short"] = SKILL_PRODUCT, SKILL_VERSION, "Orbit"

    # avatar: config "avatar" -> prototype avatar image -> Orbit avatar. Initials come from the prototype too.
    av = raw.get("avatar") or (shell or {}).get("avatar_src")
    av_from = "config" if raw.get("avatar") else "prototype"
    if not av or not pathlib.Path(av).is_file():
        av, av_from = str(HERE.parent / "assets" / "orbit-avatar.svg"), "Orbit default"
    cfg["_avatar_url"] = None
    if pathlib.Path(av).is_file():
        avs = pathlib.Path(av)
        (W.root / "src/brand").mkdir(parents=True, exist_ok=True)
        dst = W.root / "src/brand" / ("avatar" + avs.suffix.lower())
        for old in (W.root / "src/brand").glob("avatar.*"):
            if old != dst:
                old.unlink()
        if avs.resolve() != dst.resolve():
            shutil.copyfile(avs, dst)
        cfg["_avatar_url"] = "brand/" + dst.name
        report.append(f"avatar: {av_from} -> src/brand/{dst.name}")
    cfg["_avatar_initials"] = (shell or {}).get("avatar_initials") or "AK"
    if raw.get("prototype") and proto_root:  # keep the prototype reachable from the project's own config
        import os
        raw = dict(raw, prototype=os.path.relpath(proto_root, W.root.resolve()))
    W.gen("design-system.config.json", json.dumps(raw, indent=2, ensure_ascii=False))
    W.gen("src/tokens/tokens.css", "/* GENERATED from design-system.config.json. Do not edit: run `npm run tokens`. */\n" + tokens_css + "\n")
    W.gen("src/tokens/tokens.json", json.dumps(dtcg, indent=2))
    W.gen("src/tokens/figma-variables.json", json.dumps(cfg["_figma"], indent=2))
    W.gen("tools/design-system/export-icons.mjs", (HERE / "export-icons.mjs").read_text(encoding="utf-8"))
    W.gen(".storybook/interactions.js", (HERE / "interactions.js").read_text(encoding="utf-8").replace("PFX-", pfx + "-"))
    # DataTable: framework-free module (+ sample presets) for Storybook, and a production copy with types and a React wrapper
    _dt_js = (HERE / "datatable.js").read_text(encoding="utf-8").replace("const P = 'PFX';", f"const P = '{pfx}';").replace("PFX-", pfx + "-")
    _dt_smp = (HERE / "datatable-samples.js").read_text(encoding="utf-8")
    W.gen(".storybook/datatable.js", _dt_js)
    W.gen(".storybook/datatable-samples.js", _dt_smp)
    W.gen("src/components/data-table/data-table.js", _dt_js)
    W.gen("src/components/data-table/data-table.d.ts", (HERE / "datatable.d.ts").read_text(encoding="utf-8"))
    W.gen("src/components/data-table/DataTable.tsx", (HERE / "DataTable.tsx").read_text(encoding="utf-8"))
    W.gen("src/components/data-table/data-table-samples.js", _dt_smp)
    band = (cfg.get("portal") or {}).get("band", "dark")
    band_bg = {"dark": "#111418", "brand": "var(--primary-900)", "primary": "var(--color-primary)"}.get(band, band)
    W.gen(".storybook/docs.css", "/* GENERATED portal docs styles. */\n" + f":root{{--ds-band-bg:{band_bg}}}\n" + portal.DOCS_CSS)
    light, dark = portal.parse_vars(tokens_css)

    # fonts
    fams = sorted({cfg["fonts"]["heading"], cfg["fonts"]["body"], cfg["fonts"]["mono"]} | ({cfg["fonts"]["body_fallback"]} if cfg["fonts"].get("body_fallback") else set()) | ({cfg["fonts"]["arabic"]} if cfg["rtl"] and cfg["fonts"].get("arabic") else set()))
    font_link = ""
    if cfg["fonts"].get("load_google_fonts", True):
        q = "&".join(gf_family(n) for n in fams if n)
        font_link = f'<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{q}&display=swap">\n'
    W.gen(".storybook/preview-head.html", f"<!-- GENERATED: fonts from the config -->\n{font_link}")
    W.gen(".storybook/main.js", """// GENERATED by the design-system builder.
export default {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.js'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/html-vite', options: {} },
  staticDirs: [{ from: '../src/tokens', to: '/tokens' }, { from: '../src/brand', to: '/brand' }],
  storySorts: STORY_SORTS,
  // Hide Storybook's own onboarding "Get started" checklist.
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
};
""".replace("STORY_SORTS", portal.story_sorts()))
    (W.root / "src/brand").mkdir(parents=True, exist_ok=True)
    W.gen(".storybook/preview.js", portal.preview_js(cfg))
    W.gen(".storybook/manager.js", portal.manager_js(cfg))
    W.gen(".storybook/manager-head.html", font_link + portal.MANAGER_HEAD
          + f"<style>\n  /* the Storybook UI uses the design-system body font */\n  body, #root, #root button, #root input {{ font-family: '{cfg['fonts']['body']}', system-ui, sans-serif; }}\n  #root code, #root pre {{ font-family: '{cfg['fonts']['mono']}', ui-monospace, monospace; }}\n</style>\n")

    # ---- WRITTEN ONCE: component CSS (one file per section)
    css_parts = split_component_css(COMPONENT_CSS)
    for name, css in css_parts.items():
        W.once(f"src/styles/components/{name}.css", sub(css))
    W.once("src/styles/custom.css", f"/* Your overrides. Loaded last, so it wins.\n   Example:\n   .{pfx}-btn {{ letter-spacing: .02em; }}\n*/\n")
    for a in cc.get("add", []):
        W.once(f"src/styles/components/{a['slug']}.css", f"/* {a['name']} */\n.{pfx}-{a['slug']} {{\n  /* use tokens: var(--color-primary), var(--radius-md), var(--space-4) */\n}}\n")
    existing = sorted(p.name for p in (W.root / "src/styles/components").glob("*.css") if p.name != "index.css")
    W.gen("src/styles/components/index.css",
          "/* GENERATED list of component stylesheets. Add a .css file in this folder and run `npm run tokens`. */\n"
          + "".join(f"@import './{n}';\n" for n in existing))

    # ---- GETTING STARTED / FOUNDATIONS / RESOURCES (regenerated from the config)
    lib = {c["slug"]: c for c in comps}
    pages = [dict(p) for p in portal.PAGES]
    excluded = set(cc.get("exclude", []))
    pages = [p for p in pages if p["slug"] not in excluded]
    for p in pages:
        p["maturity"] = (cfg.get("maturity") or {}).get(p["slug"], p["maturity"])
        if p["slug"] == "navigation" and cfg["_shell"].get("nav"):  # the prototype's real menu
            nav = cfg["_shell"]["nav"]
            p["args"] = [dict(a) for a in p["args"]]
            for a in p["args"]:
                if a["name"] == "items":
                    a["default"] = ", ".join(i["label"] for i in nav)
                if a["name"] == "icons":
                    a["default"] = ", ".join(i.get("icon") or "circle" for i in nav)
    # custom components from components.add -> their own documented page
    for a in cc.get("add", []):
        pages.append(dict(slug=a["slug"], title=a["name"], maturity=a.get("maturity", "experimental"), summary=a.get("summary", ""),
                          when=a.get("when", []), anatomy=a.get("anatomy", []), args=[], template=None, states=[],
                          variants=[a["slug"]], do=a.get("do", []), dont=a.get("dont", []), a11y=a.get("a11y", []), keys=[],
                          tokens=a.get("tokens", []), related=[], classes=a.get("classes", [])))
    titles = {p["slug"]: p for p in pages}
    gs = W.root / "src/getting-started"  # removed section (was generated): clean it up in older projects
    if gs.exists():
        shutil.rmtree(gs)
        report.append("removed src/getting-started/ (Getting Started moved to Welcome and Resources)")
    lead, secs = portal.PR.sections(cfg, scales, pfx)
    W.gen("src/guides/design-principles.mdx", portal.mdx_page("Getting started/Design principles", lead, secs))
    intro, secs = portal.welcome(cfg, scales, len(pages))
    W.gen("src/welcome.mdx", portal.mdx_page("Welcome", intro, secs, hero=True))
    previews = {p["slug"]: (fill(portal.variant_list(p, lib)[0][1], pfx, cfg) if portal.variant_list(p, lib) else "") for p in pages}
    W.gen("src/catalogue.mdx", portal.mdx_page("Catalogue", "Every component in one place. Search, scan, and open the one you need.",
                                                [(None, portal.catalogue(pages, previews, pfx).replace("PFX-", pfx + "-"))], toc=False))
    for title, (intro, secs) in portal.foundations(cfg, scales, light, dark, pfx).items():
        W.gen(f"src/foundations/{portal.slug(title)}.mdx", portal.mdx_page("Foundations/" + title, intro, secs))
    for title, (intro, secs) in portal.resources(cfg, pfx).items():
        W.gen(f"src/resources/{portal.slug(title)}.mdx", portal.mdx_page("Resources/" + title, intro, secs))

    # ---- WRITTEN ONCE: one stories file + one docs page per component
    for p in pages:
        demos = [(t, fill(h, pfx, cfg)) for t, h in portal.variant_list(p, lib)]
        js, vnames = portal.component_stories(p, demos, pfx, cfg)
        js = js.replace("AVATAR_URL", cfg.get("_avatar_url") or "brand/avatar.svg")
        W.once(f"src/components/{p['slug']}.stories.js", js)
        W.once(f"src/components/{p['slug']}.mdx",
               portal.component_mdx(p, {"variants": _variant_names(demos), **({"States": 1} if p.get("states") else {})}, demos, cfg, light, pfx, titles).replace("PFX-", pfx + "-"))

    # ---- WRITTEN ONCE: patterns
    blocks = {}
    for route, t, _, body in block_pages():
        m = re.search(r'<div class="demo">(.*)</div><pre class="code">', body, re.S)
        blocks[route.split("/")[-1]] = fill(m.group(1), pfx, cfg) if m else ""
    formats = ""
    for route, t, lead, body in pattern_pages(cfg):
        m = re.search(r'<div class="demo">(.*)</div><pre class="code">', body, re.S)
        formats += f'<h4 style="margin:1.25rem 0 .5rem">{t}</h4><p class="{pfx}-hint" style="margin:0 0 .75rem">{lead}</p>' + (fill(m.group(1), pfx, cfg) if m else "")
    blocks["app-shell"] = portal.shell_html(cfg["_shell"], cfg)  # Dashboards uses the real shell too
    s_intro, s_ex, s_do, s_dont = portal.shell_pattern(cfg["_shell"], cfg)
    sl, js, mdx = portal.pattern_files("App shell", s_intro, [(t, fill(h, pfx, cfg)) for t, h in s_ex], s_do, s_dont, pfx)
    W.gen(f"src/patterns/{sl}.stories.js", "// GENERATED from the prototype's shell (or config app_shell). Run `npm run tokens` to refresh.\n" + js)
    W.gen(f"src/patterns/{sl}.mdx", mdx.replace("never overwritten", "regenerated from the prototype"))
    for title, (intro, ex, do, dont) in portal.patterns(cfg, pfx, scales, blocks, formats).items():
        sl, js, mdx = portal.pattern_files(title, intro, [(t, fill(h, pfx, cfg)) for t, h in ex], do, dont, pfx)
        W.once(f"src/patterns/{sl}.stories.js", js)
        W.once(f"src/patterns/{sl}.mdx", mdx)

    # Iconography: every Lucide icon, linked to lucide.dev
    import icon_gallery as IG
    lu = IG.names()
    W.gen("src/icons/gallery.js", "// GENERATED by the design-system builder: gallery of every Lucide icon.\n" + IG.JS + "\nexport { mountIconGallery };\n")
    W.gen("src/icons/lucide-names.js", "// GENERATED: canonical Lucide icon names (" + str(len(lu["names"])) + ").\n"
          f"export const version = {json.dumps(lu['version'])};\nexport default {json.dumps(lu['names'])};\n")

    # Filters for list and table screens (helper regenerated, page yours)
    import filters as FL
    W.gen("src/filters/index.js", FL.JS.replace("const P = 'PFX';", f"const P = '{pfx}';"))
    W.gen("src/filters/demo.js", FL.DEMO_JS.replace("PFX-", pfx + "-"))
    fl_js, fl_mdx = portal.filters_files(pfx)
    W.once("src/patterns/filters.stories.js", fl_js)
    W.once("src/patterns/filters.mdx", fl_mdx)
    # Email templates: account, sign-in, password and notification emails (production HTML with merge tags + docs page)
    import emails as EM
    orbit_asset = HERE.parent / "assets" / "orbit-logo.svg"
    is_orbit = bool(cfg.get("_logo_url")) and orbit_asset.exists() and (W.root / "src" / cfg["_logo_url"]).exists() and \
        (W.root / "src" / cfg["_logo_url"]).read_bytes() == orbit_asset.read_bytes()
    mark = (cfg.get("email") or {}).get("watermark", is_orbit)
    for t in EM.build(cfg, scales, "", preview=False, mark=mark):
        W.gen(f"src/emails/{t['key']}.html", t["html"])
    W.gen("src/patterns/email-templates.mdx", portal.email_page(cfg, scales, mark))
    # "Search and filtering" is now part of Patterns > Search and filters
    W.retire("src/patterns/search-and-filtering.stories.js")
    W.retire("src/patterns/search-and-filtering.mdx")

    # Data visualization: charts on Chart.js (helper regenerated, examples yours)
    import charts
    W.gen("src/charts/index.js", charts.JS.replace("'PFX'", f"'{pfx}'"))
    dv_js, dv_mdx = portal.dataviz_files(pfx, cfg)
    W.once("src/patterns/data-visualization.stories.js", dv_js)
    W.once("src/patterns/data-visualization.mdx", dv_mdx)

    # ---- project files (written once)
    W.once("package.json", json.dumps({
        "name": slug(cfg["name"]), "version": cfg["version"], "private": True, "type": "module",
        "scripts": {
            "prestorybook": "python3 tools/design-system/upgrade.py --check || exit 0",
            "storybook": "storybook dev -p 6006",
            "build-storybook": "storybook build -o storybook-static",
            "tokens": "python3 tools/design-system/build_storybook.py design-system.config.json .",
            "site": "python3 tools/design-system/build.py design-system.config.json site",
            "icons": "node tools/design-system/export-icons.mjs src/tokens/figma-variables.json src/tokens/icons",
            "upgrade": "python3 tools/design-system/upgrade.py",
        },
        "devDependencies": {"storybook": SB_VERSION, "@storybook/html-vite": SB_VERSION,
                            "@storybook/addon-docs": SB_VERSION, "@storybook/addon-a11y": SB_VERSION, "vite": "^7.0.0",
                            "react": "^19.0.0", "react-dom": "^19.0.0"},
        "dependencies": {"lucide": "^" + cfg["icons"].get("version", "1.89.0"), "chart.js": CHARTJS_VERSION},
    }, indent=2))
    # Add new runtime dependencies to an existing package.json without touching anything else.
    pkg_p = W.root / "package.json"
    try:
        pkg = json.loads(pkg_p.read_text(encoding="utf-8"))
        need = {"chart.js": CHARTJS_VERSION, "lucide": "^" + cfg["icons"].get("version", "1.89.0")}
        missing = {k: v for k, v in need.items() if k not in pkg.get("dependencies", {}) and k not in pkg.get("devDependencies", {})}
        if missing:
            pkg.setdefault("dependencies", {}).update(missing)
            pkg_p.write_text(json.dumps(pkg, indent=2), encoding="utf-8")
            report.append("package.json: added " + ", ".join(missing) + " (run npm install)")
    except Exception as e:  # noqa: BLE001
        report.append(f"package.json not updated: {e}")
    W.once(".gitignore", "node_modules\nstorybook-static\nsite\n__pycache__\n")
    W.once("netlify.toml", '[build]\n  command = "npm run build-storybook"\n  publish = "storybook-static"\n')
    W.once("vercel.json", json.dumps({"buildCommand": "npm run build-storybook", "outputDirectory": "storybook-static"}, indent=2))
    # GitHub Pages workflow: GitHub only reads .github/ at the repo root.
    git_root = next((p for p in [W.root.resolve(), *W.root.resolve().parents] if (p / ".git").exists()), None)
    sub_dir = W.root.resolve().relative_to(git_root).as_posix() if git_root and git_root != W.root.resolve() else ""
    wd = f"\n    defaults:\n      run:\n        working-directory: {sub_dir}" if sub_dir else ""
    static = f"{sub_dir}/storybook-static" if sub_dir else "storybook-static"
    lock = f"{sub_dir}/package-lock.json" if sub_dir else "package-lock.json"
    workflow = f"""name: Deploy Storybook
on:
  push:
    branches: [main]{chr(10) + "    paths: ['" + sub_dir + "/**']" if sub_dir else ""}
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: {{ name: github-pages }}{wd}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {{ node-version: 22, cache: npm, cache-dependency-path: {lock} }}
      - run: npm ci || npm install
      - run: npm run build-storybook
      - uses: actions/upload-pages-artifact@v3
        with: {{ path: {static} }}
      - uses: actions/deploy-pages@v4
"""
    if sub_dir:
        wf = git_root / ".github/workflows/deploy-design-system.yml"
        if not wf.exists() or W.force:
            wf.parent.mkdir(parents=True, exist_ok=True)
            wf.write_text(workflow, encoding="utf-8")
            W.log["created"] += 1
        report.append(f"inside git repo {git_root.name}: design system in '{sub_dir}/', workflow at .github/workflows/deploy-design-system.yml")
        report.append(f"Netlify/Vercel: set the base directory to '{sub_dir}'")
    else:
        W.once(".github/workflows/deploy-storybook.yml", workflow)

    W.once("README.md", f"""# {cfg['name']}

Design system documentation in Storybook. Built with {SKILL_PRODUCT} v{SKILL_VERSION} by [{SKILL_AUTHOR}]({SKILL_AUTHOR_URL}).

## Run
```bash
npm install
npm run storybook          # http://localhost:6006
npm run build-storybook    # static site in storybook-static/
```

## Change the foundations (colours, fonts, radius, style)
1. Edit `design-system.config.json`.
2. Run `npm run tokens`.
Only tokens, foundations and Storybook config are regenerated. Your component files are kept.

## Change a component
- Look: edit `src/styles/components/<name>.css`, or add overrides in `src/styles/custom.css`.
- Docs and examples: edit `src/components/<name>.mdx` (tabs) and `src/components/<name>.stories.js` (playground, variants).
- New component: add it to `components.add` in the config and run `npm run tokens`.
  You get a starter story and stylesheet to fill in.

## Publish on your own domain
- **Netlify / Vercel**: connect the repo. Settings are in `netlify.toml` / `vercel.json`. Add your domain in the host's settings.
- **GitHub Pages**: push to `main`; `.github/workflows/deploy-storybook.yml` deploys it. Turn on Pages (source: GitHub Actions) and add your domain.
- **Any server**: upload the `storybook-static/` folder.

## Use in apps
Copy `src/tokens/tokens.css` and `src/styles/` into the app, or load them from your Storybook domain at `/tokens/tokens.css`.
""")

    # ---- generator copy, so the project can rebuild itself
    tools = W.root / "tools/design-system"
    tools.mkdir(parents=True, exist_ok=True)
    if tools.resolve() != HERE.resolve():
        for f in ("build.py", "build_storybook.py", "colors.py", "components.py", "charts.py", "dashboard.py", "filters.py", "icon_gallery.py", "principles.py", "accessibility.py", "empty_states.py", "emails.py", "build_artifact.py", "catalog.py", "portal.py", "logo_finder.py", "shell_finder.py", "import_tokens.py", "extract_prototype.py", "figma_export.py", "export-icons.mjs", "interactions.js", "datatable.js", "datatable-samples.js", "datatable.d.ts", "DataTable.tsx", "upgrade.py"):
            shutil.copy2(HERE / f, tools / f)
        lj = HERE.parent / "assets" / "lucide-icons.json"
        if lj.is_file():
            shutil.copy2(lj, tools / "lucide-icons.json")

    W.save()
    (W.root / ".design-system" / "version").write_text(SKILL_VERSION, encoding="utf-8")
    report.append(f"files: regenerated {W.log['generated']}, created {W.log['created']}, updated to v{SKILL_VERSION} {W.log['updated']}, kept (your edits) {W.log['kept']}")
    if W.kept_files:
        report.append("kept because you edited them (compare with a fresh build to adopt new features): " + ", ".join(W.kept_files[:12]) + (" …" if len(W.kept_files) > 12 else ""))
    (W.root / "report.txt").write_text("\n".join(report), encoding="utf-8")
    print("\n".join(report))


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 2:
        sys.exit(__doc__)
    main(args[0], args[1], force="--force" in sys.argv)
