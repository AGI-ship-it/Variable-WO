#!/usr/bin/env python3
"""Import a design-tokens JSON file and map it onto the builder config.

Supported formats (auto-detected, can be mixed):
  - W3C DTCG            {"color": {"primary": {"500": {"$type": "color", "$value": "#0E6B5C"}}}}
  - Tokens Studio       {"global": {"primary": {"500": {"type": "color", "value": "#0E6B5C"}}}}  (sets are merged)
  - Style Dictionary    {"color": {"primary": {"500": {"value": "#0E6B5C"}}}}
  - Figma variables export (name/value pairs, nested or "a/b/c" names)
  - Plain               {"primary": "#0E6B5C", "font-heading": "Poppins"}
Aliases like "{color.primary.500}" are resolved.

What gets mapped:
  colours  primary/brand, secondary/accent, neutral/gray/grey/slate, success/positive,
           warning/caution, error/danger/negative, info/informative
           - a full scale (50..950 keys) is used as-is; missing steps are generated
           - a single value becomes the base colour and the scale is generated
           - any other colour group (e.g. "gold") becomes an extra scale: --gold-500 …
  fonts    heading/display/title, body/text/base, mono/code, arabic
  radius   sm/md/lg/xl (number or px)
  spacing  numeric steps -> overrides --space-N
  other    every other token becomes a CSS variable (--path-to-token), so nothing is lost

Usage:
  python3 import_tokens.py tokens.json            # print what was mapped
Config:
  { "tokens_file": "tokens.json" }                # explicit config keys still win
"""
import json, re, sys

ROLE_ALIASES = {
    "primary": ["primary", "brand", "main"],
    "secondary": ["secondary", "accent"],
    "neutral": ["neutral", "gray", "grey", "slate", "base-gray", "greyscale", "grayscale"],
    "success": ["success", "positive", "green-status"],
    "warning": ["warning", "caution", "attention"],
    "error": ["error", "danger", "negative", "critical"],
    "info": ["info", "informative", "information"],
}
FONT_ALIASES = {"heading": ["heading", "headings", "display", "title"], "body": ["body", "text", "base", "sans", "paragraph"],
                "mono": ["mono", "code", "monospace"], "arabic": ["arabic", "ar", "rtl"]}
STEP_RE = re.compile(r"^(50|[1-9]00|950)$")
HEX_RE = re.compile(r"^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")
META_KEYS = {"$themes", "$metadata", "$extensions", "$description"}


def _is_token(node):
    return isinstance(node, dict) and ("$value" in node or ("value" in node and not isinstance(node["value"], dict)))


def flatten(node, path=(), out=None, inherited_type=None):
    """-> {('color','primary','500'): (value, type)}"""
    out = {} if out is None else out
    if isinstance(node, list):  # Figma-style list of {name, value}
        for item in node:
            if isinstance(item, dict) and "name" in item and ("value" in item or "resolvedValue" in item):
                parts = tuple(p for p in re.split(r"[/.]", item["name"]) if p)
                v = item.get("resolvedValue", item.get("value"))
                if isinstance(v, dict) and len(v) == 1:  # values by mode -> first mode
                    v = next(iter(v.values()))
                out[path + parts] = (v, item.get("type"))
        return out
    if not isinstance(node, dict):
        out[path] = (node, inherited_type)
        return out
    if _is_token(node):
        out[path] = (node.get("$value", node.get("value")), node.get("$type", node.get("type", inherited_type)))
        return out
    t = node.get("$type", inherited_type)
    for k, v in node.items():
        if k in META_KEYS or k.startswith("$"):
            continue
        flatten(v, path + (str(k),), out, t)
    return out


def resolve(flat):
    """Resolve {a.b.c} aliases (several levels)."""
    by_dot = {".".join(k).lower(): v for k, v in flat.items()}
    ref = re.compile(r"\{([^}]+)\}")

    def res(val, depth=0):
        if not isinstance(val, str) or depth > 10:
            return val
        m = ref.fullmatch(val.strip())
        if m:
            hit = by_dot.get(m.group(1).lower())
            return res(hit[0], depth + 1) if hit else val
        return ref.sub(lambda mm: str(res(by_dot.get(mm.group(1).lower(), (mm.group(0),))[0], depth + 1)), val)

    return {k: (res(v), t) for k, (v, t) in flat.items()}


def strip_set(flat):
    """Tokens Studio sets: drop a leading set name like 'global' / 'core' if it wraps everything."""
    firsts = {k[0] for k in flat if k}
    if len(firsts) <= 3 and all(f.lower() not in sum(ROLE_ALIASES.values(), []) + ["color", "colors", "font", "fontfamily", "radius", "spacing"] for f in firsts):
        return {k[1:]: v for k, v in flat.items() if len(k) > 1}
    return flat


def to_hex(v):
    if isinstance(v, dict):  # DTCG 2025 colour object
        if "hex" in v:
            return v["hex"]
        if "components" in v and len(v["components"]) >= 3:
            return "#" + "".join(f"{round(float(c) * 255):02X}" for c in v["components"][:3])
        if all(k in v for k in "rgb"):
            mx = 1 if max(v["r"], v["g"], v["b"]) <= 1 else 255
            return "#" + "".join(f"{round(float(v[c]) / mx * 255):02X}" for c in "rgb")
    if isinstance(v, str):
        s = v.strip()
        if HEX_RE.match(s):
            s = s[:7] if len(s) == 9 else s
            return "#" + ("".join(c * 2 for c in s[1:]) if len(s) == 4 else s[1:]).upper()
        m = re.match(r"rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)", s)
        if m:
            return "#" + "".join(f"{int(x):02X}" for x in m.groups())
    return None


def px(v):
    if isinstance(v, (int, float)):
        return float(v)
    if isinstance(v, dict) and "value" in v:
        return float(v["value"]) * (16 if v.get("unit") == "rem" else 1)
    if isinstance(v, str):
        m = re.match(r"^\s*([\d.]+)\s*(px|rem)?\s*$", v)
        if m:
            return float(m.group(1)) * (16 if m.group(2) == "rem" else 1)
    return None


def role_of(name):
    n = name.lower()
    for role, names in ROLE_ALIASES.items():
        if n in names:
            return role
    return None


def import_tokens(data):
    flat = resolve(strip_set(flatten(data)))
    cfg = {"colors": {}, "color_scales": {}, "fonts": {}, "extra_tokens": {}}
    report, used = [], set()

    # ---- colours
    groups = {}
    for path, (v, t) in flat.items():
        hx = to_hex(v)
        if not hx or (t and t not in ("color", "colour")):
            continue
        parts = [p for p in path if p.lower() not in ("color", "colors", "colour", "colours", "palette", "base", "core", "primitive", "primitives")]
        if not parts:
            continue
        if STEP_RE.match(parts[-1]) and len(parts) >= 2:
            groups.setdefault(parts[-2], {})[parts[-1]] = hx
        else:
            groups.setdefault("-".join(parts), {})["base"] = hx
        used.add(path)
    for name, steps in groups.items():
        role = role_of(name) or role_of(name.split("-")[0])
        key = role or re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
        scale = {k: v for k, v in steps.items() if k != "base"}
        base = steps.get("base") or scale.get("600") or scale.get("500") or (scale[sorted(scale, key=int)[len(scale) // 2]] if scale else None)
        if role and role not in cfg["colors"] and base:
            cfg["colors"][role] = base
        if scale:
            cfg["color_scales"][key] = scale
        elif not role and base:
            cfg["color_scales"][key] = {"500": base}
        report.append(f"colour  {name:<16} -> {key}" + (f" ({len(scale)} steps)" if scale else f" base {base}"))

    # ---- fonts
    for path, (v, t) in flat.items():
        low = [p.lower() for p in path]
        is_font = (t in ("fontFamily", "fontFamilies")) or any(p in ("fontfamily", "fontfamilies", "font-family", "family", "font") for p in low)
        if not is_font or not isinstance(v, (str, list)):
            continue
        fam = v[0] if isinstance(v, list) else v.split(",")[0]
        fam = fam.strip().strip("'\"")
        for slot, names in FONT_ALIASES.items():
            if any(n in low for n in names) and slot not in cfg["fonts"]:
                cfg["fonts"][slot] = fam
                report.append(f"font    {'.'.join(path):<16} -> {slot}: {fam}")
                used.add(path)
                break
    if "body" in cfg["fonts"] and "heading" not in cfg["fonts"]:
        cfg["fonts"]["heading"] = cfg["fonts"]["body"]

    # ---- radius + spacing
    radius, spacing = {}, {}
    for path, (v, t) in flat.items():
        low = [p.lower() for p in path]
        if any(p in ("radius", "radii", "borderradius", "border-radius", "corner", "rounded") for p in low):
            n = px(v)
            if n is not None and low[-1] in ("sm", "md", "lg", "xl", "small", "medium", "large", "xlarge"):
                radius[{"small": "sm", "medium": "md", "large": "lg", "xlarge": "xl"}.get(low[-1], low[-1])] = n
                used.add(path)
        if any(p in ("spacing", "space", "spacer", "size") for p in low) and re.match(r"^\d+(\.\d+)?$", low[-1]):
            n = px(v)
            if n is not None:
                spacing[low[-1]] = n
                used.add(path)
    if radius:
        cfg["radius_px"] = radius
        report.append(f"radius  {radius}")
    if spacing:
        cfg["spacing_px"] = spacing
        report.append(f"spacing {len(spacing)} steps")

    # ---- everything else -> CSS variables
    for path, (v, t) in flat.items():
        if path in used or isinstance(v, (dict, list)) or v is None:
            continue
        name = re.sub(r"[^a-z0-9-]+", "-", "-".join(path).lower()).strip("-")
        cfg["extra_tokens"][name] = str(v)
    if cfg["extra_tokens"]:
        report.append(f"other   {len(cfg['extra_tokens'])} tokens kept as CSS variables")

    for k in [k for k, v in cfg.items() if not v]:
        del cfg[k]
    return cfg, report


def load_file(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    c, r = import_tokens(load_file(sys.argv[1]))
    print("\n".join(r))
    print(json.dumps({k: v for k, v in c.items() if k != "extra_tokens"}, indent=2))
