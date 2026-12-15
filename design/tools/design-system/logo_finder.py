#!/usr/bin/env python3
"""Find the product logo in a prototype (code repo or exported site).

Usage:  python3 logo_finder.py PROTOTYPE_DIR [--save OUT.svg]

Looks for, best first:
  1. Logo components: Logo.tsx / BrandMark.vue / const Logo = () => <svg…>   (JSX converted to SVG)
  2. The first <img>/<svg> inside <header>, <nav> or an element with class/id brand|logo|navbar-brand
  3. Imports such as  import logo from './assets/acme.svg'
  4. Inline <svg> whose id/class/aria-label/title says logo
  5. Image files named logo|brand|wordmark|logomark|emblem, or named after the project
  6. CSS background-image url(...logo...)
  7. Fallback: apple-touch-icon / manifest icon / favicon.svg (marked "icon only")
Skips node_modules, build output, icon folders and folders made by this skill.
"""
import json, re, sys, pathlib
import xml.etree.ElementTree as ET

CODE = {".html", ".htm", ".jsx", ".tsx", ".js", ".ts", ".vue", ".svelte", ".astro", ".mdx"}
STYLE = {".css", ".scss", ".sass", ".less"}
IMG = {".svg", ".png", ".webp", ".jpg", ".jpeg"}
SKIP = {"node_modules", "dist", "build", ".git", ".next", ".nuxt", "out", "storybook-static", "coverage", "vendor", ".storybook"}
ICON_DIRS = {"icons", "icon", "flags", "emoji", "emojis", "illustrations"}
LOGO = re.compile(r"(?<![a-z])(logo|logotype|logomark|brand|brandmark|wordmark|emblem|navbar-brand|site-?title)(?![a-z])", re.I)
SVG_CAMEL_OK = {"viewBox", "preserveAspectRatio", "gradientUnits", "gradientTransform", "patternUnits", "patternTransform",
                "clipPathUnits", "maskUnits", "maskContentUnits", "stdDeviation", "textLength", "lengthAdjust", "baseFrequency",
                "numOctaves", "pathLength", "spreadMethod", "startOffset", "markerWidth", "markerHeight", "refX", "refY"}


def generated_dirs(root):
    return [p.parent.resolve() for p in root.rglob("design-system.config.json") if "node_modules" not in p.parts]


def skipped(p, root, gen):
    parts = p.relative_to(root).parts
    if any(s in parts for s in SKIP):
        return True
    rp = p.resolve()
    return any(g == rp or g in rp.parents for g in gen)


def jsx_to_svg(src):
    """Turn a JSX <svg>…</svg> into plain SVG. Returns None if it does not parse."""
    s = re.sub(r"\{/\*.*?\*/\}", "", src, flags=re.S)
    s = re.sub(r"\s\{\.\.\.[^}]*\}", "", s)                                   # {...props}
    s = re.sub(r'(\s[\w:-]+)=\{\s*(-?\d+(?:\.\d+)?)\s*\}', r'\1="\2"', s)     # attr={24}
    s = re.sub(r'(\s[\w:-]+)=\{\s*["\'`]([^"\'`]*)["\'`]\s*\}', r'\1="\2"', s)  # attr={"#fff"}
    s = re.sub(r'\s[\w:-]+=\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', "", s)            # attr={expr} or style={{…}}
    s = re.sub(r">\s*\{[^{}<>]*\}\s*<", "><", s)                               # {children}
    s = s.replace(" className=", " class=").replace(" xlinkHref=", " xlink:href=")

    def kebab(m):
        name = m.group(2)
        return m.group(1) + (name if name in SVG_CAMEL_OK else re.sub(r"([A-Z])", lambda c: "-" + c.group(1).lower(), name)) + "="
    s = re.sub(r"(\s)([a-z]+[A-Z][A-Za-z]*)=", kebab, s)
    if "xmlns=" not in s[:300]:
        s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
    if "xlink:" in s and "xmlns:xlink" not in s[:400]:
        s = s.replace("<svg", '<svg xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
    try:
        ET.fromstring(s)
    except ET.ParseError:
        return None
    return s


def plain_svg_ok(s):
    try:
        ET.fromstring(s if "xmlns=" in s[:300] else s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1))
        return True
    except ET.ParseError:
        return False


def resolve_ref(ref, here, root):
    ref = ref.split("?")[0].split("#")[0]
    if ref.startswith(("http:", "https:", "data:", "//")):
        return None
    for base in ([here.parent, root, root / "public", root / "static", root / "src"] if not ref.startswith("/") else [root / "public", root / "static", root]):
        f = (base / ref.lstrip("/")).resolve() if ref.startswith("/") else (base / ref).resolve()
        if f.exists() and f.is_file() and f.suffix.lower() in IMG:
            return f
    alias = re.sub(r"^[@~]/", "", ref)
    hits = [p for p in root.rglob(pathlib.Path(alias).name) if "node_modules" not in p.parts]
    return hits[0] if hits else None


def find(root):
    root = pathlib.Path(root).resolve()
    gen = generated_dirs(root)
    proj_names = {root.name.lower()}
    pkg = root / "package.json"
    if pkg.exists():
        try:
            proj_names.add(str(json.loads(pkg.read_text(encoding="utf-8")).get("name", "")).split("/")[-1].lower())
        except ValueError:
            pass
    cands = []

    def add(score, reason, path=None, svg=None):
        cands.append({"score": score, "reason": reason, "path": str(path) if path else None, "svg": svg})

    files = [p for p in root.rglob("*") if p.is_file() and not skipped(p, root, gen)]
    for p in files:
        suf = p.suffix.lower()
        rel = p.relative_to(root)
        if suf in CODE:
            t = p.read_text(encoding="utf-8", errors="ignore")
            jsxish = suf in {".jsx", ".tsx", ".js", ".ts", ".mdx", ".astro"}
            # 1. logo components
            if LOGO.search(p.stem) or re.search(r"(function|const|class)\s+\w*(Logo|BrandMark|Wordmark)\w*", t):
                m = re.search(r"<svg\b.*?</svg>", t, re.S)
                if m:
                    svg = jsx_to_svg(m.group(0)) if jsxish or suf in {".vue", ".svelte"} else (m.group(0) if plain_svg_ok(m.group(0)) else None)
                    if svg:
                        add(1, f"logo component {rel}", svg=svg)
            # 2. header / nav / brand container
            for blk in re.finditer(r"<(header|nav)\b[^>]*>(.*?)</\1>|<(a|div|span|Link)\b[^>]*(?:class|className|id)=[\"'][^\"']*(?:brand|logo)[^\"']*[\"'][^>]*>(.*?)</\3>", t, re.S | re.I):
                inner = blk.group(2) or blk.group(4) or ""
                im = re.search(r"<(?:img|Image)\b[^>]*\bsrc=\{?[\"'`]?([^\"'`}\s>]+)", inner)
                sv = re.search(r"<svg\b.*?</svg>", inner, re.S)
                first = min([x for x in (im, sv) if x], key=lambda x: x.start(), default=None)
                if first is im and im:
                    ref = im.group(1)
                    f = resolve_ref(ref, p, root) if not re.match(r"^[A-Za-z_]\w*$", ref) else None
                    if not f:  # src={logo} -> follow the import
                        imp = re.search(r"import\s+" + re.escape(ref) + r"\s+from\s+[\"']([^\"']+)[\"']", t)
                        f = resolve_ref(imp.group(1), p, root) if imp else None
                    if f:
                        add(2, f"first image in header/brand area of {rel}", path=f)
                elif first is sv and sv:
                    svg = jsx_to_svg(sv.group(0)) if jsxish else (sv.group(0) if plain_svg_ok(sv.group(0)) else None)
                    if svg and len(svg) > 200:
                        add(2, f"first SVG in header/brand area of {rel}", svg=svg)
            # 3. imports named like a logo
            for m in re.finditer(r"import\s+(\w+)\s+from\s+[\"']([^\"']+\.(?:svg|png|webp|jpe?g))[\"']", t):
                if LOGO.search(m.group(1)) or LOGO.search(m.group(2)):
                    f = resolve_ref(m.group(2), p, root)
                    if f:
                        add(3, f"import {m.group(1)} in {rel}", path=f)
            # 4. inline svg marked logo
            for m in re.finditer(r"<svg\b[^>]*>.*?</svg>", t, re.S):
                head = m.group(0)[:400]
                if LOGO.search(head):
                    svg = jsx_to_svg(m.group(0)) if jsxish else (m.group(0) if plain_svg_ok(m.group(0)) else None)
                    if svg:
                        add(4, f"inline SVG marked logo in {rel}", svg=svg)
            # 7. favicon / touch icon (fallback)
            for m in re.finditer(r"<link[^>]+rel=[\"'](?:apple-touch-icon|icon|mask-icon)[\"'][^>]*>", t):
                h = re.search(r"href=[\"']([^\"']+)", m.group(0))
                f = resolve_ref(h.group(1), p, root) if h else None
                if f:
                    add(9, f"app icon linked in {rel} (icon only)", path=f)
        elif suf in STYLE:
            t = p.read_text(encoding="utf-8", errors="ignore")
            for m in re.finditer(r"url\([\"']?([^\"')]+)", t):
                if LOGO.search(m.group(1)):
                    f = resolve_ref(m.group(1), p, root)
                    if f:
                        add(6, f"CSS background in {rel}", path=f)
        elif suf in IMG:
            if any(d in ICON_DIRS for d in (x.lower() for x in rel.parts[:-1])) and not LOGO.search(p.stem):
                continue
            stem = p.stem.lower()
            if "favicon" in stem or "apple-touch" in stem:
                add(9, f"icon file {rel} (icon only)", path=p)
            elif LOGO.search(stem):
                add(5, f"file named {rel}", path=p)
            elif stem in proj_names and suf == ".svg":
                add(5, f"file named after the project {rel}", path=p)
    # rank: score, then SVG before raster, then shallow paths
    def key(c):
        is_svg = 0 if (c["svg"] or (c["path"] or "").endswith(".svg")) else 1
        depth = len(pathlib.Path(c["path"]).relative_to(root).parts) if c["path"] else 0
        return (c["score"], is_svg, depth)
    seen, out = set(), []
    for c in sorted(cands, key=key):
        k = c["path"] or c["svg"][:300]
        if k in seen:
            continue
        seen.add(k)
        out.append(c)
    return out


def save_best(cands, dest_dir, stem="logo"):
    """Write the best candidate into dest_dir; returns (path, candidate) or (None, None)."""
    if not cands:
        return None, None
    c = cands[0]
    dest_dir = pathlib.Path(dest_dir)
    dest_dir.mkdir(parents=True, exist_ok=True)
    if c["svg"]:
        out = dest_dir / f"{stem}.svg"
        out.write_text(c["svg"], encoding="utf-8")
    else:
        src = pathlib.Path(c["path"])
        out = dest_dir / f"{stem}{src.suffix.lower()}"
        if src.resolve() != out.resolve():
            out.write_bytes(src.read_bytes())
    return out, c


def svg_colors(c):
    t = c.get("svg") or ""
    if not t and c.get("path", "") and c["path"].endswith(".svg"):
        t = pathlib.Path(c["path"]).read_text(encoding="utf-8", errors="ignore")
    return re.findall(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", t)


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if not a:
        sys.exit(__doc__)
    res = find(a[0])
    for c in res[:6]:
        print(f"[{c['score']}] {c['reason']}" + (f"  -> {c['path']}" if c["path"] else "  (inline SVG)"))
    if not res:
        print("No logo found.")
    if "--save" in sys.argv and res:
        out = pathlib.Path(sys.argv[sys.argv.index("--save") + 1])
        p, c = save_best(res, out.parent, out.stem)
        print("saved:", p)
