"""App components, part 3: menus and popovers, approvals, site survey, page parts and small notes."""
from components_a import AED, COMPONENTS, add, av, ic, inp, menu, spark, tag
from components_b import PHOTO_DROP, REPORT


def pop(label, body, width):
    return f'<div class="PFX-pop" role="dialog" aria-label="{label}" style="width:{width}px">{body}</div>'


def note_item(icon, tone, text, who):
    return f'<li><button type="button"><i class="is-{tone}">{ic(icon, 14)}</i><span>{text}<small>{who}</small></span></button></li>'


add("top-bar-menus", "Top bar menus", "src/components/shell/TopBar.tsx",
    "What opens from the top bar: apps, notifications, settings and your account.",
    ["Opened from the icons in the top bar."],
    ["Surface", "Title", "App tiles, messages or menu items", "Name, role and email (account)"],
    ["Open the lead when a notification is pressed.", "Keep rare demo settings in the Settings menu."],
    ["Don't open two menus at once."],
    ["Esc closes the menu and focus goes back to its button.", "Notification icons are decorative; the text says what happened."],
    ["--surface", "--shadow-lg", "--neutral-100", "--text-muted"],
    [["App launcher", pop("Microsoft 365 apps", '<b>Microsoft 365 apps</b><div class="PFX-apps">' + "".join(f'<button type="button"><i class="is-{t}">{ic(i, 26)}</i>{n}</button>' for i, t, n in [("mail", "teal", "Outlook"), ("messages-square", "purple", "Teams"), ("folder-open", "teal", "SharePoint"), ("file-spreadsheet", "green", "Excel"), ("target", "ink", "Sales CRM"), ("users", "pink", "People")]) + '</div>', 340)],
     ["Notifications", pop("Notifications", '<b>Notifications</b><ul class="PFX-notes">' + note_item("file-text", "ink", "Lead LEAD-26-00421 created in D365.", "Power Automate · 1d ago") + note_item("messages-square", "purple", "Omar Al Falasi approved QUO-26-00352. Sent to Mariam Al Shamsi to approve.", "Omar Al Falasi · 2d ago") + note_item("mail", "teal", "Follow-up 2 sent to the client: work completed, PO still missing.", "Power Automate · 2d ago") + '</ul>', 390)],
     ["Settings", menu([("moon", "Switch to Teams dark theme"), ("eye-off", "Hide Varia survey report drafts"), ("rotate-ccw", "Reset Demo Data")])],
     ["Account", pop("Account", f'<span class="PFX-person"><span class="PFX-online">{av("S", "teal", 48)}<i></i></span><span><b>Sarah Jenkins</b>Senior Account Executive<small>sarah.jenkins@example.com</small></span></span>', 280)]],
    """.PFX-pop{box-sizing:border-box;max-width:100%;display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-pop>b{font-size:14px;line-height:20px;font-weight:600}
.PFX-apps{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.PFX-apps button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border:0;border-radius:var(--radius-md);background:none;color:var(--text);font:400 12px/16px var(--font-body);cursor:pointer}.PFX-apps button:hover,.PFX-notes button:hover{background:var(--neutral-100)}.PFX-apps button:focus-visible,.PFX-notes button:focus-visible{outline:2px solid var(--primary-600);outline-offset:-2px}
.PFX-apps i{display:inline-flex;color:var(--text)}.PFX-apps .is-teal{color:var(--secondary-600)}.PFX-apps .is-purple{color:var(--primary-600)}.PFX-apps .is-green{color:var(--success-600)}.PFX-apps .is-pink{color:var(--magenta-600)}
.PFX-notes.PFX-notes,.PFX-notes.PFX-notes li{margin:0;padding:0}.PFX-notes{display:flex;flex-direction:column;gap:2px;margin:0;padding:0;list-style:none}.PFX-notes button{display:flex;align-items:flex-start;gap:8px;width:100%;padding:8px;border:0;border-radius:var(--radius-md);background:none;color:var(--text);font:400 13px/18px var(--font-body);text-align:start;cursor:pointer}.PFX-notes i{width:28px;height:28px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;background:#52525B;color:#fff}.PFX-notes .is-purple{background:#7200BB}.PFX-notes .is-teal{background:#005F74}.PFX-notes small{display:block;font-size:12px;color:var(--text-muted)}
""", ["PFX-pop", "PFX-apps", "PFX-notes"])


def checks(title, items, on=()):
    return f'<fieldset class="PFX-fieldset"><legend>{title}</legend>' + "".join(f'<label class="PFX-check"><input type="checkbox"{" checked" if x in on else ""}> {x}</label>' for x in items) + '</fieldset>'


add("filter-and-sort", "Filter and sort", "src/components/requests/RequestsView.tsx",
    "Narrow the leads list by channel, type, supervisor or SLA, and change its order.",
    ["Above the leads list, beside the view pills."],
    ["Filter button with a count", "Groups of checkboxes", "Clear filters", "Sort menu with one choice"],
    ["Show how many filters are on: Filter (2).", "Apply each choice at once."],
    ["Don't hide that a filter is on."],
    ["Each group is a fieldset with a legend.", "Sort choices use role=menuitemradio with aria-checked."],
    ["--surface", "--shadow-lg", "--color-primary"],
    [["Filter", pop("Filter leads", '<div class="PFX-filters">' + checks("Channel", ["Client form", "Site app"], ["Site app"]) + checks("Request type", ["Full project", "Additional service"]) + checks("Site supervisor", ["Faisal Al Marzooqi", "Sanjay Pillai", "Noura Al Hammadi"]) + checks("SLA", ["Breached only"], ["Breached only"]) + '<button type="button" class="PFX-btn PFX-btn--outline PFX-btn--sm">Clear filters</button></div>', 260)],
     ["Sort", '<ul class="PFX-cmdmenu" role="menu" aria-label="Sort">' + "".join(f'<li role="none"><button type="button" role="menuitemradio" aria-checked="{"true" if i == 0 else "false"}"><span style="width:16px;display:inline-flex">{ic("check") if i == 0 else ""}</span>{x}</button></li>' for i, x in enumerate(["SLA urgency", "Newest first", "Oldest first", "Value: high to low"])) + '</ul>'],
     ["Buttons", f'<div class="PFX-row"><button type="button" class="PFX-btn PFX-btn--outline PFX-btn--sm" aria-label="Filter by keyword">{ic("search")}</button><button type="button" class="PFX-btn PFX-btn--outline PFX-btn--sm">{ic("list-filter")}Filter (2)</button><button type="button" class="PFX-btn PFX-btn--outline PFX-btn--sm">{ic("arrow-down-wide-narrow")}Sort</button></div>']],
    """.PFX-filters{display:flex;flex-direction:column;gap:12px}.PFX-filters fieldset{margin:0}.PFX-filters legend{margin-bottom:4px;font:600 14px/20px var(--font-body)}
""", ["PFX-filters", "PFX-cmdmenu"])


def period(on, custom="Custom Range"):
    return (f'<div class="PFX-period" role="radiogroup" aria-label="Dashboard period">{ic("calendar-days")}' + "".join(f'<button type="button" role="radio" aria-checked="{"true" if x == on else "false"}">{x}</button>' for x in ("Today", "This Week", "This Month", custom)) + '</div>')


add("period-picker", "Period picker", "src/components/requests/VwoDashboard.tsx, src/components/DateInput.tsx",
    "Chooses the dates the dashboard counts: today, this week, this month or your own range.",
    ["At the top of the dashboard."],
    ["Calendar icon", "Three ready periods", "Custom Range", "From and To", "Cancel and Apply"],
    ["Show the dates on the button once a custom range is set.", "Start the week on Monday."],
    ["Don't change the figures before Apply is pressed."],
    ["The periods are a radio group.", "From and To have visible labels."],
    ["--color-primary", "--neutral-300", "--neutral-200"],
    [["Default", period("Today")],
     ["Custom range set", period("1 Dec – 16 Dec", "1 Dec – 16 Dec")],
     ["Choosing a range", pop("Custom range", '<b>Custom range</b><div class="PFX-range2"><label>From' + inp("From", "01/12/2026") + '</label><label>To' + inp("To", "16/12/2026") + '</label></div><div class="PFX-row" style="justify-content:flex-end"><button type="button" class="PFX-btn PFX-btn--outline PFX-btn--sm">Cancel</button><button type="button" class="PFX-btn PFX-btn--sm">Apply</button></div>', 340)]],
    """.PFX-period{box-sizing:border-box;width:fit-content;max-width:100%;display:inline-flex;align-items:center;gap:2px;min-height:36px;padding:3px 3px 3px 10px;border:1px solid var(--neutral-300);border-radius:10px;background:var(--surface);color:var(--text-muted);overflow-x:auto}.PFX-period .PFX-icon{flex:none;margin-inline-end:6px}
.PFX-period button{flex:none;height:28px;padding:0 12px;border:0;border-radius:8px;background:none;color:var(--text-secondary);font:600 13px var(--font-body);white-space:nowrap;cursor:pointer}.PFX-period button:hover{background:var(--neutral-200)}.PFX-period [aria-checked=true],.PFX-period [aria-checked=true]:hover{background:var(--color-primary);color:#fff}.PFX-period button:focus-visible{outline:2px solid var(--primary-600);outline-offset:1px}
.PFX-range2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.PFX-range2 label{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:12px;color:var(--text-muted)}.PFX-range2 input{width:100%;min-width:0;box-sizing:border-box}
""", ["PFX-period", "PFX-range2"])


def approver(letter, tone, name, state, kind):
    nudge = f'<button type="button" class="PFX-iconbtn" aria-label="Simulate: {name} approves">{ic("rotate-cw", 13)}</button>' if kind == "warn" else ""
    return f'<li class="{"is-now" if kind == "warn" else ""}">{av(letter, tone, 24)}<b>{name}</b>{tag(state, kind, False)}{nudge}</li>'


def approvals(count, *rows):
    return f'<section class="PFX-approvals" aria-label="Approvals"><header>Approvals<span>{count}</span></header><ol>{"".join(rows)}</ol></section>'


def event(text, when, tone, icon):
    return f'<li><i class="is-{tone}">{ic(icon, 12)}</i><span>{text}{f"<small>{when}</small>" if when else ""}</span></li>'


add("approvals", "Approvals", "src/components/requests/Proposals.tsx, requests/PoJobCode.tsx",
    "Who has to approve a quote, in order, and what happened so far.",
    ["On a submitted draft, and behind the Approvals button on the PO step."],
    ["Count", "Avatar and name", "State: Approved, Waiting, Next or Query", "Timeline of events"],
    ["List approvers in the order they decide.", "Highlight only the person it is waiting for."],
    ["Don't ask the second approver until the first has approved."],
    ["Both lists are ordered lists.", "The state is written out, not only coloured."],
    ["--success-600", "--warning-50", "--warning-600", "--neutral-200"],
    [["On a draft", approvals("1 of 2", approver("O", "teal", "Omar Al Falasi", "Approved", "good"), approver("M", "orange", "Mariam Al Shamsi", "Waiting", "warn"))],
     ["First approver waiting", approvals("0 of 2", approver("O", "teal", "Omar Al Falasi", "Waiting", "warn"), approver("M", "orange", "Mariam Al Shamsi", "Next", "neutral"))],
     ["Approval timeline", pop("Approval timeline", '<b>Approval timeline</b><ol class="PFX-events">' + event("QUO-26-00352 submitted for approval by Arjun Menon", "13 Dec 2026", "idle", "arrow-right") + event("Approved by Omar Al Falasi", "14 Dec 2026", "ok", "check") + event("Waiting for Mariam Al Shamsi", "", "warn", "clock-3") + '</ol>', 340)]],
    """.PFX-approvals{box-sizing:border-box;width:100%;max-width:360px;display:flex;flex-direction:column;gap:6px;color:var(--text);font:400 13px/18px var(--font-body)}.PFX-approvals header{display:flex;justify-content:space-between;font-weight:600;color:var(--text-secondary)}.PFX-approvals ol{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.PFX-approvals li{display:flex;align-items:center;gap:10px;min-height:40px;box-sizing:border-box;padding:6px 10px;border:1px solid var(--neutral-300);border-radius:12px;background:var(--surface)}.PFX-approvals li.is-now{background:var(--warning-50)}.PFX-approvals li>b{flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.PFX-approvals li.is-now .PFX-tag{background:var(--surface)}
.PFX-approvals.PFX-approvals ol,.PFX-events.PFX-events{margin:0;padding:0}.PFX-approvals.PFX-approvals li,.PFX-events.PFX-events li{margin:0}
.PFX-events{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}.PFX-events li{position:relative;display:grid;grid-template-columns:20px 1fr;gap:10px;padding-bottom:12px}.PFX-events li:last-child{padding-bottom:0}.PFX-events li:not(:last-child)::before{content:"";position:absolute;inset-inline-start:9px;top:20px;bottom:0;width:2px;background:var(--neutral-300)}
.PFX-events i{width:20px;height:20px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--neutral-200);color:var(--text-muted)}.PFX-events .is-ok{background:var(--success-50);color:var(--success-800)}.PFX-events .is-warn{background:var(--warning-50);color:var(--warning-600)}.PFX-events small{display:block;font-size:12px;color:var(--text-muted)}
""", ["PFX-approvals", "PFX-events"])


def ready(label, on=False):
    return f'<span class="PFX-surveystep{" is-on" if on else ""}"><i>{ic("check", 10) if on else ""}</i>{label}{"<span class=sr-only> done</span>" if on else ""}</span>'


def card(icon, title, sub, body, req=False, right=""):
    star = '<span class="req" aria-hidden="true">*</span>' if req else ""
    return f'<section class="PFX-survey__card" aria-label="{title}"><header><span class="PFX-tile">{ic(icon, 17)}</span><span><b>{title}{star}</b><small>{sub}</small></span>{right}</header>{body}</section>'


def ask(chips=True, recording=False):
    c = '<div class="PFX-row">' + "".join(f'<button type="button" class="PFX-prompt">{ic(i, 13)}{t}</button>' for i, t in [("wand-sparkles", "Tidy into sections"), ("list-checks", "What does Pricing still need?"), ("file-text", "Draft from the request"), ("camera", "Draft from photos")]) + '</div>' if chips else ""
    ph = "Recording… say what you see, then press stop" if recording else "Ask Varia"
    return (f'<div class="PFX-askbox">{c}<div>{spark(20)}<input aria-label="Ask Varia about the survey" placeholder="{ph}"{" disabled" if recording else ""}>'
            f'<button type="button" class="PFX-askbox__mic{" is-on" if recording else ""}" aria-label="{"Stop recording" if recording else "Record a voice note"}">{ic("square" if recording else "mic", 15)}</button><button type="button" class="PFX-askbox__send" aria-label="Send to Varia"{" disabled" if recording else ""}>{ic("arrow-up")}</button></div></div>')


STRIP = (f'<div class="PFX-survey__strip"><div><span class="PFX-eyebrow">Surveyed by</span><span class="PFX-person">{av("N", "green", 24)}<b>Noura Al Hammadi</b></span></div><div><span class="PFX-eyebrow">Visit date</span><b>15 Dec 2026</b></div>'
         f'<div><span class="PFX-eyebrow">Ready to record · 2 of 3</span><span class="PFX-row">{ready("Photos", True)}{ready("Findings", True)}{ready("Report")}</span></div></div>')
NOTES = '<textarea class="PFX-textarea" aria-label="Findings and quantities" rows="3">Measurements: 5 levels, about 640 m² of wall\nAccess: service lift, out of hours only</textarea>'
FINISH = '<div class="PFX-finish"><span><b>Add the survey report to record the survey</b><small>Findings and the survey report are required. Photos are optional.</small><u role="progressbar" aria-label="Ready to record" aria-valuenow="2" aria-valuemin="0" aria-valuemax="3"><s style="width:67%"></s></u></span><button type="button" class="PFX-btn" disabled>Record site survey</button></div>'

add("survey-card", "Site survey", "src/components/requests/SiteSurvey.tsx",
    "The site visit on one page: who and when, photos, findings, report and the record button.",
    ["On Survey & Qualify."],
    ["Header strip: surveyor, visit date, ready to record", "Site photos", "Findings and quantities", "Ask Varia box", "Survey report", "Finish bar"],
    ["Say what is still missing beside the record button.", "Keep the surveyor's own words: Varia only adds or suggests."],
    ["Don't record a Varia report until a person accepts it."],
    ["Steps say done in text for screen readers.", "The microphone button changes its name while recording."],
    ["--neutral-100", "--surface", "--magenta-50", "--success-800", "--varia-surface"],
    [["Full page", f'<div class="PFX-survey">{STRIP}' + card("camera", "Site photos", "Overview, close-ups and access. They go with the quote to Pricing.", PHOTO_DROP) + card("clipboard-list", "Findings and quantities", "What Pricing needs to price the work: sizes, counts, access and anything unusual.", NOTES + ask(), True) + card("file-text", "Survey report", "The signed survey sheet or drawing, saved to SharePoint.", REPORT, True) + FINISH + '</div>'],
     ["Ask Varia box", ask()],
     ["Recording a voice note", ask(False, True)],
     ["Varia draft to review", f'<section class="PFX-draftreview" aria-label="Varia draft of the survey report"><header>{spark(20)}<b>Varia draft · needs your review</b><small>Drafted from your findings and photos · check before you accept</small></header><p>Roof drains on Buildings A and B are blocked with leaves and sand. Access is by the service lift, outside working hours.</p><div class="PFX-row"><button type="button" class="PFX-btn PFX-btn--sm">Accept{ic("check", 12)}</button><button type="button" class="PFX-btn PFX-btn--outline PFX-btn--sm">Edit{ic("pencil", 12)}</button><button type="button" class="PFX-btn PFX-btn--ghost PFX-btn--sm">Reject{ic("x", 12)}</button></div></section>'],
     ["Finish bar", FINISH],
     ["Recorded", f'<div class="PFX-recorded"><i>{ic("check", 13)}</i><b>Survey recorded on 15 Dec 2026</b><span>· Noura Al Hammadi · 4 photos</span></div>']],
    """.PFX-survey{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:12px;background:var(--neutral-100);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-survey__strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1px;border-radius:10px;overflow:hidden;background:var(--neutral-200)}.PFX-survey__strip>div{display:flex;flex-direction:column;gap:6px;padding:12px 14px;background:var(--surface)}
.PFX-surveystep{display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 4px;border-radius:999px;background:var(--neutral-200);color:var(--text-muted);font:600 12px/16px var(--font-body)}.PFX-surveystep i{width:16px;height:16px;box-sizing:border-box;border:1.5px solid var(--neutral-400);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--surface)}.PFX-surveystep.is-on{color:var(--success-800)}.PFX-surveystep.is-on i{background:var(--neutral-800);border-color:var(--success-800);color:var(--surface)}
.PFX-survey__card{display:flex;flex-direction:column;gap:12px;padding:16px 18px;border-radius:10px;background:var(--surface)}.PFX-survey__card header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.PFX-survey__card header>span:nth-child(2){flex:1 1 160px}.PFX-survey__card header b{display:block;font-size:14px;font-weight:600}.PFX-survey__card header small{font-size:12px;color:var(--text-muted)}.PFX-survey__card .req{margin-inline-start:3px;color:var(--error-600)}
.PFX-prompt{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border:1px solid var(--primary-100);border-radius:999px;background:var(--primary-50);color:var(--primary-600);font:400 12px var(--font-body);cursor:pointer}.PFX-prompt:hover{background:var(--primary-100)}.PFX-prompt:focus-visible,.PFX-askbox button:focus-visible{outline:2px solid var(--primary-600);outline-offset:1px}
.PFX-askbox{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:8px;padding:10px 10px 6px;border:1px solid transparent;border-radius:14px;background:linear-gradient(var(--surface),var(--surface)) padding-box,linear-gradient(90deg,#9B00FF,#00829B) border-box;box-shadow:0 1px 6px rgb(155 0 255/.12)}.PFX-askbox:focus-within{box-shadow:0 0 0 3px rgb(155 0 255/.18)}.PFX-askbox>div:last-child{display:flex;align-items:center;gap:8px;padding-inline-start:4px}
.PFX-askbox input{flex:1;min-width:0;height:34px;border:0;outline:0;background:none;color:var(--text);font:400 13px var(--font-body)}.PFX-askbox input::placeholder{color:var(--text-muted);opacity:1}.PFX-askbox__mic,.PFX-askbox__send{width:32px;height:32px;padding:0;border:1px solid var(--primary-100);border-radius:10px;flex:none;display:inline-flex;align-items:center;justify-content:center;background:var(--primary-50);color:var(--primary-600);cursor:pointer}.PFX-askbox__send{border:0;background:linear-gradient(135deg,#9B00FF,#00829B);color:#fff}.PFX-askbox__send:disabled{background:var(--primary-100);color:var(--text-muted);cursor:default}.PFX-askbox__mic.is-on{background:#DE0090;border-color:#DE0090;color:#fff}
.PFX-draftreview{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:10px;padding:12px 14px;border:1px solid var(--primary-200);border-radius:10px;background:var(--varia-surface);color:var(--text);font:400 13px/21px var(--font-body)}.PFX-draftreview header{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:var(--primary-800)}.PFX-draftreview header b{font-weight:600}.PFX-draftreview header small{font-size:11px;color:var(--text-muted)}.PFX-draftreview p{margin:0;padding:10px 12px;border-radius:8px;background:var(--surface)}
.PFX-finish{box-sizing:border-box;width:100%;display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:12px 14px 12px 18px;border-radius:10px;background:var(--surface);color:var(--text);font:400 12px/16px var(--font-body)}.PFX-finish>span{flex:1 1 200px;display:flex;flex-direction:column;gap:2px}.PFX-finish b{font-size:14px;line-height:20px;font-weight:600}.PFX-finish small{font-size:12px;color:var(--text-muted)}.PFX-finish u{display:block;max-width:260px;height:6px;margin-top:6px;border-radius:999px;background:var(--neutral-300);overflow:hidden;text-decoration:none}.PFX-finish s{display:block;height:100%;border-radius:999px;background:var(--success-800)}
.PFX-recorded{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:100%;padding:5px 12px 5px 6px;border-radius:999px;background:var(--neutral-200);color:var(--success-800);font:400 13px/18px var(--font-body)}.PFX-recorded i{width:22px;height:22px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--success-800);color:var(--surface)}.PFX-recorded b{font-weight:600}.PFX-recorded span{color:var(--text-muted)}
""", ["PFX-survey", "PFX-surveystep", "PFX-prompt", "PFX-askbox", "PFX-draftreview", "PFX-finish", "PFX-recorded"])

add("page-title", "Page title and pager", "src/components/ui.tsx, requests/RequestsView.tsx, src/components/SharePointDialog.tsx",
    "The page name with its count, the folder path and the pager under a list.",
    ["At the top of Leads and Activities.", "Folder path: in the SharePoint dialog.", "Pager: under the leads list, 25 leads a page."],
    ["Title", "Count or short note", "Folder path", "Range, selected count and page buttons"],
    ["Update the title when a stage filter is on: Leads at New."],
    ["Don't put buttons in the title row: use the list toolbar."],
    ["The title is the page's h1.", "Page buttons are icon-only, so they need names."],
    ["--font-heading", "--text-muted", "--neutral-200"],
    [["Title with count", '<div class="PFX-pagetitle"><h1>Active Leads</h1><span>21 leads</span></div>'],
     ["Title with a note", '<div class="PFX-pagetitle"><h1>Activities</h1><span>Outlook, Teams and SharePoint activity</span></div>'],
     ["Folder path", f'<nav class="PFX-folderpath" aria-label="SharePoint folder path"><a href="#">Contoso Sales</a>{ic("chevron-right", 12)}<a href="#">Shared Documents</a>{ic("chevron-right", 12)}<span aria-current="page">Variable WO</span></nav>'],
     ["Pager", f'<div class="PFX-pager"><span>1–25 of 42 · 0 selected</span><button type="button" aria-label="Previous page" disabled>{ic("chevron-left")}</button><span>Page 1 of 2</span><button type="button" aria-label="Next page">{ic("chevron-right")}</button></div>']],
    """.PFX-pagetitle{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.PFX-pagetitle h1{margin:0;font:600 20px/28px var(--font-heading);color:var(--text)}.PFX-pagetitle span{font:400 14px/20px var(--font-body);color:var(--text-muted)}
.PFX-folderpath{display:flex;align-items:center;gap:6px;flex-wrap:wrap;color:var(--text-muted);font:400 13px/20px var(--font-body)}.PFX-folderpath a{color:var(--text);text-decoration:none;border-radius:4px}.PFX-folderpath a:hover{text-decoration:underline}.PFX-folderpath a:focus-visible,.PFX-pager button:focus-visible{outline:2px solid var(--primary-600);outline-offset:1px}.PFX-folderpath [aria-current]{font-weight:600;color:var(--text)}
.PFX-pager{box-sizing:border-box;width:100%;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 16px;border-top:1px solid var(--neutral-200);color:var(--text);font:400 12px/16px var(--font-body)}.PFX-pager>span:first-child{flex:1;min-width:120px}.PFX-pager button{width:32px;height:32px;padding:0;border:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:none;color:var(--text);cursor:pointer}.PFX-pager button:hover{background:var(--neutral-100)}.PFX-pager button:disabled{opacity:.4;cursor:default}
""", ["PFX-pagetitle", "PFX-folderpath", "PFX-pager"])

def empty(icon, title, text="", action="", size="md", tone="", card=True):
    """Same markup as src/components/EmptyState.tsx: stack of cards, title, text, next step."""
    cls = " ".join(["PFX-empt", f"is-{size}", *([f"is-{tone}"] if tone else []), *(["is-card"] if card else [])])
    pic = f'<i class="PFX-empt__tile" aria-hidden="true">{ic(icon, 18)}</i>' if size == "sm" else (
        f'<i class="PFX-empt__art" aria-hidden="true"><s><u></u><u></u></s><s><u></u><u></u></s><em>{ic(icon, 30 if size == "lg" else 26)}</em></i>')
    return f'<div class="{cls}">{pic}<div class="PFX-empt__text">{f"<b>{title}</b>" if size == "sm" else f"<h3>{title}</h3>"}{f"<p>{text}</p>" if text else ""}</div>{f"""<div class="PFX-empt__acts">{action}</div>""" if action else ""}</div>'


def go(text, icon="", kind=""):
    return f'<button type="button" class="PFX-btn{" PFX-btn--" + kind if kind else ""} PFX-btn--sm">{text}{ic(icon, 14) if icon else ""}</button>'


add("empty-state", "Empty states", "src/components/EmptyState.tsx",
    "Say what is missing, why, and what to do next. One look for every empty place in the app.",
    ["Large: a whole list, such as Leads.", "Medium: a section, card or drawer, such as drafts or the activity log.", "Small: one row in a small area, such as search results or photos."],
    ["Picture: a stack of work order cards with one Lucide icon", "Title: what is missing", "Text: why, or how to fill it", "Button: the next step, when there is one"],
    ["Name the thing that is missing: No drafts yet, not No data.", "Give one main button when people can fix it here.", "After a search, repeat the words people typed and offer to clear them.", "Use green only when empty is good news, and the Varia colours only for Varia."],
    ["Don't blame people or joke about it.", "Don't use a button that repeats one right next to it.", "Don't use the large size inside a card or drawer."],
    ["The picture is hidden from screen readers: the title says it all.", "After a search or a filter, the state is announced with role=status.", "The button is a real button in the normal tab order."],
    ["--primary-50", "--primary-200", "--primary-800", "--success-50", "--success-800", "--magenta-50", "--neutral-200", "--text-muted", "--font-heading"],
    [["Large: no leads yet", empty("clipboard-list", "No leads yet", "Create a lead when a client asks for work outside the contract. Requests from the site app appear here too.", go("New lead", "plus"), "lg")],
     ["Large: no search match", empty("search-x", "No leads match “elevator”", "Check the spelling, or try a client, site, lead ID or quote number.", go("Clear search"), "lg")],
     ["Large: nothing at this step", empty("clipboard-list", "No leads at Pricing &amp; approval", "Leads appear here when they reach this step.", go("Show all leads"), "lg")],
     ["Medium: no drafts yet", empty("file-plus-2", "No drafts yet", "Create a draft to start pricing. You can add more than one, for example repair and replace, then submit one for approval.", go("New draft", "plus"))],
     ["Medium: no archived drafts", empty("archive", "No archived drafts", "Archive a draft you no longer need from its card or the ⋯ menu in the list. You can restore it here any time.")],
     ["Medium: no activity yet", empty("history", "No activity yet", "Notes, calls, emails and step changes are listed here, newest first.")],
     ["Medium: no notifications", empty("bell-off", "No notifications", "Approvals, client replies and overdue quotes appear here.")],
     ["Good news: all caught up", empty("circle-check", "You’re all caught up", "Nothing is due today. Reminders appear here as leads move through the steps.", tone="good")],
     ["Varia: no message yet", empty("message-square-text", "No message yet", "Choose the channel and message, keep the facts you want, then press <strong>Generate</strong>. Nothing is sent: you copy the draft.", tone="ai")],
     ["Small: no search results", empty("search-x", "No results for “elevator”", "Check the spelling, or try a client, site, lead ID or quote number.", size="sm")],
     ["Small: no photos", empty("image-off", "No photos", "None were added to this survey.", size="sm")],
     ["Small: Varia has no suggestions", empty("package-search", "No items to suggest", "Nothing in the findings matches the item master. Add sizes or quantities to the findings, or add the items yourself.", size="sm", tone="ai")]],
    """.PFX-empt{--tint:var(--primary-50);--edge:var(--primary-200);--ink:var(--primary-800);box-sizing:border-box;width:100%;display:flex;flex-direction:column;align-items:center;gap:16px;padding:32px 20px;text-align:center;color:var(--text-muted);font:400 13px/20px var(--font-body)}
.PFX-empt.is-lg{gap:20px;padding:56px 24px 60px}.PFX-empt.is-sm{flex-direction:row;align-items:flex-start;gap:12px;padding:12px;text-align:start}.PFX-empt.is-card{border:1px solid var(--neutral-200);border-radius:14px;background:var(--surface)}
.PFX-empt.is-good{--tint:var(--success-50);--edge:var(--success-200);--ink:var(--success-800)}.PFX-empt.is-ai{--tint:var(--magenta-50);--ink:var(--primary-600)}
.PFX-empt__art{position:relative;flex:none;display:block;width:112px;height:70px}.is-lg>.PFX-empt__art{width:132px;height:84px}
.PFX-empt__art s{position:absolute;top:14%;left:4%;box-sizing:border-box;width:44%;height:76%;display:flex;flex-direction:column;gap:5px;padding:10px 8px;border:1px solid var(--edge);border-radius:10px;background:var(--tint);text-decoration:none;transform:rotate(-10deg)}.PFX-empt__art s+s{left:auto;right:4%;align-items:flex-end;transform:rotate(10deg)}.PFX-empt__art u{display:block;width:46%;height:4px;border-radius:2px;background:var(--edge)}.PFX-empt__art u+u{width:70%}
.PFX-empt__art em{position:absolute;top:0;left:50%;box-sizing:border-box;width:58px;height:68px;display:flex;align-items:center;justify-content:center;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);box-shadow:var(--shadow-md);color:var(--ink);transform:translateX(-50%)}.is-lg>.PFX-empt__art em{width:68px;height:80px;border-radius:14px}
.PFX-empt__tile{flex:none;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:var(--tint);color:var(--ink)}
.PFX-empt__text{display:flex;flex-direction:column;gap:4px;min-width:0}.PFX-empt .PFX-empt__text>:is(h3,b){margin:0;padding:0;border:0;letter-spacing:normal;font:600 16px/22px var(--font-heading);color:var(--text);text-wrap:balance;overflow-wrap:anywhere}.PFX-empt.is-lg .PFX-empt__text>h3{font-size:18px;line-height:26px}.PFX-empt.is-sm .PFX-empt__text>b{font:600 13px/18px var(--font-body)}.PFX-empt__text p{margin:0;max-width:420px;font-size:13px;line-height:20px;color:var(--text-muted)}.is-sm>.PFX-empt__text p{font-size:12px;line-height:17px}.PFX-empt__text strong{font-weight:600;color:var(--text)}
.PFX-empt__acts{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
""", ["PFX-empt"])

PAGE = '<div class="PFX-paper" role="img" aria-label="First page of the quotation"><u></u>' + "".join(f'<i style="width:{w}%"></i>' for w in (45, 70, 60, 0, 100, 92, 96, 84, 0, 100, 88)) + '<s></s></div>'
add("quote-preview", "Quote preview", "src/components/requests/QuotePreview.tsx",
    "The quotation as the client receives it, in a large dialog with a download button.",
    ["When someone presses a quote's page thumbnail or View PDF."],
    ["Quote number", "Validity chip", "Client and site", "Download PDF", "Close", "PDF viewer"],
    ["Show the real PDF, not a copy of it."],
    ["Don't allow editing here."],
    ["The viewer frame has a title with the quote number.", "Esc closes the dialog."],
    ["--surface", "--neutral-800", "--success-600", "--error-700"],
    [["Valid quote", f'<div class="PFX-qpreview" role="dialog" aria-label="Quotation preview"><header><b>{ic("file-text", 18)}QUO-26-00352</b>{tag("Valid until 30 Dec 2026", "good")}<small>Al Ghurair Properties LLC · Al Ghurair Centre</small><button type="button" class="PFX-btn PFX-btn--sm">Download PDF{ic("download", 14)}</button><button type="button" class="PFX-iconbtn" aria-label="Close">{ic("x")}</button></header><div>{PAGE}</div></div>'],
     ["Expired quote", f'<div class="PFX-qpreview" role="dialog" aria-label="Quotation preview, expired"><header><b>{ic("file-text", 18)}QUO-26-00318</b>{tag("Expired 9 Dec 2026", "bad")}<small>BurJuman Centre Management LLC</small><button type="button" class="PFX-btn PFX-btn--sm">Download PDF{ic("download", 14)}</button><button type="button" class="PFX-iconbtn" aria-label="Close">{ic("x")}</button></header><div>{PAGE}</div></div>']],
    """.PFX-qpreview{box-sizing:border-box;width:100%;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 13px/18px var(--font-body);overflow:hidden}.PFX-qpreview header{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px}.PFX-qpreview header b{display:inline-flex;align-items:center;gap:8px;font-size:16px;font-weight:600}.PFX-qpreview header small{flex:1 1 160px;font-size:12px;color:var(--text-muted)}.PFX-qpreview>div{display:flex;justify-content:center;padding:20px 16px 0;background:#3F3F46}
.PFX-paper{box-sizing:border-box;width:280px;max-width:100%;height:260px;display:flex;flex-direction:column;gap:8px;padding:0 20px;background:#fff}.PFX-paper u{height:30px;margin:0 -20px 8px;background:#410266}.PFX-paper i{height:5px;border-radius:3px;background:#D4D4D8}.PFX-paper s{align-self:flex-end;width:34%;height:12px;margin-top:6px;border-radius:3px;background:#410266}
""", ["PFX-qpreview", "PFX-paper"])

BITS = [(6, 20, 20, "#9B00FF"), (14, 74, 60, "#00829B"), (22, 8, 110, "#DE0090"), (32, 88, 30, "#FF9411"), (43, 6, 75, "#3D6309"), (56, 92, 140, "#9B00FF"), (66, 8, 15, "#FF9411"), (77, 86, 95, "#DE0090"), (86, 14, 45, "#00829B"), (94, 66, 120, "#3D6309")]
add("confetti", "Confetti", "src/components/Confetti.tsx, requests/PoJobCode.tsx",
    "A one-second burst around the button when a PO is recorded and the job code opens.",
    ["Only when a PO is recorded: the end of the process."],
    ["Coloured paper around the pressed button"],
    ["Keep it to about one second.", "Show the result in words as well."],
    ["Don't use it for everyday actions such as Save."],
    ["It is hidden from screen readers and ignores the mouse.", "Don't play it when the person prefers reduced motion."],
    ["--color-primary", "--secondary-600", "--magenta-600", "--warning-500"],
    [["Around the button", '<div><div class="PFX-confetti"><span aria-hidden="true">' + "".join(f'<i style="left:{x}%;top:{y}%;background:{c};transform:rotate({r}deg)"></i>' for x, y, r, c in BITS) + f'</span><button type="button" class="PFX-btn">{ic("circle-check")}Job code created</button></div></div>']],
    """.PFX-confetti{position:relative;display:inline-flex;padding:34px 48px}.PFX-confetti span{position:absolute;inset:0;pointer-events:none}.PFX-confetti i{position:absolute;width:8px;height:5px;border-radius:1px}
""", ["PFX-confetti"])

# Wide examples get a full-width preview tile. The builder looks for the word "appbar" in the markup, so a data attribute carries it.
def dh(value, size="", note=""):
    """An amount with the dirham symbol. Screen readers hear AED."""
    return (f'<span class="PFX-dh{" is-" + size if size else ""}"><span aria-hidden="true">{AED}</span><span class="PFX-dh__sr">AED </span>{value}</span>'
            + (f' <small>{note}</small>' if note else ""))


def dh_row(label, html):
    return f"<div><small>{label}</small>{html}</div>"


add("dirham-symbol", "Dirham symbol", "src/lib/format.ts, public/fonts/dirham-official.woff2",
    "The official UAE dirham symbol, for every amount people see on screen.",
    ["Every amount in the app: tiles, tables, quotes, drafts and totals.", "As the prefix of a field for an amount.", "Use AED instead in text that leaves the app: emails, WhatsApp, PDFs and Excel. Most devices don't have the symbol yet."],
    ["Symbol: Unicode U+20C3, from a one-symbol font", "Narrow space (U+202F), so the symbol and number stay on one line", "Number with thousands separators"],
    ["Put the symbol before the number, in Arabic too.", "Give it the same size, weight and colour as the number.", "Say before VAT or with VAT next to the amount.", "In the app, use formatAED(). It adds the symbol and the space."],
    ["Don't show the symbol and AED together.", "Don't redraw, stretch or tilt the symbol.", "Don't use Dhs, DH or د.إ."],
    ["Screen readers may skip the symbol: hide it from them and add the word AED, as in these examples.", "Keep the contrast of normal text: 4.5:1 or more."],
    ["--font-body", "--font-heading", "--text", "--text-muted", "--success-700"],
    [["Symbol", f'<div class="PFX-dhs"><b class="PFX-dhs__big" role="img" aria-label="UAE dirham symbol">{AED.strip()}</b><dl><dt>Unicode</dt><dd>U+20C3</dd><dt>HTML</dt><dd>&amp;#x20C3;</dd><dt>JavaScript</dt><dd>\\u20C3</dd><dt>Font</dt><dd>dirham-official.woff2</dd><dt>SVG</dt><dd>src/brand/dirham.svg</dd></dl></div>'],
     ["Sizes", '<div class="PFX-dhlist">' + dh_row("Draft total, 28", dh("121,293", "xl", "before VAT")) + dh_row("Dashboard tile, 20", dh("163.4K", "lg")) + dh_row("Table and text, 14", dh("16,903")) + dh_row("Small note, 12", dh("3,990", "sm")) + "</div>"],
     ["Formats", '<div class="PFX-dhlist">' + dh_row("Whole amount", dh("5,510")) + dh_row("Short, for tiles", dh("130.4K")) + dh_row("Range", dh("25k–100k")) + dh_row("Zero", dh("0")) + "</div>"],
     ["Colours", '<div class="PFX-dhlist">' + dh_row("Normal", dh("33,000", "lg")) + dh_row("PO received", dh("16,903", "lg is-good")) + dh_row("Muted", dh("1,250", "lg is-muted")) + "</div>"],
     ["In a field", f'<div class="PFX-field" style="width:100%;max-width:320px"><label class="PFX-label" for="dhf">PO value before VAT (AED)</label><div class="PFX-input-group"><span class="PFX-addon" aria-hidden="true">{AED.strip()}</span><input class="PFX-input" id="dhf" inputmode="decimal" value="16,903"></div></div>'],
     ["On screen or sent out", '<div class="PFX-dhlist">' + dh_row("On screen: the symbol", dh("121,293")) + dh_row("Email, WhatsApp, PDF, Excel: AED", "<span>AED 121,293</span>") + "</div>"]],
    """.PFX-dh{display:inline-block;white-space:nowrap;color:var(--text);font:600 14px/20px var(--font-body);font-variant-numeric:tabular-nums}.PFX-dh.is-xl{font:800 28px/34px var(--font-heading)}.PFX-dh.is-lg{font-size:20px;line-height:28px}.PFX-dh.is-sm{font-size:12px;line-height:16px}.PFX-dh.is-good{color:var(--success-700)}.PFX-dh.is-muted{color:var(--text-muted)}
.PFX-dh__sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.PFX-dhlist{width:100%;display:flex;flex-direction:column;color:var(--text);font:600 14px/20px var(--font-body)}.PFX-dhlist>div{position:relative;display:flex;align-items:center;gap:8px;min-height:44px;border-bottom:1px solid var(--neutral-200)}.PFX-dhlist>div:last-child{border-bottom:0}.PFX-dhlist small{font:400 12px/16px var(--font-body);color:var(--text-muted)}.PFX-dhlist>div>small:first-child{flex:1}
.PFX-dhs{display:flex;align-items:center;gap:28px;flex-wrap:wrap}.PFX-dhs__big{display:flex;align-items:center;justify-content:center;width:112px;height:112px;border-radius:16px;background:var(--primary-50);color:var(--primary-800);font:400 64px/1 var(--font-body)}.PFX-dhs dl{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin:0;font:400 13px/20px var(--font-body)}.PFX-dhs dt{margin:0;color:var(--text-muted)}.PFX-dhs dd{margin:0;color:var(--text);font-family:var(--font-mono)}
""", ["PFX-dh", "PFX-dhlist", "PFX-dhs"])

WIDE = {"ask-varia": range(7), "client-message": range(4), "varia-panel": range(5), "top-bar": [0], "command-bar": [0, 1, 2], "record-header": [0, 1, 2], "stage-progress": [0, 2], "form-sections": [0], "dashboard-tiles": [0, 1],
        "due-list": [0], "record-cards": [0], "price-table": [0, 1, 2], "draft-card": [0], "survey-photos": [0], "po-card": [0],
        "survey-card": [0], "period-picker": [0, 1], "attach-file": [0, 4], "page-title": [3], "quote-preview": [0], "empty-state": [0, 1, 2]}
for _c in COMPONENTS:
    for _i in WIDE.get(_c["slug"], []):
        _t, _h = _c["demos"][_i]
        _end = min(x for x in (_h.find(" "), _h.find(">")) if x > 0)
        _c["demos"][_i] = [_t, _h[:_end] + ' data-tile="appbar"' + _h[_end:]]
