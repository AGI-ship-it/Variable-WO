"""Project artwork for the Welcome and Design principles pages. Replaces the builder's drawn banners.
To change one, replace the file in src/brand/ and run `npm run rebuild`.

Run directly, this builds the Storybook files with the artwork in place."""
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "design-system"))
import portal  # noqa: E402


def img(name, alt, w, h):
    return (f'<img src="./brand/{name}" alt="{alt}" width="{w}" height="{h}" '
            'style="display:block;width:100%;max-width:100%;height:auto;margin:0 0 1.5rem;border-radius:16px">')


def apply():
    portal.hero_svg = lambda *a, **k: img("welcome-hero.jpg", "Orbit Design System: components, tokens and patterns", 2117, 743)
    portal.PR.hero_html = lambda scales, items, *a, **k: img(
        "principles-hero.jpg", "Design principles: " + ", ".join(i["name"] for i in items) + " in orbit around the design system", 1884, 835)


if __name__ == "__main__":
    import build_storybook
    import scope
    apply()
    scope.apply()
    build_storybook.main(sys.argv[1], sys.argv[2])
