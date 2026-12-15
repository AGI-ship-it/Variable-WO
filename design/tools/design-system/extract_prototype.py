#!/usr/bin/env python3
"""Extract candidate foundations from a code prototype.

Usage:
  python3 extract_prototype.py PROTOTYPE_DIR [--out candidates.json]

Scans .css .scss .less .html .jsx .tsx .js .ts .vue .svelte files (skips node_modules,
dist, build, .git). Collects colours (hex, rgb, hsl), font families, border radii,
counts how often each is used, merges near-duplicate colours (OKLab distance),
and proposes roles: primary, secondary, neutral, success, warning, error, info.

Writes candidates.json:
  { "proposal": {config keys…}, "colors": [...], "fonts": [...], "radii": [...], "notes": [...] }
The proposal is a STARTING POINT. Show it to the user and get approval before building.
"""
import json, math, re, sys, pathlib, collections
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from colors import hex_to_rgb, rgb_to_hex, rgb_to_oklch  # noqa: E402

EXT = {".css", ".scss", ".sass", ".less", ".html", ".htm", ".jsx", ".tsx", ".js", ".ts", ".vue", ".svelte"}
SKIP = {"node_modules", "dist", "build", ".git", ".next", "storybook-static", "coverage", "vendor"}
HEX = re.compile(r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")
RGB = re.compile(r"rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})")
HSL = re.compile(r"hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%")
FONT = re.compile(r"font-family\s*:\s*([^;}{\n]+)|fontFamily\s*:\s*['\"]([^'\"]+)['\"]")
RADIUS = re.compile(r"border-radius\s*:\s*([\d.]+)(px|rem)|borderRadius\s*:\s*['\"]?([\d.]+)(px|rem)?")
GENERIC = {"sans-serif", "serif", "monospace", "system-ui", "-apple-system", "blinkmacsystemfont", "inherit", "initial",
           "segoe ui", "roboto", "helvetica", "helvetica neue", "arial", "ui-monospace", "ui-sans-serif", "var", "emoji"}


def hsl_to_hex(h, s, l):
    s, l = s / 100, l / 100
    c = (1 - abs(2 * l - 1)) * s
    x = c * (1 - abs((h / 60) % 2 - 1))
    m = l - c / 2
    r, g, b = [(c, x, 0), (x, c, 0), (0, c, x), (0, x, c), (x, 0, c), (c, 0, x)][int(h // 60) % 6]
    return rgb_to_hex((r + m, g + m, b + m))


def norm_hex(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return "#" + h[:6].upper()


def lab(hx):
    L, C, H = rgb_to_oklch(hex_to_rgb(hx))
    return L, C * math.cos(math.radians(H)), C * math.sin(math.radians(H))


def dist(a, b):
    return math.dist(lab(a), lab(b))


def _generated_dirs(root):
    """Folders made by this skill (they hold design-system.config.json): never scan them."""
    return [p.parent.resolve() for p in pathlib.Path(root).rglob("design-system.config.json") if "node_modules" not in p.parts]


def _skip(p, gen):
    rp = p.resolve()
    return any(s in p.parts for s in SKIP) or any(g == rp or g in rp.parents for g in gen)


def scan(root):
    colors, fonts, radii, files, pill = collections.Counter(), collections.Counter(), collections.Counter(), 0, 0
    gen = _generated_dirs(root)
    for p in pathlib.Path(root).rglob("*"):
        if not p.is_file() or p.suffix.lower() not in EXT or _skip(p, gen):
            continue
        try:
            t = p.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        files += 1
        for m in HEX.finditer(t):
            colors[norm_hex(m.group(0))] += 1
        for m in RGB.finditer(t):
            colors[rgb_to_hex(tuple(int(x) / 255 for x in m.groups()))] += 1
        for m in HSL.finditer(t):
            colors[hsl_to_hex(*(float(x) for x in m.groups()))] += 1
        for m in FONT.finditer(t):
            first = (m.group(1) or m.group(2) or "").split(",")[0].strip().strip("'\"")
            if first and first.lower() not in GENERIC and not first.startswith("var("):
                fonts[first] += 1
        for m in RADIUS.finditer(t):
            v, u = (m.group(1), m.group(2)) if m.group(1) else (m.group(3), m.group(4))
            px = float(v) * (16 if u == "rem" else 1)
            if px >= 100:
                radii["pill"] += 1
            elif px > 0:
                radii[round(px)] += 1
        pill += len(re.findall(r"border-radius\s*:\s*50%|rounded-full", t))
    radii["pill"] += pill
    if not radii["pill"]:
        del radii["pill"]
    return colors, fonts, radii, files


def cluster(colors, threshold=0.035):
    """Merge near-duplicates; the most used colour in a group represents it."""
    groups = []
    for hx, n in colors.most_common():
        for g in groups:
            if dist(hx, g["hex"]) < threshold:
                g["count"] += n
                g["merged"].append(hx)
                break
        else:
            groups.append({"hex": hx, "count": n, "merged": [hx]})
    return groups


def propose(groups, fonts, radii, logo_cols=()):
    notes = []
    chroma = lambda hx: rgb_to_oklch(hex_to_rgb(hx))[1]
    hue = lambda hx: rgb_to_oklch(hex_to_rgb(hx))[2]
    light = lambda hx: rgb_to_oklch(hex_to_rgb(hx))[0]
    usable = [g for g in groups if 0.15 < light(g["hex"]) < 0.95]
    brand = sorted([g for g in usable if chroma(g["hex"]) > 0.06], key=lambda g: -g["count"])
    greys = sorted([g for g in groups if chroma(g["hex"]) <= 0.03], key=lambda g: -g["count"])

    def near_hue(target, lo=0.08, tol=18):
        c = [g for g in brand if chroma(g["hex"]) > lo and 0.42 < light(g["hex"]) < 0.8
             and min(abs(hue(g["hex"]) - target), 360 - abs(hue(g["hex"]) - target)) < tol]
        return c[0]["hex"] if c else None

    # Logo colours win the brand roles: first two chromatic logo colours with distinct hues.
    lbrand = []
    for h in logo_cols:
        if chroma(h) > 0.06 and 0.15 < light(h) < 0.95 and all(min(abs(hue(h) - hue(x)), 360 - abs(hue(h) - hue(x))) > 30 for x in lbrand):
            lbrand.append(h)
    lbrand = sorted(lbrand, key=lambda h: -sum(g["count"] for g in groups if dist(g["hex"], h) < 0.035))[:2]
    status = {"error": near_hue(27), "warning": near_hue(70), "success": near_hue(145)}
    for k, v in list(status.items()):  # a status colour that is really a logo colour: find another
        if v and any(dist(v, h) < 0.035 for h in lbrand):
            alt = [g["hex"] for g in brand if g["hex"] != v and not any(dist(g["hex"], h) < 0.035 for h in lbrand)
                   and min(abs(hue(g["hex"]) - hue(v)), 360 - abs(hue(g["hex"]) - hue(v))) < 22]
            status[k] = alt[0] if alt else None
    taken = set(v for v in status.values() if v)
    brand_free = [g for g in brand if g["hex"] not in taken]
    out = {"colors": {}}
    if lbrand:
        out["colors"]["primary"] = lbrand[0]
        notes.append(f"Primary {lbrand[0]} taken from the logo.")
        if len(lbrand) > 1:
            out["colors"]["secondary"] = lbrand[1]
            notes.append(f"Secondary {lbrand[1]} taken from the logo.")
        brand_free = [g for g in brand_free if not any(dist(g["hex"], h) < 0.035 for h in lbrand)]
    if "primary" in out["colors"]:
        pass
    elif brand_free:
        out["colors"]["primary"] = brand_free[0]["hex"]
    else:
        notes.append("No clear brand colour found. Ask the user for the primary colour.")
    base_hex = out["colors"].get("primary")
    sec = [] if "secondary" in out["colors"] else [g for g in brand_free[(0 if lbrand else 1):] if base_hex and min(abs(hue(g["hex"]) - hue(base_hex)), 360 - abs(hue(g["hex"]) - hue(base_hex))) > 30]
    if "secondary" in out["colors"]:
        pass
    elif sec:
        out["colors"]["secondary"] = sec[0]["hex"]
        for k, v in status.items():
            if v and min(abs(hue(v) - hue(sec[0]["hex"])), 360 - abs(hue(v) - hue(sec[0]["hex"]))) < 22:
                notes.append(f"Secondary {sec[0]['hex']} looks like the {k} colour {v}. Confirm which is the brand accent.")
    else:
        notes.append("No distinct secondary colour found. Ask the user, or reuse a tint of primary.")
    for k, v in status.items():
        if v:
            out["colors"][k] = v
    logo_set = {h.upper() for h in logo_cols}
    mids = [g for g in greys if 0.3 < light(g["hex"]) < 0.75 and g["hex"].upper() not in logo_set]
    if mids:
        mid = sorted(mids, key=lambda g: abs(light(g["hex"]) - 0.5))[0]["hex"]
        if chroma(mid) > 0.008:
            out["colors"]["neutral"] = mid
            notes.append(f"Greys are tinted ({mid}); using it as the neutral base.")
    if len(greys) > 6:
        notes.append(f"{len(greys)} different greys found; they will collapse into one 11-step neutral scale.")

    f = [n for n, _ in fonts.most_common()]
    if f:
        out["fonts"] = {"body": f[0], "heading": f[1] if len(f) > 1 else f[0]}
        if len(f) > 1:
            notes.append(f"Two fonts found: body {f[0]} (most used), heading {f[1]}. Confirm which is which.")
        mono = [n for n in f if re.search(r"mono|code|courier", n, re.I)]
        if mono:
            out["fonts"]["mono"] = mono[0]
    else:
        notes.append("No custom fonts found. Using the default: Geist (headings and paragraphs), Geist Mono (code).")
    nums = collections.Counter({k: v for k, v in radii.items() if k != "pill"})
    if nums:
        common = nums.most_common(1)[0][0]
        out["shape"] = {"radius": "none" if common == 0 else "sm" if common <= 5 else "md" if common <= 9 else "lg" if common <= 14 else "xl"}
    if radii.get("pill") or any(r >= 20 for r in nums):
        notes.append("Fully rounded or 20px+ radii found (often tags or avatars). If buttons are rounded too, use the pill preset.")
    return out, notes


from logo_finder import find as find_logo, svg_colors  # noqa: E402


def logo_colors(c):
    from colors import hex_to_rgb  # noqa: F401
    return [norm_hex(h) for h in svg_colors(c)]


def main(root, out_path):
    colors, fonts, radii, files = scan(root)
    logos = find_logo(root)
    logo_note = None
    if logos:
        lc = logo_colors(logos[0])
        for h in set(lc):  # chromatic logo colours are strong brand signals (once per colour)
            if rgb_to_oklch(hex_to_rgb(h))[1] > 0.06:
                colors[h] += 25
        logo_note = f"Logo found: {logos[0]['reason']}" + (f" (colours {', '.join(sorted(h for h in set(lc) if rgb_to_oklch(hex_to_rgb(h))[1] > 0.06)[:4])} weighted as brand)" if any(rgb_to_oklch(hex_to_rgb(h))[1] > 0.06 for h in lc) else "")
    if not files:
        sys.exit(f"No source files found in {root}")
    groups = cluster(colors)
    proposal, notes = propose(groups, fonts, radii, logo_colors(logos[0]) if logos else ())
    if logos:
        best = logos[0]
        if best["svg"]:
            lp = pathlib.Path(out_path).with_name("logo.svg")
            lp.write_text(best["svg"], encoding="utf-8")
            proposal["logo"] = str(lp.resolve())
        else:
            proposal["logo"] = best["path"]
        if "icon only" in best["reason"]:
            notes.append("Only an app icon was found, not a full logo. Ask the user for the logo file.")
        notes.insert(0, logo_note)
    else:
        notes.insert(0, "No logo found. Ask the user for one (SVG preferred), or leave it out.")
    from shell_finder import find_shell, fill_icons
    sh = find_shell(root)
    if sh.get("found"):
        fill_icons(sh["nav"])
        proposal["app_shell"] = sh
        notes.append(f"App shell found in {', '.join(sh['sources'])}: {sh['layout']}, nav = {', '.join(i['label'] for i in sh['nav'])}.")
    else:
        notes.append("No app shell found: the default shell will be used.")
    notes.insert(0, f"Scanned {files} files: {sum(colors.values())} colour uses, {len(colors)} distinct colours -> {len(groups)} after merging near-duplicates.")
    res = {"proposal": proposal,
           "colors": [{"hex": g["hex"], "uses": g["count"], "merged": g["merged"]} for g in groups[:40]],
           "fonts": [{"family": n, "uses": c} for n, c in fonts.most_common(10)],
           "radii": [{"px": r, "uses": c} for r, c in radii.most_common(10)],
           "logos": [{"reason": l["reason"], "path": l["path"]} for l in logos[:5]],
           "notes": notes}
    pathlib.Path(out_path).write_text(json.dumps(res, indent=2), encoding="utf-8")
    print("\n".join(notes))
    print(json.dumps(proposal, indent=2))
    print("Top colours:", ", ".join(f"{g['hex']}x{g['count']}" for g in groups[:12]))


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if not a:
        sys.exit(__doc__)
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "candidates.json"
    main(a[0], out)
