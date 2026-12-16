"""Which standard components this project documents. Only what the app really shows is kept.
Used by both outputs (Storybook and index.html). To bring one back, take it out of REMOVED and run `npm run rebuild`."""
import pathlib
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "design-system"))
import portal  # noqa: E402
from components import COMPONENTS as STANDARD  # noqa: E402
from components_c import COMPONENTS as APP, ic, period  # noqa: E402
import dashboard  # noqa: E402
import filters  # noqa: E402
from components_a import AED  # noqa: E402
import mails  # noqa: E402
import theme  # noqa: E402

# Standard component -> why it is not here
REMOVED = {
    "toggle-and-switch": "The app has no switches.",
    "accordion": "The app has no accordions.",
    "segmented-meters": "The app has no segmented meters.",
    "skeleton-loaders": "The app shows a spinner, not skeletons.",
    "empty-states": "The app has its own: see Empty states under Custom.",
    "navigation": "The app has its own: see Top bar, Record sidebar, and Page title and pager.",
    "tables-and-data-grids": "The app has its own: see Leads table and Pricing table.",
    "cards": "The app has its own: see Record cards, Quote card and others.",
    "badges-and-tags": "The app has its own: see Status chips.",
    "chips": "The app has its own: see Status chips and View pills.",
    "avatars": "The app has its own: see People and clients.",
}


def modal(title, body, foot, icon=""):
    return (f'<div class="PFX-modal PFX-modal--static" data-tile="appbar" style="max-width:480px;margin-inline:auto" role="dialog" aria-label="{title}"><div class="PFX-modal__head"><h2>{title}</h2></div>'
            f'<div class="PFX-modal__body">{body}</div><div class="PFX-modal__foot">{foot}</div></div>')


def btn(text, kind=""):
    return f'<button type="button" class="PFX-btn{" PFX-btn--" + kind if kind else ""}">{text}</button>'


def keep(page, *titles):
    """Keep only these variants, by the title the portal shows."""
    lib = {c["slug"]: c for c in STANDARD}
    found = dict(portal.variant_list(page, lib))
    page["variants"] = [(t, found[t]) for t in titles]


def only(page, arg, *options):
    """Limit a playground property to these options; with one option it is fixed in the template and hidden."""
    a = next(x for x in page["args"] if x["name"] == arg)
    if len(options) == 1:
        page["args"].remove(a)
        page["template"] = page["template"].replace(f"a.{arg}", f"'{options[0]}'")
    else:
        a["options"], a["default"] = list(options), a["default"] if a["default"] in options else options[0]


def drop_args(page, *names):
    page["args"] = [a for a in page["args"] if a["name"] not in names]


def keep_states(page, *labels):
    page["states"] = [s for s in page["states"] if s[0] in labels]


def demo(slug, i=0):
    return next(c for c in APP if c["slug"] == slug)["demos"][i][1]


def dashboard_page():
    """The app's dashboard, built only from its own components (src/components/requests/VwoDashboard.tsx)."""
    due = demo("due-list").replace("</h3>", "</h3>" + demo("view-pills", 1), 1)
    return (f'<div class="PFX-dashpage" data-tile="appbar"><header><div><h1>Good morning, Sarah <span role="img" aria-label="waving hand">👋</span></h1><p><b>3 items</b> need action today across 16 open leads.</p></div>'
            f'<div class="PFX-row">{period("Today")}<button type="button" class="PFX-iconbtn" aria-label="Refresh dashboard">{ic("rotate-cw")}</button>{btn("New lead")}</div></header>'
            f'<div class="PFX-dashpage__pair">{demo("dashboard-tiles", 0)}{demo("dashboard-tiles", 1)}</div>{due}{demo("sla-gauges")}</div>')


def only_app_dashboard():
    dashboard.operations_dashboard = dashboard_page
    original = portal.patterns

    def patterns(*args, **kwargs):
        found = original(*args, **kwargs)
        intro, _, _, _ = found["Dashboards"]
        found["Dashboards"] = (intro, [("Dashboard", dashboard_page()), ("Period picker", period("Today")), ("Request flow", demo("dashboard-tiles", 0)), ("At a glance", demo("dashboard-tiles", 1)),
                                       ("Due today", demo("due-list")), ("Due today, all clear", demo("due-list", 2)), ("SLA performance", demo("sla-gauges"))],
                               ["Start with what needs action today.", "Keep request flow and money side by side, four tiles each.", "Explain every figure in its info tip."],
                               ["Don't add charts or tiles the app does not have.", "Don't highlight a tile unless someone must act."])
        found["AI and Copilot interactions"] = (
            "Varia, the Variable Work Order Copilot: where it appears, and how people stay in control.",
            [("Ask Varia: chat", demo("ask-varia", 1)), ("Ask Varia: site survey", demo("ask-varia", 2)), ("Ask Varia: estimator", demo("ask-varia", 3)), ("Ask Varia: comms", demo("ask-varia", 4)),
             ("Suggested items on pricing", demo("varia-panel", 1)), ("Margin guidance", demo("varia-panel", 2)), ("Waiting", demo("varia-panel", 3)), ("Could not finish", demo("varia-panel", 4)),
             ("Open Varia from a lead", demo("ask-varia", 7))],
            ["Say which lead Varia is reading.", "Show the AI-generated note on every answer.", "Let people edit, copy or ignore a draft.", "Offer suggested questions for each tab."],
            ["Don't send anything to a client on its own.", "Don't add items or change prices until a person confirms.", "Don't use the purple to pink surface for anything that is not AI."])
        return found
    portal.patterns = patterns


def dirham():
    """The dirham symbol on Iconography, and instead of AED in the on-screen examples of the standard components."""
    original = portal.foundations

    def foundations(*args, **kwargs):
        found = original(*args, **kwargs)
        intro, sections = found["Iconography"]
        found["Iconography"] = (intro, [("UAE dirham symbol", '<div class="ds-preview sb-unstyled">' + demo("dirham-symbol") + "</div>"
                                         '<p>Lucide has no dirham icon. Amounts use the official symbol as text, so it follows the size and colour of the number. See Components, Dirham symbol.</p>'), *sections])
        return found
    portal.foundations = foundations
    for c in STANDARD:
        c["demos"] = [[d[0], d[1].replace('<span class="PFX-addon PFX-addon--end">AED</span>', f'<span class="PFX-addon PFX-addon--end">{AED.strip()}</span>'), *d[2:]] for d in c["demos"]]
    filters.DEMO_JS = filters.DEMO_JS.replace("label: 'Value (AED)'", "label: 'Value'").replace("render: (r) => r.value.toLocaleString('en-GB')", f"render: (r) => `{AED}${{r.value.toLocaleString('en-GB')}}`")


def apply():
    pages = portal.PAGES
    if not any(p["slug"] in REMOVED for p in pages):
        return  # already applied
    only_app_dashboard()
    mails.apply()
    dirham()
    theme.apply()
    pages[:] = [p for p in pages if p["slug"] not in REMOVED]
    for p in pages:
        p["related"] = [r for r in p.get("related", []) if r not in REMOVED]
    groups = portal.COMPONENT_GROUPS
    groups[:] = [(g, left) for g, slugs in groups if (left := [s for s in slugs if s not in REMOVED])]
    portal.GROUP_LEVELS[:] = [g for g, _ in groups]
    by = {p["slug"]: p for p in pages}

    keep(by["inputs"], "Input: States", "Input: Icons, prefix and suffix", "Form field: Default and error", "Textarea: Default", "Label: Default")
    keep(by["select-and-dropdown"], "Select: Single select", "Select: States", "Dropdown: Action menu", "Popover: Default")
    keep_states(by["select-and-dropdown"], "Default", "Focus", "Error", "Disabled")

    p = by["checkbox-and-radio"]
    p.update(title="Checkbox", summary="Pick zero or more options, as in the leads filter.", when=["Several answers allowed, as in the leads filter and the row selection."],
             a11y=["Use fieldset and legend for groups.", "Use native inputs."], keys=[("Space", "Toggles the checkbox")])
    keep(p, "Checkbox: Group")
    only(p, "type", "checkbox")
    keep_states(p, "Unchecked", "Checked", "Disabled")

    p = by["date-picker"]
    p.update(summary="Picks one date. For the dashboard dates, see Period picker.", when=["Needed by, visit date and follow-up dates."],
             anatomy=["Label", "Field (calendar icon, value)", "Calendar"], do=["Start the week on Monday."], dont=["Don't force the calendar for dates far in the past."])
    keep(p, "Single date")
    drop_args(p, "preset")
    only(p, "mode", "single")
    p["template"] = p["template"].replace("a.preset", "''")
    next(a for a in p["args"] if a["name"] == "label")["default"] = "Needed by"
    keep_states(p, "Single", "Error", "Disabled")
    p["states"] = [(s[0], {k: v for k, v in s[1].items() if k != "mode"}) for s in p["states"]]

    p = by["tabs"]
    p["when"] = p["when"] + ["For the filled pills above the leads list, see View pills."]
    keep(p, "Underline")
    only(p, "style", "underline")

    p = by["progress-indicators"]
    p.update(when=["Bar: checks done on a step.", "Spinner: short waits, such as Varia reading a file."], anatomy=["Track", "Bar", "Label"])
    p["variants"] = [("Bar", '<div style="max-width:420px"><div class="PFX-hint" id="pgb">2 of 3 checks done</div><div class="PFX-progress" role="progressbar" aria-labelledby="pgb" aria-valuenow="67" aria-valuemin="0" aria-valuemax="100"><span style="width:67%"></span></div></div>'),
                     ("Spinner", '<div style="display:flex;gap:.75rem;align-items:center"><div class="PFX-spinner" role="status" aria-label="Reading the PO"></div><span>Varia is reading the PO…</span></div>')]
    drop_args(p, "steps", "current")
    only(p, "type", "bar", "spinner")
    keep_states(p, "0%", "60%", "100%", "Spinner")

    p = by["toast-notifications"]
    p.update(title="Toasts and messages", summary="Toasts confirm an action, then disappear. A message stays on the page.",
             when=["Toast: confirm a completed action.", "Message: a warning inside the page, such as a low margin."])
    toast = dict(portal.variant_list(p, {c["slug"]: c for c in STANDARD}))["Toast: Trigger"]
    p["variants"] = [("Toast", toast), ("Warning message", f'<div class="PFX-callout PFX-callout--warning" role="note">{ic("triangle-alert")}<div><strong>This request no longer exists</strong>Go back to the leads list.</div></div>')]

    p = by["dialogs-and-modals"]
    p.update(title="Dialogs", summary="Ask for a decision before people continue.", when=["Before sending a quote, deleting leads or leaving unsaved changes.", "For side drawers, see New lead and activity drawers."])
    p["variants"] = [
        ("Unsaved changes", modal("Unsaved changes", "This record has changes that haven't been saved. Save them before leaving?", btn("Cancel", "outline") + btn("Discard", "outline") + btn("Save and continue"))),
        ("Delete leads", modal("Delete 2 leads?", "<b>LEAD-26-00421</b> · Install bollards at loading bay 3<br><b>LEAD-26-00425</b> · Replace gym flooring tiles<br><br>Their quotes, survey and activity log are removed too.", btn("Cancel", "outline") + btn("Delete", "danger"))),
        ("Send the quote", modal("Send quote to the client?", "<b>QUO-26-00352</b> goes to Khalid Al Suwaidi by email with the PDF attached. It is valid for 14 days, until 30 Dec 2026.", btn("Cancel", "outline") + btn("Send"))),
    ]
