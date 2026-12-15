#!/usr/bin/env python3
"""Build a complete design-system documentation site + tokens from a config.

Usage:  python3 build.py config.json OUT_DIR

Writes:
  OUT_DIR/index.html     single-file documentation site (hash routing)
  OUT_DIR/tokens.css     CSS custom properties + component CSS
  OUT_DIR/tokens.json    W3C design-tokens (DTCG) format, Figma/Tokens Studio ready
  OUT_DIR/report.txt     contrast checks and warnings

The STRUCTURE (sections, page order, page anatomy) is fixed.
Colours, fonts, shape, density and component styling all come from the config.
"""
import json, re, sys, html, datetime, pathlib, copy
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from colors import scale, neutral_from, contrast, on_color, STEPS, SYSTEM, SYSTEM_OVERLAY, SYSTEM_OVERLAY_DARK, system_css, darker  # noqa: E402
from components import CSS as COMPONENT_CSS, COMPONENTS, GROUPS, icon, cselect  # noqa: E402

esc = html.escape

# ------------------------------------------------------------------ defaults
DEFAULTS = {
    "name": "Orbit Design System", "short_name": "Orbit", "organization": "Orbit",
    "version": "1.0.0", "class_prefix": "ds",
    "tagline": "One system. Infinite possibilities.",
    "colors": {"primary": "#1D4ED8", "secondary": "#B8862B", "neutral": "auto",
               "success": "#15803D", "warning": "#B45309", "error": "#B91C1C", "info": "#1D4ED8"},
    "fonts": {"heading": "Geist", "body": "Geist", "body_fallback": "", "mono": "Geist Mono",
              "arabic": "Almarai", "load_google_fonts": True},
    "shape": {"radius": "md", "base_size": 16},
    "icons": {"library": "lucide", "version": "1.89.0", "size": 20, "stroke_width": 2},
    "style": {"preset": "soft"},
    "rtl": True,
    "locale": {"country": "your country", "phone_code": "+000", "phone_example": "+000 50 123 4567",
               "currency_code": "USD", "currency_symbol": "$", "national_id_name": "National ID",
               "national_id_format": "000-0000-0000000-0", "date_format": "DD/MM/YYYY"},
    "content": {}, "components": {}, "custom_css": None,
}

RADIUS = {"none": [0, 0, 0, 0], "sm": [2, 4, 6, 10], "md": [4, 8, 12, 16], "lg": [6, 12, 18, 24], "xl": [8, 16, 24, 32]}

STYLE_PRESETS = {
    # component look: change these to restyle every component at once
    "soft":  dict(btn_radius="var(--radius-md)", btn_weight=600, btn_case="none", btn_tracking="0",
                  control_radius="var(--radius-md)", card_radius="var(--radius-lg)", card_shadow="var(--shadow-sm)",
                  card_shadow_hover="var(--shadow-md)", card_border="1px solid var(--border)", badge_radius="var(--radius-full)",
                  border_width="1.5px", density="comfortable"),
    "sharp": dict(btn_radius="0", btn_weight=600, btn_case="none", btn_tracking="0", control_radius="0",
                  card_radius="0", card_shadow="none", card_shadow_hover="0 0 0 2px var(--primary-500)",
                  card_border="2px solid var(--neutral-900)", badge_radius="0", border_width="2px", density="comfortable"),
    "pill":  dict(btn_radius="999px", btn_weight=600, btn_case="none", btn_tracking="0", control_radius="var(--radius-lg)",
                  card_radius="var(--radius-xl)", card_shadow="var(--shadow-md)", card_shadow_hover="var(--shadow-lg)",
                  card_border="1px solid transparent", badge_radius="999px", border_width="1px", density="spacious"),
    "flat":  dict(btn_radius="var(--radius-sm)", btn_weight=500, btn_case="uppercase", btn_tracking=".04em",
                  control_radius="var(--radius-sm)", card_radius="var(--radius-md)", card_shadow="none",
                  card_shadow_hover="none", card_border="1px solid var(--border)", badge_radius="var(--radius-sm)",
                  border_width="1px", density="compact"),
}
# Control sizes for application UIs: 32 / 36 / 44 px. Comfortable (36px) is the default.
DENSITY = {"compact": dict(h=32, by=".35rem", bx=".85rem", cy=".3rem", cx=".625rem", cp="1rem"),
           "comfortable": dict(h=36, by=".45rem", bx="1rem", cy=".4rem", cx=".75rem", cp="1.25rem"),
           "spacious": dict(h=44, by=".65rem", bx="1.25rem", cy=".6rem", cx=".875rem", cp="1.5rem")}

TYPE_SCALE = [("xs", .75), ("sm", .875), ("base", 1), ("lg", 1.125), ("xl", 1.25), ("2xl", 1.5),
              ("3xl", 1.875), ("4xl", 2.25), ("5xl", 3), ("6xl", 3.75)]
SPACING = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]
BREAKPOINTS = [("sm", 640), ("md", 768), ("lg", 1024), ("xl", 1280), ("2xl", 1536)]



# Google Fonts weights: fonts without 500/600 must ask only for the weights they have,
# or Google rejects the whole request.
FONT_WEIGHTS = {"Almarai": "300;400;700;800"}


def gf_family(name):
    return f"family={name.replace(' ', '+')}:wght@{FONT_WEIGHTS.get(name, '400;500;600;700')}"

def deep_merge(a, b):
    out = copy.deepcopy(a)
    for k, v in (b or {}).items():
        out[k] = deep_merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def load_config(cfg_path, report=None):
    """Read the config; if it names a tokens_file, import it. Explicit config keys win."""
    raw = json.load(open(cfg_path, encoding="utf-8"))
    imported = {}
    if raw.get("tokens_file"):
        from import_tokens import import_tokens, load_file
        tp = pathlib.Path(raw["tokens_file"])
        tp = tp if tp.is_absolute() else pathlib.Path(cfg_path).parent / tp
        imported, lines = import_tokens(load_file(tp))
        if report is not None:
            report.append(f"tokens imported from {tp.name}:")
            report += ["  " + x for x in lines]
    return deep_merge(DEFAULTS, deep_merge(imported, raw)), raw


MIRROR = {50: 950, 100: 900, 200: 800, 300: 700, 400: 600, 500: 500, 600: 400, 700: 300, 800: 200, 900: 100, 950: 50}


CHART_TEAL, CHART_VIOLET = "#45B39D", "#9A86F0"


def chart_tokens(scales, dark=False):
    """Chart palette as literal colours (Chart.js reads them from CSS). Brand first, then soft, distinct hues."""
    g = lambda r, st: scales[r][st]
    pal = [g("primary", 400 if dark else 600), CHART_TEAL, g("warning", 400), g("error", 400), g("info", 400),
           g("success", 400), CHART_VIOLET, g("neutral", 300 if dark else 800)]
    n = scales["neutral"]
    out = "".join(f"--chart-{i + 1}:{c};" for i, c in enumerate(pal))
    out += (f"--chart-grid:{n[800] if dark else n[100]};--chart-axis:{n[400] if dark else n[500]};--chart-label:{n[200] if dark else n[700]};"
            f"--chart-track:{n[900] if dark else n[100]};--chart-positive:{g('success', 400 if dark else 600)};"
            f"--chart-negative:{g('error', 400 if dark else 600)};--chart-warning:{g('warning', 400)};")
    return out


def dark_css(scales):
    """Dark theme: mirror every scale (50<->950 ...) so all semantic tokens and
    components switch without per-component work. Applied with data-theme="dark"."""
    out = ["[data-theme=dark]{color-scheme:dark;"]
    for role, sc in scales.items():
        out.append("".join(f"--{role}-{s}:{sc[MIRROR[s]]};" for s in STEPS))
    n = scales["neutral"]
    out.append(f"--surface:{n[950]};--surface-muted:{n[900]};--control-border:{n[500]};--bg-canvas:{darker(n[950])};--bg-overlay:{SYSTEM_OVERLAY_DARK};"
               "--shadow-sm:0 1px 2px rgb(0 0 0/.5);--shadow-md:0 4px 10px rgb(0 0 0/.5);--shadow-lg:0 14px 28px rgb(0 0 0/.55);")
    out.append(chart_tokens(scales, dark=True))
    out.append("background:var(--surface);color:var(--text)}")
    return "".join(out)


# ------------------------------------------------------------------ tokens
def build_tokens(cfg, report):
    c = cfg["colors"]
    scales, bases = {}, {}
    for role in ("primary", "secondary", "success", "warning", "error", "info"):
        scales[role], bases[role] = scale(c[role])
    scales["neutral"] = neutral_from(c["primary"]) if c.get("neutral", "auto") == "auto" else scale(c["neutral"])[0]
    # imported / hand-set scales: keep given steps exactly, generate the missing ones
    for role, given in (cfg.get("color_scales") or {}).items():
        given = {int(k): v.upper() for k, v in given.items() if str(k).isdigit()}
        if role not in scales:
            mid = given.get(500) or given.get(600) or next(iter(given.values()))
            scales[role], bases[role] = scale(mid)
        scales[role].update({k: v for k, v in given.items() if k in scales[role]})
        report.append(f"scale {role}: {len(given)} steps from tokens, {11 - len(given)} generated")

    for role in ("primary", "secondary"):
        hx = c[role]
        report.append(f"{role} {hx}: on-colour {on_color(hx)} contrast {contrast(hx, on_color(hx)):.2f}:1"
                      f" | vs white {contrast(hx, '#FFFFFF'):.2f}:1 (base step {bases[role]})")
        if contrast(hx, on_color(hx)) < 4.5:
            report.append(f"  WARNING: {role} fails 4.5:1 for text on it. Use {role}-700 for text buttons.")
    for role in ("primary", "error", "success"):
        r = contrast(scales[role][700], "#FFFFFF")
        report.append(f"{role}-700 on white: {r:.2f}:1 {'OK' if r >= 4.5 else 'FAIL'}")

    rad = list(RADIUS.get(cfg["shape"]["radius"], RADIUS["md"]))
    for i, k in enumerate(["sm", "md", "lg", "xl"]):
        if k in (cfg.get("radius_px") or {}):
            rad[i] = round(float(cfg["radius_px"][k]), 2)
    st = deep_merge(STYLE_PRESETS.get(cfg["style"].get("preset", "soft"), STYLE_PRESETS["soft"]),
                    {k: v for k, v in cfg["style"].items() if k != "preset"})
    dn = DENSITY.get(st["density"], DENSITY["comfortable"])
    f = cfg["fonts"]
    stack = lambda n, fb: f"'{n}', {fb}"
    sans = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"

    css = [":root{"]
    for role, sc in scales.items():
        for s in STEPS:
            css.append(f"--{role}-{s}:{sc[s]};")
    css += [f"--color-primary:{c['primary']};--color-on-primary:{on_color(c['primary'])};",
            f"--color-secondary:{c['secondary']};--color-on-secondary:{on_color(c['secondary'])};",
            "--surface:#FFFFFF;--surface-muted:var(--neutral-50);--text:var(--neutral-950);--text-muted:var(--neutral-700);",
            "--border:var(--neutral-200);--focus-ring:color-mix(in srgb,var(--color-primary) 45%,transparent);",
            f"--font-heading:{stack(f['heading'], sans)};--font-body:{stack(f['body'], (repr(f['body_fallback']) + ', ' if f.get('body_fallback') and f['body_fallback'] != f['body'] else '') + sans)};",
            f"--font-mono:{stack(f['mono'], 'ui-monospace, monospace')};--font-arabic:{stack(f.get('arabic') or f['body'], sans)};"]
    for n, v in TYPE_SCALE:
        css.append(f"--text-{n}:{v}rem;")
    for n in SPACING:
        css.append(f"--space-{n}:{n * .25}rem;")
    for k, v in (cfg.get("spacing_px") or {}).items():
        css.append(f"--space-{k}:{float(v) / 16:g}rem;")
    css += [f"--radius-sm:{rad[0]:g}px;--radius-md:{rad[1]:g}px;--radius-lg:{rad[2]:g}px;--radius-xl:{rad[3]:g}px;--radius-full:999px;",
            "--shadow-sm:0 1px 2px rgb(16 24 40/.06),0 1px 3px rgb(16 24 40/.08);",
            "--shadow-md:0 4px 8px -2px rgb(16 24 40/.08),0 2px 4px -2px rgb(16 24 40/.05);",
            "--shadow-lg:0 12px 24px -4px rgb(16 24 40/.12),0 4px 8px -4px rgb(16 24 40/.06);",
            f"--icon-size:{cfg['icons'].get('size', 20)}px;--icon-stroke:{cfg['icons'].get('stroke_width', 2)};",
            "/* component tokens: restyle components here */",
            f"--btn-radius:{st['btn_radius']};--btn-weight:{st['btn_weight']};--btn-case:{st['btn_case']};--btn-tracking:{st['btn_tracking']};",
            f"--btn-py:{dn['by']};--btn-px:{dn['bx']};--control-height:{dn['h']}px;--control-py:{dn['cy']};--control-px:{dn['cx']};",
            f"--control-radius:{st['control_radius']};--control-border:var(--neutral-300);--control-border-hover:var(--neutral-400);--border-width:{st['border_width']};",
            "--control-shadow:0 1px 2px rgb(16 24 40/.05);--control-ring:color-mix(in srgb,var(--color-primary) 20%,transparent);--control-ring-error:color-mix(in srgb,var(--error-600) 18%,transparent);",
            "--weight-regular:400;--weight-medium:500;--weight-semibold:600;--tracking-wide:.04em;--z-sticky:2;--z-popover:60;",
            "/* system colours: greys for backgrounds, borders, text and icons (Foundations > Colors) */",
            "".join(f"--{t}:{system_css(v)};" for _g, items in SYSTEM for t, v, _u in items),
            "/* table tokens: simple table and data table */",
            "--table-header-bg:var(--surface-muted);--table-header-color:var(--text-muted);--table-row-hover:var(--neutral-50);--table-row-selected:var(--neutral-100);--table-accent:var(--neutral-900);",
            "--table-row-warning:var(--warning-50);--table-row-warning-edge:var(--warning-500);--table-cell-px:var(--space-4);--table-cell-py:var(--space-2);",
            "--table-control-height:calc(var(--control-height) - var(--space-2));--table-pin-shadow:8px 0 8px -6px rgb(16 24 40/.16);--table-max-height:30rem;",
            f"--card-radius:{st['card_radius']};--card-shadow:{st['card_shadow']};--card-shadow-hover:{st['card_shadow_hover']};",
            f"--card-border:{st['card_border']};--card-pad:{dn['cp']};--badge-radius:{st['badge_radius']};",
            "/* chart tokens: data visualization palette (see Patterns > Data visualization) */",
            chart_tokens(scales),
            "/* extra tokens imported from tokens_file */",
            "".join(f"--{k}:{v};" for k, v in (cfg.get("extra_tokens") or {}).items()),
            "}",
            "[dir=rtl]{--font-heading:var(--font-arabic);--font-body:var(--font-arabic)}"]
    root_txt = "".join(css)
    # custom properties defined with var() resolve where they are declared, so re-declare them in the dark scope
    redecl = "".join(f"--{k}:{v};" for k, v in re.findall(r"--([\w-]+):([^;]*(?:var\(|color-mix)[^;]*);", root_txt.split("[dir=rtl]")[0])
                     if k not in ("surface", "surface-muted", "control-border", "bg-canvas") and not k.startswith("font-"))
    css.append(dark_css(scales).replace("background:var(--surface)", redecl + "background:var(--surface)"))
    tokens_css = "\n".join(css)

    # DTCG json
    dt = {"color": {role: {str(s): {"$type": "color", "$value": sc[s]} for s in STEPS} for role, sc in scales.items()},
          "font": {k: {"$type": "fontFamily", "$value": v} for k, v in f.items() if k != "load_google_fonts" and v},
          "fontSize": {n: {"$type": "dimension", "$value": f"{v}rem"} for n, v in TYPE_SCALE},
          "spacing": {str(n): {"$type": "dimension", "$value": f"{n * .25}rem"} for n in SPACING},
          "radius": {k: {"$type": "dimension", "$value": f"{v:g}px"} for k, v in zip(["sm", "md", "lg", "xl"], rad)},
          "system": {t: {"$type": "color", "$value": ("{color.neutral.%s}" % v) if isinstance(v, int) else {"canvas": "{color.neutral.50}", "muted": "{color.neutral.50}", "surface": "#FFFFFF", "primary": c["primary"], "overlay": SYSTEM_OVERLAY}[v],
                         "$description": u} for _g, items in SYSTEM for t, v, u in items},
          "component": {"button": {"radius": {"$value": st["btn_radius"]}, "fontWeight": {"$value": st["btn_weight"]}},
                        "control": {"height": {"$type": "dimension", "$value": f"{dn['h']}px"}, "radius": {"$value": st["control_radius"]}},
                        "card": {"radius": {"$value": st["card_radius"]}, "shadow": {"$value": st["card_shadow"]}},
                        "table": {"headerBackground": {"$type": "color", "$value": "{color.neutral.100}"}, "cellPaddingX": {"$type": "dimension", "$value": "1rem"},
                                  "cellPaddingY": {"$type": "dimension", "$value": "0.5rem"}, "controlHeight": {"$type": "dimension", "$value": f"{dn['h'] - 8}px"}}}}
    from figma_export import figma_export
    cfg["_figma"] = figma_export(cfg, scales, bases, st, rad, TYPE_SCALE, SPACING, dn)
    return tokens_css, dt, scales, bases, st


# ------------------------------------------------------------------ helpers
def pretty(snippet):
    """Light HTML formatter for code samples: one tag per line, indented."""
    import re
    s = snippet.strip()
    if "\n" in s:
        return s
    parts = [p for p in re.split(r"(?<=>)(?=<)", s) if p]
    out, depth = [], 0
    for p in parts:
        if p.startswith("</"):
            depth = max(0, depth - 1)
        out.append("  " * depth + p)
        if re.match(r"<(?!/|input|img|br|hr|meta|link|source)[a-z]", p) and not re.search(r"</[a-z0-9]+>$", p) and not p.endswith("/>"):
            depth += 1
    return "\n".join(out)


def code(snippet):
    return f'<pre class="code"><button class="copy" type="button">Copy</button><code>{esc(pretty(snippet))}</code></pre>'


def page(route, title, lead, body, crumbs):
    bc = " / ".join(esc(x) for x in crumbs)
    return (f'<section class="page" data-route="{route}" hidden><p class="crumbs">{bc}</p>'
            f'<h1>{esc(title)}</h1><p class="lead">{lead}</p>{body}</section>')


def h2(t, id_=None):
    return f'<h2 id="{id_ or t.lower().replace(" ", "-")}">{esc(t)}</h2>'


def do_dont(do, dont):
    li = lambda xs: "".join(f"<li>{esc(x)}</li>" for x in xs)
    return f'<div class="dd"><div class="do"><h4>Do</h4><ul>{li(do)}</ul></div><div class="dont"><h4>Don\'t</h4><ul>{li(dont)}</ul></div></div>'


def demo(title, markup):
    return f'<h3>{esc(title)}</h3><div class="demo">{markup}</div>{code(markup)}'


# ------------------------------------------------------------------ pages
def guideline_pages(cfg, scales, bases, st):
    f, P = cfg["fonts"], []
    # Typography
    rows = "".join(f'<tr><td><code>--text-{n}</code></td><td>{v}rem / {round(v * cfg["shape"]["base_size"])}px</td>'
                   f'<td style="font-size:var(--text-{n});font-family:var(--font-heading);font-weight:{700 if v >= 1.5 else 500}">Clear services</td></tr>'
                   for n, v in reversed(TYPE_SCALE))
    P.append(("guidelines/typography", "Typography", "Type families, scale and rules for readable text.",
              h2("Typefaces") + f'<div class="grid3"><div class="tile"><small>Heading</small><div style="font:700 2rem var(--font-heading)">{esc(f["heading"])}</div></div>'
              f'<div class="tile"><small>Body</small><div style="font:400 2rem var(--font-body)">{esc(f["body"])}</div>{('<small>Fallback: ' + esc(f["body_fallback"]) + '</small>') if f.get("body_fallback") else ''}</div>'
              f'<div class="tile"><small>Arabic / RTL</small><div style="font:500 2rem var(--font-arabic)" dir="rtl">{esc(f.get("arabic") or "-")} أبجد</div></div></div>'
              + h2("Type scale") + f'<table class="tbl"><thead><tr><th>Token</th><th>Size</th><th>Sample</th></tr></thead><tbody>{rows}</tbody></table>'
              + h2("Rules") + do_dont(["Body text 16px or larger.", "Line height 1.5 for body, 1.2 for headings.", "Line length 60 to 80 characters."],
                                      ["Do not use more than 2 families.", "Do not justify text.", "Do not use all caps for long text."])))
    # Colour
    sw = ""
    for role, sc in scales.items():
        cells = "".join(f'<div class="sw" style="background:{sc[s]};color:{on_color(sc[s])}"><b>{s}{" ★" if bases.get(role) == s else ""}</b><span>{sc[s]}</span>'
                        f'<span>{contrast(sc[s], "#FFFFFF"):.1f} / {contrast(sc[s], "#0B0F14"):.1f}</span></div>' for s in STEPS)
        sw += f'<h3 style="text-transform:capitalize">{role}</h3><div class="swatches">{cells}</div>'
    P.append(("guidelines/colour", "Colour system", "Brand palettes, supporting colours and how to use them with enough contrast.",
              h2("Core palette") + f'<div class="grid3"><div class="tile big" style="background:var(--color-primary);color:var(--color-on-primary)">Primary<br><b>{cfg["colors"]["primary"]}</b></div>'
              f'<div class="tile big" style="background:var(--color-secondary);color:var(--color-on-secondary)">Secondary<br><b>{cfg["colors"]["secondary"]}</b></div>'
              f'<div class="tile big" style="background:var(--neutral-900);color:#fff">Neutral<br><b>{scales["neutral"][900]}</b></div></div>'
              + h2("Scales") + '<p class="hint">★ marks your exact brand colour. Numbers show contrast on white / on black.</p>' + sw
              + h2("Usage") + do_dont(["Use primary for main actions and links.", "Use secondary for highlights and accents.", "Text on white: step 700 or darker."],
                                      ["Do not use colour alone to show meaning.", "Do not put primary text on secondary backgrounds.", "Do not invent new colours outside the scales."])
              + h2("Creating contrast") + '<p>Normal text needs 4.5:1. Large text and UI parts need 3:1. Check every pair you add.</p>'))
    # Iconography (Lucide)
    ICONS = [("Navigation", ["house", "layout-dashboard", "menu", "chevron-left", "chevron-right", "chevron-down", "arrow-left", "arrow-right", "external-link", "ellipsis"]),
             ("Actions", ["plus", "pencil", "trash-2", "copy", "download", "upload", "share-2", "refresh-cw", "filter", "search", "send", "log-out"]),
             ("Status", ["info", "circle-check", "triangle-alert", "circle-x", "circle-help", "clock", "lock", "shield-check"]),
             ("Objects", ["user", "users", "mail", "phone", "calendar", "file-text", "folder", "image", "credit-card", "map-pin", "globe", "bell", "settings", "chart-column", "message-square", "bookmark"])]
    ic = cfg["icons"]
    grid = "".join(f'<h3>{grp}</h3><div class="icongrid">' + "".join(f'<div class="ic">{icon(n, "PFX-icon--lg")}<code>{n}</code></div>' for n in names) + "</div>" for grp, names in ICONS)
    P.append(("guidelines/iconography", "Iconography", "The system uses <b>Lucide</b>: one open-source outline icon set (ISC licence), 1,500+ icons.",
              h2("Style") + f'<p>Outline, {ic.get("stroke_width", 2)}px stroke, rounded ends, 24px grid. Default size <code>--icon-size: {ic.get("size", 20)}px</code>. Sizes: 16 (<code>PFX-icon--sm</code>), 20 (default), 24 (<code>PFX-icon--lg</code>), 32 (<code>PFX-icon--xl</code>).</p>'
              + h2("Core set") + grid + '<p class="hint">Full library: lucide.dev/icons. Any Lucide icon name works.</p>'
              + h2("Use in HTML") + code('<i data-lucide="plus" class="PFX-icon" aria-hidden="true"></i>\n\n<script type="module">\n  import { createIcons, icons } from "lucide";\n  createIcons({ icons });\n</script>')
              + h2("Use in React") + code("import { Plus } from 'lucide-react';\n\n<Plus className=\"PFX-icon\" aria-hidden />")
              + h2("Usage") + do_dont(["Pair icons with a text label.", "Icon-only buttons need aria-label.", "Mirror direction icons in RTL with PFX-flip.", "Use one size per context."],
                                      ["Do not mix Lucide with other icon sets.", "Do not change the stroke width per icon.", "Do not use icons as decoration only."])))
    P.append(("guidelines/imagery", "Imagery", "Photos and illustrations that are real, inclusive and useful.",
              h2("Principles") + '<ul class="list"><li>Show real people and real places.</li><li>Reflect the diversity of the people you serve.</li><li>Choose images that explain, not decorate.</li></ul>'
              + h2("Ratios") + '<div class="grid3"><div class="PFX-ratio PFX-ratio--16x9"></div><div class="PFX-ratio PFX-ratio--4x3"></div><div class="PFX-ratio PFX-ratio--1x1"></div></div>'
              + h2("Usage") + do_dont(["Write alt text that says what the image shows."], ["Do not put text inside images.", "Do not use low-resolution or stretched images."])))
    P.append(("guidelines/content", "Content", "Voice, tone and writing rules for clear communication.",
              h2("Voice") + '<div class="grid3"><div class="tile"><b>Clear</b><p>Short words. Short sentences.</p></div><div class="tile"><b>Helpful</b><p>Tell people what to do next.</p></div><div class="tile"><b>Respectful</b><p>Formal, warm, never blaming.</p></div></div>'
              + h2("Writing rules") + '<ul class="list"><li>Put the most important information first.</li><li>Use active voice: "We will email you", not "You will be emailed".</li><li>One idea per sentence. Aim for 15 to 20 words.</li><li>Use sentence case for headings and buttons.</li><li>Write numbers as digits.</li></ul>'
              + h2("Examples") + do_dont(["Renew your licence", "Enter your mobile number"], ["Licence renewal application submission", "Invalid input"])))
    sp = "".join(f'<tr><td><code>--space-{n}</code></td><td>{n * 4}px</td><td><span class="bar" style="width:{n * 4}px"></span></td></tr>' for n in SPACING)
    bp = "".join(f"<tr><td>{n}</td><td>{v}px</td></tr>" for n, v in BREAKPOINTS)
    P.append(("guidelines/layout-and-spacing", "Layout & spacing", "Grid, containers, breakpoints and a 4px spacing scale.",
              h2("Spacing scale") + f'<table class="tbl"><tbody>{sp}</tbody></table>'
              + h2("Grid") + '<div class="gridcols">' + '<span></span>' * 12 + '</div><p>12 columns on desktop, 8 on tablet, 4 on mobile. Gutter 24px. Max container 1280px.</p>'
              + h2("Breakpoints") + f'<table class="tbl"><thead><tr><th>Name</th><th>Min width</th></tr></thead><tbody>{bp}</tbody></table>'
              + h2("Radius") + '<div class="grid4">' + "".join(f'<div class="tile c" style="border-radius:var(--radius-{r});border:2px solid var(--primary-500)">{r}</div>' for r in ["sm", "md", "lg", "xl"]) + '</div>'))
    P.append(("guidelines/actions", "Actions and input", "How buttons, links and form controls work together.",
              h2("Hierarchy") + '<div class="demo"><div style="display:flex;gap:.75rem;flex-wrap:wrap"><button class="PFX-btn">Primary action</button><button class="PFX-btn PFX-btn--outline">Secondary action</button><a class="PFX-link" href="#">Tertiary link</a></div></div>'
              + h2("Rules") + do_dont(["One primary action per screen.", "Buttons do things. Links go places.", "Place the primary action last in the reading direction."],
                                      ["Do not use a button for navigation.", "Do not show disabled buttons without saying why."])
              + h2("Component style") + f'<p>Current preset: <b>{esc(cfg["style"].get("preset", "soft"))}</b>. Button radius <code>{esc(str(st["btn_radius"]))}</code>, control radius <code>{esc(str(st["control_radius"]))}</code>, density <code>{esc(st["density"])}</code>. Change these in the config <code>style</code> block.</p>'))
    P.append(("guidelines/mobile-applications", "Mobile applications", "Rules for native and hybrid apps.",
              h2("Touch") + '<ul class="list"><li>Touch targets at least 44 by 44 points.</li><li>Primary actions within thumb reach, at the bottom.</li><li>Support system text size and dark mode.</li></ul>'
              + h2("Navigation") + '<ul class="list"><li>Bottom tab bar with 3 to 5 items.</li><li>Always show a back action.</li><li>Keep the same order of tabs on iOS and Android.</li></ul>'))
    P.append(("guidelines/accessibility", "Accessibility", "Target: WCAG 2.2 level AA for every page and component.",
              h2("Checklist") + '<ul class="checks">' + "".join(f"<li>{x}</li>" for x in [
                  "Text contrast 4.5:1, large text and UI 3:1.", "Everything works with a keyboard.", "Focus is always visible.",
                  "Every form field has a visible label.", "Errors say what went wrong and how to fix it.", "Images have alt text.",
                  "Pages have one h1 and a logical heading order.", "Content reflows at 320px with no horizontal scroll.",
                  "Targets are at least 24 by 24 px (44 recommended).", "Language and direction are set on the page."]) + '</ul>'
              + h2("Accessibility statement") + '<p>Publish a statement that names the standard you follow, known issues and how to contact you. A template is in Resources.</p>'))
    return P


def pattern_pages(cfg):
    L = cfg["locale"]
    items = [
        ("address", "Address", f"Collect addresses in a format that works for {esc(L['country'])}.",
         '<div style="display:grid;gap:1rem;max-width:420px"><div class="PFX-field"><label class="PFX-label" for="a1">Building and street</label><input class="PFX-input" id="a1" autocomplete="address-line1"></div><div class="PFX-field"><label class="PFX-label" for="a2">Area</label><input class="PFX-input" id="a2" autocomplete="address-level3"></div><div class="PFX-field"><label class="PFX-label" for="a3">City</label><input class="PFX-input" id="a3" autocomplete="address-level2"></div></div>',
         ["Use separate fields only when you need them.", "Use autocomplete attributes."], ["Do not require a postcode if the country does not use one."]),
        ("contact-number", "Contact number", f"Phone numbers with country code {esc(L['phone_code'])}.",
         f'<div class="PFX-field"><label class="PFX-label" for="p1">Mobile number</label><span class="PFX-hint">For example, {esc(L["phone_example"])}</span><div class="PFX-input-group"><span class="PFX-addon">{esc(L["phone_code"])}</span><input class="PFX-input" id="p1" type="tel" autocomplete="tel-national"></div></div>',
         ["Accept spaces and dashes.", "Show an example."], ["Do not split the number into many boxes."]),
        ("currency", "Currency symbol", f"Show amounts in {esc(L['currency_code'])} the same way everywhere.",
         f'<div class="grid3"><div class="tile"><small>Display</small><div style="font:700 1.75rem var(--font-heading)">{esc(L["currency_symbol"])} 1,250.00</div></div><div class="tile"><small>Code</small><div style="font:700 1.75rem var(--font-heading)">{esc(L["currency_code"])} 1,250.00</div></div></div>',
         ["Use 2 decimal places for fees.", "Use thousands separators."], ["Do not mix symbol and code on one page."]),
        ("date", "Date", f"Write and collect dates as {esc(L['date_format'])}.",
         '<fieldset class="PFX-fieldset"><legend>Date of birth</legend><span class="PFX-hint">For example, 27 03 1990</span><div style="display:flex;gap:.75rem"><div class="PFX-field" style="width:70px"><label class="PFX-label" for="d1">Day</label><input class="PFX-input" id="d1" inputmode="numeric"></div><div class="PFX-field" style="width:70px"><label class="PFX-label" for="d2">Month</label><input class="PFX-input" id="d2" inputmode="numeric"></div><div class="PFX-field" style="width:100px"><label class="PFX-label" for="d3">Year</label><input class="PFX-input" id="d3" inputmode="numeric"></div></div></fieldset>',
         ["Use three fields for known dates.", "Write dates as 27 March 2026 in text."], ["Do not use a date picker for date of birth."]),
        ("national-id", esc(L["national_id_name"]), f"Collect the {esc(L['national_id_name'])} in one field with a clear format.",
         f'<div class="PFX-field"><label class="PFX-label" for="n1">{esc(L["national_id_name"])} number</label><span class="PFX-hint">Format: {esc(L["national_id_format"])}</span><input class="PFX-input" id="n1" inputmode="numeric" style="font-family:var(--font-mono)"></div>',
         ["Accept the number with or without dashes."], ["Do not split it into many boxes."]),
        ("name", "Name", "Collect names in a way that respects every naming culture.",
         '<div style="display:grid;gap:1rem;max-width:420px"><div class="PFX-field"><label class="PFX-label" for="nm1">Full name</label><span class="PFX-hint">As shown on your ID</span><input class="PFX-input" id="nm1" autocomplete="name"></div></div>',
         ["Use one full-name field unless you must split it.", "Allow long names and special characters."], ["Do not ask for a title unless needed."]),
    ]
    return [(f"patterns/{s}", t, lead, h2("Example") + f'<div class="demo">{m}</div>' + code(m) + h2("Usage") + do_dont(d, dn))
            for s, t, lead, m, d, dn in items]


def block_pages():
    """Application blocks: whole screens and sections built from components."""
    ic = lambda n: icon(n)
    table = ('<div class="PFX-table-wrap"><table class="PFX-table"><thead><tr><th scope="col">Request</th><th scope="col">Owner</th><th scope="col">Status</th><th scope="col" class="num">Amount</th></tr></thead><tbody>'
             + "".join(f'<tr><td>{r}</td><td>{o}</td><td><span class="PFX-badge PFX-badge--{t}">{st}</span></td><td class="num">{a}</td></tr>' for r, o, t, st, a in [
                 ("REQ-1024", "Amira K.", "success", "Approved", "1,250.00"), ("REQ-1025", "Omar S.", "warning", "Pending", "980.00"), ("REQ-1026", "Lina H.", "error", "Rejected", "40.00")])
             + '</tbody></table><div class="PFX-table-foot"><span>3 results</span><span>Page 1 of 1</span></div></div>')
    B = [
        ("app-shell", "App shell", '<div style="border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden"><header class="PFX-appbar"><div class="PFX-appbar__title"><i></i>App</div><div class="PFX-appbar__actions"><span class="PFX-avatar PFX-avatar--sm">AK</span></div></header><div style="display:flex;min-height:320px"><nav class="PFX-sidenav" aria-label="Main"><a href="#" aria-current="page">' + ic("layout-dashboard") + '<span>Dashboard</span></a><a href="#">' + ic("inbox") + '<span>Requests</span></a><a href="#">' + ic("chart-column") + '<span>Reports</span></a></nav><main style="flex:1;padding:1.5rem"><h2 style="margin:0 0 1rem">Dashboard</h2><div class="PFX-empty"><h3>Your content</h3><p>Each screen renders here.</p></div></main></div></div>'),
        ("list-page", "List page", '<div style="display:grid;gap:1rem"><div style="display:flex;gap:1rem;align-items:end;flex-wrap:wrap"><div class="PFX-field" style="flex:1"><label class="PFX-label" for="lp-s">Search requests</label><input class="PFX-input" id="lp-s" type="search"></div>' + cselect("lp-f", "Status", ["All", "Pending", "Approved", "Rejected"], "All", selected=("All",), width="200px") + '<button class="PFX-btn">' + icon("plus") + 'New request</button></div>' + table + '</div>'),
        ("dashboard", "Dashboard", '<div style="display:grid;gap:1.5rem"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:1rem"><div class="PFX-stat"><div class="v">128</div><div class="l">Open requests</div></div><div class="PFX-stat"><div class="v">3.2 days</div><div class="l">Average time</div></div><div class="PFX-stat"><div class="v">97%</div><div class="l">On time</div></div></div><div class="PFX-card"><h3>Recent requests</h3>' + table + '</div></div>'),
        ("form-page", "Form page", '<div class="PFX-card" style="max-width:640px"><ol class="PFX-steps"><li class="is-done">Details</li><li aria-current="step">Documents</li><li>Review</li></ol><div class="PFX-field"><label class="PFX-label" for="fp1">Request title</label><input class="PFX-input" id="fp1"></div><div class="PFX-field"><label class="PFX-label" for="fp2">Description</label><textarea class="PFX-textarea" id="fp2"></textarea></div><label class="PFX-upload"><input type="file" data-upload><strong>Attach files</strong><span class="PFX-hint" data-upload-list></span></label><div style="display:flex;gap:.75rem;justify-content:flex-end"><button class="PFX-btn PFX-btn--outline">Back</button><button class="PFX-btn">Continue</button></div></div>'),
        ("settings", "Settings", '<div class="PFX-card" style="max-width:640px"><div class="PFX-tabs" data-tabs><div role="tablist" aria-label="Settings"><button role="tab" aria-selected="true">Profile</button><button role="tab" aria-selected="false" tabindex="-1">Notifications</button></div><div role="tabpanel"><div class="PFX-field"><label class="PFX-label" for="st1">Display name</label><input class="PFX-input" id="st1" value="Amira K."></div></div><div role="tabpanel" hidden><div style="display:grid;gap:1rem"><label class="PFX-toggle"><input type="checkbox" role="switch" checked> Email</label><label class="PFX-toggle"><input type="checkbox" role="switch"> SMS</label></div></div></div><div style="display:flex;justify-content:flex-end"><button class="PFX-btn" data-toast="Settings saved">Save</button></div></div>'),
        ("auth", "Sign in", '<div class="PFX-card" style="max-width:400px;margin:auto"><h3>Sign in</h3><div class="PFX-field"><label class="PFX-label" for="b1">Email</label><input class="PFX-input" id="b1" type="email"></div><div class="PFX-field"><label class="PFX-label" for="b2">Password</label><input class="PFX-input" id="b2" type="password"></div><button class="PFX-btn PFX-btn--block">Sign in</button><div class="PFX-separator--text">or</div><button class="PFX-btn PFX-btn--outline PFX-btn--block">Sign in with national ID</button></div>'),
        ("confirm", "Confirm dialog", '<button class="PFX-btn PFX-btn--danger" data-open="blk-modal">Delete request</button><dialog id="blk-modal" class="PFX-modal" aria-labelledby="bm-t"><div class="PFX-modal__head"><h2 id="bm-t">Delete request?</h2><button class="PFX-close" data-close aria-label="Close">' + icon("x") + '</button></div><div class="PFX-modal__body">REQ-1024 will be deleted. This cannot be undone.</div><div class="PFX-modal__foot"><button class="PFX-btn PFX-btn--outline" data-close>Cancel</button><button class="PFX-btn PFX-btn--danger" data-close>Delete</button></div></dialog>'),
        ("filters", "Filter drawer", '<button class="PFX-btn PFX-btn--outline" data-open="blk-drawer">Filters</button><dialog id="blk-drawer" class="PFX-modal PFX-drawer" aria-labelledby="bd-t"><div class="PFX-modal__head"><h2 id="bd-t">Filters</h2><button class="PFX-close" data-close aria-label="Close">' + icon("x") + '</button></div><div class="PFX-modal__body"><fieldset class="PFX-fieldset"><legend>Status</legend><label class="PFX-check"><input type="checkbox" checked> Pending</label><label class="PFX-check"><input type="checkbox"> Approved</label></fieldset></div><div class="PFX-modal__foot"><button class="PFX-btn PFX-btn--ghost" data-close>Clear</button><button class="PFX-btn" data-close>Apply</button></div></dialog>'),
    ]
    return [(f"blocks/{s}", t, "A ready-made application screen or section built from components. Copy and adapt.", h2("Example") + f'<div class="demo">{m}</div>' + code(m)) for s, t, m in B]


def component_page(c):
    tags = " ".join('<span class="PFX-badge PFX-badge--neutral">' + esc(x) + "</span>" for x in ["Accessible", "RTL ready", "Token driven"])
    body = f'<p class="tags">{tags}</p>'
    body += h2("Anatomy") + "<ol class='list'>" + "".join(f"<li>{esc(a)}</li>" for a in c["anatomy"]) + "</ol>"
    body += h2("Options") + "".join(demo(t, m) for t, m in c["demos"])
    body += h2("RTL support") + f'<div class="demo" dir="rtl" lang="ar">{c["demos"][0][1]}</div>'
    body += h2("Usage") + do_dont(c["do"], c["dont"])
    body += h2("Accessibility") + "<ul class='list'>" + "".join(f"<li>{esc(a)}</li>" for a in c["a11y"]) + "</ul>"
    body += h2("API reference") + '<table class="tbl"><thead><tr><th>Class</th></tr></thead><tbody>' + "".join(f"<tr><td><code>{esc(x)}</code></td></tr>" for x in c["classes"]) + "</tbody></table>"
    return (f"components/{c['slug']}", c["name"], esc(c["summary"]), body)


def docs_pages(cfg):
    p = cfg["class_prefix"]
    return [
        ("docs/installation", "Installation", "Add the tokens and component styles to any project.",
         h2("1. Add the stylesheet") + code('<link rel="stylesheet" href="tokens.css">')
         + h2("2. Use components") + code(f'<button class="{p}-btn">Continue</button>')
         + h2("3. Use tokens in your own CSS") + code(".my-panel {\n  background: var(--primary-50);\n  border-radius: var(--card-radius);\n  padding: var(--space-6);\n}")
         + h2("Design tools") + "<p><code>tokens.json</code> uses the W3C design-token format. Import it into Figma with Tokens Studio or a variables import plugin.</p>"),
        ("docs/browser-support", "Browser support", "Latest two versions of every major browser.",
         '<table class="tbl"><thead><tr><th>Browser</th><th>Support</th></tr></thead><tbody>' + "".join(f"<tr><td>{b}</td><td>Last 2 versions</td></tr>" for b in ["Chrome", "Edge", "Firefox", "Safari (macOS, iOS)", "Samsung Internet"]) + "</tbody></table>"),
        ("docs/extending", "Extend config", "Change brand, fonts and component style without touching component code.",
         h2("Override tokens") + code(":root {\n  --color-primary: #0E6B5C;\n  --btn-radius: 999px;\n  --card-shadow: none;\n}")
         + h2("Component tokens") + '<table class="tbl"><tbody>' + "".join(f"<tr><td><code>{t}</code></td><td>{d}</td></tr>" for t, d in [
             ("--btn-radius", "Button corner radius"), ("--btn-weight", "Button font weight"), ("--btn-case", "none or uppercase"),
             ("--control-height", "Height of buttons and inputs"), ("--control-radius", "Input corner radius"), ("--border-width", "Border width of controls"),
             ("--card-radius", "Card corner radius"), ("--card-shadow", "Card shadow"), ("--card-border", "Card border"), ("--badge-radius", "Badge radius")]) + "</tbody></table>"),
        ("docs/changelog", "Changelog", "What changed in each release.",
         '<ol class="PFX-timeline">' + "".join(f"<li><time>v{esc(v)}</time><h4>{esc(t)}</h4><p class='PFX-hint'>{esc(d)}</p></li>" for v, t, d in cfg["content"].get("timeline", [[cfg["version"], "First release", "Tokens, guidelines, components and patterns."]])) + "</ol>"),
    ]


def resource_pages(cfg):
    return [
        ("resources/faq", "Frequently asked questions", "Quick answers for designers and developers.",
         '<div class="PFX-accordion">' + "".join(f"<details><summary>{q}</summary><div class='PFX-accordion__body'>{a}</div></details>" for q, a in [
             ("Do I have to use every component?", "No. Use what you need, but follow the guidelines for what you use."),
             ("Can I change the colours?", "Yes. Change the brand tokens. Keep contrast at AA."),
             ("Does it work with React or Vue?", "Yes. The components are plain HTML and CSS classes."),
             ("How do I report a problem?", "Use the issue tracker linked in Resources.")]) + "</div>"),
        ("resources/roadmap", "Roadmap", "What we are working on next.",
         '<div class="grid3"><div class="tile"><span class="PFX-badge PFX-badge--success">Now</span><p>Dark mode tokens</p></div><div class="tile"><span class="PFX-badge PFX-badge--warning">Next</span><p>Data table component</p></div><div class="tile"><span class="PFX-badge PFX-badge--neutral">Later</span><p>Framework wrappers</p></div></div>'),
        ("resources/assets", "Assets and tools", "Files to download and tools to use.",
         '<ul class="list"><li><a class="PFX-link" href="tokens.css" download>tokens.css</a>: tokens and component styles</li><li><a class="PFX-link" href="tokens.json" download>tokens.json</a>: design tokens for Figma</li></ul>'),
        ("resources/accessibility-statement", "Accessibility statement template", "Copy, fill and publish on your site.",
         code(f"Accessibility statement for [service name]\n\n[Organization] is committed to making this service accessible.\nWe aim to meet WCAG 2.2 level AA.\n\nKnown issues:\n- [issue and planned fix date]\n\nContact us: [email / phone]\nLast reviewed: [date]")),
    ]


def home(cfg, comp_count):
    C = cfg["content"]
    pr = C.get("principles") or [["Consistent", "One way of doing things across every page."], ["Clear", "Every guideline has one purpose."],
                                 ["Mindful", "Designed for today, ready for tomorrow."], ["Compliant", "Flexible for each brand, unified as a whole."]]
    feats = C.get("features") or [["One system, any framework", "Plain HTML and CSS classes that work in any stack."],
                                  ["WCAG 2.2 AA", "Keyboard support, visible focus and contrast built in."],
                                  ["Powered by tokens", "One source of truth for colour, type, space and component style."],
                                  ["Arabic and RTL ready", "Logical properties and mirrored layouts out of the box."] if cfg["rtl"] else ["Responsive", "Works from 320px to large screens."],
                                  ["Ready-made screens", "App shell, list, dashboard, form and settings blocks."], ["Documented patterns", "Clear rules for names, dates, phones and more."]]
    tl = C.get("timeline") or [[cfg["version"], "First release", "Tokens, guidelines, components and patterns."]]
    entry = lambda r, t, d, cta: f'<a class="entry" href="#/{r}"><h3>{t}</h3><p>{d}</p><span>{cta} &rarr;</span></a>'
    return (f'<section class="page home" data-route="" hidden>'
            f'<div class="hero"><span class="PFX-badge PFX-badge--solid">Version {esc(cfg["version"])}</span><h1>{esc(cfg["name"])}</h1><p class="lead">{esc(cfg["tagline"])}</p>'
            f'<div class="cta"><a class="PFX-btn PFX-btn--lg" href="#/docs/installation">Documentation</a><a class="PFX-btn PFX-btn--lg PFX-btn--outline" href="#/guidelines/typography">Guidelines</a></div></div>'
            f'<h2>Get started</h2><div class="grid3">{entry("blocks/app-shell", "Blocks", "Ready-made app screens: shell, list, dashboard, forms, settings.", "Explore blocks")}'
            f'{entry("components/button", "Components", f"{comp_count} accessible building blocks, styled by your tokens.", "Browse components")}'
            f'{entry("patterns/address", "Patterns", "Rules and formats for consistent content.", "View patterns")}</div>'
            f'<h2>Features</h2><div class="grid3">' + "".join(f'<div class="tile"><b>{esc(a)}</b><p>{esc(b)}</p></div>' for a, b in feats) + '</div>'
            f'<h2>Principles</h2><div class="grid4">' + "".join(f'<div class="tile principle"><b>{esc(a)}</b><p>{esc(b)}</p></div>' for a, b in pr) + '</div>'
            f'<h2>Timeline</h2><ol class="PFX-timeline">' + "".join(f"<li><time>v{esc(v)}</time><h4>{esc(t)}</h4><p class='PFX-hint'>{esc(d)}</p></li>" for v, t, d in tl) + '</ol>'
            f'<div class="band"><h2>Always improving</h2><p>See the roadmap, report an issue, or suggest a change.</p><a class="PFX-btn PFX-btn--secondary" href="#/resources/roadmap">Roadmap</a></div></section>')


# ------------------------------------------------------------------ shell
SITE_CSS = r"""
*{box-sizing:border-box}html{scroll-padding-top:80px}
body{margin:0;font:400 1rem/1.6 var(--font-body);color:var(--text);background:var(--surface)}
h1,h2,h3,h4{font-family:var(--font-heading);line-height:1.2;color:var(--text)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.skip{position:absolute;inset-inline-start:-999px}.skip:focus{inset-inline-start:1rem;top:1rem;z-index:99;background:#fff;padding:.5rem 1rem}
.top{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:1.5rem;padding:.75rem 1.5rem;background:rgb(255 255 255/.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--border)}
.logo{display:flex;align-items:center;gap:.6rem;font:700 1.1rem var(--font-heading);color:var(--text);text-decoration:none}
.logo i{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,var(--color-primary),var(--color-secondary))}
.top nav{display:flex;gap:.25rem}.top nav a{padding:.5rem .75rem;border-radius:var(--radius-md);color:var(--text-muted);text-decoration:none;font-weight:500}
.top nav a:hover,.top nav a.on{color:var(--primary-800);background:var(--primary-50)}
.top .tools{margin-inline-start:auto;display:flex;gap:.5rem;align-items:center}
.top input{border:1px solid var(--border);border-radius:var(--radius-md);padding:.5rem .75rem;font:inherit;width:200px}
.layout{display:grid;grid-template-columns:260px 1fr;max-width:1400px;margin:auto}
.side{position:sticky;top:61px;height:calc(100vh - 61px);overflow:auto;padding:1.5rem 1rem;border-inline-end:1px solid var(--border)}
.side h5{margin:1.25rem .5rem .4rem;font-size:.75rem;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted)}
.side a{display:block;padding:.35rem .5rem;border-radius:var(--radius-sm);color:var(--text);text-decoration:none;font-size:.925rem}
.side a:hover{background:var(--surface-muted)}.side a.on{background:var(--primary-50);color:var(--primary-800);font-weight:600}
main{padding:2rem 3rem 5rem;min-width:0;max-width:1040px}
body.is-home .layout{grid-template-columns:1fr}body.is-home .side{display:none}body.is-home main{max-width:1200px;margin:auto}
.page h1:focus{outline:none}
.crumbs{font-size:.85rem;color:var(--text-muted);margin:0}
.page>h1{font-size:var(--text-4xl);margin:.25rem 0 .5rem}.lead{font-size:var(--text-xl);color:var(--text-muted);margin:0 0 2rem;max-width:62ch}
.page h2{font-size:var(--text-2xl);margin:2.5rem 0 1rem;padding-top:1rem;border-top:1px solid var(--border)}
.page h3{font-size:var(--text-lg);margin:1.5rem 0 .75rem}
.demo{padding:2rem;border:1px solid var(--border);border-radius:var(--radius-lg) var(--radius-lg) 0 0;background:var(--surface)}
.demo+.code{border-radius:0 0 var(--radius-lg) var(--radius-lg);margin-top:0;border-top:none}
.code{position:relative;margin:1rem 0;background:var(--neutral-950);color:var(--neutral-100);padding:1rem 1.25rem;border-radius:var(--radius-lg);overflow:auto;font:400 .8rem/1.6 var(--font-mono);max-height:320px}
.code .copy{position:absolute;top:.5rem;inset-inline-end:.5rem;background:var(--neutral-800);color:#fff;border:none;border-radius:6px;padding:.25rem .6rem;cursor:pointer;font-size:.75rem}
.tbl{width:100%;border-collapse:collapse}.tbl th,.tbl td{text-align:start;padding:.6rem .75rem;border-bottom:1px solid var(--border);vertical-align:middle}.tbl th{font-size:.8rem;color:var(--text-muted)}
.dd{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.dd>div{padding:1rem 1.25rem;border-radius:var(--radius-md);border-top:4px solid}.dd h4{margin:0 0 .5rem}
.do{background:var(--success-50);border-color:var(--success-600)!important}.dont{background:var(--error-50);border-color:var(--error-600)!important}
.dd ul,.list{margin:0;padding-inline-start:1.25rem}.list li{margin:.3rem 0}
.checks{list-style:none;padding:0;display:grid;gap:.5rem}.checks li::before{content:"✓ ";color:var(--success-600);font-weight:700}
.grid3,.grid4{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.grid4{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
.tile{padding:1.25rem;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--surface)}.tile p{margin:.4rem 0 0;color:var(--text-muted)}
.tile small{color:var(--text-muted)}.tile.big{min-height:130px;font-size:1.1rem;border:none}.tile.c{display:grid;place-items:center;min-height:90px;color:var(--primary-700)}
.principle{border-top:4px solid var(--color-secondary)}
.swatches{display:grid;grid-template-columns:repeat(11,1fr);gap:4px;margin-bottom:1rem}
.sw{padding:.6rem .4rem;border-radius:6px;font-size:.68rem;display:flex;flex-direction:column;gap:2px;min-height:90px;justify-content:flex-end}
@media(max-width:900px){.swatches{grid-template-columns:repeat(4,1fr)}}
.icongrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:.5rem;margin-bottom:1rem}.ic{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:1rem .5rem;border:1px solid var(--border);border-radius:var(--radius-md);color:var(--text)}.ic code{font-size:.7rem;color:var(--text-muted)}
.bar{display:inline-block;height:12px;background:var(--primary-400);border-radius:3px}
.gridcols{display:grid;grid-template-columns:repeat(12,1fr);gap:8px;margin-bottom:1rem}.gridcols span{height:60px;background:var(--primary-100);border-radius:4px}
.hero{padding:4rem 0 2rem;text-align:center}.hero h1{font-size:clamp(2.5rem,6vw,4.5rem);margin:1rem 0;background:linear-gradient(135deg,var(--primary-800),var(--color-primary) 60%,var(--secondary-600));-webkit-background-clip:text;color:transparent}
.hero .lead{margin:0 auto 2rem}.cta{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
.home>h2{text-align:center;font-size:var(--text-3xl);margin:4rem 0 1.5rem;border:none}
.entry{display:block;padding:2rem;border-radius:var(--card-radius);background:var(--primary-50);text-decoration:none;color:var(--text);border:1px solid var(--primary-100);transition:transform .15s}
.entry:hover{transform:translateY(-3px)}.entry h3{margin:0 0 .5rem;font-size:var(--text-2xl)}.entry p{color:var(--text-muted)}.entry span{color:var(--primary-700);font-weight:600}
.band{margin-top:4rem;padding:3rem;text-align:center;border-radius:var(--radius-xl);background:var(--primary-900);color:#fff}.band h2{color:#fff;margin:0 0 .5rem}
.tags{display:flex;gap:.5rem}
.foot{padding:2rem 1.5rem;border-top:1px solid var(--border);color:var(--text-muted);font-size:.875rem;text-align:center}
.menu-btn{display:none}
@media(max-width:900px){.layout{grid-template-columns:1fr}.side{display:none;position:static;height:auto}.side.open{display:block}main{padding:1.5rem}.top nav{display:none}.menu-btn{display:inline-flex}.top input{width:120px}.dd{grid-template-columns:1fr}}
"""

SITE_JS = r"""
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
if(window.lucide)lucide.createIcons();
function route(){const r=location.hash.replace(/^#\/?/,'');let hit=null;
 $$('.page').forEach(p=>{const on=p.dataset.route===r;p.hidden=!on;if(on)hit=p});
 if(!hit){$('.page[data-route=""]').hidden=false}
 document.body.classList.toggle('is-home',!hit||r==='');
 const area=r.split('/')[0];$$('.top nav a').forEach(a=>a.classList.toggle('on',a.dataset.area===area));
 $$('.side a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+r));
 $$('.side [data-area]').forEach(g=>g.hidden=g.dataset.area!==area);
 window.scrollTo(0,0);const h=(hit||$('.page[data-route=""]')).querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
addEventListener('hashchange',route);route();
$('#search').addEventListener('input',e=>{const q=e.target.value.toLowerCase();if(q){$$('.side [data-area]').forEach(g=>g.hidden=false)}else route();
 $$('.side a').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(q)?'':'none')});
$('.menu-btn').onclick=()=>$('.side').classList.toggle('open');
const dirBtn=$('#dir');if(dirBtn)dirBtn.onclick=()=>{const r=document.documentElement;const rtl=r.dir!=='rtl';r.dir=rtl?'rtl':'ltr';r.lang=rtl?'ar':'en';dirBtn.textContent=rtl?'English':'عربي'};
document.addEventListener('click',e=>{const t=e.target.closest('[data-open],[data-close],[data-toast],.copy');if(!t)return;
 if(t.dataset.open!==undefined)document.getElementById(t.dataset.open).showModal();
 if(t.dataset.close!==undefined)t.closest('dialog').close();
 if(t.dataset.toast){const el=document.createElement('div');el.className='PFX-toast PFX-toast--success';el.textContent=t.dataset.toast;$('#toasts').append(el);setTimeout(()=>el.remove(),5000)}
 if(t.classList.contains('copy')){navigator.clipboard?.writeText(t.nextElementSibling.textContent);t.textContent='Copied';setTimeout(()=>t.textContent='Copy',1200)}});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
$$('[data-tabs]').forEach(w=>{const tabs=$$('[role=tab]',w),panels=$$('[role=tabpanel]',w);
 const sel=i=>{tabs.forEach((t,j)=>{t.setAttribute('aria-selected',i===j);t.tabIndex=i===j?0:-1;panels[j].hidden=i!==j});tabs[i].focus()};
 tabs.forEach((t,i)=>{t.onclick=()=>sel(i);t.onkeydown=e=>{const rtl=document.documentElement.dir==='rtl';const n=e.key==='ArrowRight'?(rtl?-1:1):e.key==='ArrowLeft'?(rtl?1:-1):0;if(n)sel((i+n+tabs.length)%tabs.length)}})});
$$('[data-otp]').forEach(g=>{const ins=$$('input',g);ins.forEach((inp,i)=>{inp.oninput=()=>{if(inp.value&&ins[i+1])ins[i+1].focus()};
 inp.onkeydown=e=>{if(e.key==='Backspace'&&!inp.value&&ins[i-1])ins[i-1].focus()};
 inp.onpaste=e=>{const v=(e.clipboardData.getData('text')||'').replace(/\D/g,'');if(v.length>1){e.preventDefault();ins.forEach((x,j)=>x.value=v[j]||'');ins[Math.min(v.length,ins.length)-1].focus()}}})});
$$('[data-upload]').forEach(i=>i.onchange=()=>{i.parentElement.querySelector('[data-upload-list]').textContent=[...i.files].map(f=>f.name).join(', ')});
document.addEventListener('click',e=>{$$('details.PFX-dropdown[open],details.PFX-popover[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
"""


def main(cfg_path, out_dir):
    report = []
    cfg, _raw = load_config(cfg_path, report)
    base = pathlib.Path(cfg_path).parent
    pfx = cfg["class_prefix"].strip("-") or "ds"
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    report.insert(0, f"{cfg['name']} v{cfg['version']} - build {datetime.date.today()}")

    tokens_css, dtcg, scales, bases, st = build_tokens(cfg, report)

    # components: exclude / override / add
    cc = cfg["components"]
    comps = [c for c in copy.deepcopy(COMPONENTS) if c["slug"] not in set(cc.get("exclude", []))]
    for c in comps:
        c.update(cc.get("override", {}).get(c["slug"], {}))
    for a in cc.get("add", []):
        a.setdefault("anatomy", []); a.setdefault("do", []); a.setdefault("dont", []); a.setdefault("a11y", []); a.setdefault("classes", [])
        a["demos"] = [tuple(d) for d in a.get("demos", [])]
        comps.append(a)
    extra_css = ""
    if cfg.get("custom_css"):
        cp = (base / cfg["custom_css"]) if not pathlib.Path(cfg["custom_css"]).is_absolute() else pathlib.Path(cfg["custom_css"])
        extra_css = "\n/* ---------- custom_css ---------- */\n" + cp.read_text(encoding="utf-8")
        report.append(f"custom_css appended: {cp.name}")

    comp_css = COMPONENT_CSS
    if cfg.get("component_css_dir"):
        # use the project's own (edited) component CSS instead of the starter set
        d = base / cfg["component_css_dir"]
        files = sorted(p for p in d.glob("*.css") if p.name != "index.css")
        if files:
            comp_css = "\n".join(p.read_text(encoding="utf-8") for p in files)
            report.append(f"component CSS read from {d} ({len(files)} files)")
    full_css = tokens_css + "\n" + comp_css + extra_css
    sub = lambda s: (s.replace("PFX-", pfx + "-").replace("{SHORT}", esc(cfg["short_name"])).replace("{NAME}", esc(cfg["name"]))
                     .replace("{TAGLINE}", esc(cfg["tagline"])).replace("{ORG}", esc(cfg["organization"])).replace("{YEAR}", str(datetime.date.today().year)))

    areas = [("guidelines", "Guidelines", [("Foundations", guideline_pages(cfg, scales, bases, st))]),
             ("components", "Components", [(lbl, [component_page(c) for c in comps if c["group"] == g]) for g, lbl in GROUPS]
              + [("Custom", [component_page(c) for c in comps if c["group"] not in dict(GROUPS)])]),
             ("patterns", "Patterns", [("All patterns", pattern_pages(cfg))]),
             ("blocks", "Blocks", [("All blocks", block_pages())]),
             ("docs", "Docs", [("Getting started", docs_pages(cfg))]),
             ("resources", "Resources", [("Resources", resource_pages(cfg))])]

    pages_html, side, nav = [home(cfg, len(comps))], [], []
    for key, label, groups in areas:
        first = next((p for _, ps in groups for p in ps), None)
        nav.append(f'<a data-area="{key}" href="#/{first[0] if first else key}">{label}</a>')
        side.append(f'<div data-area="{key}" hidden>')
        for glabel, ps in groups:
            if not ps:
                continue
            side.append(f"<h5>{esc(glabel)}</h5>" + "".join(f'<a href="#/{r}">{esc(t) if "<" not in t else t}</a>' for r, t, _, _ in ps))
            pages_html += [page(r, t, lead, body, [label, glabel]) for r, t, lead, body in ps]
        side.append("</div>")

    f = cfg["fonts"]
    fams = {f["heading"], f["body"], f["mono"]} | ({f["body_fallback"]} if f.get("body_fallback") else set()) | ({f["arabic"]} if cfg["rtl"] and f.get("arabic") else set())
    gf = ""
    if f.get("load_google_fonts", True):
        q = "&".join(gf_family(n) for n in sorted(fams) if n)
        gf = f'<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?{q}&display=swap">'

    lucide_tag = (f'<script src="https://cdn.jsdelivr.net/npm/lucide@{cfg["icons"].get("version", "1.89.0")}/dist/umd/lucide.min.js"></script>'
                  if cfg["icons"].get("library", "lucide") == "lucide" else "")
    logo_html = f"<i></i>{esc(cfg['short_name'])}"
    if cfg.get("logo"):
        import base64, mimetypes
        lp = pathlib.Path(cfg["logo"]); lp = lp if lp.is_absolute() else base / lp
        if lp.exists():
            mime = mimetypes.guess_type(lp.name)[0] or "image/svg+xml"
            logo_html = f'<img src="data:{mime};base64,{base64.b64encode(lp.read_bytes()).decode()}" alt="{esc(cfg["name"])}" style="height:30px;width:auto">'
            report.append(f"logo embedded: {lp.name}")
    dir_btn = '<button class="' + pfx + '-btn ' + pfx + '-btn--ghost ' + pfx + '-btn--sm" id="dir" type="button">عربي</button>' if cfg["rtl"] else ""
    doc = f"""<!DOCTYPE html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(cfg['name'])}</title>{gf}
<style>{sub(full_css)}
{sub(SITE_CSS)}</style></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="top"><button class="menu-btn {pfx}-btn {pfx}-btn--ghost {pfx}-btn--sm" type="button" aria-label="Menu">&#9776;</button>
<a class="logo" href="#/">{logo_html}</a><nav aria-label="Primary">{''.join(nav)}</nav>
<div class="tools"><label class="sr-only" for="search">Search</label><input id="search" type="search" placeholder="Search docs">{dir_btn}</div></header>
<div class="layout"><aside class="side" aria-label="Section navigation">{''.join(side)}</aside>
<main id="main">{sub(''.join(pages_html))}</main></div>
<footer class="foot">{esc(cfg['name'])} v{esc(cfg['version'])} &middot; {esc(cfg['organization'])}</footer>
<div id="toasts" class="{pfx}-toast-region" role="status" aria-live="polite"></div>
{lucide_tag}
<script>{sub(SITE_JS)}</script></body></html>"""

    (out / "index.html").write_text(doc, encoding="utf-8")
    (out / "tokens.css").write_text(sub(full_css), encoding="utf-8")
    (out / "tokens.json").write_text(json.dumps(dtcg, indent=2), encoding="utf-8")
    (out / "figma-variables.json").write_text(json.dumps(cfg["_figma"], indent=2), encoding="utf-8")
    report.append(f"components: {len(comps)} | pages: {len(pages_html)} | style preset: {cfg['style'].get('preset', 'soft')}")
    (out / "report.txt").write_text("\n".join(report), encoding="utf-8")
    print("\n".join(report))


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
