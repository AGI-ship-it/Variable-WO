"""App components, part 2: quotes, pricing, purchase order, survey, Varia, messages, drawers and dialogs."""
from components_a import AED, COMPONENTS, add, av, field, ic, inp, spark, tag  # noqa: F401


def thumb(cls=""):
    rows = "".join(f'<i style="width:{w}%"></i>' for w in (70, 90, 60, 85, 75, 50))
    return f'<button type="button" class="PFX-qthumb {cls}" aria-label="Preview quote Q-2051"><u></u><span>{rows}</span><s></s><em>PDF</em></button>'


def ailabel(text):
    return f'<button type="button" class="PFX-aibtn">{spark(16)}{text}</button>'


def aipanel(title, body, note="AI-generated · check before you use it"):
    return f'<section class="PFX-aipanel" aria-label="{title}"><header>{spark(18)}<b>{title}</b><small>{note}</small><button type="button" class="PFX-iconbtn" aria-label="Close">{ic("x")}</button></header>{body}</section>'


add("quote-card", "Quote card", "src/components/requests/QuoteCard.tsx, requests/QuotePreview.tsx",
    "The quotation with its page thumbnail, value, validity and next action.",
    ["After a draft is submitted, on the pricing and PO stages."],
    ["Page thumbnail", "Number and state", "Title and client", "Value and margin", "Validity", "Action or result banner"],
    ["Open the PDF preview from the thumbnail.", "Show the green edge only when the client can accept the quote."],
    ["Don't show two solid buttons.", "Don't hide that a quote has expired."],
    ["The thumbnail is a button with a name.", "The result is written in the banner, not only shown by the edge colour."],
    ["--success-600", "--error-600", "--magenta-50", "--neutral-100"],
    [["Waiting for approval", f'<article class="PFX-quote"><div class="PFX-quote__media">{thumb("is-lg")}</div><div class="PFX-quote__body"><div class="PFX-quote__top"><small>Q-2051 · v1</small><span class="PFX-qstate PFX-qstate--pending">Pending approval</span></div><h3>Replace two rooftop package AC units</h3><p>Al Ghurair Properties · Reef Mall</p><div class="PFX-quote__amt"><b>{AED}24,600</b><small>before VAT</small><span class="PFX-margin PFX-margin--good">28.4% margin</span></div><p>{ic("clock", 14)}Valid until 30 Dec 2026</p><button class="PFX-btn">Remind approver</button></div></article>'],
     ["Approved and sent", f'<article class="PFX-quote is-ok"><div class="PFX-quote__media">{thumb("is-lg")}</div><div class="PFX-quote__body"><div class="PFX-quote__top"><small>Q-2047 · v1</small><span class="PFX-qstate PFX-qstate--ok">Sent to client</span></div><h3>Loading bay lighting</h3><p>Masafi Foods · Jebel Ali</p><div class="PFX-quote__amt"><b>{AED}3,900</b><small>before VAT</small></div><div class="PFX-quote__banner">{ic("circle-check")}Approved and sent to the client</div></div></article>'],
     ["Expired", f'<article class="PFX-quote is-bad"><div class="PFX-quote__media">{thumb("is-lg")}</div><div class="PFX-quote__body"><div class="PFX-quote__top"><small>Q-2039 · v1</small><span class="PFX-qstate PFX-qstate--bad">Expired</span></div><h3>Corroded chilled water pipes</h3><p>BurJuman</p><div class="PFX-quote__amt"><b>{AED}41,750</b><small>before VAT</small></div><div class="PFX-quote__banner">{ic("triangle-alert")}No PO before the quote expired</div></div></article>'],
     ["Summary on the PO step", f'<aside class="PFX-quoteside"><div><small>Q-2051</small>{tag("Sent", "good", False)}</div><b>Replace two rooftop package AC units</b><dl><dt>Before VAT</dt><dd>{AED}24,600</dd><dt>VAT 5%</dt><dd>{AED}1,230</dd><dt>Total</dt><dd>{AED}25,830</dd><dt>Valid until</dt><dd>30 Dec 2026</dd></dl><button class="PFX-btn PFX-btn--outline PFX-btn--sm">{ic("file-text")}View PDF</button></aside>'],
     ["Page thumbnail sizes", '<div class="PFX-row" style="gap:20px;align-items:flex-end">' + thumb("is-sm") + thumb() + thumb("is-lg") + '</div>']],
    """.PFX-quote{display:grid;grid-template-columns:164px minmax(0,1fr);width:100%;border:1px solid var(--neutral-200);border-radius:12px;overflow:hidden;background:var(--surface);box-shadow:var(--card-shadow);color:var(--text);font:400 13px/18px var(--font-body)}
.PFX-quote.is-ok{border:2px solid var(--success-600);box-shadow:0 0 0 4px color-mix(in srgb,var(--success-600) 15%,transparent)}.PFX-quote.is-bad{border:2px solid var(--error-600)}
.PFX-quote__media{display:flex;align-items:center;justify-content:center;padding:24px 16px;background:repeating-linear-gradient(135deg,var(--magenta-50) 0 10px,var(--magenta-25) 10px 20px)}
.PFX-quote__body{display:flex;flex-direction:column;gap:10px;min-width:0;padding:16px 20px}.PFX-quote__top{display:flex;align-items:center;justify-content:space-between;gap:10px}.PFX-quote small{color:var(--text-muted);font-size:13px}
.PFX-quote h3{margin:0;font:700 18px/24px var(--font-heading);color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.PFX-quote p{display:flex;align-items:center;gap:6px;margin:0;color:var(--text-muted)}.PFX-quote h3+p{margin-top:-6px}
.PFX-quote__amt{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.PFX-quote__amt b{font-size:24px;line-height:30px;font-weight:700;font-variant-numeric:tabular-nums}
.PFX-quote__banner{display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 12px;border-radius:8px;background:var(--neutral-100);color:var(--success-800);font-weight:600;text-align:center}.is-bad .PFX-quote__banner{background:var(--error-50);color:var(--error-700)}
.PFX-qthumb{position:relative;width:104px;height:138px;flex:none;padding:0;overflow:hidden;border:1px solid #D4D4D8;border-radius:4px;background:#fff;box-shadow:0 4px 8px rgb(0 0 0/.14);cursor:pointer}.PFX-qthumb.is-lg{width:132px;height:176px}.PFX-qthumb.is-sm{width:66px;height:88px}
.PFX-qthumb:hover{border-color:#7200BB}.PFX-qthumb:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-qthumb u{position:absolute;inset:0 0 auto;height:13%;background:linear-gradient(90deg,#1DCEDA,#1DCEDA) 8% 50%/22% 4px no-repeat,linear-gradient(#fff,#fff) 92% 50%/28% 4px no-repeat,#18181B}
.PFX-qthumb span{position:absolute;inset:20% 8% auto;display:flex;flex-direction:column;gap:4px}.PFX-qthumb span i{height:3px;border-radius:2px;background:#E4E4E7}.PFX-qthumb s{position:absolute;right:8%;bottom:10%;width:36%;height:7px;background:#18181B}
.PFX-qthumb em{position:absolute;left:6px;bottom:6px;padding:1px 4px;border-radius:2px;background:#DE0090;color:#fff;font:700 8px/11px var(--font-body)}
.PFX-quoteside{box-sizing:border-box;width:100%;max-width:320px;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:10px;background:var(--neutral-100);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-quoteside>div{display:flex;justify-content:space-between;align-items:center}.PFX-quoteside small{color:var(--text-muted)}.PFX-quoteside>b{font-size:15px;line-height:20px}
.PFX-quoteside dl{display:grid;grid-template-columns:auto 1fr;gap:8px 12px;margin:0}.PFX-quoteside dt{color:var(--text-muted)}.PFX-quoteside dd{margin:0;text-align:end;font-weight:600;font-variant-numeric:tabular-nums}
@media(max-width:600px){.PFX-quote{grid-template-columns:minmax(0,1fr)}}
""", ["PFX-quote", "is-ok", "is-bad", "PFX-qthumb", "PFX-quoteside"])


def cats(a, b, c):
    def one(icon, n, label):
        return f'<span class="{"" if n else "is-zero"}">{ic(icon)}<b>{n}</b>{label}</span>'
    return f'<div class="PFX-draft__cats">{one("users", a, "Labour")}{one("package", b, "Materials")}{one("truck", c, "Equipment")}</div>'


add("draft-card", "Quote drafts", "src/components/requests/Proposals.tsx",
    "Price options for one lead, shown as cards or as a list. One is submitted and becomes the quote.",
    ["On Pricing & Quotation, before the quote is approved."],
    ["Select box", "Page thumbnail", "Margin", "Draft name", "Value", "Labour, materials and equipment counts", "Submit and other actions"],
    ["Say why Submit is off, such as a margin below the floor.", "Keep actions at the bottom so cards line up."],
    ["Don't submit more than one draft at a time."],
    ["The select box has the draft's name in its label.", "Icon-only actions have names."],
    ["--color-primary", "--success-400", "--primary-50", "--neutral-100"],
    [["Cards", f'<div class="PFX-drafts"><article class="PFX-draft is-ok"><div class="PFX-draft__media">{thumb()}<span class="PFX-margin PFX-margin--good">28.4%</span></div><div class="PFX-draft__body"><h3>Draft 1 <small>Submitted</small></h3><b class="PFX-draft__amt">{AED}24,600 <small>+ VAT</small></b>{cats(3, 4, 1)}<div class="PFX-draft__note">{ic("circle-check", 15)}Approved quote</div></div></article>'
      f'<article class="PFX-draft"><div class="PFX-draft__media">{thumb()}<span class="PFX-margin PFX-margin--warn">19.0%</span></div><div class="PFX-draft__body"><h3>Draft 2</h3><b class="PFX-draft__amt">{AED}21,900 <small>+ VAT</small></b>{cats(3, 3, 0)}<button class="PFX-btn">Submit for approval</button><div class="PFX-draft__acts"><button class="PFX-btn PFX-btn--outline" aria-label="Edit Draft 2">{ic("pencil")}</button><button class="PFX-btn PFX-btn--outline" aria-label="Copy Draft 2">{ic("copy")}</button><button class="PFX-btn PFX-btn--outline" aria-label="Delete Draft 2">{ic("trash")}</button></div></div></article></div>'],
     ["List", f'<div class="PFX-draftlist"><table><thead><tr><th scope="col">Draft</th><th scope="col">Price</th><th scope="col">Margin</th><th scope="col">Items</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody><tr><td><b>Draft 1</b> {tag("Submitted", "neutral", False)}</td><td><b>{AED}24,600</b></td><td><span class="PFX-margin PFX-margin--good">28.4%</span></td><td>3 / 4 / 1</td><td><button class="PFX-iconbtn" aria-label="Preview Draft 1">{ic("eye")}</button></td></tr><tr><td><b>Draft 2</b></td><td><b>{AED}21,900</b></td><td><span class="PFX-margin PFX-margin--warn">19.0%</span></td><td>3 / 3 / 0</td><td><button class="PFX-btn PFX-btn--sm">Submit</button></td></tr></tbody></table></div>']],
    """.PFX-drafts{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;width:100%;box-sizing:border-box;padding:18px;border-radius:12px;background:var(--neutral-100)}
.PFX-draft{display:flex;flex-direction:column;min-width:0;border:1px solid var(--neutral-200);border-radius:18px;overflow:hidden;background:var(--surface);box-shadow:0 1px 2px rgb(24 24 27/.04),0 8px 24px rgb(65 2 102/.06);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-draft.is-ok{border:1.5px solid var(--success-400)}
.PFX-draft__media{position:relative;display:flex;padding:24px 18px 30px;background:linear-gradient(160deg,var(--surface) 35%,var(--primary-50))}.PFX-draft__media .PFX-margin{position:absolute;top:12px;inset-inline-end:12px}
.PFX-draft__body{position:relative;display:flex;flex-direction:column;flex:1;gap:12px;margin-top:-14px;padding:16px;border-radius:18px 18px 0 0;background:var(--surface)}.PFX-draft h3{margin:0;font:700 16px/22px var(--font-body);color:var(--text)}.PFX-draft small{font:500 12px/16px var(--font-body);color:var(--text-muted)}
.PFX-draft__amt{font:800 28px/34px 'Dirham',var(--font-heading);font-variant-numeric:tabular-nums}
.PFX-draft__cats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:6px 0;border-radius:14px;background:var(--neutral-100)}.PFX-draft__cats span{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;font-size:12px;line-height:16px;color:var(--text-secondary)}.PFX-draft__cats svg{color:var(--primary-600)}.PFX-draft__cats b{font-size:14px}.PFX-draft__cats .is-zero,.PFX-draft__cats .is-zero svg{color:var(--text-muted)}
.PFX-draft .PFX-btn{width:100%}.PFX-draft__acts{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}.PFX-draft__acts .PFX-btn{padding:0}
.PFX-draft__note{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:auto;min-height:36px;box-sizing:border-box;padding:8px 12px;border-radius:10px;background:var(--success-50);color:var(--success-800);font-weight:600}
.PFX-draftlist{width:100%;overflow-x:auto;border:1px solid var(--neutral-200);border-radius:14px;background:var(--surface);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-draftlist table{width:100%;min-width:560px;border-collapse:collapse}.PFX-draftlist th{padding:10px 12px;background:var(--neutral-50);border-bottom:1px solid var(--neutral-200);font-size:12px;font-weight:600;text-align:start;color:var(--text-muted)}.PFX-draftlist td{padding:10px 12px;border-bottom:1px solid var(--neutral-100);font-variant-numeric:tabular-nums}.PFX-draftlist td:last-child{text-align:end}.PFX-draftlist tr:last-child td{border:0}
""", ["PFX-drafts", "PFX-draft", "PFX-draftlist"])


def line(name, code, qty, unit, cost, sell, tc, tp, m, pc, ok=True):
    return (f'<tr><td><b>{name}</b><small>{code}</small></td><td><label class="PFX-cell"><input aria-label="Units: {name}" value="{qty}"><span>{unit}</span></label></td><td><label class="PFX-cell"><input aria-label="Cost price: {name}" value="{cost}"></label></td>'
            f'<td><label class="PFX-cell"><input aria-label="Selling price: {name}" value="{sell}"></label></td><td>{tc}</td><td>{tp}</td><td>{m}<small class="{"is-good" if ok else "is-bad"}">{pc}</small></td><td><button class="PFX-iconbtn" aria-label="Remove {name}">{ic("trash", 15)}</button></td></tr>')


add("price-table", "Pricing table", "src/components/requests/RequestTabs.tsx",
    "Cost and selling price for each item, by category, with the margin worked out live.",
    ["When pricing a draft on Pricing & Quotation."],
    ["Totals", "Category switcher", "Item and code", "Units, cost and selling price", "Totals and margin", "Add row"],
    ["Colour the margin red when it is below the 15% floor.", "Keep a picked item marked as not added until Add is pressed."],
    ["Don't let people edit prices after the quote is generated."],
    ["Every input is labelled with the item's name.", "The note about an item that is not added yet uses role=status."],
    ["--neutral-100", "--success-600", "--error-600", "--info-600"],
    [["Totals", f'<div class="PFX-totals"><div><span>Cost</span><b>{AED}19,160</b><small>8 items</small></div><div><span>Selling price</span><b>{AED}24,600</b><small>Before VAT</small></div><div><span>Margin</span><b>28.4%</b><small>Floor 15%</small></div></div>'],
     ["Below the margin floor", f'<div class="PFX-totals"><div><span>Cost</span><b>{AED}19,160</b><small>8 items</small></div><div><span>Selling price</span><b>{AED}21,300</b><small>Before VAT</small></div><div class="is-bad"><span>Margin</span><b>11.2%</b><small>Below the 15% floor</small></div></div>'],
     ["Category switcher", '<div class="PFX-cats" role="tablist" aria-label="Price categories">' + "".join(f'<button role="tab" aria-selected="{"true" if i == 0 else "false"}"><span>{ic(x, 15)}<b>{n}</b><em>{c}</em></span><small>{AED}{v}</small></button>' for i, (x, n, c, v) in enumerate([("layers", "All", 8, "24,600"), ("users", "Labour", 3, "6,400"), ("package", "Materials", 4, "16,700"), ("truck", "Equipment", 1, "1,500")])) + '</div>'],
     ["Editable table", '<div class="PFX-prices"><table><thead><tr><th scope="col">Item</th><th scope="col">Units</th><th scope="col">Cost price</th><th scope="col">Selling price</th><th scope="col">Total cost</th><th scope="col">Total price</th><th scope="col">Margin</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>'
      + line("AC technician", "LAB-002", 16, "hrs", "65.00", "90.00", "1,040.00", "1,440.00", "400.00", "38.5%") + line("Package AC unit, 5 ton", "MAT-114", 2, "nos", "6,900.00", "7,600.00", "13,800.00", "15,200.00", "1,400.00", "10.1%", False)
      + f'</tbody></table><div class="PFX-pending" role="status"><i></i><span><b>Refrigerant R410A</b> × 4 kg is not in Draft 2 yet. Add it, or press Enter.</span><button class="PFX-btn PFX-btn--ghost PFX-btn--sm">Clear</button><button class="PFX-btn PFX-btn--sm">{ic("plus", 14)}Add</button></div></div>']],
    """.PFX-totals{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;box-sizing:border-box;width:100%;padding:16px 18px;border-radius:16px;background:var(--neutral-100);color:var(--text);font:400 12px/16px var(--font-body)}.PFX-totals>div{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 12px;border:1px solid var(--neutral-200);border-radius:14px;background:var(--surface);box-shadow:var(--card-shadow)}
.PFX-totals span{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--text-secondary)}.PFX-totals b{font-size:20px;line-height:28px;font-variant-numeric:tabular-nums}.PFX-totals small{font-size:12px;color:var(--text-secondary)}.PFX-totals .is-bad{background:var(--error-50);border-color:var(--error-600)}.PFX-totals .is-bad b{color:var(--error-700)}
.PFX-cats{display:grid;grid-template-columns:repeat(4,minmax(120px,1fr));gap:6px;width:100%;box-sizing:border-box;padding:4px;border-radius:10px;background:var(--neutral-200);overflow-x:auto}.PFX-cats button{padding:8px 10px;border:1px solid transparent;border-radius:8px;background:none;color:var(--text-secondary);font:400 12px/16px var(--font-body);text-align:start;cursor:pointer}.PFX-cats button:hover{background:var(--neutral-100)}.PFX-cats [aria-selected=true]{background:var(--surface);border-color:var(--neutral-300);color:var(--text)}.PFX-cats button:focus-visible{outline:2px solid var(--primary-600)}
.PFX-cats button>span{display:flex;align-items:center;gap:6px}.PFX-cats b{font-size:13px;font-weight:600}.PFX-cats em{margin-inline-start:auto;min-width:20px;box-sizing:border-box;padding:0 6px;border-radius:10px;background:var(--neutral-300);color:var(--text-secondary);font:600 11px/18px var(--font-body);text-align:center}.PFX-cats [aria-selected=true] em{background:var(--neutral-900);color:var(--surface)}.PFX-cats small{padding-inline-start:21px;font-size:12px;color:var(--text-secondary);font-variant-numeric:tabular-nums}
.PFX-prices{box-sizing:border-box;width:100%;padding:16px;border:1px solid var(--neutral-200);border-radius:10px;background:var(--surface);color:var(--text);font:400 13px/20px var(--font-body);overflow-x:auto}.PFX-prices table{width:100%;min-width:760px;border-collapse:collapse}.PFX-prices th{padding:10px 8px;background:var(--neutral-100);border-block:1px solid var(--neutral-200);font-size:12px;line-height:16px;font-weight:600;color:var(--text-secondary);text-align:start;white-space:nowrap}
.PFX-prices td{padding:12px 8px;border-bottom:1px solid var(--neutral-200);font-variant-numeric:tabular-nums;white-space:nowrap}.PFX-prices tbody tr:hover{background:var(--neutral-50)}.PFX-prices td b{display:block;font-weight:600}.PFX-prices td small{display:block;font-size:12px;line-height:16px;color:var(--text-muted)}.PFX-prices td small.is-good{color:var(--success-600);font-weight:600}.PFX-prices td small.is-bad{color:var(--error-600);font-weight:600}
.PFX-cell{display:flex;align-items:center;width:92px;height:32px;box-sizing:border-box;padding:0 8px;border:1px solid transparent;border-radius:6px;background:var(--neutral-100)}.PFX-cell:hover{border-color:var(--neutral-300)}.PFX-cell:focus-within{border-color:var(--primary-600);box-shadow:0 0 0 1px var(--primary-600);background:var(--surface)}.PFX-cell input{width:100%;min-width:0;padding:0;border:0;outline:0;background:none;color:var(--text);font:400 13px var(--font-body);font-variant-numeric:tabular-nums}.PFX-cell span{font-size:11px;color:var(--text-muted)}
.PFX-pending{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px;padding:10px 12px;border-radius:8px;background:var(--neutral-100);color:var(--text-secondary)}.PFX-pending i{width:7px;height:7px;border-radius:50%;background:var(--neutral-500)}.PFX-pending span{flex:1 1 220px}.PFX-pending b{color:var(--text)}
""", ["PFX-totals", "PFX-cats", "PFX-prices", "PFX-cell", "PFX-pending"])


def approver(letter, tone, name, role, right):
    return f'<li>{av(letter, tone, 28)}<span><b>{name}</b><small>{role}</small></span>{right}</li>'


add("approval-list", "Approvals", "src/components/requests/RequestTabs.tsx, requests/Proposals.tsx",
    "Who has to approve a quote, in order, and where each one stands.",
    ["On a submitted draft and in the approvals log of the PO step."],
    ["Avatar", "Name and role", "State or action", "Query message"],
    ["List approvers in the order they decide.", "Show the approver's question in full."],
    ["Don't ask the second approver until the first has approved."],
    ["Use an ordered list. Nudge buttons include the person's name."],
    ["--success-600", "--warning-50", "--warning-600"],
    [["Waiting for the site manager", '<ol class="PFX-approvals">' + approver("S", "teal", "Sarah Jenkins", "Pricing", tag("Approved 14 Dec", "good")) + approver("O", "orange", "Omar Farouk", "Site manager", tag("Waiting for approval", "warn") + f'<button class="PFX-iconbtn" aria-label="Nudge Omar Farouk in Teams">{ic("messages-square")}</button>') + approver("L", "pink", "Layla Haddad", "Commercial", tag("Waiting for site manager", "neutral", False)) + '</ol>'],
     ["Question from the approver", '<ol class="PFX-approvals">' + approver("O", "orange", "Omar Farouk", "Site manager", '<button class="PFX-btn PFX-btn--outline PFX-btn--sm">Mark answered</button>') + '<li class="PFX-approvals__q">' + ic("triangle-alert") + 'Query: “Does the price include the crane?”</li></ol>']],
    """.PFX-approvals{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;color:var(--text);font:400 13px/18px var(--font-body)}.PFX-approvals li{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface)}
.PFX-approvals li>span:nth-child(2){flex:1 1 140px;min-width:0}.PFX-approvals b{display:block;font-size:14px;font-weight:600}.PFX-approvals small{font-size:12px;color:var(--text-muted)}.PFX-approvals li.PFX-approvals__q{background:var(--warning-50);border-color:var(--warning-200);color:var(--warning-800)}
""", ["PFX-approvals"])


def filerow(kind, name, meta, ai=False):
    return f'<div class="PFX-filerow"><i aria-hidden="true">{kind}</i><span><b>{name}</b><small class="{"is-ai" if ai else ""}">{ic("sparkles", 12) if ai else ""}{meta}</small></span><button class="PFX-iconbtn" aria-label="Remove {name}">{ic("x")}</button></div>'


DROP = f'<div class="PFX-drop" role="button" tabindex="0" aria-label="Attach the client\'s PO"><i>{ic("file-up", 22)}</i><b>Drag the client\'s PO here, or browse</b><small>PDF or photo. Varia checks the number and value.</small></div>'
add("po-card", "Purchase order card", "src/components/requests/PoJobCode.tsx",
    "Records the client's PO, checks it against the quote and opens the job code.",
    ["On PO & Job Code, once the quote is sent."],
    ["Icon, title and state", "PO number and value", "Drop area or file", "Record button", "Quote validity"],
    ["Turn the button on only when the number, value and file are there.", "Say when the PO value does not match the quote."],
    ["Don't create the job code before the PO is attached."],
    ["The drop area works with Enter and Space.", "Reading and matching results are announced politely."],
    ["--neutral-100", "--magenta-50", "--magenta-600", "--success-600"],
    [["Waiting for the PO", f'<section class="PFX-panelcard" aria-label="Client PO"><div class="PFX-panelcard__head"><span class="PFX-tile">{ic("receipt-text", 18)}</span><span><b>PO</b>{tag("Waiting for PO", "warn")}</span></div><div class="PFX-group__grid">' + field("Client PO number", inp("Client PO number", "", "e.g. 4500771214"), True) + field("PO value before VAT", inp("PO value", "24,600"), True) + f'</div>{DROP}<button class="PFX-btn" disabled>Record PO &amp; Generate Job Code</button></section>'],
     ["Attached and checked", f'<section class="PFX-panelcard" aria-label="PO file">{filerow("PDF", "PO 4500771214.pdf", "Varia checked the number and value against the document", True)}<button class="PFX-btn">Record PO &amp; Generate Job Code</button></section>'],
     ["Quote validity", '<div class="PFX-validity"><b>Quote valid until 30 Dec 2026</b><small>4 days left · day 10 of 14</small><div role="img" aria-label="Day 10 of 14, PO reminder on day 12"><i style="width:71%"></i><u style="left:86%"></u></div><small>PO reminder on day 12</small><button class="PFX-btn PFX-btn--sm">' + ic("bell-ring", 14) + 'Send PO reminder now</button></div>']],
    """.PFX-drop{box-sizing:border-box;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 16px;border:1.5px dashed var(--neutral-400);border-radius:10px;background:var(--neutral-100);color:var(--text);font:400 12px/16px var(--font-body);text-align:center;cursor:pointer}.PFX-drop:hover{background:var(--magenta-25);border-color:var(--neutral-900)}.PFX-drop:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-drop i{width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--magenta-50)}.PFX-drop b{font-size:14px;line-height:20px;font-weight:600}.PFX-drop small{font-size:12px;color:var(--text-muted)}
.PFX-filerow{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:var(--neutral-100);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-filerow>i{width:36px;height:44px;box-sizing:border-box;padding-bottom:5px;border-radius:4px;display:inline-flex;align-items:flex-end;justify-content:center;background:#DE0090;color:#fff;font:700 10px/12px var(--font-body);flex:none}.PFX-filerow>span{flex:1;min-width:0}.PFX-filerow b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.PFX-filerow small{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-muted)}.PFX-filerow small.is-ai{color:var(--primary-600)}
.PFX-validity{box-sizing:border-box;width:280px;max-width:100%;display:flex;flex-direction:column;gap:8px;padding:14px 16px;border:1px solid var(--neutral-200);border-radius:var(--radius-md);background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 14px/20px var(--font-body)}.PFX-validity b{font-weight:600}.PFX-validity small{font-size:12px;color:var(--text-muted)}.PFX-validity>div{position:relative;height:6px;margin:4px 0;border-radius:999px;background:var(--neutral-200);direction:ltr}.PFX-validity i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:var(--color-primary)}.PFX-validity u{position:absolute;top:-3px;width:3px;height:12px;border-radius:2px;background:var(--warning-600)}
""", ["PFX-drop", "PFX-filerow", "PFX-validity"])

PH = [("ceiling-water-stain", "Water stain on the ceiling"), ("pipes-corroded", "Corroded pipes"), ("rooftop-cooling", "Rooftop cooling unit"), ("wall-electrical", "Open wall with a breaker box")]
add("survey-photos", "Survey photos", "src/components/requests/SurveyPhotos.tsx",
    "Photo grid for a site survey, with adding, removing and a full-size viewer.",
    ["On Survey & Qualify. Varia can use these photos when asked."],
    ["Photo tile", "Remove button on hover or focus", "Add tile", "Viewer with previous, next and thumbnails"],
    ["Describe what each photo shows.", "Let people drop several photos at once."],
    ["Don't crop in the viewer: show the whole photo."],
    ["Photos are buttons that open the viewer.", "Arrow keys move between photos and Esc closes."],
    ["--neutral-100", "--neutral-900", "--magenta-25"],
    [["Grid", '<div class="PFX-photos">' + "".join(f'<div><button type="button" class="PFX-photo" aria-label="Open photo: {a}"><img src="./brand/{n}.jpg" alt=""></button><button type="button" class="PFX-photo__x" aria-label="Remove photo: {a}">{ic("x", 13)}</button></div>' for n, a in PH) + f'<button type="button" class="PFX-photos__add">{ic("camera", 18)}Add photos<small>or drop them here</small></button></div>'],
     ["Empty", f'<div class="PFX-drop" role="button" tabindex="0"><i>{ic("camera", 22)}</i><b>Add site photos</b><small>Drag photos here, or browse</small></div>'],
     ["Viewer", f'<div class="PFX-viewer" role="dialog" aria-label="Photo 2 of 4"><header><b>Corroded pipes</b><small>2 of 4</small><button aria-label="Close">{ic("x", 18)}</button></header><div><button aria-label="Previous photo">{ic("chevron-left", 20)}</button><img src="./brand/pipes-corroded.jpg" alt="Corroded pipes"><button aria-label="Next photo">{ic("chevron-right", 20)}</button></div><nav aria-label="Photos">' + "".join(f'<button aria-label="{a}"{" aria-current=true" if i == 1 else ""}><img src="./brand/{n}.jpg" alt=""></button>' for i, (n, a) in enumerate(PH)) + '</nav></div>']],
    """.PFX-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;width:100%}.PFX-photos>div{position:relative}.PFX-photo{display:block;width:100%;aspect-ratio:4/3;padding:0;border:1px solid var(--neutral-200);border-radius:8px;overflow:hidden;background:var(--neutral-200);cursor:zoom-in}.PFX-photo img,.PFX-viewer nav img{width:100%;height:100%;object-fit:cover;display:block}
.PFX-photo__x{position:absolute;top:4px;inset-inline-end:4px;width:24px;height:24px;padding:0;border:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgb(0 0 0/.6);color:#fff;opacity:0;cursor:pointer}.PFX-photos>div:hover .PFX-photo__x,.PFX-photo__x:focus-visible{opacity:1}@media(hover:none){.PFX-photo__x{opacity:1}}
.PFX-photo:focus-visible,.PFX-photo__x:focus-visible,.PFX-photos__add:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-photos__add{aspect-ratio:4/3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1.5px dashed var(--neutral-400);border-radius:8px;background:var(--neutral-100);color:var(--text-secondary);font:600 12px/16px var(--font-body);cursor:pointer}.PFX-photos__add:hover{background:var(--magenta-25);border-color:var(--neutral-900)}.PFX-photos__add small{font-size:11px;font-weight:400;color:var(--text-muted)}
.PFX-viewer{width:100%;max-width:720px;border-radius:12px;overflow:hidden;background:#18181B;color:#fff;font:400 14px/20px var(--font-body)}.PFX-viewer header{display:flex;align-items:center;gap:10px;padding:10px 12px 10px 16px}.PFX-viewer header b{font-weight:600}.PFX-viewer header small{font-size:12px;color:#D4D4D8}.PFX-viewer header button{margin-inline-start:auto;width:32px;height:32px;padding:0;border:0;background:none;color:#fff;cursor:pointer}
.PFX-viewer>div{position:relative;display:flex;align-items:center;justify-content:center;height:320px}.PFX-viewer>div img{max-width:100%;max-height:100%;object-fit:contain}.PFX-viewer>div button{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;padding:0;border:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgb(255 255 255/.85);color:#2A2320;cursor:pointer}.PFX-viewer>div button:first-child{inset-inline-start:12px}.PFX-viewer>div button:last-child{inset-inline-end:12px}
.PFX-viewer nav{display:flex;gap:6px;padding:10px 12px;overflow-x:auto}.PFX-viewer nav button{width:64px;height:48px;flex:none;padding:0;border:2px solid transparent;border-radius:4px;overflow:hidden;background:none;opacity:.6;cursor:pointer}.PFX-viewer nav [aria-current]{border-color:#fff;opacity:1}.PFX-viewer button:focus-visible{outline:2px solid #fff;outline-offset:2px}
""", ["PFX-photos", "PFX-photo", "PFX-photos__add", "PFX-viewer"])


def chk(label, on=False):
    return f'<span class="PFX-surveystep{" is-on" if on else ""}"><i>{ic("check", 10) if on else ""}</i>{label}</span>'


add("survey-card", "Site survey", "src/components/requests/SiteSurvey.tsx",
    "Surveyor, visit date, findings and progress for the site visit.",
    ["On Survey & Qualify."],
    ["Header strip: surveyor, date, progress", "Findings card", "Prompt chips", "Notes", "Varia button"],
    ["Offer prompts for what a pricer needs: size, access, condition.", "Keep the surveyor's own words next to Varia's report."],
    ["Don't let a Varia report replace the notes."],
    ["Prompts are buttons that add text to the notes.", "Steps say done in text for screen readers."],
    ["--neutral-100", "--surface", "--magenta-50", "--success-800"],
    [["Default", f'<section class="PFX-survey" aria-label="Site survey"><div class="PFX-survey__strip"><div><span class="PFX-eyebrow">Surveyor</span><span class="PFX-person">{av("O", "orange", 28)}<b>Omar Al Falasi</b></span></div><div><span class="PFX-eyebrow">Visit date</span><b>15 Dec 2026</b></div><div><span class="PFX-eyebrow">Progress</span><span class="PFX-row">{chk("Assigned", True)}{chk("Findings", True)}{chk("Report")}</span></div></div>'
      f'<div class="PFX-survey__card"><header><span class="PFX-tile">{ic("clipboard-list")}</span><span><b>Findings</b><small>What you saw, measured and agreed on site</small></span>{ailabel("Write report")}</header><div class="PFX-row">' + "".join(f'<button type="button" class="PFX-prompt">{ic("plus", 12)}{x}</button>' for x in ("Measurements", "Access", "Condition", "Safety")) + '</div><textarea class="PFX-textarea" aria-label="Findings" rows="4">Two 5-ton package units on the roof, both past 15 years. Crane access from the rear yard. Isolators need replacing.</textarea></div></section>']],
    """.PFX-survey{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:12px;background:var(--neutral-100);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-survey__strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1px;border-radius:10px;overflow:hidden;background:var(--neutral-200)}.PFX-survey__strip>div{display:flex;flex-direction:column;gap:6px;padding:12px 14px;background:var(--surface)}
.PFX-surveystep{display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 4px;border-radius:999px;background:var(--neutral-200);color:var(--text-muted);font:600 12px/16px var(--font-body)}.PFX-surveystep i{width:16px;height:16px;box-sizing:border-box;border:1.5px solid var(--neutral-400);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--surface)}.PFX-surveystep.is-on{color:var(--success-800)}.PFX-surveystep.is-on i{background:var(--neutral-800);border-color:var(--success-800);color:var(--surface)}
.PFX-survey__card{display:flex;flex-direction:column;gap:12px;padding:16px 18px;border-radius:10px;background:var(--surface)}.PFX-survey__card header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.PFX-survey__card header>span:nth-child(2){flex:1 1 160px}.PFX-survey__card header b{display:block;font-size:14px;font-weight:600}.PFX-survey__card header small{font-size:12px;color:var(--text-muted)}
.PFX-prompt{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px;border:1px solid var(--neutral-300);border-radius:999px;background:var(--surface);color:var(--text-secondary);font:400 12px var(--font-body);cursor:pointer}.PFX-prompt:hover{background:var(--magenta-25);border-color:var(--neutral-900)}.PFX-prompt:focus-visible{outline:2px solid var(--primary-600);outline-offset:1px}
""", ["PFX-survey", "PFX-surveystep", "PFX-prompt"])

add("varia-panel", "Varia panel and button", "src/components/requests/Copilot.tsx, requests/VariaIcon.tsx, requests/PricingCopilot.tsx",
    "How AI help looks: a soft purple to pink surface, the sparkles and a note that it is AI-generated.",
    ["For anything Varia writes, suggests or checks."],
    ["Sparkles", "Title", "AI-generated note", "White rows with the content", "Actions"],
    ["Always show the AI-generated note.", "Let people pick, edit or ignore each suggestion."],
    ["Don't use this surface for anything that is not AI.", "Don't apply a suggestion on its own."],
    ["Loading and results are in a polite live region.", "The button says what Varia will do."],
    ["--varia-surface", "--primary-50", "--primary-600", "--primary-800"],
    [["Button", '<div class="PFX-row">' + ailabel("Suggest items") + ailabel("Check margin") + f'<button type="button" class="PFX-aibtn" disabled>{spark(16)}Reading the survey…</button></div>'],
     ["Suggested items", aipanel("2 items suggested from the survey", f'<label class="PFX-ailine"><input type="checkbox" checked><span><b>Package AC unit, 5 ton</b><small>Two units past 15 years</small></span><span><b>{AED}15,200</b><small>2 nos × {AED}7,600</small></span></label><label class="PFX-ailine"><input type="checkbox" checked><span><b>Mobile crane, half day</b><small>Lift to roof from the rear yard</small></span><span><b>{AED}1,500</b><small>1 no × {AED}1,500</small></span></label><div class="PFX-row"><button class="PFX-btn PFX-btn--sm">Add 2 items to Draft 2</button><small>{AED}16,700 before VAT</small></div>', "AI-generated · check quantities and prices")],
     ["Margin guidance", aipanel("Compared with similar past jobs", '<div class="PFX-ailine"><span><b>Within range.</b> This quote is close to four similar AC jobs.</span></div><div class="PFX-marginrange" role="img" aria-label="This quote 28.4%; similar jobs 22% to 31%; floor 15%"><i style="left:44%;width:18%"></i><u style="left:30%"></u><s style="left:57%"></s></div><small class="PFX-marginlegend"><span class="q">This quote 28.4%</span><span class="j">Similar jobs 22% to 31%</span><span class="f">Floor 15%</span></small>', "AI-generated · a guide, not a rule")],
     ["Could not finish", aipanel("Varia could not suggest items", f'<div class="PFX-aierror">{ic("triangle-alert")}<span>Varia did not answer in time. Nothing was changed.</span><button class="PFX-btn PFX-btn--outline PFX-btn--sm">Try again</button></div>', "")]],
    """.PFX-spark{fill:var(--primary-600);flex:none}
.PFX-aibtn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:0;border-radius:8px;background:var(--varia-surface);color:var(--text);font:600 13px var(--font-body);white-space:nowrap;cursor:pointer}.PFX-aibtn:hover{background:linear-gradient(135deg,var(--primary-100),var(--magenta-50))}.PFX-aibtn:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}.PFX-aibtn:disabled{color:var(--text-muted);cursor:default}
.PFX-aipanel{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:10px;padding:12px 14px;border-radius:10px;background:var(--varia-surface);color:var(--text);font:400 13px/19px var(--font-body)}.PFX-aipanel header{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:var(--primary-800)}.PFX-aipanel header b{flex:1 1 140px;font-weight:600}.PFX-aipanel header small{font-size:11px}.PFX-aipanel small{font-size:12px;line-height:17px;color:var(--text-muted)}
.PFX-ailine{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:var(--surface)}.PFX-ailine>span:first-of-type{flex:1;min-width:0}.PFX-ailine>span+span{text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap}.PFX-ailine b{font-weight:600}.PFX-ailine small{display:block}.PFX-ailine input{width:18px;height:18px;accent-color:var(--color-primary)}
.PFX-marginrange{position:relative;height:10px;margin:14px 4px 4px;border-radius:999px;background:var(--primary-100);direction:ltr}.PFX-marginrange i{position:absolute;inset-block:0;border-radius:999px;background:var(--primary-300)}.PFX-marginrange u,.PFX-marginrange s{position:absolute;top:-5px;width:4px;height:20px;margin-left:-2px;border-radius:2px;background:var(--warning-600)}.PFX-marginrange s{background:var(--color-primary)}
.PFX-marginlegend{display:flex;gap:14px;flex-wrap:wrap}.PFX-marginlegend span::before{content:"";display:inline-block;width:10px;height:10px;margin-inline-end:6px;border-radius:4px;vertical-align:-1px;background:var(--color-primary)}.PFX-marginlegend .j::before{background:var(--primary-300)}.PFX-marginlegend .f::before{background:var(--warning-600)}
.PFX-aierror{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border-radius:8px;background:var(--warning-50);color:var(--warning-800)}.PFX-aierror span{flex:1 1 180px}
""", ["PFX-aibtn", "PFX-aipanel", "PFX-ailine", "PFX-marginrange", "PFX-aierror", "PFX-spark"])

add("ask-varia", "Ask Varia chat", "src/components/requests/LeadCopilot.tsx, requests/RequestForm.tsx",
    "The chat drawer for one lead: questions, summaries and drafts, with survey photos attached.",
    ["Open it from the round button at the bottom of a lead."],
    ["Title and lead", "Tabs", "Question bubble", "Answer", "Draft card", "Suggestions", "Composer with attachments"],
    ["Say which lead Varia is reading.", "Mark drafts as drafts, with the next step as a button."],
    ["Don't send anything to the client from the chat without a review."],
    ["The drawer traps focus and returns it to the button.", "Answers are in a polite live region."],
    ["--primary-600", "--primary-100", "--magenta-50", "--magenta-25"],
    [["Drawer", f'<section class="PFX-askvaria" aria-label="Ask Varia"><header><img src="./brand/varia.png" alt="" width="36" height="36"><span><b>Ask Varia</b><small>VWO-2051 · Al Ghurair Properties</small></span><button class="PFX-iconbtn" aria-label="Close">{ic("x", 18)}</button></header><div class="PFX-vpills" role="tablist" aria-label="Varia"><button role="tab" aria-selected="true">Chat</button><button role="tab" aria-selected="false">Survey report</button><button role="tab" aria-selected="false">Message</button></div>'
      f'<div class="PFX-askvaria__log"><div class="PFX-askvaria__me"><span><img src="./brand/rooftop-cooling.jpg" alt="Rooftop cooling unit"><img src="./brand/pipes-corroded.jpg" alt="Corroded pipes"></span><p>What should we check before pricing this?</p></div><div class="PFX-askvaria__ai">{spark(18)}<div><p>Three points from the survey and photos:</p><ul><li>Confirm the crane can stand in the rear yard.</li><li>Include new isolators for both units.</li><li>Ask for a shutdown window from the mall.</li></ul></div></div>'
      f'<article class="PFX-askvaria__draft"><em>DRAFT · NOT SENT</em><b>Survey report</b><p>Two 5-ton package units, past 15 years. Replace both and their isolators.</p><button class="PFX-btn PFX-btn--sm">Review report</button></article></div><footer><div class="PFX-row"><button type="button" class="PFX-prompt">Summarise this lead</button><button type="button" class="PFX-prompt">Draft a client update</button></div><div class="PFX-askvaria__box"><textarea rows="1" aria-label="Ask Varia" placeholder="Ask about this lead…"></textarea><div><button class="PFX-askvaria__add" aria-label="Add a photo or file">{ic("plus")}</button><button class="PFX-askvaria__send" aria-label="Send">{ic("arrow-up", 18)}</button></div></div><small>Varia can make mistakes. Check important details.</small></footer></section>'],
     ["Round button", '<button type="button" class="PFX-fab" aria-label="Ask Varia about this lead"><img src="./brand/varia.png" alt=""></button>']],
    """.PFX-askvaria{box-sizing:border-box;width:100%;max-width:560px;display:flex;flex-direction:column;border:1px solid var(--neutral-200);border-radius:var(--radius-lg);overflow:hidden;background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 14px/22px var(--font-body)}.PFX-askvaria>header{display:flex;align-items:center;gap:10px;padding:20px 24px 12px}.PFX-askvaria>header span{flex:1;min-width:0}.PFX-askvaria>header b{display:block;font:700 20px/26px var(--font-heading)}.PFX-askvaria>header small{font-size:12px;color:var(--text-muted)}
.PFX-askvaria>.PFX-vpills{padding:12px 20px;border-top:1px solid var(--neutral-200)}.PFX-askvaria__log{padding:10px 22px}.PFX-askvaria p{margin:0}.PFX-askvaria__me{display:flex;flex-direction:column;align-items:flex-end;gap:6px;margin-bottom:20px}.PFX-askvaria__me span{display:flex;gap:4px}.PFX-askvaria__me img{width:64px;height:48px;object-fit:cover;border:1px solid var(--magenta-50);border-radius:8px}.PFX-askvaria__me p{max-width:88%;padding:8px 14px;border-radius:16px 16px 4px 16px;background:var(--primary-100);color:var(--primary-800)}[dir=rtl] .PFX-askvaria__me p{border-radius:16px 16px 16px 4px}
.PFX-askvaria__ai{display:flex;gap:10px;margin-bottom:18px}.PFX-askvaria__ai ul{margin:6px 0 0;padding-inline-start:20px}.PFX-askvaria__draft{padding:16px;border:1px solid var(--neutral-200);border-radius:16px;overflow:hidden;background:var(--neutral-100);font-size:13px;line-height:21px}.PFX-askvaria__draft em{display:block;margin:-16px -16px 14px;padding:11px 16px;background:#7200BB;color:#fff;font:700 11px/14px var(--font-body);letter-spacing:.08em}.PFX-askvaria__draft b{display:block;font-weight:600;font-size:14px}.PFX-askvaria__draft .PFX-btn{margin-top:12px}
.PFX-askvaria footer{display:flex;flex-direction:column;gap:10px;padding:12px 20px 14px}.PFX-askvaria footer>small{font-size:11px;line-height:14px;text-align:center;color:var(--text-muted)}.PFX-askvaria__box{padding:10px 10px 8px 14px;border:1px solid var(--neutral-300);border-radius:20px;background:var(--surface);box-shadow:0 4px 16px rgb(24 24 27/.06)}.PFX-askvaria__box:focus-within{border-color:var(--primary-600);box-shadow:0 0 0 1px var(--primary-600)}.PFX-askvaria__box textarea{box-sizing:border-box;width:100%;min-height:36px;padding:2px 0;border:0;outline:0;resize:none;background:none;color:var(--text);font:400 14px/21px var(--font-body)}.PFX-askvaria__box textarea::placeholder{color:var(--text-muted)}.PFX-askvaria__box>div{display:flex;justify-content:space-between}
.PFX-askvaria__add,.PFX-askvaria__send{width:34px;height:34px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.PFX-askvaria__add{border:1px solid var(--neutral-200);background:var(--surface);color:var(--primary-600)}.PFX-askvaria__send{border:0;background:#7200BB;color:#fff}.PFX-askvaria__add:focus-visible,.PFX-askvaria__send:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-fab{width:60px;height:60px;padding:0;border:0;border-radius:50%;background:none;box-shadow:0 8px 24px rgb(114 0 187/.28);cursor:pointer;transition:transform .15s}.PFX-fab img{display:block;width:100%;height:100%;border-radius:50%}.PFX-fab:hover{transform:scale(1.05)}.PFX-fab:focus-visible{outline:2px solid var(--primary-600);outline-offset:3px}@media(prefers-reduced-motion:reduce){.PFX-fab{transition:none}}
""", ["PFX-askvaria", "PFX-fab"])

WA = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1FAF54" d="M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z"/></svg>'
add("client-message", "Client message", "src/components/requests/LeadComms.tsx",
    "Writes an email or WhatsApp message to the client, then lets people check, copy or rate it.",
    ["In the Message tab of Ask Varia."],
    ["Channel", "Purpose", "Points to include", "Generate button", "Result with versions"],
    ["Keep earlier versions so people can go back.", "Show the subject only for email."],
    ["Don't send straight from here: people copy it after a check."],
    ["Channel and purpose are radio groups.", "The rating buttons say what they mean."],
    ["--primary-50", "--primary-600", "--neutral-50"],
    [["Write", f'<section class="PFX-composer"><div class="PFX-vpills" role="group" aria-label="Channel"><button type="button" aria-pressed="true">{ic("mail", 15)}Email</button><button type="button" aria-pressed="false">{WA}WhatsApp</button></div><div class="PFX-vpills is-sq" role="group" aria-label="Purpose"><button type="button" aria-pressed="true">Quote follow-up</button><button type="button" aria-pressed="false">Survey booking</button><button type="button" aria-pressed="false">PO reminder</button></div><div class="PFX-row"><span class="PFX-point">Quote expires on 30 Dec<button type="button" aria-label="Remove point: Quote expires on 30 Dec">{ic("x", 13)}</button></span><span class="PFX-point">Crane included<button type="button" aria-label="Remove point: Crane included">{ic("x", 13)}</button></span></div><button class="PFX-btn">{ic("sparkles")}Write message</button></section>'],
     ["Result", f'<section class="PFX-composer"><header><b>Email draft</b><span><button class="PFX-iconbtn" aria-label="Earlier version">{ic("chevron-left", 14)}</button>2 / 2<button class="PFX-iconbtn" aria-label="Later version" disabled>{ic("chevron-right", 14)}</button></span></header><span class="PFX-eyebrow">Subject</span><div class="PFX-composer__text">Quote Q-2051 for the rooftop AC units</div><span class="PFX-eyebrow">Message</span><div class="PFX-composer__text">Dear Khalid,<br><br>Our quote for the two rooftop units is valid until 30 December. It includes the crane and new isolators. Please send your PO when you are ready.<br><br>Regards,<br>Sarah Jenkins</div><div class="PFX-row"><button class="PFX-btn PFX-btn--outline PFX-btn--sm">{ic("copy")}Copy</button><button class="PFX-iconbtn" aria-label="Good draft">{ic("thumbs-up")}</button><button class="PFX-iconbtn" aria-label="Poor draft">{ic("thumbs-down")}</button></div></section>']],
    """.PFX-composer{box-sizing:border-box;width:100%;max-width:560px;display:flex;flex-direction:column;gap:14px;padding:16px;border:1px solid var(--neutral-200);border-radius:16px;background:var(--neutral-50);color:var(--text);font:400 14px/23px var(--font-body)}.PFX-composer .PFX-vpills.is-sq button{border-radius:8px}.PFX-composer header{display:flex;align-items:center;justify-content:space-between}.PFX-composer header b{font-size:15px}.PFX-composer header span{display:inline-flex;align-items:center;gap:2px;padding:0 4px;border:1px solid var(--neutral-200);border-radius:8px;background:var(--surface);font-size:12px;font-weight:600}.PFX-composer header .PFX-iconbtn{width:28px;height:28px}.PFX-iconbtn:disabled{opacity:.4;cursor:default}
.PFX-composer .PFX-eyebrow{margin-bottom:-8px}.PFX-composer__text{padding:12px 16px;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);overflow-wrap:anywhere}
.PFX-point{display:inline-flex;align-items:center;gap:6px;padding:4px 6px 4px 12px;border:1px solid var(--neutral-200);border-radius:8px;background:var(--surface);color:var(--text-secondary);font-size:13px;line-height:18px}.PFX-point button{width:24px;height:24px;padding:0;border:0;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:none;color:var(--text-muted);cursor:pointer}.PFX-point button:hover{background:var(--neutral-100);color:var(--text)}.PFX-point button:focus-visible{outline:2px solid var(--primary-600)}
""", ["PFX-composer", "PFX-point"])


def drawer(title, sub, body, foot, w=520):
    return f'<section class="PFX-side" role="dialog" aria-label="{title}" style="max-width:{w}px"><header><span><h2>{title}</h2><small>{sub}</small></span><button class="PFX-iconbtn" aria-label="Close">{ic("x", 18)}</button></header><div>{body}</div><footer>{foot}</footer></section>'


add("side-drawers", "New lead and activity drawers", "src/components/requests/NewRequestDialog.tsx, requests/LogActivityDrawer.tsx",
    "Side drawers for short forms that keep the page behind in view.",
    ["To create a lead.", "To log a call, visit or note on a lead."],
    ["Title and short explanation", "Section captions", "Choice pills and fields", "Cancel and main action"],
    ["Keep the footer in view while the form scrolls.", "Let Tab fill the example text in New lead."],
    ["Don't open a drawer from a drawer."],
    ["Focus moves to the first field and goes back to the button on close.", "Required fields are marked in text for screen readers."],
    ["--surface", "--control-fill", "--shadow-lg"],
    [["New lead", drawer("New lead", "Takes about a minute. You can add details later.", '<p class="PFX-eyebrow">Request type</p><div class="PFX-choice" role="radiogroup" aria-label="Request type"><button role="radio" aria-checked="true">Additional service</button><button role="radio" aria-checked="false">Full project (AC, MEP)</button></div><p class="PFX-eyebrow">Client</p>' + field("Client", inp("Client", "Al Ghurair Properties"), True) + field("What is needed", '<textarea class="PFX-textarea" aria-label="What is needed" rows="3" placeholder="e.g. Replace two rooftop AC units"></textarea>', True), '<button class="PFX-btn PFX-btn--outline">Cancel</button><button class="PFX-btn">Create lead</button>', 560)],
     ["Log activity", drawer("Log activity", "Adds an entry to this lead's log.", '<p class="PFX-eyebrow">What happened</p><div class="PFX-logtypes" role="radiogroup" aria-label="Activity type"><button role="radio" aria-checked="true">Call</button><button role="radio" aria-checked="false">Email</button><button role="radio" aria-checked="false">Site visit</button><button role="radio" aria-checked="false">Note</button></div>' + field("Summary", '<textarea class="PFX-textarea" aria-label="Summary" rows="3">Client confirmed roof access from 07:00.</textarea>', True), '<button class="PFX-btn PFX-btn--outline">Cancel</button><button class="PFX-btn PFX-btn--ink">Save</button>')]],
    """.PFX-side{box-sizing:border-box;width:100%;display:flex;flex-direction:column;border:1px solid var(--neutral-200);background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 14px/20px var(--font-body)}.PFX-side header{display:flex;align-items:flex-start;gap:12px;padding:20px 24px 16px;border-bottom:1px solid var(--neutral-200)}.PFX-side header>span{flex:1}.PFX-side h2{margin:0;font:700 20px/28px var(--font-heading);color:var(--text)}.PFX-side header small{display:block;margin-top:4px;font-size:14px;color:var(--text-muted)}
.PFX-side>div{display:flex;flex-direction:column;gap:16px;padding:20px 24px}.PFX-side>div>.PFX-eyebrow{margin:0 0 -8px;font-size:12px}.PFX-side footer{display:flex;justify-content:flex-end;gap:12px;padding:16px 24px;border-top:1px solid var(--neutral-200)}
.PFX-logtypes{display:flex;flex-wrap:wrap;gap:10px}.PFX-logtypes button{padding:8px 18px;border:1px solid var(--neutral-300);border-radius:999px;background:var(--surface);color:var(--text);font:600 14px/20px var(--font-body);cursor:pointer}.PFX-logtypes button:hover{background:var(--neutral-100)}.PFX-logtypes [aria-checked=true]{border-color:var(--success-600);background:var(--neutral-100);color:var(--success-600)}.PFX-logtypes button:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-btn.PFX-btn--ink{background:var(--text);color:var(--surface);min-width:96px}.PFX-btn.PFX-btn--ink:hover{background:var(--text-secondary)}
""", ["PFX-side", "PFX-logtypes", "PFX-btn--ink"])


def mail(letter, tone, who, addr, when, body):
    return f'<article class="PFX-mail"><header>{av(letter, tone, 32)}<span><b>{who}</b> <small>&lt;{addr}&gt;</small></span><small>{when}</small></header><p>{body}</p></article>'


add("m365-dialogs", "Outlook and SharePoint dialogs", "src/components/OutlookEmailDialog.tsx, SharePointDialog.tsx",
    "Pick an email thread or a file and link it to the record.",
    ["To attach an Outlook thread.", "To log a SharePoint file."],
    ["Source icon and name", "Thread or folder path", "Messages or files", "Actions"],
    ["Show the folder path so people know where the file lives."],
    ["Don't copy files: link to them."],
    ["The folder path is a labelled breadcrumb.", "Files are in a table with headers."],
    ["--info-600", "--warning-600", "--success-800", "--neutral-200"],
    [["Outlook thread", f'<section class="PFX-m365" role="dialog" aria-label="Outlook inbox"><h2>{ic("mail", 20)}Outlook · Inbox</h2><h3>Re: Quote Q-2051</h3>' + mail("K", "teal", "Khalid Al Suwaidi", "khalid@example.com", "16 Dec, 09:12", "Thank you. Does the price include the crane?") + mail("S", "purple", "Sarah Jenkins", "sarah@example.com", "15 Dec, 16:40", "Dear Khalid, please find our quote attached.") + '<footer><button class="PFX-btn PFX-btn--outline">Cancel</button><button class="PFX-btn">Attach to lead</button></footer></section>'],
     ["SharePoint files", f'<section class="PFX-m365" role="dialog" aria-label="SharePoint documents"><h2 class="is-sp">{ic("folder-open", 20)}SharePoint · Documents</h2><nav aria-label="Folder path">Shared Documents › Variable WO › <b>VWO-2051</b></nav><div class="PFX-m365__files"><table><thead><tr><th scope="col">Name</th><th scope="col">Modified</th><th scope="col">Size</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>'
      + "".join(f'<tr><td><span style="color:var({c})">{ic(i, 18)}</span>{n}</td><td>{m}</td><td>{s}</td><td><button class="PFX-btn PFX-btn--ghost PFX-btn--sm">Link to lead</button></td></tr>' for i, c, n, m, s in [("file-text", "--info-600", "Survey report.docx", "Yesterday", "1.2 MB"), ("file-type", "--warning-600", "Quote Q-2051.pdf", "2 days ago", "340 KB"), ("file-spreadsheet", "--success-800", "Cost sheet.xlsx", "3 days ago", "88 KB")]) + '</tbody></table></div><footer><button class="PFX-btn">Done</button></footer></section>']],
    """.PFX-m365{box-sizing:border-box;width:100%;max-width:760px;display:flex;flex-direction:column;gap:12px;padding:24px;border:1px solid var(--neutral-200);border-radius:var(--radius-xl);background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 14px/20px var(--font-body)}.PFX-m365 h2{display:flex;align-items:center;gap:8px;margin:0;font:600 20px/28px var(--font-heading);color:var(--text)}.PFX-m365 h2 svg{color:var(--info-600)}.PFX-m365 h2.is-sp svg{color:var(--secondary-700)}.PFX-m365 h3{margin:0;font:600 16px/22px var(--font-body);color:var(--text)}.PFX-m365 nav{font-size:13px;color:var(--text-muted)}.PFX-m365 nav b{color:var(--text)}
.PFX-mail{padding:12px;border:1px solid var(--neutral-200);border-radius:var(--radius-md)}.PFX-mail header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.PFX-mail header>span:nth-child(2){flex:1 1 180px;min-width:0}.PFX-mail small{font-size:12px;color:var(--text-muted)}.PFX-mail p{margin:10px 0 0}
.PFX-m365__files{overflow-x:auto}.PFX-m365 table{width:100%;min-width:480px;border-collapse:collapse;font-size:13px}.PFX-m365 th,.PFX-m365 td{padding:8px;border-bottom:1px solid var(--neutral-200);text-align:start}.PFX-m365 th{font-size:12px;font-weight:600;color:var(--text-muted)}.PFX-m365 td>span{display:inline-flex;margin-inline-end:8px;vertical-align:middle}.PFX-m365 footer{display:flex;justify-content:flex-end;gap:8px;padding-top:4px}
""", ["PFX-m365", "PFX-mail"])

# Wide examples get a full-width preview tile. The builder looks for the word "appbar" in the markup, so a data attribute carries it.
WIDE = {"top-bar": [0], "command-bar": [0], "record-header": [0, 1], "stage-progress": [0, 2], "form-sections": [0], "dashboard-tiles": [0, 1],
        "due-list": [0], "record-cards": [0], "price-table": [0, 1, 2], "draft-card": [0], "survey-photos": [0], "po-card": [0]}
for _c in COMPONENTS:
    for _i in WIDE.get(_c["slug"], []):
        _t, _h = _c["demos"][_i]
        _end = min(x for x in (_h.find(" "), _h.find(">")) if x > 0)
        _c["demos"][_i] = [_t, _h[:_end] + ' data-tile="appbar"' + _h[_end:]]
