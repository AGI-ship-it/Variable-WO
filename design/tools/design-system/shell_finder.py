#!/usr/bin/env python3
"""Extract the application shell from a prototype: header, side navigation and layout.

Usage:  python3 shell_finder.py PROTOTYPE_DIR [--out shell.json]

Finds:
  product     name shown in the header (brand text, <title>, package.json name)
  nav         side/top navigation items: label + Lucide icon name (from lucide-react / data-lucide / item arrays)
  header      search? notifications? help? user avatar? language switch?
  layout      "sidebar" or "topnav", sidebar width and header height (CSS / Tailwind), sources
Works on HTML, JSX/TSX, Vue and Svelte. Skips node_modules, build output and folders made by this skill.
"""
import json, re, sys, pathlib
from logo_finder import SKIP, generated_dirs, skipped

CODE = {".html", ".htm", ".jsx", ".tsx", ".js", ".ts", ".vue", ".svelte", ".astro"}
STYLE = {".css", ".scss", ".less"}
SHELL_FILE = re.compile(r"(layout|shell|sidebar|side-?nav|navbar|nav-?bar|navigation|header|top-?bar|app-?bar|menu|drawer|aside)", re.I)
TW = {"48": 192, "52": 208, "56": 224, "60": 240, "64": 256, "72": 288, "80": 320, "12": 48, "14": 56, "16": 64, "20": 80}
GENERIC_LABELS = {"", "home page", "logo", "menu", "toggle", "close", "open", "skip to content", "skip to main content"}


def kebab(pascal):
    s = re.sub(r"Icon$", "", pascal)
    return re.sub(r"(?<!^)(?=[A-Z0-9])", "-", s).lower()


def clean(text):
    t = re.sub(r"<[^>]+>", " ", text)
    t = re.sub(r"\{[^{}]*\}", " ", t)
    t = re.sub(r"&[a-z]+;", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def lucide_imports(t):
    m = re.findall(r"import\s*\{([^}]+)\}\s*from\s*[\"']lucide-react[\"']", t)
    names = set()
    for block in m:
        for part in block.split(","):
            nm = part.strip().split(" as ")[-1].strip()
            if nm:
                names.add(nm)
    return names


def items_from_arrays(t, icons):
    """const nav = [{ label: 'Dashboard', icon: LayoutDashboard, href: '/' }, …]"""
    out = []
    for m in re.finditer(r"\{[^{}]*?(?:label|title|name|text)\s*:\s*[\"'`]([^\"'`]{1,40})[\"'`][^{}]*?\}", t):
        obj = m.group(0)
        if not re.search(r"(href|to|path|url|route|icon)\s*:", obj):
            continue
        ic = re.search(r"icon\s*:\s*<?\s*([A-Z]\w+)|icon\s*:\s*[\"']([\w-]+)[\"']", obj)
        icon = (kebab(ic.group(1)) if ic.group(1) else ic.group(2)) if ic else None
        out.append({"label": m.group(1).strip(), "icon": icon})
    return out


def items_from_markup(block, icons):
    out = []
    for m in re.finditer(r"<(a|Link|NavLink|RouterLink|router-link|button|li)\b[^>]*>(.*?)</\1>", block, re.S):
        inner = m.group(2)
        if re.search(r"<(a|Link|NavLink|RouterLink|router-link)\b", inner):
            continue  # an <li> wrapping a link: the link itself is counted
        label = clean(inner)
        if not label or label.lower() in GENERIC_LABELS or len(label) > 40:
            al = re.search(r"aria-label=[\"']([^\"']+)", m.group(0))
            label = al.group(1) if al else label
        if not label or label.lower() in GENERIC_LABELS or len(label) > 40:
            continue
        ic = re.search(r"data-lucide=[\"']([\w-]+)", inner) or re.search(r"<([A-Z]\w+)\b[^>]*/>", inner)
        icon = None
        if ic:
            icon = ic.group(1) if "data-lucide" in ic.group(0) else (kebab(ic.group(1)) if ic.group(1) in icons or ic.group(1).endswith("Icon") else None)
        out.append({"label": label, "icon": icon})
    return out


def find_shell(root):
    root = pathlib.Path(root).resolve()
    gen = generated_dirs(root)
    files = [p for p in root.rglob("*") if p.is_file() and not skipped(p, root, gen) and p.suffix.lower() in CODE | STYLE]
    shell = {"product": None, "nav": [], "header": {"search": False, "notifications": False, "help": False, "avatar": False, "language": False},
             "layout": None, "sidebar_width": None, "header_height": None, "sources": [],
             "avatar_src": None, "avatar_initials": None}
    nav_scored = []
    for p in sorted(files, key=lambda p: (0 if SHELL_FILE.search(p.stem) else 1, len(p.parts))):
        rel = str(p.relative_to(root))
        t = p.read_text(encoding="utf-8", errors="ignore")
        if p.suffix.lower() in STYLE:
            for sel, body in re.findall(r"([^{}]*(?:sidebar|side-nav|sidenav|aside|drawer)[^{}]*)\{([^}]*)\}", t, re.I):
                w = re.search(r"(?<![-\w])width\s*:\s*(\d+)px", body)
                if w and not shell["sidebar_width"]:
                    shell["sidebar_width"] = int(w.group(1))
            for sel, body in re.findall(r"([^{}]*(?:header|topbar|top-bar|app-bar|appbar|navbar)[^{}]*)\{([^}]*)\}", t, re.I):
                h = re.search(r"(?<![-\w])height\s*:\s*(\d+)px", body)
                if h and not shell["header_height"]:
                    shell["header_height"] = int(h.group(1))
            continue
        for am in re.finditer(r"<aside\b[^>]*(?:class|className)=[\"'][^\"']*\bw-(\d+)\b", t):
            if am.group(1) in TW and not shell["sidebar_width"]:
                shell["sidebar_width"] = TW[am.group(1)]
        icons = lucide_imports(t)
        is_shell_file = bool(SHELL_FILE.search(p.stem))
        # sidebar / nav blocks
        for blk in re.finditer(r"<(aside|nav)\b([^>]*)>(.*?)</\1>", t, re.S | re.I):
            tag, attrs, inner = blk.group(1).lower(), blk.group(2), blk.group(3)
            items = items_from_markup(inner, icons)
            if len(items) >= 2:
                side = tag == "aside" or bool(re.search(r"(side|drawer|rail|vertical|flex-col|w-(48|52|56|60|64|72|80))", attrs, re.I))
                nav_scored.append((0 if side else 1, -len(items), items, rel, "sidebar" if side else "topnav"))
                cls = re.search(r"w-(\d+)", attrs)
                if side and cls and cls.group(1) in TW and not shell["sidebar_width"]:
                    shell["sidebar_width"] = TW[cls.group(1)]
        arr = items_from_arrays(t, icons)
        if len(arr) >= 2 and (is_shell_file or re.search(r"(nav|menu|links|routes|items)\w*\s*=\s*\[", t, re.I)):
            nav_scored.append((0 if is_shell_file else 2, -len(arr), arr, rel, "sidebar" if re.search(r"<aside|sidebar|side-?nav|drawer", t, re.I) else "topnav"))
        # header features
        hdr = re.search(r"<header\b([^>]*)>(.*?)</header>", t, re.S | re.I)
        scope = hdr.group(2) if hdr else (t if is_shell_file else "")
        if scope:
            if hdr:
                hh = re.search(r"\bh-(\d+)\b", hdr.group(1))
                if hh and hh.group(1) in TW and not shell["header_height"]:
                    shell["header_height"] = TW[hh.group(1)]
            low = scope.lower()
            shell["header"]["search"] |= bool(re.search(r"type=[\"']search|placeholder=[\"'][^\"']*search|<search|\bsearch\b.*icon|data-lucide=[\"']search|<Search\b", scope, re.I))
            shell["header"]["notifications"] |= bool(re.search(r"bell|notification", low))
            shell["header"]["help"] |= bool(re.search(r"circle-help|help-circle|<HelpCircle|<CircleHelp|aria-label=[\"']help", scope, re.I))
            shell["header"]["avatar"] |= bool(re.search(r"avatar|profile|account|<UserCircle|user-circle|<User\b|initials", low, re.I))
            if not shell["avatar_src"]:
                im = re.search(r"<img\b[^>]*(?:class|className|alt)=[\"'][^\"']*(?:avatar|profile|user|account)[^\"']*[\"'][^>]*>", scope, re.I)
                sm = re.search(r"\bsrc=[\"']([^\"'{}]+)[\"']", im.group(0)) if im else None
                if sm and not sm.group(1).startswith(("http:", "https:", "data:")):
                    for base in (p.parent, root, root / "public"):
                        f = (base / sm.group(1).lstrip("/")).resolve()
                        if f.is_file():
                            shell["avatar_src"] = str(f)
                            break
            if not shell["avatar_initials"]:
                am = re.search(r"(?:class|className)=[\"'][^\"']*avatar[^\"']*[\"'][^>]*>\s*([A-Z]{1,3})\s*<", scope)
                if am:
                    shell["avatar_initials"] = am.group(1)
            shell["header"]["language"] |= bool(re.search(r"عربي|lang(uage)?-?(switch|toggle|select)|>\s*(EN|AR)\s*<", scope, re.I))
            if not shell["product"]:
                bm = re.search(r"<(?:a|div|span|h1|strong|Link)\b[^>]*(?:class|className)=[\"'][^\"']*(?:brand|logo|product|app-?name|site-?title)[^\"']*[\"'][^>]*>(.*?)</", scope, re.S | re.I)
                name = clean(bm.group(1)) if bm else ""
                if 1 < len(name) <= 40:
                    shell["product"] = name
        if not shell["product"] and p.suffix.lower() in {".html", ".htm"}:
            tm = re.search(r"<title>([^<]{2,60})</title>", t)
            if tm:
                shell["product"] = tm.group(1).split("|")[0].split("–")[0].split(" - ")[0].strip()
    if nav_scored:
        nav_scored.sort(key=lambda x: (x[0], x[1]))
        _, _, items, src, layout = nav_scored[0]
        seen, nav = set(), []
        for it in items:
            if it["label"].lower() not in seen:
                seen.add(it["label"].lower())
                nav.append(it)
        shell["nav"], shell["layout"] = nav[:12], layout
        shell["sources"].append(src)
    if not shell["product"]:
        pkg = root / "package.json"
        if pkg.exists():
            try:
                nm = json.loads(pkg.read_text(encoding="utf-8")).get("name", "")
                shell["product"] = nm.split("/")[-1].replace("-", " ").title() or None
            except ValueError:
                pass
    shell["found"] = bool(shell["nav"])
    return shell


DEFAULT_ICONS = {"dashboard": "layout-dashboard", "home": "house", "overview": "layout-dashboard", "requests": "inbox", "inbox": "inbox",
                 "tasks": "list-checks", "reports": "chart-column", "analytics": "chart-column", "settings": "settings", "users": "users",
                 "customers": "users", "team": "users", "messages": "message-square", "calendar": "calendar", "documents": "file-text",
                 "files": "folder", "orders": "shopping-cart", "products": "package", "payments": "credit-card", "billing": "credit-card",
                 "help": "circle-help", "support": "life-buoy", "notifications": "bell", "profile": "user", "account": "user", "calls": "phone",
                 "contacts": "contact", "campaigns": "megaphone", "projects": "folder-kanban", "invoices": "receipt"}


def fill_icons(nav):
    for it in nav:
        if not it.get("icon"):
            it["icon"] = DEFAULT_ICONS.get(it["label"].lower().split()[0], "circle")
    return nav


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if not a:
        sys.exit(__doc__)
    s = find_shell(a[0])
    fill_icons(s["nav"])
    txt = json.dumps(s, indent=2, ensure_ascii=False)
    if "--out" in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index("--out") + 1]).write_text(txt, encoding="utf-8")
    print(txt)
