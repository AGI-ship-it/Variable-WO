"""Builds design/index.html: the whole design system as one page that opens with a double-click.

The standard one-page builder only knows its own components, so this adds the app components,
the project stylesheets, and embeds the brand images and the Dirham font."""
import base64
import pathlib
import re
import sys

sys.dont_write_bytecode = True
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "tools/design-system"), str(ROOT / "tools/vwo")]
import build_artifact as BA  # noqa: E402
import mails  # noqa: E402
import scope  # noqa: E402
import visuals  # noqa: E402
from components_c import COMPONENTS as APP  # noqa: E402

MIME = {".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2"}


def uri(path):
    return f"data:{MIME[path.suffix]};base64," + base64.b64encode(path.read_bytes()).decode()


def styles():
    """Project stylesheets in the order Storybook loads them, custom.css last."""
    folder = ROOT / "src/styles/components"
    names = re.findall(r"@import '\./([^']+)'", (folder / "index.css").read_text(encoding="utf-8"))
    css = "\n".join((folder / n).read_text(encoding="utf-8") for n in names) + "\n" + (ROOT / "src/styles/custom.css").read_text(encoding="utf-8")
    return re.sub(r"url\('\.\./brand/([^']+)'\)", lambda m: f"url('{uri(ROOT / 'src/brand' / m.group(1))}')", css)


def main():
    out = ROOT / "index.html"
    visuals.apply()
    scope.apply()
    for c in APP:
        BA.COMPONENTS.append(dict(c, demos=[tuple(d) for d in c["demos"]]))
        BA.PAGES.append(dict(slug=c["slug"], title=c["name"], maturity=c["maturity"], summary=c["summary"], when=c["when"], anatomy=c["anatomy"], args=[],
                             template=None, states=[], variants=[c["slug"]], do=c["do"], dont=c["dont"], a11y=c["a11y"], keys=[], tokens=c["tokens"],
                             related=[], classes=c["classes"]))
    groups = BA.portal.COMPONENT_GROUPS
    if not any(g == "Work orders" for g, _ in groups):
        groups.append(("Work orders", [c["slug"] for c in APP]))
    # The project copy of the builder has no assets folder, so use the project's own avatar
    original = BA.data_uri
    BA.data_uri = lambda p: original(p if p.is_file() else ROOT / "src/brand/avatar.svg")
    BA.COMPONENT_CSS = BA.COMPONENT_CSS + "\n" + styles()
    sys.argv = ["build_artifact.py", str(ROOT / "design-system.config.json"), str(out)]
    BA.main()

    page = out.read_text(encoding="utf-8")
    page = re.sub(r"Every account, sign-in, password and notification email,[^<]*", lambda m: mails.INTRO + " Files with merge tags are in src/emails/.", page)
    # App components have fixed examples, so they get no playground tab
    for c in APP:
        start = page.index(f'id="v-c-{c["slug"]}"')
        end = page.index('<section class="view"', start) if '<section class="view"' in page[start:] else len(page)
        part = page[start:end]
        part = re.sub(r'<button role="tab" type="button" data-tab="playground"[^>]*>Playground</button>', "", part)
        part = re.sub(r'<button type="button" class="mlink" data-jump="playground">.*?</button>', "", part, flags=re.S)
        part = re.sub(r'<div class="tp" data-panel="playground" hidden>.*?(?=<div class="tp" data-panel="variants")', "", part, flags=re.S)
        page = page[:start] + part + page[end:]
    # Each image is stored once and filled in by script, so repeated pictures do not bloat the file
    used = sorted(set(re.findall(r'src="\./brand/([\w.-]+)"', page)))
    page = re.sub(r'src="\./brand/([\w.-]+)"', r'data-brand="\1"', page)
    store = ",".join(f"'{n}':'{uri(ROOT / 'src/brand' / n)}'" for n in used)
    page = page.replace("</body>", "<script>(function(){var B={" + store + "};document.querySelectorAll('[data-brand]').forEach(function(i){i.src=B[i.dataset.brand]})})();</script>\n</body>")
    out.write_text(scope.theme.one_page(page), encoding="utf-8")
    print(f"index.html: {len(page) // 1024} KB, {len(APP)} app components, {len(used)} images")


if __name__ == "__main__":
    main()
