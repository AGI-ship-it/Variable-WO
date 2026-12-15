"""Empty states: every common case, each with a flat illustration in the cover style.

Art: 160 x 120, solid shapes, true neutral greys from tokens, the brand primary as the one accent, so light and
dark themes both work (colours are CSS variables). Copy is short and says what to do next.
Used by components.py (demos), catalog.py (playground template) and the docs.
"""
import json

N = lambda s: f"var(--neutral-{s})"  # noqa: E731
A = "var(--color-primary)"
S = "var(--surface)"
INK = N(900)


def _bg(extra=""):
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{N(300)}"/>' for x, y, r in [(22, 30, 1.6), (138, 22, 1.8), (148, 84, 1.4), (14, 92, 1.4), (118, 108, 1.4)])
    sp = lambda x, y, r: f'<path d="M{x} {y - r}C{x} {y - r * .25} {x + r * .25} {y} {x + r} {y}C{x + r * .25} {y} {x} {y + r * .25} {x} {y + r}C{x} {y + r * .25} {x - r * .25} {y} {x - r} {y}C{x - r * .25} {y} {x} {y - r * .25} {x} {y - r}z" fill="{N(400)}"/>'  # noqa: E731
    return f'<circle cx="80" cy="62" r="52" fill="{N(100)}"/>{dots}{sp(34, 18, 4)}{sp(132, 52, 5)}{extra}'


ART = {
    # first use: a rocket on the pad, ready to go
    "first-use": _bg() + f'<path d="M44 100h72" stroke="{N(300)}" stroke-width="3" stroke-linecap="round"/>'
    f'<path d="M80 30c11 9 15 25 13 46H67c-2-21 2-37 13-46z" fill="{S}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    f'<circle cx="80" cy="54" r="6" fill="{INK}"/><path d="M67 66l-10 14h10zM93 66l10 14H93z" fill="{INK}"/>'
    f'<path d="M73 78l7 16 7-16z" fill="{A}"/><circle cx="40" cy="44" r="7" fill="{N(300)}"/>',
    # search: a magnifier over an empty orbit
    "no-results": _bg() + f'<ellipse cx="72" cy="56" rx="30" ry="9" fill="none" stroke="{N(300)}" stroke-width="2" stroke-dasharray="2 5" transform="rotate(-12 72 56)"/>'
    f'<circle cx="72" cy="56" r="24" fill="{S}" fill-opacity=".7" stroke="{INK}" stroke-width="5"/><path d="M90 74l18 18" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    f'<circle cx="72" cy="56" r="6" fill="{N(300)}"/>',
    # filters: a funnel that lets nothing through
    "no-filter-results": _bg() + f'<circle cx="64" cy="26" r="6" fill="{A}"/><circle cx="84" cy="20" r="4.5" fill="{N(400)}"/><circle cx="98" cy="30" r="5" fill="{N(300)}"/>'
    f'<path d="M50 40h60l-22 26v20l-16 8V66z" fill="{S}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    f'<path d="M58 104h44" stroke="{N(300)}" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>',
    # all done: a planet with a flag on top
    "all-done": _bg() + f'<circle cx="80" cy="80" r="24" fill="{INK}"/><circle cx="72" cy="74" r="4" fill="{N(700)}"/><circle cx="90" cy="88" r="3" fill="{N(700)}"/>'
    f'<path d="M80 56V24" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M80 25h24l-6 8 6 8H80z" fill="{A}"/>',
    # error: a satellite that lost a panel
    "error": _bg() + f'<g transform="translate(74 62) rotate(-14)"><rect x="-38" y="-8" width="24" height="16" rx="2" fill="{S}" stroke="{INK}" stroke-width="2"/>'
    f'<path d="M-30 -8v16M-22 -8v16" stroke="{N(300)}" stroke-width="2"/><path d="M-14 0h10" stroke="{INK}" stroke-width="2.5"/>'
    f'<rect x="-6" y="-11" width="18" height="22" rx="4" fill="{INK}"/><path d="M3 -11v-9" stroke="{INK}" stroke-width="2.5"/><circle cx="3" cy="-22" r="3" fill="{INK}"/></g>'
    f'<g transform="translate(116 82) rotate(28)"><rect x="-12" y="-8" width="24" height="16" rx="2" fill="{S}" stroke="{INK}" stroke-width="2"/><path d="M-4 -8v16M4 -8v16" stroke="{N(300)}" stroke-width="2"/></g>'
    f'<path d="M98 66l6 4M100 58l7 0" stroke="{N(400)}" stroke-width="2" stroke-linecap="round"/>'
    f'<path d="M36 28l12 20H24z" fill="{A}"/><path d="M36 35v6" stroke="{S}" stroke-width="2.4" stroke-linecap="round"/><circle cx="36" cy="44" r="1.3" fill="{S}"/>',
    # offline: a dish with no signal
    "offline": _bg() + f'<path d="M50 74a26 26 0 0 1 44-28z" fill="{S}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    f'<path d="M70 64l12-12" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/><circle cx="84" cy="50" r="3.5" fill="{INK}"/>'
    f'<path d="M66 72l-6 26h24l-6-24" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    f'<g fill="none" stroke="{N(300)}" stroke-width="2.5" stroke-linecap="round"><path d="M96 38a14 14 0 0 1 10 10"/><path d="M98 28a24 24 0 0 1 18 18"/></g>'
    f'<path d="M94 26l26 26" stroke="{A}" stroke-width="3" stroke-linecap="round"/>',
    # no access: a locked planet
    "no-access": _bg() + f'<circle cx="80" cy="56" r="28" fill="{N(300)}"/><ellipse cx="80" cy="56" rx="44" ry="10" fill="none" stroke="{N(400)}" stroke-width="4" transform="rotate(-14 80 56)"/>'
    f'<path d="M70 70v-8a10 10 0 0 1 20 0v8" fill="none" stroke="{INK}" stroke-width="3"/>'
    f'<rect x="64" y="70" width="32" height="26" rx="5" fill="{INK}"/><circle cx="80" cy="81" r="3.5" fill="{A}"/><path d="M80 84v5" stroke="{A}" stroke-width="2.5" stroke-linecap="round"/>',
    # not found: a rocket lost on an empty orbit
    "not-found": _bg() + f'<ellipse cx="80" cy="62" rx="56" ry="20" fill="none" stroke="{N(300)}" stroke-width="2" stroke-dasharray="2 6" transform="rotate(-10 80 62)"/>'
    f'<text x="80" y="78" text-anchor="middle" font-family="var(--font-heading), sans-serif" font-size="44" font-weight="800" fill="{N(300)}">?</text>'
    f'<g transform="translate(122 36) rotate(48)"><path d="M0 -14c5 4 7 10 6 18h-12c-1-8 1-14 6-18z" fill="{S}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>'
    f'<circle cx="0" cy="-4" r="2.5" fill="{INK}"/><path d="M-3 4l3 7 3-7z" fill="{A}"/></g><circle cx="34" cy="84" r="9" fill="{N(400)}"/>',
    # set up needed: a planet still to be built, and a wrench
    "setup": _bg() + f'<circle cx="74" cy="62" r="28" fill="none" stroke="{N(400)}" stroke-width="2.5" stroke-dasharray="5 6"/>'
    f'<path d="M74 34a28 28 0 0 1 28 28" fill="none" stroke="{A}" stroke-width="4" stroke-linecap="round"/>'
    f'<g transform="translate(110 88) rotate(-45)"><rect x="-4" y="-2" width="8" height="30" rx="4" fill="{INK}"/>'
    f'<path d="M-11 -12a11 11 0 1 0 22 0l-5 0 0 6h-12v-6z" fill="{INK}"/></g>',
    # upload: an empty tray, arrow pointing in
    "upload": _bg() + f'<rect x="40" y="56" width="80" height="42" rx="10" fill="{S}" stroke="{N(400)}" stroke-width="2.5" stroke-dasharray="6 5"/>'
    f'<path d="M80 86V36" stroke="{INK}" stroke-width="4" stroke-linecap="round"/><path d="M66 50l14-14 14 14" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<circle cx="112" cy="34" r="6" fill="{A}"/>',
    # notifications: a quiet bell
    "notifications": _bg() + f'<path d="M62 82V62a18 18 0 0 1 36 0v20l6 8H56z" fill="{S}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    f'<path d="M74 92a6 6 0 0 0 12 0" fill="none" stroke="{INK}" stroke-width="2.5"/><path d="M80 44v-6" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>'
    f'<text x="106" y="44" font-family="var(--font-heading), sans-serif" font-size="14" font-weight="800" fill="{N(400)}">z</text>'
    f'<text x="116" y="32" font-family="var(--font-heading), sans-serif" font-size="10" font-weight="800" fill="{N(300)}">z</text><circle cx="98" cy="58" r="4" fill="{A}"/>',
    # select an item: a list and a pointer
    "select": _bg() + "".join(f'<rect x="38" y="{y}" width="60" height="14" rx="4" fill="{S}" stroke="{N(300) if i != 1 else A}" stroke-width="{2 if i != 1 else 2.5}"/><rect x="44" y="{y + 5}" width="{30 - i * 4}" height="4" rx="2" fill="{N(300)}"/>' for i, y in enumerate([34, 54, 74]))
    + f'<path d="M96 60l22 10-9 3 6 11-5 3-6-11-7 6z" fill="{INK}" stroke="{S}" stroke-width="1.5" stroke-linejoin="round"/>',
    # no data: an empty chart with one small planet
    "no-data": _bg() + f'<path d="M40 30v66h84" fill="none" stroke="{N(400)}" stroke-width="2.5" stroke-linecap="round"/>'
    + "".join(f'<rect x="{x}" y="{96 - h}" width="12" height="{h}" rx="2" fill="none" stroke="{N(300)}" stroke-width="2" stroke-dasharray="3 3"/>' for x, h in [(52, 26), (72, 42), (92, 18)])
    + f'<circle cx="112" cy="88" r="8" fill="{A}"/><path d="M40 72h84" stroke="{N(300)}" stroke-width="1.5" stroke-dasharray="2 5"/>',
    # coming soon: a telescope looking at a new star
    "coming-soon": _bg() + f'<g transform="rotate(-24 76 70)"><rect x="52" y="60" width="52" height="16" rx="5" fill="{INK}"/><rect x="100" y="57" width="12" height="22" rx="3" fill="{INK}"/><rect x="44" y="63" width="10" height="10" rx="2" fill="{N(700)}"/></g>'
    f'<path d="M74 80l-12 22M80 80l12 22M77 80v22" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>'
    f'<path d="M122 26c0 5 3 8 8 8-5 0-8 3-8 8 0-5-3-8-8-8 5 0 8-3 8-8z" fill="{A}"/>',
    # trash: an empty bin
    "trash": _bg() + f'<path d="M58 44h44l-5 52H63z" fill="{S}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    f'<path d="M52 44h56M72 44v-6h16v6" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'
    f'<path d="M72 56v30M88 56v30" stroke="{N(300)}" stroke-width="2.5" stroke-linecap="round"/><circle cx="116" cy="34" r="5" fill="{A}"/>',
    # maintenance: a cone in front of a planet
    "maintenance": _bg() + f'<circle cx="62" cy="52" r="22" fill="{N(300)}"/><ellipse cx="62" cy="52" rx="34" ry="8" fill="none" stroke="{N(400)}" stroke-width="3.5" transform="rotate(-14 62 52)"/>'
    f'<path d="M96 46l16 48H80z" fill="{INK}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/><path d="M90 64h12M86 78h20" stroke="{A}" stroke-width="5"/>'
    f'<rect x="74" y="94" width="44" height="6" rx="3" fill="{INK}"/>',
}

# key, icon (Lucide, for the icon-only style), title, message, primary action, secondary action, when it happens
SCENARIOS = [
    ("first-use", "rocket", "No requests yet", "Create your first request. It will show here.", "Create request", "Import from a file", "First use: nothing has been created yet."),
    ("no-results", "search-x", "No results for “thruster”", "Check the spelling or try fewer words.", "Clear search", "", "A search found nothing."),
    ("no-filter-results", "funnel-x", "No rows match these filters", "Remove a filter or widen the date range.", "Clear filters", "Edit filters", "Filters removed every row."),
    ("all-done", "circle-check", "All caught up", "You have reviewed every item. New ones will show here.", "", "View history", "Everything is done (inbox zero)."),
    ("error", "triangle-alert", "We couldn't load this", "Something went wrong on our side. Try again in a moment.", "Try again", "Contact support", "Loading failed."),
    ("offline", "wifi-off", "You're offline", "Check your connection. The page reloads when you're back.", "Retry", "", "No network."),
    ("no-access", "lock", "You don't have access", "Ask an admin to give you access to this workspace.", "Request access", "Switch account", "Missing permission."),
    ("not-found", "map-pin-off", "Page not found", "The link may be old, or the page has moved.", "Go to home", "Search", "The address leads nowhere (404)."),
    ("setup", "wrench", "Finish setting up", "Connect a data source to start seeing results.", "Connect a source", "Read the guide", "A feature needs setup first."),
    ("upload", "upload", "Drop files here", "Or choose files from your computer. PDF or CSV, up to 20 MB.", "Choose files", "", "An empty upload area."),
    ("notifications", "bell-off", "No notifications", "We'll let you know when something needs you.", "", "Notification settings", "A quiet notification list."),
    ("select", "mouse-pointer-click", "Select an item", "Choose a row on the left to see its details.", "", "", "Master-detail: nothing selected yet."),
    ("no-data", "chart-no-axes-column", "No data for this period", "Pick another date range, or check back after the next sync.", "Change dates", "", "A chart or report with no data."),
    ("coming-soon", "telescope", "Coming soon", "This feature is on its way. Join early access to try it first.", "Join early access", "", "A feature that isn't ready yet."),
    ("trash", "trash-2", "Trash is empty", "Deleted items stay here for 30 days.", "", "", "An empty bin or archive."),
    ("maintenance", "construction", "Down for maintenance", "We're upgrading this service. It will be back by 14:00.", "", "View status", "Planned downtime."),
]
BY_KEY = {s[0]: s for s in SCENARIOS}


def art(key, size=160):
    return (f'<svg class="PFX-empty__art" viewBox="0 0 160 120" width="{size}" height="{round(size * .75)}" aria-hidden="true" focusable="false" '
            f'xmlns="http://www.w3.org/2000/svg">{ART[key]}</svg>')


def html(key, size="section", visual="illustration", actions=True, title=None):
    """size: page | section | compact. visual: illustration | icon | none."""
    k, ico, t, m, a1, a2, _ = BY_KEY[key]
    t = title or t
    vis = (art(key, 200 if size == "page" else 64 if size == "compact" else 160) if visual == "illustration"
           else f'<div class="PFX-empty__icon"><i data-lucide="{ico}" class="PFX-icon" aria-hidden="true"></i></div>' if visual == "icon" else "")
    acts = ""
    if actions and (a1 or a2):
        acts = ('<div class="PFX-empty__actions">'
                + (f'<button type="button" class="PFX-btn{" PFX-btn--sm" if size == "compact" else ""}">{a1}</button>' if a1 else "")
                + (f'<button type="button" class="PFX-btn PFX-btn--ghost{" PFX-btn--sm" if size == "compact" else ""}">{a2}</button>' if a2 else "")
                + "</div>")
    role = ' role="alert"' if key in ("error", "offline") else ' role="status"'
    head = "h2" if size == "page" else "h3"
    return (f'<div class="PFX-empty PFX-empty--{size}"{role}>{vis}<div class="PFX-empty__body"><{head} class="PFX-empty__title">{t}</{head}>'
            f'<p class="PFX-empty__text">{m}</p>{acts}</div></div>')


def js_data():
    """For the playground template: art and copy as JSON."""
    return json.dumps({"art": ART, "s": {k: [i, t, m, a1, a2] for k, i, t, m, a1, a2, _ in SCENARIOS}}, separators=(",", ":"))


CSS = """
.PFX-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--space-3);padding:var(--space-12) var(--space-6);border:var(--border-width) dashed var(--neutral-300);border-radius:var(--radius-lg);color:var(--text-muted);background:var(--surface)}
.PFX-empty__art{display:block;max-width:100%;height:auto}
.PFX-empty__icon{width:56px;height:56px;display:grid;place-items:center;border-radius:50%;background:var(--surface-muted);color:var(--text);margin-bottom:var(--space-1)}
.PFX-empty__body{display:grid;justify-items:center;gap:var(--space-2);max-width:44ch}
.PFX-empty h2,.PFX-empty h3,.PFX-empty__title{margin:0;color:var(--text);font:600 var(--text-lg)/1.3 var(--font-heading)}
.PFX-empty p,.PFX-empty__text{margin:0;font-size:var(--text-sm);line-height:1.55;color:var(--text-muted)}
.PFX-empty__actions{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--space-2);margin-top:var(--space-2)}
.PFX-empty--page{border:0;background:none;padding:var(--space-16) var(--space-6)}
.PFX-empty--page .PFX-empty__title{font-size:var(--text-2xl)}
.PFX-empty--page .PFX-empty__text{font-size:var(--text-base)}
.PFX-empty--compact{flex-direction:row;align-items:center;text-align:start;gap:var(--space-4);padding:var(--space-4) var(--space-5);border-style:solid;border-color:var(--border)}
.PFX-empty--compact .PFX-empty__body{justify-items:start;gap:var(--space-1)}
.PFX-empty--compact .PFX-empty__title{font-size:var(--text-base)}
.PFX-empty--compact .PFX-empty__actions{justify-content:flex-start;margin-top:var(--space-1)}
.PFX-empty--compact .PFX-empty__icon{width:44px;height:44px;margin:0;flex:none}
.PFX-empty-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:var(--space-4);width:100%}
.PFX-empty-grid figure{margin:0;display:grid;grid-template-rows:1fr auto;gap:var(--space-2);min-width:0}
.PFX-empty-grid figcaption{font-size:var(--text-xs);color:var(--text-muted)}
.PFX-empty-grid .PFX-empty{padding:var(--space-8) var(--space-5)}
"""
