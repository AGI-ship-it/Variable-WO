"""Figma-ready export of the design system.

Writes figma-variables.json: everything a Figma build needs, in Figma's own terms:
  collections  -> Figma variable collections (Primitives, Semantic, Spacing, Radius, Typography, Components)
                  variables: {name, type: COLOR|FLOAT|STRING, value | alias, scopes}
  textStyles   -> Figma text styles (Display, Heading 1-4, Body, Small, Caption, Label, Code)
  effectStyles -> shadows sm / md / lg
  components   -> build order + variant axes + the variables each one binds to
  icons        -> Lucide icon names used by the system (SVGs come from export-icons.mjs)
Read by Claude with the Figma connector (see references/figma-output.md).
"""
from colors import STEPS, SYSTEM

SEMANTIC = [
    ("color/primary", "primary", "BASE"), ("color/on-primary", None, "ON_PRIMARY"),
    ("color/secondary", "secondary", "BASE"), ("color/on-secondary", None, "ON_SECONDARY"),
    ("color/surface", None, "#FFFFFF"), ("color/surface-muted", "neutral", 50),
    ("color/text", "neutral", 950), ("color/text-muted", "neutral", 700),
    ("color/border", "neutral", 200), ("color/border-strong", "neutral", 400),
    ("color/link", "primary", 700), ("color/focus", "primary", 400),
    ("color/success", "success", 600), ("color/success-bg", "success", 50),
    ("color/warning", "warning", 600), ("color/warning-bg", "warning", 50),
    ("color/error", "error", 600), ("color/error-bg", "error", 50),
    ("color/info", "info", 600), ("color/info-bg", "info", 50),
] + [
    (f"system/{t}", "neutral", v) if isinstance(v, int) else (f"system/{t}", None, "#FFFFFF") if v == "surface" else
    (f"system/{t}", "neutral", 50) if v in ("canvas", "muted") else (f"system/{t}", "primary", "BASE")
    for _g, items in SYSTEM for t, v, _u in items if v != "overlay"
]

COMPONENTS = [
    # name, variant axes, bound variables  (build in this order)
    ("Icon", {"size": ["16", "20", "24", "32"]}, ["icon/size", "icon/stroke"]),
    ("Button", {"variant": ["primary", "secondary", "outline", "ghost", "neutral", "danger"], "size": ["sm", "md", "lg"],
                "state": ["default", "hover", "focus", "disabled", "loading"], "icon": ["none", "leading", "trailing", "only"]},
     ["color/primary", "color/on-primary", "button/radius", "control/height", "button/padding-x"]),
    ("Badge", {"tone": ["primary", "secondary", "success", "warning", "error", "neutral", "solid"]}, ["badge/radius"]),
    ("Input", {"state": ["default", "hover", "focus", "error", "disabled"], "prefix": ["none", "text"]},
     ["control/height", "control/radius", "color/border-strong", "color/focus"]),
    ("Select", {"state": ["default", "focus", "disabled"]}, ["control/height", "control/radius"]),
    ("Textarea", {"state": ["default", "focus", "error"]}, ["control/radius"]),
    ("Checkbox", {"checked": ["false", "true"], "state": ["default", "disabled"]}, ["color/primary"]),
    ("Radio", {"checked": ["false", "true"], "state": ["default", "disabled"]}, ["color/primary"]),
    ("Toggle", {"on": ["false", "true"]}, ["color/primary"]),
    ("Form field", {"state": ["default", "error"], "hint": ["false", "true"]}, ["color/text", "color/error"]),
    ("Avatar", {"size": ["sm", "md", "lg"], "shape": ["circle", "square"]}, []),
    ("Callout", {"tone": ["info", "success", "warning", "error"]}, ["color/info-bg", "color/success-bg"]),
    ("Card", {"variant": ["default", "filled", "media"]}, ["card/radius", "card/padding"]),
    ("Tabs", {"style": ["underline", "pills"]}, ["color/primary"]),
    ("Breadcrumbs", {}, ["color/link"]),
    ("Pagination", {}, ["color/primary"]),
    ("Progress", {"type": ["bar", "steps"]}, ["color/primary"]),
    ("Tooltip", {}, []), ("Toast", {"tone": ["default", "success"]}, []),
    ("Modal", {}, ["radius/lg"]), ("Drawer", {}, []), ("Dropdown", {}, []), ("Accordion", {"open": ["false", "true"]}, []),
    ("App bar", {}, ["color/surface", "color/border"]), ("Side navigation", {"state": ["expanded", "collapsed"]}, ["color/surface-muted"]),
    ("Data table", {"density": ["default", "compact"]}, ["color/border"]), ("Empty state", {}, []), ("Stat card", {}, []),
]

TEXT_STYLES = [  # name, family slot, size rem, weight, line-height
    ("Display", "heading", 3.0, 700, 1.1), ("Heading/H1", "heading", 2.25, 700, 1.2), ("Heading/H2", "heading", 1.5, 700, 1.25),
    ("Heading/H3", "heading", 1.25, 600, 1.3), ("Heading/H4", "heading", 1.125, 600, 1.35),
    ("Body/Large", "body", 1.125, 400, 1.6), ("Body/Default", "body", 1.0, 400, 1.6), ("Body/Small", "body", 0.875, 400, 1.5),
    ("Label", "body", 0.875, 600, 1.4), ("Caption", "body", 0.75, 400, 1.4), ("Code", "mono", 0.875, 400, 1.6),
]

ICONS = ["house", "layout-dashboard", "menu", "chevron-left", "chevron-right", "chevron-down", "arrow-left", "arrow-right",
         "external-link", "ellipsis", "plus", "pencil", "trash-2", "copy", "download", "upload", "share-2", "refresh-cw", "filter",
         "search", "send", "log-out", "info", "circle-check", "triangle-alert", "circle-x", "circle-help", "clock", "lock",
         "shield-check", "user", "users", "mail", "phone", "calendar", "file-text", "folder", "image", "credit-card", "map-pin",
         "globe", "bell", "settings", "chart-column", "message-square", "bookmark", "x", "check", "inbox", "list"]


def _px(v):
    s = str(v).strip()
    if s.endswith("px"):
        return float(s[:-2])
    if s.endswith("rem"):
        return float(s[:-3]) * 16
    try:
        return float(s)
    except ValueError:
        return None


def figma_export(cfg, scales, bases, st, rad, type_scale, spacing, dn):
    f, c = cfg["fonts"], cfg["colors"]
    prim = []
    for role, sc in scales.items():
        for s in STEPS:
            prim.append({"name": f"{role}/{s}", "type": "COLOR", "value": sc[s], "scopes": ["ALL_FILLS", "STROKE_COLOR", "EFFECT_COLOR"]})
    MIRROR = {50: 950, 100: 900, 200: 800, 300: 700, 400: 600, 500: 500, 600: 400, 700: 300, 800: 200, 900: 100, 950: 50}
    DARK_FIXED = {"color/surface": "Primitives/neutral/950", "color/surface-muted": "Primitives/neutral/900",
                  "system/bg-surface": "Primitives/neutral/950", "system/text-inverse": "Primitives/neutral/950", "system/icon-inverse": "Primitives/neutral/950",
                  "system/bg-canvas": "Primitives/neutral/950", "system/bg-subtle": "Primitives/neutral/900"}
    sem = []
    for name, role, step in SEMANTIC:
        if step == "BASE":
            hx = c[role]
            match = next((s for s in STEPS if scales[role][s].upper() == hx.upper()), bases.get(role))
            sem.append({"name": name, "type": "COLOR", "alias": f"Primitives/{role}/{match}"})
        elif step in ("ON_PRIMARY", "ON_SECONDARY"):
            from colors import on_color
            sem.append({"name": name, "type": "COLOR", "value": on_color(c["primary" if step == "ON_PRIMARY" else "secondary"])})
        elif isinstance(step, str):
            sem.append({"name": name, "type": "COLOR", "value": step})
        else:
            sem.append({"name": name, "type": "COLOR", "alias": f"Primitives/{role}/{step}"})
    for v in sem:  # Dark mode: mirrored step, or fixed surfaces
        if v["name"] in DARK_FIXED:
            v["dark"] = {"alias": DARK_FIXED[v["name"]]}
        elif "alias" in v:
            col, role_, stp = v["alias"].split("/")
            v["dark"] = {"alias": f"{col}/{role_}/{MIRROR[int(stp)]}"} if v["name"] not in ("color/primary", "color/secondary") else {"alias": v["alias"]}
        else:
            v["dark"] = {"value": v["value"]}
    # chart palette (literal light/dark values, same as the --chart-* CSS tokens)
    import re as _re
    from build import chart_tokens
    lt = dict(_re.findall(r"--(chart-[\w-]+):([^;]+);", chart_tokens(scales)))
    dk = dict(_re.findall(r"--(chart-[\w-]+):([^;]+);", chart_tokens(scales, dark=True)))
    for k, val in lt.items():
        sem.append({"name": "chart/" + k[6:], "type": "COLOR", "value": val, "dark": {"value": dk[k]}})
    spc = [{"name": f"space/{n}", "type": "FLOAT", "value": n * 4, "scopes": ["GAP", "WIDTH_HEIGHT"]} for n in spacing]
    spc += [{"name": f"space/{k}", "type": "FLOAT", "value": _px(v) or 0, "scopes": ["GAP", "WIDTH_HEIGHT"]}
            for k, v in (cfg.get("spacing_px") or {}).items()]
    rads = [{"name": f"radius/{k}", "type": "FLOAT", "value": v, "scopes": ["CORNER_RADIUS"]} for k, v in zip(["sm", "md", "lg", "xl"], rad)]
    rads.append({"name": "radius/full", "type": "FLOAT", "value": 999, "scopes": ["CORNER_RADIUS"]})
    typo = [{"name": f"font/{k}", "type": "STRING", "value": v, "scopes": ["FONT_FAMILY"]}
            for k, v in f.items() if k not in ("load_google_fonts",) and v]
    typo += [{"name": f"size/{n}", "type": "FLOAT", "value": v * 16, "scopes": ["FONT_SIZE"]} for n, v in type_scale]

    def comp_radius(v):
        v = str(v)
        if v.startswith("var(--radius-"):
            return {"alias": "Radius/radius/" + v[len("var(--radius-"):-1]}
        return {"value": 999 if v == "999px" else (_px(v) or 0)}

    comps = [
        {"name": "button/radius", "type": "FLOAT", **comp_radius(st["btn_radius"])},
        {"name": "button/padding-x", "type": "FLOAT", "value": _px(dn["bx"])},
        {"name": "button/padding-y", "type": "FLOAT", "value": _px(dn["by"])},
        {"name": "button/font-weight", "type": "FLOAT", "value": float(st["btn_weight"])},
        {"name": "control/height", "type": "FLOAT", "value": float(dn["h"])},
        {"name": "control/radius", "type": "FLOAT", **comp_radius(st["control_radius"])},
        {"name": "control/border-width", "type": "FLOAT", "value": _px(st["border_width"])},
        {"name": "card/radius", "type": "FLOAT", **comp_radius(st["card_radius"])},
        {"name": "card/padding", "type": "FLOAT", "value": _px(dn["cp"])},
        {"name": "badge/radius", "type": "FLOAT", **comp_radius(st["badge_radius"])},
        {"name": "icon/size", "type": "FLOAT", "value": float(cfg["icons"].get("size", 20))},
        {"name": "icon/stroke", "type": "FLOAT", "value": float(cfg["icons"].get("stroke_width", 2))},
    ]
    text_styles = [{"name": n, "fontFamily": f.get(slot) or f["body"], "fontWeight": w, "fontSize": round(sz * 16), "lineHeightPercent": round(lh * 100)}
                   for n, slot, sz, w, lh in TEXT_STYLES]
    effects = [{"name": "Shadow/sm", "shadows": [{"y": 1, "blur": 2, "color": "#1018280F"}, {"y": 1, "blur": 3, "color": "#10182814"}]},
               {"name": "Shadow/md", "shadows": [{"y": 4, "blur": 8, "spread": -2, "color": "#10182814"}, {"y": 2, "blur": 4, "spread": -2, "color": "#1018280D"}]},
               {"name": "Shadow/lg", "shadows": [{"y": 12, "blur": 24, "spread": -4, "color": "#1018281F"}, {"y": 4, "blur": 8, "spread": -4, "color": "#1018280F"}]}]
    return {
        "system": {"name": cfg["name"], "version": cfg["version"], "prefix": cfg["class_prefix"], "rtl": cfg["rtl"],
                   "style_preset": cfg["style"].get("preset", "soft"), "logo": cfg.get("logo")},
        "collections": [
            {"name": "Primitives", "modes": ["Value"], "variables": prim},
            {"name": "Semantic", "modes": ["Light", "Dark"], "variables": sem,
             "note": "value/alias = Light mode; dark = Dark mode"},
            {"name": "Spacing", "modes": ["Value"], "variables": spc},
            {"name": "Radius", "modes": ["Value"], "variables": rads},
            {"name": "Typography", "modes": ["Value"], "variables": typo},
            {"name": "Components", "modes": ["Value"], "variables": comps},
        ],
        "textStyles": text_styles,
        "effectStyles": effects,
        "components": [{"name": n, "variants": v, "binds": b} for n, v, b in COMPONENTS],
        "icons": {"library": "lucide", "size": cfg["icons"].get("size", 20), "stroke": cfg["icons"].get("stroke_width", 2), "names": ICONS},
        "pages": ["Cover", "Foundations", "Icons", "Components", "Patterns", "Blocks"],
    }
