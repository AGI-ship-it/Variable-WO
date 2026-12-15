"""Foundations > Accessibility (first foundation page).

Original guidance for web applications that start as prototypes and go to production, in Arabic and English.
Target: WCAG 2.2 level AA. Space-themed visuals (an access "planet" with areas orbiting it, a band per area).
Override the context line in the config: "content": { "accessibility_context": "..." }.
Used by the Storybook page (portal.foundations) and the one-page HTML (build_artifact).
"""
import math
import random
from html import escape as esc

from principles import ORBITS, TILT, _pt, ic

LEAD = "Everyone should be able to use what we ship: whatever their abilities, language, device or situation."
CONTEXT = ("Every use case starts as a prototype and moves on to production. Accessibility is cheapest at the start: "
           "a prototype built with these components, tokens and checks reaches production without an accessibility rework. "
           "The target for every component, pattern and screen is WCAG 2.2 level AA, in Arabic and in English.")

QUALITIES = [
    ("map", "Easy to follow", "Familiar patterns, plain words and a predictable layout. Nobody has to learn the interface twice."),
    ("layers", "More than one sense", "Information never depends on one sense alone: colour, sound or a precise movement always has a backup."),
    ("keyboard", "Any way in", "Mouse, touch, keyboard, voice, switch or screen reader: every task can be finished with each of them."),
    ("sliders-horizontal", "Fits the person", "Respects zoom, text size, contrast, motion and language settings instead of fighting them."),
]

# (slug, name, icon, scale, who, rules)  rules: (lead, detail)
AREAS = [
    ("vision", "Vision", "eye", "info",
     "People who are blind, have low vision or colour blindness, or are sensitive to light. Also anyone reading a laptop in sunlight or a dim control room.",
     [("Let text grow.", "Size text in rem, not px. The page must still work at 200% browser zoom and reflow to a single column at 320 px wide, with no sideways scrolling."),
      ("Start from readable sizes.", "Use the type scale below. Small sizes are for secondary detail only, never for the information a decision depends on."),
      ("Pick weight with size.", "Thin weights fade at small sizes. Use regular (400) or medium (500) for body and labels; keep light weights for large display text."),
      ("Meet contrast minimums.", "Check every text, icon and control edge against its background, in light and dark themes. The tokens are tuned for AA; raw colours are not."),
      ("Never rely on colour alone.", "Pair colour with an icon, text, pattern or position. Statuses, errors, required fields and chart series all need a second signal."),
      ("Describe what is shown.", "Meaningful images get alt text that says why they are there. Decorative ones get alt=\"\". Icon-only buttons get an accessible name.")]),
    ("hearing", "Hearing", "ear", "success",
     "People who are deaf or hard of hearing. Also anyone in an open office, a noisy site or a meeting with the sound off.",
     [("Caption every video.", "Demo videos, pitch recordings and tutorials need synced captions in the language spoken. Offer the other language as subtitles."),
      ("Publish a transcript.", "Long recordings, podcasts and webinars get a full text version that people can read, search and translate."),
      ("Sound is never the only signal.", "Every chime or alert also shows on screen: a toast, a badge, a changed state. Do not autoplay sound."),
      ("Show who is speaking.", "In live sessions and AI voice features, show speaker names and a text version of the conversation.")]),
    ("mobility", "Mobility", "hand", "warning",
     "People with limited reach, strength or precision, tremors, or who use a keyboard, switch, head pointer or eye tracking. Also anyone on a bumpy commute or holding a phone in one hand.",
     [("Make targets big enough.", "At least 24 × 24 px for every clickable thing (WCAG 2.2), 44 × 44 px on touch screens and kiosks. Our controls are 36 px high by default."),
      ("Space them out.", "Leave at least 8 px between bordered controls and 16 px around borderless icons, so a near miss does not trigger the wrong action."),
      ("Offer a click for every gesture.", "Drag and drop, swipe and pinch always have a button or menu alternative: Move up, Move down, Delete, Zoom in."),
      ("Keep the keyboard path whole.", "Every action works with Tab, Enter, Space, arrows and Esc. Focus is always visible, never trapped, and follows the reading order."),
      ("Add a skip link and landmarks.", "A “Skip to content” link and header, nav, main and footer landmarks let people jump past repeated blocks.")]),
    ("speech", "Speech and input", "mic", "secondary",
     "People who cannot speak, or who control the computer by voice, dictation or a switch device. Also anyone who prefers typing to talking.",
     [("Say what you show.", "The accessible name of a control starts with its visible label, so “Click Submit request” works with voice control."),
      ("Respect the keyboard.", "Do not override browser or screen-reader shortcuts. Single-key shortcuts must be possible to turn off or remap."),
      ("Never require speaking.", "Voice input, voice search and AI voice assistants always have a typed alternative with the same result."),
      ("Accept dictated text.", "Inputs should not block paste, autocomplete or dictation, and should forgive spacing and format (for example phone numbers).")]),
    ("cognition", "Cognition", "brain", "primary",
     "People with learning disabilities, ADHD, dyslexia, memory loss or anxiety. Also anyone tired, interrupted, stressed or using a second language.",
     [("Keep it simple and consistent.", "Same navigation, same names and same placement on every screen. Use plain words and short sentences."),
      ("One main task per step.", "Break long forms and workflows into steps with a clear progress indicator, and keep what people already entered."),
      ("No surprise timers.", "Do not auto-dismiss important messages or log people out without warning. Let them extend, pause or turn off time limits."),
      ("Let people control media.", "Nothing plays by itself. Video, audio and carousels have visible play, pause and stop controls."),
      ("Calm the motion.", "Follow prefers-reduced-motion: swap slides and zooms for fades, stop looping animation, and never flash more than three times a second."),
      ("Prevent and forgive errors.", "Explain the format before people type, say exactly what went wrong and how to fix it, offer undo, and confirm actions that cannot be undone."),
      ("Label AI output.", "Mark generated content, show its sources and let people review and edit it before it is sent or saved.")]),
    ("language", "Arabic and RTL", "languages", "error",
     "People who read Arabic, English or both, and switch between them during the day.",
     [("Set the language and direction.", "Use lang=\"ar\" or lang=\"en\" and dir=\"rtl\" on the page, and on any block in the other language, so screen readers use the right voice."),
      ("Mirror the layout, not everything.", "Navigation, progress and arrows flip in RTL; media controls, clocks, charts' time axis and logos do not. Use logical CSS (margin-inline-start)."),
      ("Give Arabic room.", "Arabic text needs a slightly larger size or line height (1.6–1.8) to stay readable. Never shrink it to fit an English layout."),
      ("Format for the locale.", "Dates, numbers, currency and names follow the reader’s language. Keep data like IDs and phone numbers left-to-right inside RTL text.")]),
]

TYPE_ROWS = [("Body text", "16 px (text-base)", "14 px (text-sm) in dense tables and forms"),
             ("Labels and helper text", "14 px (text-sm)", "12 px (text-xs), never for key information"),
             ("Headings", "20 px and up", "Keep the scale order: H1 > H2 > H3"),
             ("Arabic body text", "16–17 px, line height 1.7", "14 px with line height 1.8")]
CONTRAST_ROWS = [("Normal text (under 24 px, or under 18.7 px bold)", "4.5 : 1"),
                 ("Large text (24 px and up, or 18.7 px bold and up)", "3 : 1"),
                 ("Icons, control borders, chart lines, focus rings", "3 : 1 against what is next to them"),
                 ("Disabled controls and logos", "No minimum, but keep them legible")]
TARGET_ROWS = [("Minimum for any target (WCAG 2.2 AA)", "24 × 24 px, or 24 px clear space around it"),
               ("Our default controls", "36 px high (comfortable), 32 px compact, 44 px spacious"),
               ("Touch screens and kiosks", "44 × 44 px"),
               ("Space between targets", "8 px between bordered controls, 16 px around borderless icons")]
STAGES = [("Prototype", "pencil-ruler", ["Include people with disabilities and situational limits in personas and tests.",
                                         "Build only with design system components and tokens.",
                                         "Walk the main flow with the keyboard alone.",
                                         "Check both languages and both themes."]),
          ("Hand-off", "file-check-2", ["Annotate headings, landmarks and focus order.",
                                         "Name every control, image and icon button.",
                                         "Write error, empty and loading messages.",
                                         "List motion, timing and media behaviour."]),
          ("Production", "rocket", ["Run automated checks (axe, Lighthouse) in CI.",
                                     "Test with NVDA, VoiceOver and TalkBack, and keyboard only.",
                                     "Test 200% zoom, 320 px width and forced colours.",
                                     "Sign off against WCAG 2.2 AA before release."])]
TOOLS = [("Storybook Accessibility panel", "axe checks on every story"), ("Browser dev tools", "contrast picker, accessibility tree, emulate reduced motion and forced colours"),
         ("Screen readers", "NVDA (Windows), VoiceOver (macOS, iOS), TalkBack (Android)"), ("Keyboard only", "unplug the mouse and finish the main task"),
         ("Zoom and reflow", "200% zoom and a 320 px wide window"), ("Direction toolbar", "switch to RTL and check mirroring")]


def anchor(s):
    return "".join(c if c.isalnum() else "-" for c in s.lower()).strip("-")


def _scale(scales, key):
    return scales.get(key) or scales["primary"]


def _stars(rnd, w, h, n):
    return "".join(f'<circle cx="{rnd.uniform(0, w):.0f}" cy="{rnd.uniform(0, h):.0f}" r="{rnd.choice([.8, 1, 1, 1.4, 1.8])}" fill="#fff" fill-opacity="{rnd.uniform(.2, .8):.2f}"/>' for _ in range(n))


SLOTS = [(0, 205), (0, 25), (1, 115), (1, 295), (2, 62), (2, 238)]


def hero_html(scales, pfx):
    """Deep-space scene: the access planet in the centre, the six areas as planets on tilted orbits."""
    p = scales["primary"]
    W, H, cx, cy = 960, 420, 480, 210
    rnd = random.Random(11)
    dashed = ' stroke-dasharray="2 8" stroke-linecap="round"'
    rings = "".join(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate({TILT} {cx} {cy})"{dashed if k == 1 else ""}/>'
                    for k, (rx, ry) in enumerate(ORBITS))
    svg = (f'<svg viewBox="0 0 {W} {H}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">'
           f'<defs><radialGradient id="dsa11ybg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="{p[700]}"/><stop offset=".55" stop-color="{p[900]}"/><stop offset="1" stop-color="#05070f"/></radialGradient>'
           f'<radialGradient id="dsa11yneb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{_scale(scales, "secondary")[400]}" stop-opacity=".45"/><stop offset="1" stop-color="{p[500]}" stop-opacity="0"/></radialGradient>'
           f'<radialGradient id="dsa11yglow"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'
           f'<rect width="{W}" height="{H}" fill="url(#dsa11ybg)"/>'
           f'<ellipse cx="760" cy="90" rx="260" ry="140" fill="url(#dsa11yneb)"/><ellipse cx="170" cy="340" rx="230" ry="120" fill="url(#dsa11yneb)" opacity=".6"/>'
           f'{_stars(rnd, W, H, 110)}'
           f'<g fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.5">{rings}</g>'
           f'<g class="ds-pr-spin" style="transform-origin:{cx}px {cy}px"><circle cx="{cx}" cy="{cy}" r="205" fill="none" stroke="#fff" stroke-opacity=".14" stroke-dasharray="1 9" stroke-linecap="round"/><circle cx="{cx + 205}" cy="{cy}" r="3.5" fill="#fff"/></g>'
           f'<circle cx="{cx}" cy="{cy}" r="86" fill="url(#dsa11yglow)"/>'
           f'<ellipse cx="{cx}" cy="{cy}" rx="74" ry="18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" transform="rotate(-18 {cx} {cy})"/></svg>')
    core = f'<span class="ds-a11y-core">{ic("accessibility", pfx)}</span>'
    planets = ""
    for (slug, name, icon, sc, *_), (o, t) in zip(AREAS, SLOTS):
        x, y = _pt(*ORBITS[o], t)
        tint = _scale(scales, sc)
        planets += (f'<span class="ds-pr-planet {"is-left" if x < cx else ""}" style="left:{x / W * 100:.2f}%;top:{y / H * 100:.2f}%">'
                    f'<span class="ds-pr-dot" style="color:{tint[700]};box-shadow:0 0 0 6px {tint[300]}55,0 6px 18px rgb(0 0 0/.35)">{ic(icon, pfx)}</span>'
                    f'<span class="ds-pr-name">{esc(name)}</span></span>')
    names = ", ".join(a[1] for a in AREAS)
    return f'<div class="ds-pr-orbit ds-a11y-hero" role="img" aria-label="Accessibility at the centre, with {esc(names)} orbiting it">{svg}{core}{planets}</div>'


def band(scales, area, pfx):
    """Slim space strip that opens each area: a ringed planet in the area colour, the icon on it, and who it is for."""
    slug, name, icon, sc, who, _ = area
    t = _scale(scales, sc)
    p = scales["primary"]
    rnd = random.Random(sum(map(ord, slug)))
    svg = (f'<svg viewBox="0 0 960 150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMaxYMid slice">'
           f'<defs><linearGradient id="dsab-{slug}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#05070f"/><stop offset="1" stop-color="{p[900]}"/></linearGradient>'
           f'<radialGradient id="dsabp-{slug}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="{t[200]}"/><stop offset=".6" stop-color="{t[500]}"/><stop offset="1" stop-color="{t[800]}"/></radialGradient></defs>'
           f'<rect width="960" height="150" fill="url(#dsab-{slug})"/>{_stars(rnd, 960, 150, 45)}'
           f'<circle cx="868" cy="78" r="120" fill="{t[400]}" fill-opacity=".12"/>'
           f'<circle cx="868" cy="78" r="46" fill="url(#dsabp-{slug})"/>'
           f'<ellipse cx="868" cy="78" rx="78" ry="16" fill="none" stroke="{t[200]}" stroke-opacity=".8" stroke-width="3" transform="rotate(-16 868 78)"/>'
           f'<circle cx="{rnd.randint(620, 760)}" cy="{rnd.randint(24, 126)}" r="6" fill="{t[300]}"/></svg>')
    return (f'<div class="ds-a11y-band" style="--_t:{t[300]}">{svg}<span class="ds-a11y-bandic" style="color:{t[800]}">{ic(icon, pfx)}</span>'
            f'<p><b>Who this helps</b>{esc(who)}</p></div>')


def _dd(dont, dont_cap, do, do_cap, pfx):
    def fig(kind, body, cap):
        mark = ic("circle-x" if kind == "dont" else "circle-check", pfx)
        return (f'<figure class="ds-a11y-ex is-{kind}"><div class="ds-a11y-stage">{body}</div>'
                f'<figcaption>{mark}<span><b>{"Don’t" if kind == "dont" else "Do"}</b> {esc(cap)}</span></figcaption></figure>')
    return f'<div class="ds-a11y-dd">{fig("dont", dont, dont_cap)}{fig("do", do, do_cap)}</div>'


def examples(pfx):
    P = pfx
    btn = lambda label, x="": f'<button type="button" class="{P}-btn{x}" tabindex="-1">{label}</button>'  # noqa: E731
    icb = lambda n, style="": f'<button type="button" class="{P}-btn {P}-btn--outline" tabindex="-1" aria-label="{n}" style="padding:0;width:36px;justify-content:center;{style}">{ic(n, P)}</button>'  # noqa: E731
    E = {}
    E["vision"] = (_dd(btn("Submit request", "").replace(f'class="{P}-btn"', f'class="{P}-btn" style="background:var(--neutral-200);color:var(--neutral-400);border-color:transparent"'),
                       "use pale text on a pale button. This pair is about 2:1.",
                       btn("Submit request"), "use the primary button: its text passes 4.5:1 in both themes.", P)
                   + _dd('<div style="display:flex;gap:1.25rem;align-items:center"><span style="display:inline-flex;gap:.4rem;align-items:center"><span style="width:12px;height:12px;border-radius:50%;background:var(--success-500)"></span>REQ-1021</span><span style="display:inline-flex;gap:.4rem;align-items:center"><span style="width:12px;height:12px;border-radius:50%;background:var(--error-500)"></span>REQ-1029</span></div>',
                         "show status with a coloured dot only. Red and green can look the same.",
                         f'<div style="display:flex;gap:.6rem;flex-wrap:wrap"><span class="{P}-badge {P}-badge--success">{ic("circle-check", P)}Approved</span><span class="{P}-badge {P}-badge--error">{ic("circle-x", P)}Rejected</span></div>',
                         "add an icon and a word, so the status reads without colour.", P)
                   + _dd('<p style="margin:0;font:300 12px/1.4 var(--font-body);color:var(--text-muted)">Your permit expires on 14 March. Renew before then to avoid a fine.</p>',
                         "put key information in small, thin, muted text.",
                         '<p style="margin:0;font:500 15px/1.55 var(--font-body);color:var(--text)">Your permit expires on <b>14 March</b>. Renew before then to avoid a fine.</p>',
                         "use body size and a regular or medium weight for anything people act on.", P))
    E["mobility"] = (_dd(f'<div style="display:flex;gap:2px">' + "".join(f'<button type="button" tabindex="-1" aria-label="{n}" style="display:grid;place-items:center;width:20px;height:20px;padding:0;border:0;background:none;color:var(--text)">{ic(n, P)}</button>' for n in ("pencil", "copy", "trash-2")) + "</div>",
                         "pack 20 px icon buttons with almost no space between them.",
                         '<div style="display:flex;gap:8px">' + icb("pencil") + icb("copy") + icb("trash-2") + "</div>",
                         "use 36 px buttons with 8 px gaps and a name for each.", P)
                     + _dd(f'<div class="ds-a11y-row">{ic("grip-vertical", P)}<span>Site visit report</span></div>',
                           "make dragging the only way to reorder.",
                           f'<div class="ds-a11y-row">{ic("grip-vertical", P)}<span>Site visit report</span><span style="margin-inline-start:auto;display:flex;gap:6px">{icb("arrow-up")}{icb("arrow-down")}</span></div>',
                           "keep drag, and add Move up and Move down buttons.", P))
    E["cognition"] = _dd(f'<div class="ds-a11y-toast">{ic("circle-check", P)}<span>Request saved.</span><span class="ds-a11y-timer" aria-hidden="true"></span></div>',
                         "show “Undo” in a toast that disappears after 3 seconds.",
                         f'<div class="ds-a11y-toast">{ic("circle-check", P)}<span>Request saved.</span><button type="button" tabindex="-1" class="{P}-btn {P}-btn--ghost {P}-btn--sm">Undo</button><button type="button" tabindex="-1" class="{P}-btn {P}-btn--ghost {P}-btn--sm" aria-label="Close" style="padding:0 .4rem">{ic("x", P)}</button></div>',
                         "keep it until people close it, and pause any timer on hover and focus.", P)
    return E


def _table(head, rows):
    return ('<table class="ds-table"><thead><tr>' + "".join(f"<th>{h}</th>" for h in head) + "</tr></thead><tbody>"
            + "".join("<tr>" + "".join(f"<td>{esc(c)}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table>")


def _rules(rules):
    return '<div class="ds-pr-detail">' + "".join(f'<p><b>{esc(h)}</b> {esc(t)}</p>' for h, t in rules) + "</div>"


def sections(cfg, scales, pfx, contrast_rows_html=""):
    """(lead, [(heading, html)]) for portal.mdx_page. Each area is an h2, so the right-hand list shows them."""
    ctx = (cfg.get("content") or {}).get("accessibility_context") or CONTEXT
    q = '<div class="ds-pr-grid ds-a11y-q">' + "".join(
        f'<div class="ds-pr-card"><span class="ds-pr-ic">{ic(i, pfx)}</span><b>{esc(n)}</b><span>{esc(d)}</span></div>' for i, n, d in QUALITIES) + "</div>"
    jump = '<div class="ds-a11y-jump">' + "".join(
        f'<a href="#{a[0]}" data-pr="{anchor(a[1])}">{ic(a[2], pfx)}{esc(a[1])}</a>' for a in AREAS) + "</div>"
    top = f'<div class="ds-pr-top">{hero_html(scales, pfx)}<p class="ds-pr-intro">{esc(ctx)}</p>{q}{jump}</div>'
    ex = examples(pfx)
    out = [(None, top)]
    for a in AREAS:
        slug = a[0]
        body = band(scales, a, pfx) + _rules(a[5])
        if slug == "vision":
            body += ('<h3 class="ds-a11y-h3">Text sizes</h3>' + _table(["Role", "Default", "Smallest"], TYPE_ROWS)
                     + '<h3 class="ds-a11y-h3">Contrast (WCAG 2.2 AA)</h3>' + _table(["What", "Minimum ratio"], CONTRAST_ROWS)
                     + (f'<h3 class="ds-a11y-h3">This system’s key pairs</h3><table class="ds-table"><thead><tr><th>Pair</th><th>Ratio</th><th>AA</th></tr></thead><tbody>{contrast_rows_html}</tbody></table>' if contrast_rows_html else "")
                     + '<h3 class="ds-a11y-h3">Examples</h3>' + ex["vision"])
        if slug == "mobility":
            body += '<h3 class="ds-a11y-h3">Target sizes</h3>' + _table(["Case", "Size"], TARGET_ROWS) + '<h3 class="ds-a11y-h3">Examples</h3>' + ex["mobility"]
        if slug == "cognition":
            body += '<h3 class="ds-a11y-h3">Example</h3>' + ex["cognition"]
        out.append((a[1], body))
    stages = '<div class="ds-a11y-stages">' + "".join(
        f'<div class="ds-a11y-stage-card"><span class="ds-pr-ic">{ic(i, pfx)}</span><b>{esc(n)}</b><ul>' + "".join(f"<li>{esc(x)}</li>" for x in xs) + "</ul></div>"
        for n, i, xs in STAGES) + "</div>"
    out.append(("From prototype to production", '<p class="ds-pr-intro" style="margin-bottom:1rem">Check accessibility at each step, so nothing is left for the end.</p>' + stages))
    out.append(("Testing tools", _table(["Tool", "Use it for"], TOOLS)))
    return LEAD, out


CSS = """
.ds-a11y-hero .ds-pr-name{background:rgb(255 255 255/.14)}
.ds-a11y-core{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:#fff;color:var(--primary-800,var(--color-primary));box-shadow:0 0 0 10px rgb(255 255 255/.16),0 0 60px rgb(255 255 255/.35)}
.ds-a11y-core svg{width:40px;height:40px}
.ds-a11y-q{grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr))}
.ds-a11y-q .ds-pr-card b{margin-top:.35rem}
.ds-a11y-q{margin:0 0 1.25rem!important}
.ds-a11y-jump{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 3rem!important}
.ds-a11y-jump a{display:inline-flex;align-items:center;gap:.4rem;padding:.35rem .75rem;border:1px solid var(--z200,#e4e4e7);border-radius:999px;font:500 .85rem var(--font-body);color:var(--z800,#27272a)!important;text-decoration:none!important}
.ds-a11y-jump a:hover{border-color:var(--z400,#a1a1aa)}
.ds-a11y-jump svg{width:15px;height:15px}
.ds-a11y-band{position:relative;overflow:hidden;border-radius:18px;min-height:132px;margin:.25rem 0 1.25rem!important;display:flex;align-items:center;isolation:isolate}
.ds-a11y-band>svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.ds-a11y-bandic{position:absolute;inset-inline-end:calc(10% - 2px);top:50%;transform:translate(50%,-50%);display:grid;place-items:center;width:40px;height:40px}
[dir=rtl] .ds-a11y-bandic{transform:translate(-50%,-50%)}
[dir=rtl] .ds-a11y-band>svg{transform:scaleX(-1)}
.ds-a11y-bandic svg{width:26px;height:26px}
.ds-a11y-band p{margin:0;padding:1.1rem 1.4rem;max-width:min(62ch,70%);font:400 .92rem/1.55 var(--font-body);color:rgb(255 255 255/.86)!important}
.ds-a11y-band p b{display:block;margin-bottom:.2rem;font:600 .72rem var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--_t)}
.ds-a11y-h3{font:600 1rem var(--font-heading)!important;color:var(--z950,#09090b)!important;margin:1.5rem 0 .6rem!important;border:0!important}
.ds-a11y-dd{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:.75rem;margin:0 0 .9rem!important}
.ds-a11y-ex{margin:0;border:1px solid var(--z200,#e4e4e7);border-radius:14px;overflow:hidden;background:#fff}
.ds-a11y-stage{display:grid;place-items:center;min-height:120px;padding:1.25rem;background:var(--z50,#fafafa)}
.ds-a11y-ex figcaption{display:flex;gap:.5rem;align-items:flex-start;padding:.75rem .9rem;font:400 .85rem/1.5 var(--font-body);color:var(--z700,#3f3f46);border-top:3px solid}
.ds-a11y-ex figcaption svg{flex:none;width:18px;height:18px;margin-top:1px}
.ds-a11y-ex.is-dont figcaption{border-color:var(--error-600)}.ds-a11y-ex.is-dont figcaption svg,.ds-a11y-ex.is-dont figcaption b{color:var(--error-700)}
.ds-a11y-ex.is-do figcaption{border-color:var(--success-600)}.ds-a11y-ex.is-do figcaption svg,.ds-a11y-ex.is-do figcaption b{color:var(--success-700)}
.ds-a11y-row{display:flex;align-items:center;gap:.6rem;width:100%;max-width:320px;padding:.5rem .75rem;border:1px solid var(--z200,#e4e4e7);border-radius:10px;background:#fff;font:500 .9rem var(--font-body)}
.ds-a11y-row>svg{width:16px;height:16px;color:var(--z400,#a1a1aa)}
.ds-a11y-toast{position:relative;overflow:hidden;display:flex;align-items:center;gap:.6rem;padding:.6rem .75rem;border-radius:12px;background:var(--z900,#18181b);color:#fff;font:500 .875rem var(--font-body)}
.ds-a11y-toast>svg{width:17px;height:17px;color:var(--success-400)}
.ds-a11y-toast button{color:#fff!important}
.ds-a11y-timer{position:absolute;inset-inline:0;bottom:0;height:3px;background:var(--error-400);transform-origin:left;animation:ds-a11y-t 3s linear infinite}
@keyframes ds-a11y-t{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.ds-a11y-stages{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:.75rem}
.ds-a11y-stage-card{padding:1rem;border:1px solid var(--z200,#e4e4e7);border-radius:14px;background:#fff}
.ds-a11y-stage-card b{display:block;margin:.5rem 0 .35rem;font:600 .95rem var(--font-heading);color:var(--z950,#09090b)}
.ds-a11y-stage-card ul{margin:0!important;padding-inline-start:1.1rem!important}
.ds-a11y-stage-card li{font:400 .85rem/1.5 var(--font-body);color:var(--z700,#3f3f46);margin:.2rem 0!important}
@media (prefers-reduced-motion:reduce){.ds-a11y-timer{animation:none;transform:scaleX(.4)}}
"""


def css(pfx):
    return CSS.replace("{P}", pfx)


def artifact_view(cfg, scales, pfx, contrast_rows_html=""):
    """Body of the one-page HTML view, with its own "On this page" list (cards and chips scroll, the hash stays)."""
    import principles as PR
    lead, secs = sections(cfg, scales, pfx, contrast_rows_html)
    body = ""
    for h, html in secs:
        if h:
            body += f'<h2 id="pr-{anchor(h)}">{esc(h)}</h2>'
        body += html.replace('href="#', 'href="#f-accessibility" data-old="')
    toc = "".join(f'<a href="#f-accessibility" data-pr="{anchor(h)}">{esc(h)}</a>' for h, _ in secs if h)
    return (f'<style>{PR.CSS}{CSS}.pr-wrap{{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:2.5rem}}.pr-toc{{position:sticky;top:1rem;align-self:start;display:grid;gap:.45rem;padding-inline-start:.9rem;border-inline-start:1px solid var(--line,#e4e4e7);font-size:.85rem}}'
            f'.pr-toc b{{font-size:.72rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text)}}.pr-toc a{{color:var(--text-muted);text-decoration:none}}.pr-toc a:hover{{color:var(--text)}}'
            f'.pr-wrap h2{{margin:2.25rem 0 .9rem;scroll-margin-top:1rem}}'
            f'@media (max-width:1000px){{.pr-wrap{{grid-template-columns:1fr}}.pr-toc{{display:none}}}}</style>'
            f'<header class="ph"><h1>Accessibility</h1><p class="lead">{esc(lead)}</p></header>'
            f'<div class="pr-wrap"><div>{body}</div><nav class="pr-toc" aria-label="On this page"><b>On this page</b>{toc}</nav></div>')
