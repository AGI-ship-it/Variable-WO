"""Getting started > Design principles.

Original wording for enterprise applications (Arabic + English). Override in the config:
  "content": { "design_principles": { "lead": "...", "intro": "...",
      "items": [ { "name": "Purpose", "icon": "target", "tagline": "...", "summary": "...",
                   "guidelines": [["Lead sentence.", "More detail."], ...] }, ... ] } }
Icons are Lucide names. Used by the Storybook page (portal) and the one-page HTML (build_artifact).
"""
from html import escape as esc

LEAD = "The ideas behind every token, component and pattern in this system."
INTRO = ("Good product design starts with the people who use it: the work they need to finish, what slows them down, "
         "and what makes them trust a tool. These principles turn that understanding into choices. They are not a checklist. "
         "Use them to weigh options when goals pull in different directions, to settle debates, and to judge when a screen is ready.")

ITEMS = [
    dict(name="Purpose", icon="target", tagline="Solve the real job.",
         summary="Start from the task people came to do. Every screen should move that task forward.",
         guidelines=[("Know the job before the screen.", "Talk to the people who will use it. Write down the task, what starts it and what “done” looks like before you draw anything."),
                     ("Lead with what matters most.", "Put the main action and the key data first. Secondary features can live one click away."),
                     ("Judge by outcomes.", "A design is good when people finish faster and make fewer mistakes, not when it looks good in a review.")]),
    dict(name="Control", icon="hand", tagline="People decide. The product supports.",
         summary="Give people room to act, show them what is happening, and make steps easy to reverse.",
         guidelines=[("Never trap people.", "Every flow has a clear way back, a way to cancel and a way to keep progress. Guided steps can always be skipped."),
                     ("Show what the system is doing.", "Loading, saving, syncing and failures are always visible, in plain words, close to where they happen."),
                     ("Prefer undo to “Are you sure?”.", "Let people reverse an action instead of stopping them with a dialog. Confirm only what cannot be undone.")]),
    dict(name="Trust", icon="shield-check", tagline="Be honest. Keep people safe.",
         summary="People hand over their data and their work. Protect both, and be open about what the product does.",
         guidelines=[("Explain before you ask.", "When you need a permission or personal data, say why in one sentence, at the moment you ask."),
                     ("Collect only what the task needs.", "Mask sensitive values, respect roles and access rights, and plan for misuse before it happens."),
                     ("Label automation and AI.", "Mark generated content, show its sources, and let people review it before anything is sent or saved.")]),
    dict(name="Consistency", icon="layers", tagline="One way to do one thing.",
         summary="Reuse what people already know: from the real world, from other tools, and from the rest of this product.",
         guidelines=[("Use the component, not a copy.", "Same task, same component, same place, same words. Learn it once, use it everywhere."),
                     ("Follow known conventions.", "Familiar icons, layouts and shortcuts let people bring their experience with them."),
                     ("Answer every action.", "Each click, tap or key press gets a visible response: a state change, a message or a progress indicator.")]),
    dict(name="Inclusion", icon="globe", tagline="Built for everyone.",
         summary="Different people, languages, devices and abilities. Design for the full range from the first sketch.",
         guidelines=[("Accessibility is part of done.", "Meet WCAG 2.2 AA. Contrast, focus, labels, keyboard and screen reader support are not a later phase."),
                     ("Arabic and English are equal.", "Design and review in both. Layouts mirror in RTL, numbers and dates follow the locale, and text has room to grow."),
                     ("Support every input.", "Mouse, touch, keyboard and assistive technology should all reach every feature.")]),
    dict(name="Clarity", icon="eye", tagline="Say less. Show what matters.",
         summary="Remove what does not help. Clear structure and plain words make complex work feel simple.",
         guidelines=[("Every element earns its place.", "If removing something changes nothing for the user, remove it. Simple is not the same as empty."),
                     ("Write like a person.", "Short sentences, common words, active voice. Name things the way users name them."),
                     ("Make the hierarchy visible.", "Size, weight, spacing and colour show what to read first and what to do next.")]),
    dict(name="Craft", icon="ruler", tagline="Details are the product.",
         summary="Quality shows in alignment, motion, words and edge cases. Small things add up to trust.",
         guidelines=[("Design the edges.", "Empty, loading, error, long text, no access: every state is designed, not left to chance."),
                     ("Prototype early, test often.", "Try ideas with real data and real people. Keep what works, drop what does not, and raise the bar each round."),
                     ("Keep it current.", "A release is a milestone, not the finish. Review components, pay down debt and evolve the system with the product.")]),
    dict(name="Warmth", icon="heart", tagline="Make work feel lighter.",
         summary="Enterprise does not have to feel cold. A little warmth makes long working days easier.",
         guidelines=[("Choose the feeling.", "Calm for operations, confident for finance, encouraging for onboarding. Let that feeling guide tone, colour and motion."),
                     ("Mark the moments that matter.", "A finished task, a first success, a solved error: acknowledge them briefly and move on."),
                     ("Delight never blocks work.", "Personality supports the task. If a flourish slows anyone down, take it out.")]),
]


def data(cfg):
    dp = (cfg.get("content") or {}).get("design_principles") or {}
    items = dp.get("items") or ITEMS
    items = [dict(i, guidelines=[tuple(g) for g in i.get("guidelines", [])]) for i in items]
    return dp.get("lead") or LEAD, dp.get("intro") or INTRO, items


def anchor(name):
    return "".join(c if c.isalnum() else "-" for c in name.lower()).strip("-")


def hero_svg(scales, label="Design principles"):
    """Brand gradient panel with keylines (grid, circles, diagonals) and a target mark in the centre."""
    p = scales["primary"]
    s = scales.get("secondary") or p
    a, b = p[400], s[400] if "secondary" in scales else p[200]
    ink = p[800]
    W, H, cx, cy = 960, 420, 480, 210
    dash = 'stroke-dasharray="6 6"'
    lines = []
    for x in (cx - 160, cx - 120, cx + 120, cx + 160):
        lines.append(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}" {dash}/>')
    for y in (cy - 120, cy - 80, cy + 80, cy + 120):
        lines.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" {dash}/>')
    lines += [f'<line x1="{cx}" y1="0" x2="{cx}" y2="{H}"/>', f'<line x1="0" y1="{cy}" x2="{W}" y2="{cy}"/>',
              f'<line x1="{cx - 210}" y1="0" x2="{cx + 210}" y2="{H}"/>', f'<line x1="{cx + 210}" y1="0" x2="{cx - 210}" y2="{H}"/>',
              f'<circle cx="{cx}" cy="{cy}" r="160" fill="none"/>', f'<circle cx="{cx}" cy="{cy}" r="120" fill="none"/>',
              f'<rect x="{cx - 120}" y="{cy - 120}" width="240" height="240" rx="56" fill="none"/>']
    mark = (f'<g fill="none" stroke="{ink}" stroke-width="22" stroke-linecap="round">'
            f'<circle cx="{cx}" cy="{cy}" r="96"/><circle cx="{cx}" cy="{cy}" r="52"/></g>'
            f'<circle cx="{cx}" cy="{cy}" r="16" fill="{ink}"/>')
    return (f'<svg class="ds-pr-hero" viewBox="0 0 {W} {H}" role="img" aria-label="{esc(label)}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">'
            f'<defs><linearGradient id="dsprg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#dsprg)"/>'
            f'<g stroke="{ink}" stroke-opacity=".28" stroke-width="1.2">{"".join(lines)}</g>{mark}</svg>')


ORBITS = [(150, 60), (262, 106), (372, 152)]           # (rx, ry) of the three orbits, viewBox 960 x 420
SLOTS = [(0, 200), (0, 20), (1, 112), (1, 250), (1, 338), (2, 62), (2, 150), (2, 292)]  # (orbit, angle in degrees)
TILT = -12


def _pt(rx, ry, t, cx=480, cy=210):
    import math
    a, th = math.radians(t), math.radians(TILT)
    return (cx + rx * math.cos(a) * math.cos(th) - ry * math.sin(a) * math.sin(th),
            cy + rx * math.cos(a) * math.sin(th) + ry * math.sin(a) * math.cos(th))


def hero_html(scales, items, pfx, label="Design principles"):
    """Orbit illustration: the system at the core, each principle a planet on one of three tilted orbits.
    The SVG draws the space; the planets are HTML (Lucide icons + names) placed in % so they scale with it."""
    p = scales["primary"]
    s = scales.get("secondary")
    a, b, ink = p[500], (s[400] if s else p[300]), p[900]
    W, H, cx, cy = 960, 420, 480, 210
    import random
    rnd = random.Random(7)
    stars = "".join(f'<circle cx="{rnd.uniform(0, W):.0f}" cy="{rnd.uniform(0, H):.0f}" r="{rnd.choice([1, 1, 1.4, 2])}" fill="#fff" fill-opacity="{rnd.uniform(.25, .7):.2f}"/>' for _ in range(70))
    dashed = ' stroke-dasharray="2 8" stroke-linecap="round"'
    rings = "".join(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate({TILT} {cx} {cy})"{dashed if k == 1 else ""}/>'
                    for k, (rx, ry) in enumerate(ORBITS))
    keylines = (f'<g stroke="#fff" stroke-opacity=".12" stroke-width="1"><line x1="{cx}" y1="0" x2="{cx}" y2="{H}"/><line x1="0" y1="{cy}" x2="{W}" y2="{cy}"/>'
                f'<circle cx="{cx}" cy="{cy}" r="200" fill="none"/></g>')
    core = (f'<circle cx="{cx}" cy="{cy}" r="78" fill="url(#dsprglow)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="44" fill="{ink}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="18" fill="none" stroke="#fff" stroke-width="7"/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="34" ry="11" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="3" transform="rotate(-28 {cx} {cy})"/>')
    moons = (f'<g class="ds-pr-spin" style="transform-origin:{cx}px {cy}px"><circle cx="{cx}" cy="{cy}" r="200" fill="none" stroke="#fff" stroke-opacity=".18" stroke-dasharray="1 10" stroke-linecap="round"/>'
             f'<circle cx="{cx + 200}" cy="{cy}" r="4" fill="#fff"/><circle cx="{cx - 141}" cy="{cy + 141}" r="3" fill="#fff" fill-opacity=".7"/></g>')
    svg = (f'<svg viewBox="0 0 {W} {H}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">'
           f'<defs><linearGradient id="dsprg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
           f'<radialGradient id="dsprglow"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'
           f'<rect width="{W}" height="{H}" fill="url(#dsprg)"/>{stars}{keylines}'
           f'<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6">{rings}</g>{moons}{core}</svg>')
    planets = ""
    for i, (o, t) in zip(items, SLOTS):
        x, y = _pt(*ORBITS[o], t)
        side = "is-left" if x < cx else ""
        planets += (f'<span class="ds-pr-planet {side}" style="left:{x / W * 100:.2f}%;top:{y / H * 100:.2f}%">'
                    f'<span class="ds-pr-dot">{ic(i.get("icon") or "circle", pfx)}</span><span class="ds-pr-name">{esc(i["name"])}</span></span>')
    names = ", ".join(i["name"] for i in items[:len(SLOTS)])
    return (f'<div class="ds-pr-orbit" role="img" aria-label="{esc(label)}: {esc(names)} orbit the design system core">{svg}{planets}</div>')


def ic(name, pfx):
    return f'<i data-lucide="{name}" class="{pfx}-icon" aria-hidden="true"></i>'


def cards_html(items, pfx, href=lambda n: "#" + anchor(n), extra=lambda n: ' data-pr="%s"' % anchor(n)):
    return '<div class="ds-pr-grid">' + "".join(
        f'<a class="ds-pr-card" href="{href(i["name"])}"{extra(i["name"])}><span class="ds-pr-ic">{ic(i.get("icon") or "circle", pfx)}</span>'
        f'<b>{esc(i["name"])}</b><em>{esc(i.get("tagline", ""))}</em><span>{esc(i.get("summary", ""))}</span></a>' for i in items) + "</div>"


def detail_html(i, pfx):
    return ('<div class="ds-pr-detail">' + f'<p class="ds-pr-tag"><span class="ds-pr-ic">{ic(i.get("icon") or "circle", pfx)}</span>{esc(i.get("tagline", ""))}</p>'
            + "".join(f'<p><b>{esc(h)}</b> {esc(t)}</p>' for h, t in i["guidelines"]) + "</div>")


def sections(cfg, scales, pfx):
    """For portal.mdx_page: (lead, [(heading, html)]). Each principle is an h2, so the right-hand TOC lists them."""
    lead, intro, items = data(cfg)
    top = f'<div class="ds-pr-top">{hero_html(scales, items, pfx)}<p class="ds-pr-intro">{esc(intro)}</p>{cards_html(items, pfx)}</div>'
    return lead, [(None, top)] + [(i["name"], detail_html(i, pfx)) for i in items]


CSS = """
.ds-pr-hero{display:block;width:100%;height:auto;aspect-ratio:16/7;border-radius:24px;margin:.25rem 0 1.5rem}
.ds-pr-intro{font:400 1.0625rem/1.6 var(--font-body);color:var(--z700,#3f3f46);max-width:68ch;margin:0 0 1.5rem}
.ds-pr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.75rem;margin:0 0 1rem}
.ds-pr-card{display:grid;gap:.3rem;align-content:start;padding:1rem;border:1px solid var(--z200,#e4e4e7);border-radius:14px;background:#fff;color:inherit!important;text-decoration:none!important;transition:border-color .15s,box-shadow .15s}
.ds-pr-card:hover{border-color:var(--z300,#d4d4d8);box-shadow:0 4px 14px rgb(0 0 0/.06)}
.ds-pr-card:focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}
.ds-pr-card b{font:600 .95rem var(--font-heading);color:var(--z950,#09090b);margin-top:.35rem}
.ds-pr-card em{font:500 .85rem var(--font-body);font-style:normal;color:var(--primary-700,var(--color-primary))}
.ds-pr-card>span:last-child{font:400 .85rem/1.5 var(--font-body);color:var(--z600,#52525b)}
.ds-pr-ic{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:10px;background:var(--primary-50,#eef);color:var(--primary-700,var(--color-primary))}
.ds-pr-ic svg{width:18px;height:18px}
.ds-pr-top{margin-bottom:2.75rem}
.ds-pr-detail{max-width:70ch;margin-bottom:1.5rem}
h2[id]{scroll-margin-top:1.5rem}
.ds-pr-detail p{font:400 .95rem/1.65 var(--font-body);color:var(--z700,#3f3f46);margin:0 0 .85rem}
.ds-pr-detail p b{color:var(--z950,#09090b);font-weight:600}
.ds-pr-tag{display:flex;align-items:center;gap:.65rem;font:600 1.05rem var(--font-heading)!important;color:var(--z950,#09090b)!important;margin-bottom:1rem!important}
.ds-pr-orbit{direction:ltr;position:relative;width:100%;aspect-ratio:16/7;border-radius:24px;overflow:hidden;margin:.25rem 0 1.5rem;isolation:isolate}
.ds-pr-orbit>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.ds-pr-spin{animation:ds-pr-spin 60s linear infinite}
@keyframes ds-pr-spin{to{transform:rotate(360deg)}}
.ds-pr-planet{position:absolute;display:flex;align-items:center;gap:.45rem;transform:translate(-20px,-50%);pointer-events:none}
.ds-pr-planet.is-left{flex-direction:row-reverse;transform:translate(calc(-100% + 20px),-50%)}
.ds-pr-dot{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#fff;color:var(--primary-700,var(--color-primary));box-shadow:0 0 0 6px rgb(255 255 255/.18),0 6px 16px rgb(0 0 0/.18)}
.ds-pr-dot svg{width:18px;height:18px}
.ds-pr-name{font:600 .8rem var(--font-body);color:#fff;padding:.2rem .55rem;border-radius:999px;background:rgb(0 0 0/.22);backdrop-filter:blur(4px);white-space:nowrap}
@media (max-width:760px){.ds-pr-name{display:none}.ds-pr-dot{width:30px;height:30px}.ds-pr-dot svg{width:14px;height:14px}.ds-pr-planet,.ds-pr-planet.is-left{transform:translate(-50%,-50%)}}
@media (prefers-reduced-motion:reduce){.ds-pr-card{transition:none}.ds-pr-spin{animation:none}}
"""


def artifact_view(cfg, scales, pfx):
    """Body of the one-page HTML view (hash routing, so cards scroll instead of changing the hash)."""
    lead, intro, items = data(cfg)
    ex = lambda n: ' data-pr="%s"' % anchor(n)  # noqa: E731
    cards = cards_html(items, pfx, href=lambda n: "#g-principles", extra=ex)
    toc = "".join(f'<a href="#g-principles" data-pr="{anchor(i["name"])}">{esc(i["name"])}</a>' for i in items)
    body = "".join(f'<h2 id="pr-{anchor(i["name"])}">{esc(i["name"])}</h2>{detail_html(i, pfx)}' for i in items)
    return (f'<style>{CSS}.pr-wrap{{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:2.5rem}}.pr-toc{{position:sticky;top:1rem;align-self:start;display:grid;gap:.45rem;padding-inline-start:.9rem;border-inline-start:1px solid var(--line,#e4e4e7);font-size:.85rem}}'
            f'.pr-toc b{{font-size:.72rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text)}}.pr-toc a{{color:var(--text-muted);text-decoration:none}}.pr-toc a:hover{{color:var(--text)}}'
            f'@media (max-width:1000px){{.pr-wrap{{grid-template-columns:1fr}}.pr-toc{{display:none}}}}</style>'
            f'<header class="ph"><h1>Design principles</h1><p class="lead">{esc(lead)}</p></header>'
            f'<div class="pr-wrap"><div>{hero_html(scales, items, pfx)}<p class="ds-pr-intro">{esc(intro)}</p>'
            f'{cards}<div class="ds-pr-top"></div>{body}</div>'
            f'<nav class="pr-toc" aria-label="On this page"><b>On this page</b>{toc}</nav></div>')
