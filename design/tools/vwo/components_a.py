"""App components, part 1: status, people, cards, shell, records, lists, dashboard.
Each entry: slug, name, source file(s), summary, when, anatomy, do, dont, a11y, tokens, demos, css."""


def ic(n, s=16, extra=""):
    return f'<i data-lucide="{n}" class="PFX-icon{(" " + extra) if extra else ""}" style="width:{s}px;height:{s}px" aria-hidden="true"></i>'


def av(letter, tone="purple", size=28):
    return f'<span class="PFX-person__dot PFX-tone-{tone}" style="width:{size}px;height:{size}px;font-size:{round(size * .43)}px" aria-hidden="true">{letter}</span>'


def tag(text, tone="neutral", dot=True):
    return f'<span class="PFX-tag PFX-tag--{tone}">{"<i></i>" if dot else ""}{text}</span>'


def spark(size=20):
    """Varia's two sparkles (requests/VariaIcon.tsx). The shape and gradient are in the Varia panel styles."""
    return f'<span class="PFX-spark" style="width:{size}px;height:{size}px" aria-hidden="true"></span>'


def info(label):
    return f'<button type="button" class="PFX-info" aria-label="About {label}">{ic("info", 14)}</button>'


AED = "\u20C3\u202F"
COMPONENTS = []


def add(slug, name, src, summary, when, anatomy, do, dont, a11y, tokens, demos, css, classes=()):
    COMPONENTS.append({"slug": slug, "name": name, "source": src, "group": "custom", "maturity": "beta", "summary": summary, "when": when + [f"In the app: {src}"],
                       "anatomy": anatomy, "do": do, "dont": dont, "a11y": a11y, "tokens": tokens, "demos": demos, "classes": list(classes), "css": css})


add("status-chips", "Status chips", "src/components/ui.tsx, requests/RequestsView.tsx, requests/QuoteCard.tsx",
    "Short labels for SLA, stage and quote state.",
    ["Show where a lead, quote or timer stands.", "Use a dot for time-based states, such as SLA."],
    ["Container", "Dot (time-based states)", "Label"],
    ["Keep the label to three words.", "Use the same tone for the same state everywhere."],
    ["Don't use green backgrounds for success in tables: use grey with green text.", "Don't make chips clickable: use view pills."],
    ["The label carries the meaning; the dot and colour only support it."],
    ["--neutral-100", "--success-600", "--warning-50", "--warning-600", "--error-50", "--error-600", "--radius-md"],
    [["SLA and status", '<div class="PFX-row">' + tag("Neutral", "neutral", False) + tag("On track", "good") + tag("Due today", "warn") + tag("Overdue", "bad") + tag("In approval", "info") + '</div>'],
     ["Lead stage", '<div class="PFX-row"><span class="PFX-stage PFX-stage--new">New</span><span class="PFX-stage PFX-stage--survey">Survey &amp; Qualify</span><span class="PFX-stage PFX-stage--pricing">Pricing &amp; Quotation</span><span class="PFX-stage PFX-stage--po">PO &amp; Job Code</span></div>'],
     ["Quote state", '<div class="PFX-row"><span class="PFX-qstate">Draft</span><span class="PFX-qstate PFX-qstate--pending">Pending approval</span><span class="PFX-qstate PFX-qstate--ok">Approved quote</span><span class="PFX-qstate PFX-qstate--ok">Sent to client</span><span class="PFX-qstate PFX-qstate--bad">Expired</span></div>'],
     ["Margin", '<div class="PFX-row"><span class="PFX-margin PFX-margin--good">28.4% margin</span><span class="PFX-margin PFX-margin--warn">19.0% margin</span><span class="PFX-margin PFX-margin--bad">11.2% margin</span></div>']],
    """.PFX-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.PFX-tag{display:inline-flex;align-items:center;gap:6px;padding:2px 10px;border-radius:var(--radius-md);font:600 12px/20px var(--font-body);white-space:nowrap;background:var(--neutral-100);color:var(--text-secondary)}
.PFX-tag>i{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.PFX-tag--good{color:var(--success-600)}
.PFX-tag--warn{background:var(--warning-50);color:var(--warning-600)}
.PFX-tag--bad{background:var(--error-50);color:var(--error-700)}
.PFX-tag--info{background:var(--primary-50);color:var(--primary-800)}
.PFX-stage{display:inline-block;padding:3px 10px;border-radius:999px;font:600 12px/18px var(--font-body);white-space:nowrap;background:var(--magenta-50);color:var(--text)}
.PFX-stage--survey{color:var(--secondary-700)}
.PFX-stage--pricing{background:var(--neutral-200);color:var(--success-800)}
.PFX-stage--po{background:var(--warning-50);color:var(--warning-600)}
.PFX-qstate{padding:3px 10px;border:1px solid var(--neutral-300);border-radius:999px;font:700 11px/16px var(--font-body);letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;background:var(--neutral-100);color:var(--text-secondary)}
.PFX-qstate--pending{background:var(--warning-50);color:var(--warning-600);border-color:var(--warning-200)}
.PFX-qstate--ok{background:var(--neutral-200);color:var(--success-800);border-color:var(--neutral-200)}
.PFX-qstate--bad{background:var(--error-50);color:var(--error-700);border-color:var(--error-50)}
.PFX-margin{display:inline-flex;padding:3px 8px;border-radius:8px;font:600 12px/18px var(--font-body);white-space:nowrap}
.PFX-margin--good{background:var(--success-50);color:var(--success-800)}
.PFX-margin--warn{background:var(--warning-50);color:var(--warning-600)}
.PFX-margin--bad{background:var(--error-50);color:var(--error-700)}
""", ["PFX-tag", "PFX-stage", "PFX-qstate", "PFX-margin"])

add("people", "People and clients", "src/lib/avatar.ts, requests/RequestForm.tsx",
    "One-initial avatars with a soft tint that stays the same for each name.",
    ["Show the owner, approver or client beside their name."],
    ["Circle with one initial", "Name", "Role or company (optional)"],
    ["Pick the tint from the name, so a person looks the same on every screen.", "Use one initial, also for companies."],
    ["Don't use the tint to mean status.", "Don't show an avatar without a name nearby."],
    ["The circle is hidden from screen readers; the name beside it is read."],
    ["--primary-100", "--secondary-50", "--warning-50", "--magenta-50", "--success-50"],
    [["Tones", '<div class="PFX-row">' + av("O", "purple") + av("S", "teal") + av("R", "orange") + av("M", "pink") + av("A", "green") + '</div>'],
     ["With a name", f'<div class="PFX-row" style="gap:20px"><span class="PFX-person">{av("O", "orange", 24)}<span>Omar Al Falasi</span></span><span class="PFX-person">{av("S", "teal", 24)}<span>Sarah Jenkins</span></span></div>'],
     ["Online, as in the record header", f'<span class="PFX-person"><span class="PFX-online">{av("F", "pink", 36)}<i></i></span><span><b>Faisal Al Marzooqi</b><small>Owner</small></span></span>'],
     ["Client, record header size", f'<span class="PFX-person">{av("A", "purple", 40)}<span><b>Al Ghurair Properties</b><small>Reef Mall, Deira</small></span></span>']],
    """.PFX-person{display:inline-flex;align-items:center;gap:8px;min-width:0;font:400 13px/18px var(--font-body);color:var(--text)}
.PFX-person b{display:block;font-weight:600;font-size:14px}.PFX-person small{display:block;font-size:12px;color:var(--text-muted)}
.PFX-person__dot{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;flex:none;font-family:var(--font-body);font-weight:600;line-height:1}
.PFX-online{position:relative;display:inline-flex}.PFX-online i{position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;box-sizing:border-box;border:2px solid var(--surface);border-radius:50%;background:var(--success-600)}
.PFX-tone-purple{background:var(--primary-100);color:var(--primary-800)}
.PFX-tone-teal{background:var(--secondary-50);color:var(--secondary-700)}
.PFX-tone-orange{background:var(--warning-50);color:var(--warning-600)}
.PFX-tone-pink{background:var(--magenta-50);color:var(--magenta-700)}
.PFX-tone-green{background:var(--success-50);color:var(--success-800)}
""", ["PFX-person", "PFX-person__dot", "PFX-tone-*"])


def fact(label, value, note="", cls=""):
    return f'<div class="PFX-fact {cls}"><span>{label}</span><b>{value}</b><small>{note}</small></div>'


add("record-cards", "Record cards and facts", "src/components/requests/PoJobCode.tsx, requests/RequestPanel.tsx",
    "The white card used on record pages, with fact strips and a label and value row.",
    ["Group one topic on a record page.", "Show three or four key figures in a strip."],
    ["Card", "Icon tile", "Title and note", "Fact strip", "Label and value row"],
    ["Put the most important fact first.", "Use tabular figures for money and IDs."],
    ["Don't nest a bordered card in another: use the grey strip."],
    ["Give each card an aria-label or a heading.", "Keep the reading order: label, value, note."],
    ["--surface", "--neutral-200", "--neutral-100", "--magenta-50", "--text-muted"],
    [["Card with a fact strip", f'<section class="PFX-panelcard" aria-label="Job code"><div class="PFX-panelcard__head"><span class="PFX-tile">{ic("key-round", 18)}</span><span><b>Job code</b><small>Costs are charged to this code, not the parent code.</small></span></div><div class="PFX-facts">'
      + fact("Job code", "VJ-20418", "Active · opened by Finance", "is-good") + fact("PO value", AED + "24,600", "Before VAT") + fact("Budget", AED + "24,600", "For this job") + fact("Budget consumed", AED + "9,840", "40% · from CAFM") + '</div></section>'],
     ["Label and value row", '<section class="PFX-panelcard" style="max-width:380px" aria-label="Contract"><dl class="PFX-snap"><div><dt>Contract</dt><dd>AGP-FM-2291</dd></div></dl></section>']],
    """.PFX-panelcard{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:14px;padding:18px 20px;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);box-shadow:var(--card-shadow);color:var(--text);font:400 13px/19px var(--font-body)}
.PFX-panelcard__head{display:flex;align-items:flex-start;gap:12px}
.PFX-panelcard__head b{display:block;font-size:16px;line-height:22px;font-weight:700}.PFX-panelcard__head small{font-size:13px;line-height:18px;color:var(--text-muted)}
.PFX-tile{width:36px;height:36px;border-radius:10px;flex:none;display:inline-flex;align-items:center;justify-content:center;background:var(--magenta-50);color:var(--text)}
.PFX-eyebrow{font:600 11px/16px var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)}
.PFX-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding:12px;border-radius:14px;background:var(--neutral-100)}
.PFX-fact{display:flex;flex-direction:column;gap:4px;min-width:0;padding:14px 16px;border-radius:12px;background:var(--surface)}
.PFX-fact>span,.PFX-fact>small{font-size:12px;line-height:16px;color:var(--text-muted)}
.PFX-fact>b{font-size:18px;line-height:24px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.PFX-fact.is-good>small{color:var(--success-600);font-weight:600}
.PFX-snap{margin:0}.PFX-snap>div{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--neutral-200)}.PFX-snap>div:last-child{border:0}
.PFX-snap dt{font:600 11px/16px var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)}.PFX-snap dd{margin:0;font-weight:600;font-size:14px;text-align:end;font-variant-numeric:tabular-nums}
.PFX-info{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:none;color:var(--text-muted);cursor:help}
.PFX-info:hover{color:var(--primary-600);background:var(--primary-50)}.PFX-info:focus-visible{outline:2px solid var(--primary-600);outline-offset:1px}
""", ["PFX-panelcard", "PFX-tile", "PFX-facts", "PFX-fact", "PFX-snap", "PFX-eyebrow", "PFX-info"])

add("view-pills", "View pills and switches", "src/components/ui.tsx, requests/VwoDashboard.tsx, requests/Proposals.tsx, requests/RequestTabs.tsx",
    "Compact controls that change what a list or panel shows.",
    ["Filter a list by group.", "Switch between cards and list.", "Pick one option in a form, such as request type."],
    ["Pill or segment", "Label", "Count (optional)"],
    ["Show the count when it helps people choose.", "Keep one selected at all times."],
    ["Don't use pills for page navigation.", "Don't wrap segments over more than two lines."],
    ["Filters use role=tablist with aria-selected; form choices use role=radiogroup with aria-checked."],
    ["--primary-50", "--primary-200", "--primary-800", "--neutral-200"],
    [["List filter", '<div class="PFX-vpills" role="tablist" aria-label="Leads"><button role="tab" aria-selected="true">All <span>18</span></button><button role="tab" aria-selected="false">New <span>6</span></button><button role="tab" aria-selected="false">Pricing &amp; approval <span>7</span></button><button role="tab" aria-selected="false">PO &amp; Job Code <span>5</span></button></div>'],
     ["Segmented", '<div class="PFX-segs" role="tablist" aria-label="Task type"><button role="tab" aria-selected="true">All <span>9</span></button><button role="tab" aria-selected="false">Quotes <span>4</span></button><button role="tab" aria-selected="false">Approvals and checks <span>5</span></button></div>'],
     ["Cards or list", f'<div class="PFX-viewsw" role="radiogroup" aria-label="Show drafts as"><button role="radio" aria-checked="true" aria-label="Cards">{ic("layout-grid")}</button><button role="radio" aria-checked="false" aria-label="List">{ic("list")}</button></div>'],
     ["Form choice", '<div class="PFX-choice" role="radiogroup" aria-label="Request type"><button role="radio" aria-checked="true">Additional service</button><button role="radio" aria-checked="false">Full project (AC, MEP)</button></div>']],
    """.PFX-vpills{display:flex;gap:8px;flex-wrap:wrap}
.PFX-vpills button{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border:1px solid var(--neutral-200);border-radius:999px;background:var(--surface);color:var(--text-secondary);font:600 13px var(--font-body);cursor:pointer}
.PFX-vpills button:hover{background:var(--neutral-100);color:var(--text)}
.PFX-vpills button span{font-weight:500;opacity:.75}
.PFX-vpills [aria-selected=true],.PFX-vpills [aria-pressed=true]{color:var(--primary-800);background:var(--primary-50);border-color:var(--primary-200)}
.PFX-vpills button:focus-visible,.PFX-segs button:focus-visible,.PFX-viewsw button:focus-visible,.PFX-choice button:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-segs{display:inline-flex;flex-wrap:wrap;gap:2px;padding:4px;border-radius:12px;background:var(--neutral-200)}
.PFX-segs button{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 14px;border:0;border-radius:10px;background:none;font:600 14px var(--font-body);color:var(--text-secondary);cursor:pointer}
.PFX-segs button span{font-weight:400}.PFX-segs [aria-selected=true]{background:var(--surface);color:var(--text);box-shadow:var(--shadow-sm)}
.PFX-viewsw{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--neutral-300);border-radius:999px;background:var(--surface)}
.PFX-viewsw button{display:inline-flex;align-items:center;justify-content:center;width:32px;height:26px;padding:0;border:0;border-radius:999px;background:none;color:var(--text-muted);cursor:pointer}
.PFX-viewsw [aria-checked=true]{background:var(--neutral-100);color:var(--text)}
.PFX-choice{display:flex;gap:12px;flex-wrap:wrap}
.PFX-choice button{height:38px;padding:0 18px;border:1px solid var(--neutral-300);border-radius:999px;background:var(--surface);color:var(--text);font:400 14px var(--font-body);cursor:pointer}
.PFX-choice button:hover{background:var(--neutral-100)}.PFX-choice [aria-checked=true]{background:var(--color-primary);border-color:var(--color-primary);color:var(--color-on-primary);font-weight:600}
""", ["PFX-vpills", "PFX-segs", "PFX-viewsw", "PFX-choice"])

add("top-bar", "Top bar", "src/components/shell/TopBar.tsx",
    "The purple bar with app launcher, global search, notifications, help and account.",
    ["At the top of every screen."],
    ["App launcher", "Product and area", "Search with / shortcut", "Notifications, settings, help", "Account"],
    ["Keep it 52 px high.", "Search leads, sites, contracts, quotes and POs from one field."],
    ["Don't put page actions here: use the command bar."],
    ["Every icon button has a name.", "Search is a combobox; arrow keys move, Enter opens, Esc clears."],
    ["--color-primary", "--secondary-50", "--secondary-700", "--magenta-600"],
    [["Default", f'<header class="PFX-topbar"><button type="button" aria-label="App launcher">{ic("grip", 18)}</button><b>Dynamics 365</b><span class="PFX-topbar__area">AGFS Variable Work Orders</span><label class="PFX-topbar__search">{ic("search")}<input type="search" aria-label="Search" placeholder="Search leads, sites, contracts, quote, PO…"><kbd>/</kbd></label><span class="PFX-topbar__acts"><button type="button" aria-label="Notifications, 3 new">{ic("bell", 18)}<em>3</em></button><button type="button" aria-label="Settings">{ic("settings", 18)}</button><button type="button" aria-label="Help">{ic("circle-question-mark", 18)}</button><button type="button" class="PFX-topbar__me" aria-label="Your account">S</button></span></header>'],
     ["Search results", f'<div class="PFX-results" role="listbox" aria-label="Search results"><div class="PFX-eyebrow">Leads</div><div role="option" aria-selected="true">{ic("target")}<span><b>VWO-2051 · Al Ghurair Properties</b><small>Pricing &amp; Quotation · Reef Mall · Replace two rooftop units</small></span></div><div role="option" aria-selected="false">{ic("target")}<span><b>VWO-2047 · Al Ghurair Foods</b><small>New · Jebel Ali plant · Repair loading bay lights</small></span></div></div>']],
    """.PFX-topbar{container-type:inline-size;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:8px;height:52px;padding:0 12px;background:#410266;color:#fff;font:400 14px var(--font-body)}
.PFX-topbar>b,.PFX-topbar__area{flex:none}.PFX-topbar>b{font-size:17px;font-weight:600;letter-spacing:-.01em;white-space:nowrap}
.PFX-topbar__area{padding-inline-start:12px;border-inline-start:1px solid rgb(255 255 255/.3);color:rgb(255 255 255/.85);white-space:nowrap}
.PFX-topbar button{position:relative;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:0;border-radius:999px;background:none;color:#fff;cursor:pointer}
.PFX-topbar button:hover{background:rgb(255 255 255/.1)}.PFX-topbar button:focus-visible{outline:2px solid #fff}
.PFX-topbar button em{position:absolute;top:2px;inset-inline-end:0;min-width:16px;height:16px;border-radius:999px;background:#DE0090;font:600 10px/16px var(--font-body);text-align:center}
.PFX-topbar__search{flex:1 1 200px;max-width:560px;min-width:0;display:flex;align-items:center;gap:8px;height:36px;margin-inline-start:16px;padding:0 12px;border:1px solid rgb(255 255 255/.08);border-radius:8px;background:rgb(255 255 255/.09);box-sizing:border-box}
.PFX-topbar__search:focus-within{background:#fff;color:#2A2320}
.PFX-topbar__search input{flex:1;min-width:0;border:0;outline:0;background:none;color:inherit;font:400 14px var(--font-body)}.PFX-topbar__search input::placeholder{color:inherit;opacity:.75}
.PFX-topbar__search kbd{padding:0 6px;border:1px solid currentColor;border-radius:6px;font:400 12px/18px var(--font-body);opacity:.8}
.PFX-topbar__acts{display:flex;gap:6px;margin-inline-start:auto}
.PFX-topbar .PFX-topbar__me{flex:none;width:34px;height:34px;background:#DFF8FA;color:#005F74;font:600 14px var(--font-body)}.PFX-topbar .PFX-topbar__me:hover{background:#8AEDF4}
.PFX-results{box-sizing:border-box;width:100%;max-width:560px;padding:8px;border-radius:var(--radius-lg);background:var(--surface);color:var(--text);box-shadow:var(--shadow-lg);border:1px solid var(--neutral-200);font:400 14px/20px var(--font-body)}
.PFX-results .PFX-eyebrow{padding:8px 10px 4px}.PFX-results [role=option]{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:var(--radius-md);cursor:pointer}
.PFX-results [aria-selected=true],.PFX-results [role=option]:hover{background:var(--neutral-100)}.PFX-results b{display:block;font-weight:600}.PFX-results small{display:block;font-size:12px;color:var(--text-muted)}
@container(max-width:860px){.PFX-topbar__area{display:none}}@container(max-width:560px){.PFX-topbar>b,.PFX-topbar__search kbd{display:none}.PFX-topbar__search{margin:0}}
""", ["PFX-topbar", "PFX-results"])


def side(closed=False):
    def item(icon, label, cur=False, count="", cls=""):
        c = ' aria-current="page"' if cur else ""
        if closed:
            return f'<a href="#"{c} aria-label="{label}">{ic(icon)}</a>'
        return f'<a href="#"{c} class="{cls}">{ic(icon)}<span>{label}</span>{f"<em>{count}</em>" if count else ""}</a>'
    brand = '<div class="PFX-rail__brand"><i>A</i>' + ('' if closed else '<span><b>Al Ghurair FM</b><small>Variable work orders</small></span>') + '</div>'
    t = ic("chevron-right" if closed else "chevron-left", 14)
    toggle = f'<button type="button" class="PFX-rail__toggle" aria-expanded="{"false" if closed else "true"}" aria-label="{"Expand" if closed else "Collapse"} navigation">{t}</button>'
    if closed:
        return f'<nav class="PFX-rail PFX-rail--closed" aria-label="Main navigation">{brand}{toggle}<div class="PFX-rail__scroll">{item("layout-dashboard", "Dashboard")}<hr>{item("target", "Leads", True)}</div></nav>'
    pinned = "".join(f'<a href="#" class="PFX-rail__rec">{av(i, t, 20)}<span>{n}</span>{ic("pin", 13)}</a>' for i, t, n in [("A", "purple", "VWO-2051 · Al Ghurair Properties"), ("R", "orange", "VWO-2039 · Reef Mall")])
    return (f'<nav class="PFX-rail" aria-label="Main navigation">{brand}{toggle}<div class="PFX-rail__scroll">{item("layout-dashboard", "Dashboard")}<p class="PFX-eyebrow">Quick access</p>{item("clock", "Recent", cls="is-quiet")}{item("pin", "Pinned", cls="is-quiet")}{pinned}<p class="PFX-eyebrow">Sales</p>{item("target", "Leads", True, "18")}</div></nav>')


add("record-sidebar", "Record sidebar", "src/components/shell/Sidebar.tsx",
    "Main navigation with recent and pinned leads. Collapses to icons.",
    ["On every screen wider than 768 px. On mobile it opens as a drawer."],
    ["Brand tile", "Collapse button on the edge", "Sections", "Recent and pinned leads", "Current item with a dark edge"],
    ["Keep the list highlighted while one of its records is open.", "Show a tooltip with the name when collapsed."],
    ["Don't go over two levels.", "Don't hide the number of open leads."],
    ["Use nav with a label and aria-current=page.", "The collapse button says what it will do."],
    ["--surface", "--neutral-200", "--neutral-900", "--text-muted"],
    [["Open", side()], ["Collapsed", side(True)]],
    """.PFX-rail{box-sizing:border-box;position:relative;width:232px;min-height:340px;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--neutral-200);color:var(--text);font:400 13px/18px var(--font-body)}
.PFX-rail--closed{width:56px}
.PFX-rail__brand{display:flex;align-items:center;gap:10px;min-height:60px;box-sizing:border-box;padding:12px 16px;border-bottom:1px solid var(--neutral-200)}
.PFX-rail--closed .PFX-rail__brand{justify-content:center;padding:12px 0}
.PFX-rail__brand i{width:30px;height:30px;border-radius:8px;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#00829B,#1DCEDA);color:#fff;font:600 13px var(--font-body)}
.PFX-rail__brand b{display:block;font-size:14px;font-weight:600}.PFX-rail__brand small{display:block;font-size:11px;line-height:14px;letter-spacing:.04em;text-transform:uppercase;color:var(--text-muted)}
.PFX-rail__toggle{position:absolute;top:16px;inset-inline-end:-13px;width:26px;height:26px;padding:0;border:1px solid var(--neutral-300);border-radius:50%;background:var(--surface);color:var(--primary-600);box-shadow:var(--shadow-sm);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.PFX-rail__scroll{padding:10px 10px 16px}.PFX-rail__scroll hr{border:0;border-top:1px solid var(--neutral-200);margin:8px 6px}.PFX-rail .PFX-eyebrow{margin:0;padding:14px 10px 4px}
.PFX-rail a{position:relative;display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:6px;color:inherit;text-decoration:none}
.PFX-rail--closed a{justify-content:center;padding:0}
.PFX-rail a:hover{background:var(--neutral-100)}.PFX-rail a span:not(.PFX-person__dot){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.PFX-rail a em{font-style:normal;font-size:12px;color:var(--text-muted)}.PFX-rail .is-quiet{color:var(--text-muted);font-weight:600}
.PFX-rail a[aria-current]{background:var(--neutral-200);font-weight:600}.PFX-rail a[aria-current]::before{content:"";position:absolute;inset-block:0;inset-inline-start:0;width:3px;border-start-start-radius:6px;border-end-start-radius:6px;background:var(--neutral-900)}
.PFX-rail a:focus-visible,.PFX-rail__toggle:focus-visible{outline:2px solid var(--primary-600);outline-offset:1px}
.PFX-rail__rec{font-size:12px}.PFX-rail__rec>svg{color:var(--primary-600)}
""", ["PFX-rail", "PFX-rail--closed"])


def menu(items):
    out = ""
    for it in items:
        if isinstance(it, str):
            out += f'<li class="PFX-eyebrow" role="presentation">{it}</li>'
        else:
            out += f'<li role="none"><button type="button" role="menuitem">{ic(it[0]) if it[0] else ""}{it[1]}</button></li>'
    return f'<ul class="PFX-cmdmenu" role="menu">{out}</ul>'


def cmdbar(actions):
    return (f'<div class="PFX-cmdbar" role="toolbar" aria-label="Commands"><button type="button" aria-label="Back">{ic("arrow-left")}</button><hr>{actions}'
            f'<button type="button">{ic("refresh-cw")}Refresh</button><button type="button" aria-label="More commands">{ic("ellipsis")}</button></div>')


add("command-bar", "Command bar", "src/components/CommandBar.tsx, requests/RequestsView.tsx",
    "A slim row under the top bar with back, page actions, refresh and a More menu.",
    ["At the top of every page and record."],
    ["Back", "Page actions", "Refresh", "More commands (…)"],
    ["Keep labels to one or two words.", "Put sharing in the More menu."],
    ["Don't put the main action only here: repeat it as a button on the page."],
    ["Use role=toolbar with a label.", "Back and More are icon-only, so they need names."],
    ["--neutral-200", "--surface", "--text-secondary"],
    [["Record page", cmdbar('<button type="button" disabled>Save</button>')],
     ["Leads page", cmdbar(f'<button type="button" class="is-main">{ic("plus")}New lead</button><button type="button">{ic("file-spreadsheet")}Export to Excel</button>')],
     ["Leads selected", cmdbar(f'<button type="button" class="is-main">{ic("plus")}New lead</button><button type="button">{ic("file-spreadsheet")}Export (2)</button><button type="button">{ic("pin")}Pin (2)</button><button type="button" class="is-danger">{ic("trash-2")}Delete (2)</button><button type="button">{ic("x")}Clear</button>')],
     ["More menu", menu([("share-2", "Share in Teams"), ("mail", "Email a link"), ("link-2", "Copy link")])]],
    """.PFX-cmdbar{box-sizing:border-box;width:100%;display:flex;align-items:center;gap:4px;min-height:44px;padding:0 16px;border-bottom:1px solid var(--neutral-200);background:var(--surface);overflow-x:auto}
.PFX-cmdbar hr{width:1px;height:20px;margin:0 4px;border:0;background:var(--neutral-200)}
.PFX-cmdbar button{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border:0;border-radius:999px;background:none;color:var(--text-secondary);font:400 12px var(--font-body);white-space:nowrap;cursor:pointer}
.PFX-cmdbar button:hover{background:var(--neutral-100);color:var(--primary-800)}.PFX-cmdbar button:focus-visible,.PFX-cmdmenu button:focus-visible{outline:2px solid var(--primary-600);outline-offset:-2px}
.PFX-cmdbar button:disabled{color:var(--text-muted);cursor:default}.PFX-cmdbar .is-main,.PFX-cmdbar .is-main:hover{background:var(--color-primary);color:#fff}.PFX-cmdbar .is-danger{color:var(--error-700)}
.PFX-cmdmenu{width:max-content;min-width:200px;margin:0;padding:4px;list-style:none;border:1px solid var(--neutral-200);border-radius:var(--radius-md);background:var(--surface);box-shadow:var(--shadow-lg)}
.PFX-cmdmenu.PFX-cmdmenu{margin:0;padding:4px}.PFX-cmdmenu.PFX-cmdmenu li{margin:0}
.PFX-cmdmenu .PFX-eyebrow{padding:8px 10px 4px}
.PFX-cmdmenu button{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:0;border-radius:6px;background:none;color:var(--text);font:400 13px var(--font-body);text-align:start;cursor:pointer}.PFX-cmdmenu button:hover{background:var(--neutral-100)}
""", ["PFX-cmdbar", "PFX-cmdmenu"])

def rechead(extra="", stuck=False):
    facts = "".join(f'<div><dd>{v}</dd><dt>{k}</dt></div>' for v, k in [("REQ-26-00431", "Request ID"), ("Al Ghurair Centre, Deira", "Location")])
    owner = f'<div><span class="PFX-person"><span class="PFX-online">{av("F", "pink", 28 if stuck else 36)}<i></i></span><span><dd>Faisal Al Marzooqi</dd><dt>Owner</dt></span></span></div>'
    return (f'<section class="PFX-rechead{" is-stuck" if stuck else ""}" aria-label="Request header"><div class="PFX-rechead__main">{av("A", "green", 32 if stuck else 40)}<div class="PFX-rechead__id"><div><h1>Al Ghurair Properties LLC</h1>'
            f'<span class="PFX-rechead__ref">{ic("wrench", 13)}Variable WO</span>{extra}</div><p>Replace two rooftop package AC units</p></div><dl>{facts}{owner}</dl></div>'
            '<div class="PFX-rechead__tabs" role="tablist" aria-label="Lead"><button role="tab" aria-selected="true">Main</button><button role="tab" aria-selected="false">Log</button></div></section>')


add("record-header", "Record header", "src/components/requests/RequestForm.tsx",
    "Who the lead is for, where it stands and who owns it.",
    ["At the top of a lead. It stays in view and gets smaller when the page scrolls."],
    ["Client avatar", "Client name and Variable WO label", "The work", "Request ID, location and owner", "Tabs: Main and Log"],
    ["Cut long titles with an ellipsis and show the full text on hover.", "Show no more than four facts."],
    ["Don't repeat the stage in the facts."],
    ["The title is the page's h1.", "Each fact reads as value, then label."],
    ["--surface", "--magenta-50", "--neutral-200", "--primary-800"],
    [["Default", rechead()], ["Unsaved changes", rechead(extra=tag("Unsaved changes", "warn"))], ["Scrolled", rechead(stuck=True)]],
    """.PFX-rechead{box-sizing:border-box;width:100%;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);box-shadow:var(--card-shadow);color:var(--text);font:400 13px/18px var(--font-body)}
.PFX-rechead__main{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 20px}
.PFX-rechead__id{flex:1 1 280px;min-width:0}.PFX-rechead__id>div{display:flex;align-items:center;flex-wrap:wrap;gap:4px 12px;min-width:0}
.PFX-rechead h1{margin:0;min-width:0;max-width:100%;font:600 18px/24px var(--font-heading);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text)}.PFX-rechead p{margin:2px 0 0;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.PFX-rechead__ref{flex:none;display:inline-flex;align-items:center;gap:5px;text-transform:uppercase;padding:3px 10px;border-radius:999px;background:var(--magenta-50);font:600 11px/16px var(--font-body);letter-spacing:.06em}
.PFX-rechead dl{display:flex;flex-wrap:wrap;gap:8px 0;max-width:100%;margin:0}.PFX-rechead dl>div{padding:0 16px;border-inline-start:1px solid var(--neutral-200)}.PFX-rechead dl>div:first-child{border:0}.PFX-rechead dd{margin:0;font-weight:600}.PFX-rechead dt{font-size:12px;line-height:16px;color:var(--text-muted)}
.PFX-rechead__tabs{display:flex;padding:0 12px;border-top:1px solid var(--neutral-200)}
.PFX-rechead__tabs button{padding:9px 12px;border:0;border-bottom:3px solid transparent;background:none;font:400 14px var(--font-body);color:var(--text-secondary);cursor:pointer}.PFX-rechead__tabs [aria-selected=true]{font-weight:600;color:var(--text);border-color:var(--color-primary)}
.PFX-rechead__tabs button:focus-visible{outline:2px solid var(--primary-600);outline-offset:-2px}
.PFX-rechead.is-stuck{box-shadow:var(--shadow-lg)}.is-stuck .PFX-rechead__main{padding-block:10px}.is-stuck h1{font-size:16px;line-height:22px}
""", ["PFX-rechead", "is-stuck"])


def step(n, label, state, hint, icon, pct, view=False):
    words = {"done": "Done", "active": "In progress", "next": "Up next", "locked": ic("lock", 10) + "Locked"}
    cur = ' aria-current="step"' if state == "active" else (' aria-disabled="true"' if state in ("next", "locked") else "")
    return (f'<button type="button" class="PFX-stagecard is-{state}{" is-view" if view else ""}"{cur}><span class="PFX-stagecard__top"><i class="PFX-stagecard__ic">{ic("check" if state == "done" else icon, 17)}</i><em>{words[state]}</em></span>'
            f'<small>Step {n}</small><b>{label}</b><span>{hint}</span><u><s style="width:{pct}%"></s></u></button>')


add("stage-progress", "Stage progress", "src/components/requests/RequestForm.tsx",
    "The four stages of a lead as cards, each with a checklist.",
    ["On the lead page, above the stage's form."],
    ["Stage card", "Icon or tick", "State label", "Step number and name", "Progress line", "Checklist"],
    ["Say what is left before the next stage opens.", "Let people go back to any finished stage."],
    ["Don't let people skip ahead: later stages stay locked."],
    ["The current stage has aria-current=step; locked stages have aria-disabled.", "State is written in words, not only colour."],
    ["--color-primary", "--primary-100", "--success-50", "--success-600", "--neutral-100"],
    [["Stages", '<nav class="PFX-stagebar" aria-label="Stages">' + step(1, "New", "done", "Completed", "inbox", 100) + step(2, "Survey &amp; Qualify", "active", "2 of 3 checks done", "clipboard-check", 66, True) + step(3, "Pricing &amp; Quotation", "next", "Price, approve, send", "calculator", 0) + step(4, "PO &amp; Job Code", "locked", "Client PO, Finance check", "receipt-text", 0) + '</nav>'],
     ["Checklist", f'<div class="PFX-gate"><div><b>2. Survey &amp; Qualify</b><em>2 / 3</em></div><small>Complete to move to Pricing &amp; Quotation</small><u><s style="width:66%"></s></u><ul><li class="is-done"><i>{ic("check", 10)}</i>Surveyor assigned</li><li class="is-done"><i>{ic("check", 10)}</i>Findings recorded</li><li><i></i>Survey report attached</li></ul></div>'],
     ["Back and Next", f'<div class="PFX-wizard"><button class="PFX-btn PFX-btn--outline">Cancel</button><span><small>1 open item before Pricing &amp; Quotation</small><button class="PFX-btn PFX-btn--outline">{ic("chevron-left")}Back</button><button class="PFX-btn" disabled>Next: Pricing &amp; Quotation{ic("chevron-right")}</button></span></div>']],
    """.PFX-stagebar{box-sizing:border-box;width:100%;display:grid;grid-template-columns:repeat(4,minmax(150px,1fr));gap:6px;padding:6px;border-radius:16px;background:var(--neutral-100);overflow-x:auto}
.PFX-stagecard{display:flex;flex-direction:column;min-width:0;padding:12px 14px 14px;border:1px solid transparent;border-radius:11px;background:none;color:var(--text);font:400 12px/16px var(--font-body);text-align:start;cursor:pointer}
.PFX-stagecard:hover{background:color-mix(in srgb,var(--surface) 65%,transparent)}.PFX-stagecard:focus-visible{outline:2px solid var(--primary-500);outline-offset:-2px}
.PFX-stagecard.is-view{background:var(--surface);border-color:var(--neutral-200);box-shadow:0 1px 2px rgb(24 24 27/.06),0 6px 16px rgb(24 24 27/.07)}
.PFX-stagecard[aria-disabled]{cursor:default}.PFX-stagecard[aria-disabled]:hover{background:none}
.PFX-stagecard__top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.PFX-stagecard__ic{width:34px;height:34px;box-sizing:border-box;border:1px solid var(--neutral-300);border-radius:10px;display:inline-flex;align-items:center;justify-content:center;background:var(--surface);color:var(--text-muted)}
.PFX-stagecard em{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 8px;border-radius:999px;background:var(--neutral-200);color:var(--text-muted);font:600 11px var(--font-body);white-space:nowrap}
.PFX-stagecard>small{font-size:10px;line-height:14px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted)}.PFX-stagecard>b{font-size:14px;line-height:19px;font-weight:600;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.PFX-stagecard>span:not(.PFX-stagecard__top){color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.PFX-stagecard u,.PFX-gate u{display:block;height:3px;margin-top:10px;border-radius:999px;background:var(--neutral-200);overflow:hidden;text-decoration:none}.PFX-stagecard s,.PFX-gate s{display:block;height:100%;border-radius:999px;background:var(--color-primary)}
.PFX-stagecard.is-done .PFX-stagecard__ic{background:var(--success-50);border-color:var(--success-50);color:var(--success-800)}.PFX-stagecard.is-done em{background:var(--success-50);color:var(--success-800)}.PFX-stagecard.is-done s,.PFX-gate s{background:var(--success-600)}
.PFX-stagecard.is-active .PFX-stagecard__ic{background:var(--color-primary);border-color:var(--color-primary);color:var(--color-on-primary)}.PFX-stagecard.is-active em{background:var(--primary-100);color:var(--primary-800)}
.PFX-stagecard.is-done>b,.PFX-stagecard.is-active>b{color:var(--text)}
.PFX-gate{box-sizing:border-box;width:100%;max-width:470px;padding:12px 14px;border:1px solid var(--neutral-200);border-radius:8px;background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 13px/20px var(--font-body)}
.PFX-gate>div{display:flex;justify-content:space-between}.PFX-gate em{font-style:normal;font-weight:600;font-size:12px}.PFX-gate>small{color:var(--text-muted);font-size:12px}.PFX-gate u{height:5px;margin:6px 0 8px}
.PFX-gate ul{margin:0;padding:0;list-style:none}.PFX-gate li{display:flex;align-items:center;gap:8px;min-height:26px}.PFX-gate li i{width:14px;height:14px;box-sizing:border-box;border:1.5px solid var(--neutral-400);border-radius:4px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.PFX-gate li.is-done{color:var(--text-muted);text-decoration:line-through}.PFX-gate li.is-done i{background:var(--neutral-700);border:0;color:var(--surface)}
.PFX-wizard{box-sizing:border-box;width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:16px;border-top:1px solid var(--neutral-300)}.PFX-wizard span{display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap}.PFX-wizard small{font:400 12px var(--font-body);color:var(--text-muted)}
""", ["PFX-stagebar", "PFX-stagecard", "PFX-gate", "PFX-wizard"])


def field(label, control, req=False, hint=""):
    return f'<div class="PFX-field" style="max-width:none"><span class="PFX-label">{label}{"<span class=req aria-hidden=true>*</span>" if req else ""}</span>{control}{f"<span class=PFX-hint>{hint}</span>" if hint else ""}</div>'


def inp(label, value="", ph="", ro=False):
    return f'<input class="PFX-input" aria-label="{label}" value="{value}" placeholder="{ph}"{" readonly" if ro else ""}>'


def group(icon, title, body):
    return f'<section class="PFX-group"><h3><i>{ic(icon, 14)}</i>{title}</h3><div class="PFX-group__grid">{body}</div></section>'


add("form-sections", "Form sections", "src/components/requests/RequestTabs.tsx",
    "Cards that group the fields of a lead under a small uppercase title.",
    ["Use on record pages with more than five fields."],
    ["Section card", "Icon and title", "Two-column field grid"],
    ["Group fields by topic: site, scope, people.", "Stack to one column under 700 px."],
    ["Don't put more than eight fields in a section."],
    ["Each section has a heading, and each field has a visible label."],
    ["--control-fill", "--neutral-500", "--magenta-50", "--text-muted"],
    [["Request details", '<div class="PFX-groups">' + group("map-pin", "Site and contract", field("Site", inp("Site", "Reef Mall, Deira"), True) + field("Contract number", inp("Contract number", "AGP-FM-2291", ro=True), hint="Found in D365: active to 31 Dec 2027"))
      + group("wrench", "Scope", field("Scope or work title", inp("Scope", "Replace two rooftop package AC units"), True) + field("Location on site", inp("Location", "", "e.g. roof, Block B"))) + '</div>']],
    """.PFX-groups{display:flex;flex-direction:column;gap:14px;width:100%}
.PFX-group{padding:16px 18px 18px;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);box-shadow:var(--card-shadow)}
.PFX-group h3{display:flex;align-items:center;gap:8px;margin:0 0 12px;font:700 11px/16px var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted)}
.PFX-group h3 i{width:24px;height:24px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:var(--magenta-50);color:var(--text)}
.PFX-group__grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px 16px;align-items:start}
""", ["PFX-groups", "PFX-group"])


def lead(i, tone, client, title, stage, scls, val, sla, stone, sel=False):
    return (f'<tr><td><input type="checkbox" aria-label="Select {client}"{" checked" if sel else ""}></td><td><span class="PFX-person">{av(i, tone)}<b>{title}</b></span></td><td>{client}</td><td class="n">{ {'A':'VWO-2051','R':'VWO-2049','M':'VWO-2047','B':'VWO-2039'}[i] }</td>'
            f'<td><span class="PFX-stage PFX-stage--{scls}">{stage}</span></td><td class="n">{AED}{val}</td><td>{tag(sla, stone)}</td></tr>')


add("leads-table", "Leads table", "src/components/requests/RequestsView.tsx, src/components/ui.tsx",
    "The list of leads: one line per lead, with stage, value and SLA.",
    ["Use for the main list page. Use Data table for editing in cells."],
    ["Title and count", "View pills", "Toolbar: search, filter, sort, export, New lead", "Sticky header row", "Rows", "Footer with pages"],
    ["Sort by SLA urgency first.", "Open the lead when a row is clicked.", "Turn the row light red on hover when the SLA is missed."],
    ["Don't colour whole rows at rest.", "Don't wrap text: cut it and show the full text on hover."],
    ["Use a real table with scoped headers.", "The lead name is the link that opens the record."],
    ["--neutral-100", "--neutral-200", "--error-50", "--text-muted"],
    [["Default", '<div class="PFX-leads"><div class="PFX-leads__tools"><h2>Active Leads</h2><small>18 leads</small><span><label class="PFX-input-group">' + ic("search") + '<input class="PFX-input" type="search" aria-label="Search leads" placeholder="Search leads"></label>'
      + f'<button class="PFX-btn PFX-btn--outline PFX-btn--sm">{ic("list-filter")}Filter</button><button class="PFX-btn PFX-btn--outline PFX-btn--sm">{ic("arrow-down-wide-narrow")}Sort</button><button class="PFX-btn PFX-btn--sm">{ic("plus")}New lead</button></span></div><div class="PFX-leads__scroll"><table><thead><tr><th scope="col"><span class="sr-only">Select</span></th><th scope="col">Lead</th><th scope="col">Client</th><th scope="col">Request ID</th><th scope="col">Stage</th><th scope="col">Value</th><th scope="col">SLA</th></tr></thead><tbody>'
      + lead("A", "purple", "Al Ghurair Properties", "Replace two rooftop AC units", "Pricing &amp; Quotation", "pricing", "24,600", "Due today", "warn", True) + lead("R", "orange", "Reef Mall", "Repair ceiling leak", "Survey &amp; Qualify", "survey", "6,200", "On track", "good").replace("<tr>", "<tr>")
      + lead("M", "pink", "Masafi Foods", "Loading bay lighting", "New", "new", "3,900", "On track", "good") + lead("B", "green", "BurJuman", "Corroded chilled water pipes", "PO &amp; Job Code", "po", "41,750", "Overdue", "bad").replace("<tr>", '<tr class="is-late">')
      + f'</tbody></table></div><div class="PFX-leads__foot">1–4 of 18<span><button aria-label="Previous page" disabled>{ic("chevron-left")}</button><button aria-label="Next page">{ic("chevron-right")}</button></span></div></div>']],
    """.PFX-leads{width:100%;color:var(--text);font:400 13px/18px var(--font-body)}
.PFX-leads__tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}.PFX-leads__tools h2{margin:0;font:600 20px/28px var(--font-heading)}.PFX-leads__tools small{font-size:14px;color:var(--text-muted)}.PFX-leads__tools>span{display:flex;align-items:center;gap:8px;margin-inline-start:auto;flex-wrap:wrap}.PFX-leads__tools .PFX-input-group{width:220px}
.PFX-leads__scroll{overflow-x:auto;border-block:1px solid var(--neutral-200)}
.PFX-leads table{width:100%;min-width:860px;border-collapse:collapse}
.PFX-leads th{height:44px;padding:0 10px;background:var(--neutral-100);font:600 12px/16px var(--font-body);letter-spacing:.08em;text-transform:uppercase;text-align:start;color:var(--text-muted);white-space:nowrap}
.PFX-leads td{height:46px;padding:0 10px;border-top:1px solid var(--neutral-200);white-space:nowrap}.PFX-leads td.n{font-variant-numeric:tabular-nums}.PFX-leads td .PFX-person b{font-size:13px}
.PFX-leads tbody tr{cursor:pointer}.PFX-leads tbody tr:hover{background:var(--neutral-100)}.PFX-leads tbody tr.is-late:hover{background:var(--error-50)}
.PFX-leads input[type=checkbox]{width:16px;height:16px;accent-color:var(--color-primary)}
.PFX-leads__foot{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;color:var(--text-muted)}.PFX-leads__foot button{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border:0;border-radius:50%;background:none;color:var(--text);cursor:pointer}.PFX-leads__foot button:disabled{opacity:.4;cursor:default}.PFX-leads__foot button:hover:not(:disabled){background:var(--neutral-100)}
""", ["PFX-leads"])


def kpi(label, value, sub, cls=""):
    return f'<div class="PFX-kpitile {cls}">{info(label)}<span>{label}</span><b>{value}</b><small>{sub}</small></div>'


add("dashboard-tiles", "Dashboard tiles", "src/components/requests/VwoDashboard.tsx",
    "Centred figures in a grey panel: request flow and money at a glance.",
    ["On the dashboard, four tiles per panel."],
    ["Grey panel", "Uppercase title", "Tile", "Label, figure, note", "Info button"],
    ["Explain how each figure is worked out in the info tip.", "Highlight a tile only when someone must act."],
    ["Don't show more than four tiles in a panel.", "Don't use colour on figures that are fine."],
    ["The info button is reachable by keyboard and shows the same tip."],
    ["--neutral-100", "--surface", "--error-50", "--error-600", "--success-600"],
    [["Request flow", '<section class="PFX-kpis"><h3>Request flow <small>· Your leads by status</small></h3><div>' + kpi("Lead created", "8", "New and survey") + kpi("Being priced", "4", AED + "130.4K") + kpi("Quote sent", "4", AED + "33K", "is-bad") + kpi("Job code issued", "0", "Handed to CAFM", "is-good") + '</div></section>'],
     ["At a glance", '<section class="PFX-kpis"><h3>At a glance <small>· Before VAT</small></h3><div>' + kpi("Open work value", AED + "163.4K", "16 open leads") + kpi("Being priced", AED + "130.4K", "4 leads") + kpi("Waiting for a PO", AED + "33K", "4 quotes sent") + kpi("PO received", AED + "0", "0 job codes issued", "is-good") + '</div></section>']],
    """.PFX-dashpage{container-type:inline-size;box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:16px;padding:20px;background:var(--surface);color:var(--text);font:400 14px/20px var(--font-body);text-align:start}.PFX-dashpage header{display:flex;align-items:center;justify-content:space-between;gap:12px 24px;flex-wrap:wrap}.PFX-dashpage h1{margin:0;font:600 20px/28px var(--font-heading);color:var(--text)}.PFX-dashpage p{margin:2px 0 0;color:var(--text-secondary)}.PFX-dashpage p b{color:var(--error-700)}
.PFX-dashpage__pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}@container(max-width:900px){.PFX-dashpage__pair{grid-template-columns:1fr}}
.PFX-dashpage .PFX-segs{width:max-content;max-width:100%;margin-bottom:10px}.PFX-kpis.PFX-kpis h3,.PFX-due.PFX-due h3{margin-top:0}
.PFX-kpis{box-sizing:border-box;width:100%;padding:16px 18px 18px;border-radius:16px;background:var(--neutral-100);color:var(--text);font:400 12px/16px var(--font-body)}
.PFX-kpis h3{margin:0 0 14px;font:700 13px/18px var(--font-body);letter-spacing:.08em;text-transform:uppercase}.PFX-kpis h3 small{font-size:13px;font-weight:400;letter-spacing:0;text-transform:none;color:var(--text-muted)}
.PFX-kpis>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:10px}
.PFX-kpitile{position:relative;box-sizing:border-box;height:136px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;padding:12px 6px;border-radius:12px;background:var(--surface);box-shadow:0 1px 2px rgb(0 0 0/.02);text-align:center}
.PFX-kpitile>span{color:var(--text-muted)}.PFX-kpitile>b{font-size:18px;line-height:24px;font-weight:700;font-variant-numeric:tabular-nums}.PFX-kpitile>small{font-size:12px;color:var(--text-secondary)}
.PFX-kpitile .PFX-info,.PFX-gaugecard .PFX-info{position:absolute;top:6px;inset-inline-end:6px}
.PFX-kpitile.is-bad{background:var(--error-50)}.PFX-kpitile.is-bad>b{color:var(--error-700)}.PFX-kpitile.is-good>b{color:var(--success-600)}
""", ["PFX-kpis", "PFX-kpitile"])


def gauge(label, pct, target, tone):
    L = 144.5
    return (f'<div class="PFX-gaugecard PFX-gaugecard--{tone}">{info(label)}<span>{label}</span><div role="img" aria-label="{label}: {pct}% against a target of {target}%"><svg width="108" height="60" viewBox="0 0 108 60" aria-hidden="true"><path d="M 8 54 A 46 46 0 0 1 100 54"/>'
            f'<path class="v" d="M 8 54 A 46 46 0 0 1 100 54" stroke-dasharray="{L} {L}" style="stroke-dashoffset:{L * (1 - pct / 100):.1f};--len:{L}"/></svg><b>{pct}%</b></div><small>Target {target}%</small></div>')


add("sla-gauges", "SLA gauges", "src/components/requests/SlaPerformance.tsx",
    "Half-circle gauges for the share of cases that met each SLA target.",
    ["At the bottom of the dashboard."],
    ["Label", "Track and arc", "Percentage", "Target", "Info button"],
    ["Show the target under every gauge.", "Keep one colour per measure."],
    ["Don't use the gauge for counts: use a plain figure."],
    ["The gauge is one image with the value and target in its label.", "The fill animation is off for reduced motion."],
    ["--success-600", "--secondary-400", "--warning-500", "--primary-600", "--neutral-200"],
    [["SLA performance", '<section class="PFX-kpis"><h3>SLA performance</h3><div>' + gauge("Survey &amp; Qualify", 92, 90, "green") + gauge("Approval in 1 day", 88, 95, "teal") + gauge("Quote to client", 76, 90, "orange") + gauge("PO in validity", 81, 85, "purple") + '<div class="PFX-gaugecard PFX-gaugecard--orange">' + info("Open leads over 7 days") + '<b class="big">4</b><span style="padding:0">Open leads &gt; 7 days</span></div></div></section>']],
    """.PFX-gaugecard{--g:var(--success-600);--gt:var(--success-600);position:relative;box-sizing:border-box;height:136px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;padding:12px 8px;border-radius:12px;background:var(--surface);text-align:center}
.PFX-gaugecard--teal{--g:var(--secondary-400);--gt:var(--secondary-600)}.PFX-gaugecard--orange{--g:var(--warning-500);--gt:var(--warning-600)}.PFX-gaugecard--purple{--g:var(--primary-600);--gt:var(--primary-600)}
.PFX-gaugecard>span{box-sizing:border-box;max-width:100%;padding-inline:18px;font:600 10px/14px var(--font-body);letter-spacing:.03em;text-transform:uppercase;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.PFX-gaugecard>div{position:relative;width:108px;height:60px;margin-top:10px}.PFX-gaugecard>div path{fill:none;stroke:var(--neutral-200);stroke-width:9;stroke-linecap:round}.PFX-gaugecard>div path.v{stroke:var(--g);animation:PFX-gauge 1.1s cubic-bezier(.22,1,.36,1) both}
.PFX-gaugecard b{position:absolute;inset-inline:0;bottom:6px;font-size:18px;line-height:22px;font-weight:700;color:var(--gt);font-variant-numeric:tabular-nums}.PFX-gaugecard b.big{position:static}.PFX-gaugecard small{font-size:11px;color:var(--text-secondary)}
@keyframes PFX-gauge{from{stroke-dashoffset:var(--len)}}@media(prefers-reduced-motion:reduce){.PFX-gaugecard>div path.v{animation:none}}
""", ["PFX-gaugecard"])


def task(icon, tone, title, ref, chip, ctone, act="", main=False):
    b = f'<button class="PFX-btn PFX-btn--sm{"" if main else " PFX-btn--outline"}">{act}</button>' if act else ""
    return f'<div class="PFX-duerow"><i class="is-{tone}">{ic(icon, 18)}</i><span><b>{title}</b><small>{ref}</small></span><span class="PFX-duerow__acts">{tag(chip, ctone)}{b}<button class="PFX-iconbtn" aria-label="Open lead">{ic("external-link")}</button></span></div>'


add("due-list", "Due today list", "src/components/requests/VwoDashboard.tsx",
    "What needs action now, with a one-click action for each item.",
    ["On the dashboard, under the tiles."],
    ["Icon by type", "Task and lead", "Due chip", "Action", "Open button"],
    ["Show five items, then Show all.", "Make the button solid only when the task is due now."],
    ["Don't list work that is waiting on someone else with no action.", "Don't fill a row grey on hover: it disappears into the grey card. Keep it white and lift it."],
    ["The open button's name includes the lead reference."],
    ["--warning-50", "--primary-50", "--error-50", "--neutral-100"],
    [["Default", '<section class="PFX-due"><h3>Due today <small>· 3 due now</small></h3>' + task("shield-check", "brand", "Site manager approval", "VWO-2051 · Reef Mall", "Due today", "warn", "Remind approver", True) + task("clipboard-list", "bad", "PO value does not match the quote", "VWO-2039 · BurJuman", "Escalate", "bad", "Raise to Commercial", True) + task("file-text", "plain", "Quote due to client", "VWO-2047 · Masafi Foods", "Tomorrow", "neutral") + '</section>'],
     ["Row on hover", '<section class="PFX-due">' + task("bell-ring", "warn", "Quote past validity, no PO", "REQ-26-00412 · BurJuman Centre", "7 days overdue", "bad").replace('class="PFX-duerow"', 'class="PFX-duerow is-hover"') + task("file-text", "plain", "Send the quote · 3-day quote SLA", "REQ-26-00431 · Al Ghurair Centre, Deira", "3 days overdue", "bad") + '</section>'],
     ["All clear", f'<section class="PFX-due"><div class="PFX-due__clear">{ic("circle-check", 28)}<b>Nothing to do here</b><span>New reminders appear as requests move through the stages.</span></div></section>']],
    """.PFX-due{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:8px;padding:18px 20px;border-radius:16px;background:var(--neutral-100);color:var(--text);font:400 13px/18px var(--font-body)}
.PFX-due h3{margin:0 0 6px;font:700 13px/18px var(--font-body);letter-spacing:.08em;text-transform:uppercase}.PFX-due h3 small{font-size:13px;font-weight:400;letter-spacing:0;text-transform:none;color:var(--text-muted)}
.PFX-duerow{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:var(--surface);transition:box-shadow .12s}.PFX-duerow:is(:hover,.is-hover){box-shadow:0 0 0 1px var(--neutral-300),0 2px 6px rgb(0 0 0/.14)}.PFX-duerow>i{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:var(--neutral-100);color:var(--text-secondary)}
.PFX-duerow>i.is-brand{background:var(--primary-50);color:var(--primary-800)}.PFX-duerow>i.is-bad{background:var(--error-50);color:var(--error-700)}.PFX-duerow>i.is-warn{background:var(--warning-50);color:var(--warning-600)}
.PFX-duerow>span:first-of-type{flex:1 1 200px;min-width:0}.PFX-duerow b{display:block;font-size:14px;font-weight:600}.PFX-duerow small{font-size:12px;color:var(--text-muted)}.PFX-duerow__acts{display:flex;align-items:center;gap:8px}
.PFX-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:0;border-radius:50%;background:none;color:var(--text-secondary);cursor:pointer}.PFX-iconbtn:hover{background:var(--neutral-100);color:var(--primary-800)}.PFX-iconbtn:focus-visible{outline:2px solid var(--primary-600)}
.PFX-due__clear{display:flex;flex-direction:column;align-items:center;gap:6px;padding:28px;border-radius:12px;background:var(--surface);color:var(--text-muted);text-align:center}.PFX-due__clear b{color:var(--text);font-weight:600}.PFX-due__clear svg{color:var(--success-600)}
""", ["PFX-due", "PFX-duerow", "PFX-iconbtn"])


def ring(name, count, pct, tone):
    c = 100.5
    return f'<div class="PFX-timer is-{tone}"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle class="v" cx="20" cy="20" r="16" stroke-dasharray="{c * pct / 100:.1f} {c}" transform="rotate(-90 20 20)"/></svg><span><b>{name}</b><small>{count}</small></span></div>'


add("sla-card", "SLA card", "src/components/requests/RequestPanel.tsx",
    "Dates, running timers and the SLA rules for the current stage.",
    ["In the right column of a lead."],
    ["Created and assigned", "Timer rings", "Rules for this stage"],
    ["Show at most two timers.", "Say what stops each timer."],
    ["Don't show timers for other stages."],
    ["The time left is text; the ring is decorative."],
    ["--success-600", "--warning-600", "--error-600", "--neutral-200"],
    [["Running", '<section class="PFX-panelcard PFX-slacard" aria-label="SLA"><div class="PFX-slacard__h"><h3>SLA</h3><small>Last update: 16 Dec, 09:40</small></div><div class="PFX-slacard__boxes"><div><span class="PFX-eyebrow">Created</span><b>12 Dec, 08:15</b></div><div><span class="PFX-eyebrow">Assigned</span><b>12 Dec, 09:02 · Omar F.</b></div></div><p>SLA timers</p><div class="PFX-slacard__timers">' + ring("Quote due by", "01d:14h", 62, "warn") + ring("Site manager approval by", "Overdue 03h:20m", 100, "bad") + '</div><span class="PFX-eyebrow">List of SLA</span><ol><li>Price the work and keep margin at or above 15% <em>Before the quote is generated</em></li><li>Site manager approval <em>Within 1 working day of submission</em></li></ol></section>']],
    """.PFX-slacard{max-width:400px;border-radius:14px}.PFX-slacard__h{display:flex;align-items:center;justify-content:space-between}.PFX-slacard h3{margin:0;font:600 16px/22px var(--font-heading)}.PFX-slacard__h small{font-size:12px;color:var(--text-muted)}.PFX-slacard p{margin:0;font-size:14px}
.PFX-slacard__boxes{display:grid;grid-template-columns:1fr 1fr;gap:10px}.PFX-slacard__boxes>div{padding:12px 14px;border:1px solid var(--neutral-200);border-radius:12px;background:linear-gradient(180deg,var(--surface),var(--neutral-100))}.PFX-slacard__boxes b{display:block;font-size:14px;font-weight:600}
.PFX-slacard__timers{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.PFX-timer{--t:var(--success-600);display:flex;align-items:center;gap:12px;min-width:0;padding:12px 14px;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface)}.PFX-timer.is-warn{--t:var(--warning-600)}.PFX-timer.is-bad{--t:var(--error-600)}
.PFX-timer svg{flex:none}.PFX-timer circle{fill:none;stroke:var(--neutral-200);stroke-width:4}.PFX-timer circle.v{stroke:var(--t);stroke-linecap:round}.PFX-timer b{display:block;font-size:14px;font-weight:600}.PFX-timer small{font-size:13px;color:var(--text-muted);font-variant-numeric:tabular-nums}.PFX-timer.is-bad small{color:var(--error-600)}
.PFX-slacard ol{margin:0;padding-inline-start:18px;display:grid;gap:10px}.PFX-slacard em{display:inline-block;padding:1px 10px;border-radius:999px;background:var(--neutral-100);color:var(--text-secondary);font:600 12px/18px var(--font-body)}
""", ["PFX-slacard", "PFX-timer"])


def act(icon, color, kind, who, text):
    return f'<li><i style="background:var({color})">{ic(icon)}</i><div><span style="color:var({'--secondary-700' if color == '--secondary-600' else color})">{ic(icon, 12)}{kind}</span><small>{who}</small><p>{text}</p></div></li>'


add("activity-timeline", "Activity timeline", "src/components/ActivityTimeline.tsx, src/components/badges.tsx",
    "Emails, calls, documents and notes on a lead, newest first.",
    ["On the Log tab and the Activities page."],
    ["Type icon", "Connector line", "Type, person and time", "What happened"],
    ["Show relative time, with the full date on hover.", "Keep the icon colour the same for each source."],
    ["Don't edit past entries: add a note."],
    ["Use an ordered list. The type is written next to the icon."],
    ["--secondary-600", "--primary-600", "--secondary-700", "--text-muted"],
    [["Default", '<ol class="PFX-activity">' + act("mail", "--secondary-600", "Outlook", "Sarah Jenkins · 2 hours ago", "Quote Q-2051 sent to Khalid Al Suwaidi with the PDF attached.") + act("phone-call", "--primary-600", "Teams call", "Omar Al Falasi · yesterday", "Client confirmed roof access from 07:00.") + act("file-text", "--secondary-700", "SharePoint", "Omar Al Falasi · 2 days ago", "Survey report linked from SharePoint folder “Variable WO/VWO-2051”.") + act("sticky-note", "--text-muted", "Note", "Sarah Jenkins · 3 days ago", "Crane permit needed for the lift.") + '</ol>']],
    """.PFX-activity{box-sizing:border-box;width:100%;margin:0;padding:0;list-style:none;color:var(--text);font:400 14px/20px var(--font-body)}
.PFX-activity li{position:relative;display:grid;grid-template-columns:32px minmax(0,1fr);column-gap:12px;padding-bottom:16px}.PFX-activity li:not(:last-child)::before{content:"";position:absolute;inset-inline-start:15px;top:34px;bottom:2px;width:2px;background:var(--neutral-200)}
.PFX-activity li>i{width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:var(--surface)}
.PFX-activity div>span{display:inline-flex;align-items:center;gap:4px;margin-inline-end:8px;padding:1px 6px;border-radius:6px;background:var(--neutral-100);font:600 11px/16px var(--font-body)}.PFX-activity small{font-size:12px;color:var(--text-muted)}.PFX-activity p{margin:2px 0 0}
""", ["PFX-activity"])


def link(icon, label, ref, chip, tone, done=True):
    return f'<button type="button"><i class="{"is-done" if done else ""}">{ic(icon, 15)}</i><span><small>{label}</small><b>{ref}</b></span>{tag(chip, tone, False)}</button>'


add("reference-chain", "Reference chain", "src/components/requests/RequestPanel.tsx",
    "Every number tied to one lead, from request to work order.",
    ["On the Log tab, to trace a lead across systems."],
    ["Icon", "Record type", "Reference", "State"],
    ["Show every step, also the ones not created yet.", "Open the matching tab when a row is clicked."],
    ["Don't make people copy references from emails."],
    ["Each row is a button; its name includes type, reference and state."],
    ["--primary-50", "--primary-800", "--neutral-100"],
    [["Default", '<section class="PFX-panelcard" style="max-width:460px"><div class="PFX-refchain">' + link("wrench", "Request", "VWO-2051", "Raised in D365", "info") + link("target", "D365 lead", "LD-88213", "Created", "good") + link("file-text", "Quote", "Q-2051", "Sent", "good") + link("clipboard-list", "Client PO", "—", "Awaiting", "warn", False) + link("key-round", "Job code", "—", "Not yet", "neutral", False) + link("hammer", "Work order · CAFM", "—", "Not raised", "neutral", False) + '</div></section>']],
    """.PFX-refchain{display:flex;flex-direction:column}.PFX-refchain button{display:grid;grid-template-columns:32px 1fr auto;align-items:center;gap:12px;padding:10px 6px;border:0;border-radius:var(--radius-md);background:none;color:var(--text);font:400 13px/18px var(--font-body);text-align:start;cursor:pointer}.PFX-refchain button:hover{background:var(--neutral-100)}.PFX-refchain button:focus-visible{outline:2px solid var(--primary-600)}
.PFX-refchain i{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--neutral-100);color:var(--text-muted)}.PFX-refchain i.is-done{background:var(--primary-50);color:var(--primary-800)}
.PFX-refchain small{display:block;font-size:12px;line-height:16px;color:var(--text-muted)}.PFX-refchain b{font-size:12px;font-weight:500;font-variant-numeric:tabular-nums}
""", ["PFX-refchain"])
