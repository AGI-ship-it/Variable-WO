"""App components, part 2: quotes, pricing, purchase order, survey, Varia, messages, drawers and dialogs."""
from components_a import AED, COMPONENTS, add, av, field, ic, inp, spark, tag  # noqa: F401


def thumb(cls=""):
    rows = "".join(f'<i style="width:{w}%"></i>' for w in (70, 90, 60, 85, 75, 50))
    return f'<button type="button" class="PFX-qthumb {cls}" aria-label="Preview quote Q-2051"><u></u><span>{rows}</span><s></s><em>PDF</em></button>'


def ailabel(text):
    return f'<button type="button" class="PFX-aibtn">{spark(20)}{text}</button>'


def aipanel(title, body, note="AI-generated · check before you use it"):
    return f'<section class="PFX-aipanel" aria-label="{title}"><header>{spark(20)}<b>{title}</b>{f"<small>{note}</small>" if note else ""}<button type="button" class="PFX-iconbtn" aria-label="Close">{ic("x")}</button></header>{body}</section>'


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


def filerow(kind, name, meta, ai=False):
    return f'<div class="PFX-filerow"><i aria-hidden="true">{kind}</i><span><b>{name}</b><small class="{"is-ai" if ai else ""}">{ic("sparkles", 12) if ai else ""}{meta}</small></span><button class="PFX-iconbtn" aria-label="Remove {name}">{ic("x")}</button></div>'


def drop(title, hint, icon="image-plus", over=False, busy=False):
    mark = '<span class="PFX-spinner" style="width:18px;height:18px" role="status" aria-label="Adding"></span>' if busy else ic(icon, 22)
    return f'<button type="button" class="PFX-drop{" is-over" if over else ""}"{" disabled" if busy else ""}><i>{mark}</i><b>{title}</b><small>{hint}</small></button>'


PH = [("ceiling-water-stain", "Water stain on the ceiling"), ("pipes-corroded", "Corroded pipes"), ("rooftop-cooling", "Rooftop cooling unit"), ("wall-electrical", "Open wall with a breaker box")]


def photos(items, add_tile=True):
    cells = "".join(f'<div><button type="button" class="PFX-photo" aria-label="Open photo: {a}"><img src="./brand/{n}.jpg" alt=""></button><button type="button" class="PFX-photo__x" aria-label="Remove photo: {a}">{ic("trash-2", 13)}</button></div>' for n, a in items)
    more = f'<button type="button" class="PFX-photos__add">{ic("image-plus", 20)}Add photos<small>or drop them here</small></button>' if add_tile else ""
    return f'<div class="PFX-photos">{cells}{more}</div>'


PHOTO_HINT = "JPG or PNG. Several at once. Resized automatically."
PHOTO_DROP = drop("Drag photos here, or browse", PHOTO_HINT)
DROP = drop("Drag the client's PO here, or browse", "PDF or photo. Varia checks the number and value.", "file-up")
REPORT = (f'<div class="PFX-attachrow"><i>{ic("file-up", 18)}</i><span><b>Attach the survey report</b><small>Required. Attach or drop the signed sheet, or let Varia draft it from your findings.</small></span>'
          f'{ailabel("Draft with Varia")}<button type="button" class="PFX-btn PFX-btn--outline PFX-btn--sm">Attach survey report{ic("paperclip", 14)}</button></div>')

add("attach-file", "Attach file", "src/components/requests/SurveyPhotos.tsx, requests/NewRequestDialog.tsx, requests/SiteSurvey.tsx, requests/PoJobCode.tsx",
    "One way to add photos and files, used in New lead, the site survey and the purchase order.",
    ["New lead: the Attachments field.", "Site survey: site photos and the survey report.", "PO & Job Code: the client's PO."],
    ["Dashed drop area", "Icon", "Title: what to add", "Hint: file types and limits", "Added photos or file row", "Remove button"],
    ["Use the large area while nothing is attached, then show the photos or the file.", "Say which file types work and whether several are allowed.", "Let people drop files or browse for them."],
    ["Don't build a new upload area for one screen: use this one.", "Don't hide the area after the first photo: keep an Add photos tile."],
    ["The area is a button, so Enter and Space open the file picker.", "Dropping a file is never the only way.", "Remove buttons name the photo or file."],
    ["--neutral-100", "--neutral-400", "--magenta-25", "--magenta-50", "--neutral-900"],
    [["Photos: New lead and site survey", PHOTO_DROP],
     ["File dragged over", drop("Drag photos here, or browse", PHOTO_HINT, over=True)],
     ["Adding", drop("Adding photos…", PHOTO_HINT, busy=True)],
     ["Photos added", f'<div style="width:100%">{photos(PH[:2])}<small class="PFX-hint" style="display:block;margin-top:8px">2 photos · click to view</small></div>'],
     ["Document: survey report", REPORT],
     ["Document: client PO", DROP],
     ["Document attached", filerow("PDF", "Survey report signed.pdf", "SharePoint · REQ-26-00405 / Survey")]],
    """.PFX-drop{box-sizing:border-box;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 16px;border:1.5px dashed var(--neutral-400);border-radius:10px;background:var(--neutral-100);color:var(--text);font:400 12px/16px var(--font-body);text-align:center;cursor:pointer}.PFX-drop:hover,.PFX-drop.is-over{background:var(--magenta-25);border-color:var(--neutral-900)}.PFX-drop:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}.PFX-drop:disabled{cursor:default}
.PFX-drop i{width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--magenta-50)}.PFX-drop b{font-size:14px;line-height:20px;font-weight:600}.PFX-drop small{font-size:12px;color:var(--text-muted)}
.PFX-attachrow{box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px;border:1.5px dashed var(--neutral-400);border-radius:10px;background:var(--neutral-100);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-attachrow>i{width:40px;height:40px;box-sizing:border-box;border:1px solid var(--neutral-200);border-radius:10px;flex:none;display:inline-flex;align-items:center;justify-content:center;background:var(--surface)}.PFX-attachrow>span{flex:1 1 200px;min-width:0}.PFX-attachrow b{display:block;font-weight:600}.PFX-attachrow small{display:block;margin-top:2px;font-size:12px;line-height:16px;color:var(--text-muted)}
.PFX-filerow{box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:var(--neutral-100);color:var(--text);font:400 13px/18px var(--font-body)}.PFX-filerow>i{width:36px;height:44px;box-sizing:border-box;padding-bottom:5px;border-radius:4px;display:inline-flex;align-items:flex-end;justify-content:center;background:#DE0090;color:#fff;font:700 10px/12px var(--font-body);flex:none}.PFX-filerow>span{flex:1;min-width:0}.PFX-filerow b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.PFX-filerow small{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-muted)}.PFX-filerow small.is-ai{color:var(--primary-600)}
""", ["PFX-drop", "PFX-attachrow", "PFX-filerow", "PFX-photos"])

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
    """.PFX-validity{box-sizing:border-box;width:280px;max-width:100%;display:flex;flex-direction:column;gap:8px;padding:14px 16px;border:1px solid var(--neutral-200);border-radius:var(--radius-md);background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 14px/20px var(--font-body)}.PFX-validity b{font-weight:600}.PFX-validity small{font-size:12px;color:var(--text-muted)}.PFX-validity>div{position:relative;height:6px;margin:4px 0;border-radius:999px;background:var(--neutral-200);direction:ltr}.PFX-validity i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:var(--color-primary)}.PFX-validity u{position:absolute;top:-3px;width:3px;height:12px;border-radius:2px;background:var(--warning-600)}
""", ["PFX-validity"])

add("survey-photos", "Survey photos", "src/components/requests/SurveyPhotos.tsx",
    "Photo grid for a site survey, with adding, removing and a full-size viewer.",
    ["On Survey & Qualify. Varia can use these photos when asked.", "To add photos, see Attach file."],
    ["Photo tile", "Remove button on hover or focus", "Add tile", "Viewer with previous, next and thumbnails"],
    ["Describe what each photo shows.", "Let people drop several photos at once."],
    ["Don't crop in the viewer: show the whole photo."],
    ["Photos are buttons that open the viewer.", "Arrow keys move between photos and Esc closes."],
    ["--neutral-100", "--neutral-900", "--magenta-25"],
    [["Grid", photos(PH)],
     ["Read only", photos(PH[:2], False).replace("PFX-photos", "PFX-photos is-readonly", 1)],
     ["Viewer", f'<div class="PFX-viewer" role="dialog" aria-label="Photo 2 of 4"><header><b>Corroded pipes</b><small>2 of 4</small><button aria-label="Close">{ic("x", 18)}</button></header><div><button aria-label="Previous photo">{ic("chevron-left", 20)}</button><img src="./brand/pipes-corroded.jpg" alt="Corroded pipes"><button aria-label="Next photo">{ic("chevron-right", 20)}</button></div><nav aria-label="Photos">' + "".join(f'<button aria-label="{a}"{" aria-current=true" if i == 1 else ""}><img src="./brand/{n}.jpg" alt=""></button>' for i, (n, a) in enumerate(PH)) + '</nav></div>']],
    """.PFX-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;width:100%}.PFX-photos>div{position:relative}.PFX-photos.is-readonly .PFX-photo__x{display:none}.PFX-photo{display:block;width:100%;aspect-ratio:4/3;padding:0;border:1px solid var(--neutral-200);border-radius:8px;overflow:hidden;background:var(--neutral-200);cursor:zoom-in}.PFX-photo img,.PFX-viewer nav img{width:100%;height:100%;object-fit:cover;display:block}
.PFX-photo__x{position:absolute;top:4px;inset-inline-end:4px;width:24px;height:24px;padding:0;border:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgb(0 0 0/.6);color:#fff;opacity:0;cursor:pointer}.PFX-photos>div:hover .PFX-photo__x,.PFX-photo__x:focus-visible{opacity:1}@media(hover:none){.PFX-photo__x{opacity:1}}
.PFX-photo:focus-visible,.PFX-photo__x:focus-visible,.PFX-photos__add:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-photos__add{aspect-ratio:4/3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1.5px dashed var(--neutral-400);border-radius:8px;background:var(--neutral-100);color:var(--text-secondary);font:600 12px/16px var(--font-body);cursor:pointer}.PFX-photos__add:hover{background:var(--magenta-25);border-color:var(--neutral-900)}.PFX-photos__add small{font-size:11px;font-weight:400;color:var(--text-muted)}
.PFX-viewer{width:100%;max-width:720px;border-radius:12px;overflow:hidden;background:#18181B;color:#fff;font:400 14px/20px var(--font-body)}.PFX-viewer header{display:flex;align-items:center;gap:10px;padding:10px 12px 10px 16px}.PFX-viewer header b{font-weight:600}.PFX-viewer header small{font-size:12px;color:#D4D4D8}.PFX-viewer header button{margin-inline-start:auto;width:32px;height:32px;padding:0;border:0;background:none;color:#fff;cursor:pointer}
.PFX-viewer>div{position:relative;display:flex;align-items:center;justify-content:center;height:320px}.PFX-viewer>div img{max-width:100%;max-height:100%;object-fit:contain}.PFX-viewer>div button{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;padding:0;border:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgb(255 255 255/.85);color:#2A2320;cursor:pointer}.PFX-viewer>div button:first-child{inset-inline-start:12px}.PFX-viewer>div button:last-child{inset-inline-end:12px}
.PFX-viewer nav{display:flex;gap:6px;padding:10px 12px;overflow-x:auto}.PFX-viewer nav button{width:64px;height:48px;flex:none;padding:0;border:2px solid transparent;border-radius:4px;overflow:hidden;background:none;opacity:.6;cursor:pointer}.PFX-viewer nav [aria-current]{border-color:#fff;opacity:1}.PFX-viewer button:focus-visible{outline:2px solid #fff;outline-offset:2px}
""", ["PFX-photos", "PFX-photo", "PFX-photos__add", "PFX-viewer"])


def fact(key, value, cls=""):
    return f'<span><small>{key}</small><b{f" class={cls}" if cls else ""}>{value}</b></span>'


def ailine(name, code, why, amount, qty, state="checked", tagged=False):
    return (f'<label class="PFX-ailine"><input type="checkbox" {state}><span><b>{name}</b> <code>{code}</code>{" <em>In the draft</em>" if tagged else ""}<small>{why}</small></span>'
            f'<span><b>{AED}{amount}</b><small>{qty}</small></span></label>')


def small(text, icon="", kind="outline"):
    return f'<button type="button" class="PFX-btn PFX-btn--{kind} PFX-btn--sm">{ic(icon, 13) if icon else ""}{text}</button>'


AIBAR = f'<div class="PFX-aibar"><small>Varia</small>{ailabel("Suggested items")}{ailabel("Check margin")}</div>'
AI_ITEMS = aipanel("3 items suggested from the survey",
                   ailine("Rooftop package AC unit", "MAT-90015", "Two units to replace.", "90,860", f"2 nr × {AED}45,430") + ailine("Mobile crane hire", "SUB-5001", "A crane day to lift the old and new units on the roof.", "5,520", f"1 day × {AED}5,520")
                   + ailine("Removal and disposal", "SRV-2001", "Remove and dispose of the old units.", "2,300", f"1 lot × {AED}2,300", "checked disabled", True)
                   + f'<div class="PFX-row"><button type="button" class="PFX-btn PFX-btn--sm">Add 2 items to Draft 1</button><small>{AED}96,380 before VAT</small>{small("Suggest again", "rotate-cw", "ghost")}</div>', "AI-generated · check quantities and prices")
AI_MARGIN = aipanel("Compared with similar past jobs",
                    '<div class="PFX-ailine"><span><b>Within range.</b> This quote is close to four similar AC jobs.</span></div><div class="PFX-marginrange" role="img" aria-label="This quote 22.0%; similar jobs 19% to 31%; floor 15%"><i style="left:49%;width:31%"></i><u style="left:39%"></u><s style="left:57%"></s></div>'
                    '<small class="PFX-marginlegend"><span class="q">This quote 22.0%</span><span class="j">Similar jobs 19% to 31%</span><span class="f">Floor 15%</span></small>'
                    f'<div class="PFX-ailine"><span><b>Suggestion.</b> Keep the margin and confirm the crane rate.</span></div><div class="PFX-row">{small("Check again", "rotate-cw", "ghost")}</div>', "AI-generated · a guide, not a rule")
AI_BUSY = '<section class="PFX-aipanel" aria-label="Suggested items" aria-live="polite"><header><span class="PFX-aispin" aria-hidden="true"></span><b>Varia is reading the survey and the item master…</b></header></section>'
AI_ERROR = aipanel("Varia could not suggest items", f'<div class="PFX-aierror" role="alert"><span>Varia did not answer in time. Nothing was changed.</span>{small("Try again", "rotate-cw")}</div>', "")

add("varia-panel", "Varia panel and button", "src/components/requests/Copilot.tsx, requests/VariaIcon.tsx, requests/PricingCopilot.tsx",
    "How AI help looks: a soft purple to pink surface, the two sparkles and a note that it is AI-generated.",
    ["For anything Varia writes, suggests or checks."],
    ["Sparkles", "Title", "AI-generated note", "White rows with the content", "Actions"],
    ["Always show the AI-generated note.", "Let people pick, edit or ignore each suggestion."],
    ["Don't use this surface for anything that is not AI.", "Don't apply a suggestion on its own."],
    ["Loading and results are in a polite live region.", "The button says what Varia will do."],
    ["--varia-surface", "--primary-50", "--primary-500", "--primary-800"],
    [["Buttons", AIBAR], ["Suggested items", AI_ITEMS], ["Margin guidance", AI_MARGIN], ["Waiting", AI_BUSY], ["Could not finish", AI_ERROR],
     ["Icons", f'<div class="PFX-row" style="gap:20px"><img src="./brand/varia.png" alt="Varia badge" width="44" height="44">{spark(32)}{spark(20)}{spark(16)}</div>']],
    """/* The sparkles are a mask over the app's teal to purple gradient, so no SVG ids can clash */
.PFX-spark{display:inline-block;flex:none;background:linear-gradient(45deg,#00829B,#9B00FF 55%) 93.3% 6.7%/37.5% 37.5% no-repeat,linear-gradient(45deg,#00829B,#9B00FF 55%) 14.3% 78.6%/70.9% 70.9% no-repeat;-webkit-mask:var(--PFX-spark) center/contain no-repeat;mask:var(--PFX-spark) center/contain no-repeat;--PFX-spark:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z'/%3E%3Cpath d='M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z'/%3E%3C/svg%3E")}
.PFX-aibar{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap}.PFX-aibar>small{margin-inline-end:2px;font:600 11px/16px var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)}
.PFX-aibtn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border:0;border-radius:999px;background:var(--varia-surface);color:var(--text);font:600 12.5px var(--font-body);white-space:nowrap;cursor:pointer}.PFX-aibtn:hover{background:linear-gradient(135deg,var(--primary-100),var(--magenta-50))}.PFX-aibtn:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}.PFX-aibtn:disabled{color:var(--text-muted);cursor:default}
.PFX-aipanel{box-sizing:border-box;width:100%;display:flex;flex-direction:column;gap:10px;padding:12px 14px;border-radius:10px;background:var(--varia-surface);color:var(--text);font:400 13px/19px var(--font-body)}.PFX-aipanel header{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:var(--primary-800)}.PFX-aipanel header b{flex:1 1 140px;font-weight:600}.PFX-aipanel header small{font-size:11px}.PFX-aipanel small{font-size:12px;line-height:17px;color:var(--text-muted)}.PFX-aipanel .PFX-btn{font-weight:400}.PFX-aipanel .PFX-btn--ghost{color:var(--text-secondary)}
.PFX-ailine{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:var(--surface)}.PFX-ailine>span:first-of-type{flex:1;min-width:0}.PFX-ailine>span+span{text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap}.PFX-ailine b{font-weight:600}.PFX-ailine small{display:block}.PFX-ailine input{width:18px;height:18px;flex:none;accent-color:var(--color-primary)}.PFX-ailine.PFX-ailine code{padding:0;border:0;background:none;color:var(--text-muted);font:400 11px var(--font-mono)}.PFX-ailine em{display:inline-block;margin-inline-start:6px;padding:0 8px;border-radius:999px;background:var(--neutral-200);color:var(--success-800);font:700 11px/19px var(--font-body);white-space:nowrap}
.PFX-marginrange{position:relative;height:10px;margin:14px 4px 4px;border-radius:999px;background:var(--primary-100);direction:ltr}.PFX-marginrange i{position:absolute;inset-block:0;border-radius:999px;background:var(--primary-300)}.PFX-marginrange u,.PFX-marginrange s{position:absolute;top:-5px;width:4px;height:20px;margin-left:-2px;border-radius:2px;background:#FF9411}.PFX-marginrange s{background:var(--neutral-900)}
.PFX-marginlegend{display:flex;gap:14px;flex-wrap:wrap}.PFX-aipanel .PFX-marginlegend{color:var(--primary-800)}.PFX-marginlegend span::before{content:"";display:inline-block;width:10px;height:10px;margin-inline-end:6px;border-radius:4px;vertical-align:-1px;background:var(--neutral-900)}.PFX-marginlegend .j::before{background:var(--primary-300)}.PFX-marginlegend .f::before{background:#FF9411}
.PFX-aierror{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border-radius:8px;background:var(--warning-50);color:var(--warning-800)}.PFX-aierror span{flex:1 1 180px}
.PFX-aispin{box-sizing:border-box;flex:none;width:18px;height:18px;border:2px solid var(--primary-200);border-top-color:var(--primary-600);border-radius:50%;animation:PFX-aispin 1s linear infinite}@keyframes PFX-aispin{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){.PFX-aispin{animation:none}}
""", ["PFX-aibtn", "PFX-aibar", "PFX-aipanel", "PFX-ailine", "PFX-marginrange", "PFX-aierror", "PFX-aispin", "PFX-spark"])

WA = '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1FAF54" d="M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z"/></svg>'


def pill(text, icon, on, attr="aria-pressed"):
    return f'<button type="button" {"role=tab " if attr == "aria-selected" else ""}{attr}="{"true" if on else "false"}">{icon}{text}</button>'


def composer(channel="Email", writing=False):
    points = "".join(f'<span class="PFX-point"><span>{p}</span><button type="button" aria-label="Remove {p.split(":")[0]}">{ic("x", 14)}</button></span>' for p in
                     ["Contact: Khalid Al Suwaidi", "Site: Al Ghurair Centre, Deira, roof, Block B", "Stage: Pricing &amp; Quotation", "Quote: QUO-26-00352 · AED 121,293"])
    go = '<button type="button" class="PFX-composer__go" disabled><span class="PFX-aispin" aria-hidden="true"></span>Writing…</button>' if writing else f'<button type="button" class="PFX-composer__go">{ic("sparkles")}Generate</button>'
    return (f'<section class="PFX-composer" aria-label="Client message"><div class="PFX-vtabs" role="group" aria-label="Channel">{pill("WhatsApp", WA, channel == "WhatsApp")}{pill("Email", ic("mail"), channel == "Email")}</div>'
            f'<div class="PFX-vtabs is-sq" role="group" aria-label="Message">{pill("Client update", "", False)}{pill("PO request", "", True)}{pill("Finance handover", "", False)}</div>'
            f'<div class="PFX-row">{points}</div><div class="PFX-composer__add"><input aria-label="Add context" placeholder="Add context…"><button type="button" class="PFX-composer__plus">{ic("plus")}Add</button>{go}</div></section>')


def message(channel="Email"):
    email = channel == "Email"
    subject = '<span class="PFX-composer__key">Subject</span><div class="PFX-composer__text is-subject">Purchase order for QUO-26-00352: replace two rooftop package AC units</div>' if email else ""
    body = ("Dear Khalid Al Suwaidi,<br><br>We sent quotation QUO-26-00352 for the two rooftop package AC units at Al Ghurair Centre, at AED 121,293 before VAT. Could you let us know when we can expect the purchase order, so we can book the team?<br><br>Kind regards,<br>Faisal Al Marzooqi, AGFS"
            if email else "Hello Khalid, we sent quotation QUO-26-00352 for the two rooftop AC units, AED 121,293 before VAT. When can we expect the purchase order? Thank you, Faisal, AGFS")
    return (f'<section class="PFX-composer is-result" aria-label="Draft message"><header>{ic("mail", 20) if email else WA}<b>{channel} · PO request</b><span><button type="button" aria-label="Previous version">{ic("chevron-left", 14)}</button>v2/2<button type="button" aria-label="Next version" disabled>{ic("chevron-right", 14)}</button></span></header>'
            f'{subject}<div class="PFX-composer__text">{body}</div><div class="PFX-composer__act"><button type="button" class="PFX-btn PFX-btn--outline">{ic("copy")}Copy</button><button type="button" class="PFX-composer__vote" aria-label="Good draft" aria-pressed="true">{ic("thumbs-up", 17)}</button><button type="button" class="PFX-composer__vote" aria-label="Poor draft" aria-pressed="false">{ic("thumbs-down", 17)}</button></div>'
            f'<footer><span>{"255 characters · 44 words" if email else "152 characters · 26 words"}</span><span>AI-generated · nothing is sent</span></footer></section>')


VARIA_TABS = [("Chat", "message-square"), ("Site survey", "clipboard-check"), ("Estimator", "calculator"), ("Comms", "messages-square")]
VARIA_PROMPTS = {"Chat": ["Recap this lead", "What should I do next?", "What could delay this job?"],
                 "Site survey": ["What does Pricing still need?", "Draft from the request", "Draft from photos", "Draft the survey report", "Review access and safety risks"],
                 "Estimator": ["Review the pricing and margin", "Compare the pricing drafts", "What costs might we have missed?"]}


def varia(tab, body, attached=""):
    """The Ask Varia drawer on one of its four tabs. Comms has its own composer, so no chat box there."""
    foot = ""
    if tab != "Comms":
        chips = "".join(f'<button type="button">{p}</button>' for p in VARIA_PROMPTS[tab])
        foot = (f'<footer><div class="PFX-askvaria__asks">{chips}</div><div class="PFX-askvaria__box">{attached}<textarea rows="2" aria-label="Ask Varia about this lead" placeholder="{"Ask about these photos…" if attached else "Ask Varia about this lead…"}"></textarea>'
                f'<div><button type="button" class="PFX-askvaria__add" aria-label="Attach site photos">{ic("image-plus", 15)}</button><button type="button" class="PFX-askvaria__clear">{ic("trash-2", 13)}Clear chat</button>'
                f'<button type="button" class="PFX-askvaria__send" aria-label="Send to Varia"{"" if attached else " disabled"}>{ic("arrow-up", 17)}</button></div></div><small>AI-generated · review before use · session-only chat</small></footer>')
    tabs = "".join(pill(t, ic(i, 15), t == tab, "aria-selected") for t, i in VARIA_TABS)
    return (f'<section class="PFX-askvaria" aria-label="Ask Varia"><header><div><img src="./brand/varia.png" alt="" width="44" height="44"><span><b>Ask Varia</b><small>Variable Work Order Copilot</small></span><em>AI</em><button type="button" class="PFX-iconbtn" aria-label="Close Varia">{ic("x", 20)}</button></div>'
            f'<p>Grounded on <strong>Al Ghurair Properties LLC</strong> · LEAD-26-00417<br>Replace two rooftop package AC units, Block B retail corridor</p></header><div class="PFX-vtabs" role="tablist" aria-label="Varia sections">{tabs}</div><div class="PFX-askvaria__log">{body}</div>{foot}</section>')


def said(body):
    return f'<div class="PFX-askvaria__ai">{spark(32)}<div>{body}</div></div>'


def thumbs(*names):
    return "".join(f'<img src="./brand/{n}.jpg" alt="{a}">' for n, a in names)


SITE = [("rooftop-cooling", "Rooftop cooling unit"), ("pipes-corroded", "Corroded pipes"), ("ceiling-water-stain", "Water stain on a ceiling"), ("wall-electrical", "Electrical box on a wall")]
HELLO = said("<p>I’m Varia, your Variable Work Order Copilot. Ask me about this lead, survey findings, pricing or a client message. Everything I suggest is a draft until you confirm it.</p>")
TALK = (f'<div class="PFX-askvaria__me"><span>{thumbs(*SITE[:2])}</span><p>What could delay this job?</p>{small("Save to site survey", "image-plus", "ghost")}</div>'
        + said(f'<p><strong>Two things could delay it.</strong></p><ul><li>The units are not in the item master, so a vendor quote is needed.</li><li>The crane needs the service road, so book access first.</li></ul>{small("Copy draft", "copy", "ghost")}'))
WAIT = '<div class="PFX-askvaria__me"><p>Recap this lead</p></div>' + f'<div class="PFX-askvaria__ai" role="status">{spark(32)}<div class="PFX-askvaria__wait"><span class="PFX-aispin" aria-hidden="true"></span>Reviewing this lead…</div></div>'
FAIL = '<div class="PFX-askvaria__error" role="alert">Varia could not be reached. Your question is kept below; try again when connected.</div>'
SURVEY = (f'<article class="PFX-vcard"><header>Site survey · Recorded</header><div class="PFX-vfacts">{fact("Surveyed by", "Faisal Al Marzooqi")}{fact("Visit date", "Dec 11, 2026")}{fact("Photos · report", "4 · Yes")}</div><h4>Findings</h4>'
          f'<div class="PFX-vcard__text">Unit size 15 TR each. Crane access from the service road. Old units to be removed. Units are not in the item master, so a vendor quote is needed (new item).</div><div class="PFX-vcard__thumbs">{thumbs(*SITE)}</div></article>'
          '<h4>In the findings, affects the price</h4><article class="PFX-vcard"><b>Access to plan</b>Allow time to move people and materials to the work area.</article><h4>Survey report</h4>'
          f'<article class="PFX-vcard"><div class="PFX-vcard__text">Site survey report · REQ-26-00431<br>Client: Al Ghurair Properties LLC<br>Site: Al Ghurair Centre, Deira, roof, Block B<br>Surveyed by Faisal Al Marzooqi on Dec 11, 2026</div><div class="PFX-row"><button type="button" class="PFX-btn PFX-btn--sm">{ic("paperclip", 13)}Attach to survey</button>{small("Edit", "pencil")}{small("Download", "download")}{small("Copy", "copy")}{small("Draft again", "", "ghost")}</div><small>A Varia draft from the findings. Check it before you attach it.</small></article>')
LINES = [("Rooftop package AC unit", "MAT-90015 · Materials", "2 nr", "77,000", "90,860"), ("Duct connections", "MAT-30110 · Materials", "1 lot", "6,200", "7,130"), ("Mobile crane hire", "SUB-5001 · Subcontractor", "1 day", "4,800", "5,520")]
ESTIMATE = (f'<article class="PFX-vcard"><header>Draft 1 · Before VAT</header><div class="PFX-vfacts">{fact("Cost", AED + "88,000")}{fact("Selling", AED + "103,510")}{fact("Margin on cost", "17.6%", "is-good")}</div><small>3 items · no quote yet · margin floor 15%</small></article>{AIBAR}'
            '<article class="PFX-vcard"><table class="PFX-vtable"><thead><tr><th>Item</th><th class="n">Qty</th><th class="n">Cost</th><th class="n">Selling</th></tr></thead><tbody>'
            + "".join(f'<tr><td><b>{n}</b><small>{c}</small></td><td class="n">{q}</td><td class="n">{AED}{a}</td><td class="n">{AED}{b}</td></tr>' for n, c, q, a, b in LINES)
            + f'<tr class="is-total"><td>Total before VAT</td><td></td><td class="n">{AED}88,000</td><td class="n">{AED}103,510</td></tr></tbody></table></article><button type="button" class="PFX-btn PFX-btn--outline">Ask Varia to review Draft 1</button>')
ATTACHED = f'<div class="PFX-askvaria__files"><span><img src="./brand/rooftop-cooling.jpg" alt=""><b>rooftop-unit.jpg</b><button type="button" aria-label="Remove rooftop-unit.jpg">{ic("x", 12)}</button></span></div>'

add("ask-varia", "Ask Varia chat", "src/components/requests/LeadCopilot.tsx, requests/RequestForm.tsx",
    "The Copilot drawer for one lead, with four tabs: Chat, Site survey, Estimator and Comms.",
    ["Open it from the round button at the bottom of a lead."],
    ["Varia badge, title and AI label", "The lead Varia is reading", "Tabs", "Question and answer", "Suggested questions", "Message box: photos, clear chat, send", "AI-generated note"],
    ["Say which lead Varia is reading.", "Keep every answer a draft until a person confirms it.", "Show RULES instead of AI when the answer comes from rules."],
    ["Don't send anything to the client from the chat."],
    ["The drawer traps focus and returns it to the button.", "Waiting is announced as a status, errors as an alert."],
    ["--primary-50", "--primary-100", "--primary-200", "--primary-600", "--primary-800", "--magenta-50", "--neutral-100"],
    [["Chat: start", varia("Chat", HELLO)], ["Chat: answer about photos", varia("Chat", TALK, ATTACHED)], ["Site survey", varia("Site survey", SURVEY)], ["Estimator", varia("Estimator", ESTIMATE)],
     ["Comms", varia("Comms", composer() + message())], ["Chat: waiting", varia("Chat", WAIT)], ["Chat: not reached", varia("Chat", FAIL)],
     ["Round button", '<button type="button" class="PFX-fab" aria-label="Ask Varia about this lead"><img src="./brand/varia.png" alt=""></button>']],
    """.PFX-vtabs{display:flex;gap:8px;flex-wrap:wrap}.PFX-vtabs button{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border:1px solid var(--neutral-200);border-radius:999px;background:var(--surface);color:var(--text-secondary);font:600 13px var(--font-body);white-space:nowrap;cursor:pointer;transition:background-color .12s,color .12s}.PFX-vtabs button:hover{background:var(--neutral-100);color:var(--text)}.PFX-vtabs button:is([aria-selected=true],[aria-pressed=true]){border-color:var(--primary-200);background:var(--primary-50);color:var(--primary-800)}.PFX-vtabs button:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}.PFX-vtabs.is-sq button{height:30px;padding:0 12px;border-radius:8px;font-size:12px}
.PFX-askvaria{box-sizing:border-box;width:100%;max-width:560px;margin-inline:auto;display:flex;flex-direction:column;border:1px solid var(--neutral-200);overflow:hidden;background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 14px/22px var(--font-body)}.PFX-askvaria.PFX-askvaria p{margin:0 0 10px;font-size:14px;line-height:22px}
.PFX-askvaria>header{padding:22px 24px 16px}.PFX-askvaria>header div{display:flex;align-items:center;gap:10px;margin-bottom:14px}.PFX-askvaria>header span{flex:1;min-width:0}.PFX-askvaria>header span b{display:block;font:700 20px/26px var(--font-heading)}.PFX-askvaria>header small{display:block;font-size:12px;line-height:16px;color:var(--text-muted)}.PFX-askvaria>header em{padding:3px 10px;border:1px solid var(--primary-300);border-radius:20px;background:var(--primary-50);color:var(--primary-600);font:700 11px/18px var(--font-body)}.PFX-askvaria.PFX-askvaria>header p{margin:0;font-size:13px;line-height:20px;color:var(--text-muted)}.PFX-askvaria>header strong{color:var(--text)}
.PFX-askvaria>.PFX-vtabs{padding:14px 20px;border-top:1px solid var(--magenta-50)}.PFX-askvaria__log{display:flex;flex-direction:column;gap:12px;padding:22px;min-height:120px}.PFX-askvaria__log>*{flex:none}.PFX-askvaria__log>.PFX-btn{align-self:flex-start}.PFX-askvaria .PFX-btn--sm{font-weight:400}.PFX-askvaria .PFX-btn--ghost{color:var(--text-secondary)}
.PFX-askvaria.PFX-askvaria h4{margin:4px 0 -4px;font:700 11px/16px var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)}.PFX-askvaria.PFX-askvaria .PFX-vcard h4{margin:0 0 8px}
.PFX-askvaria__me{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.PFX-askvaria__me span{display:flex;gap:4px}.PFX-askvaria__me img{width:64px;height:48px;object-fit:cover;border:1px solid var(--magenta-50);border-radius:8px}.PFX-askvaria.PFX-askvaria .PFX-askvaria__me p{max-width:88%;margin:0;padding:8px 14px;border-radius:16px 16px 4px 16px;background:var(--primary-100);color:var(--primary-800)}[dir=rtl] .PFX-askvaria.PFX-askvaria .PFX-askvaria__me p{border-radius:16px 16px 16px 4px}
.PFX-askvaria__ai{display:flex;gap:12px}.PFX-askvaria__ai>div{flex:1;min-width:0;overflow-wrap:anywhere}.PFX-askvaria.PFX-askvaria .PFX-askvaria__ai ul{margin:0 0 10px;padding-inline-start:22px}.PFX-askvaria.PFX-askvaria .PFX-askvaria__ai li{margin:0;padding:0;font-size:14px;line-height:22px}.PFX-askvaria__wait{display:flex;align-items:center;gap:10px}.PFX-askvaria__error{padding:12px;border-radius:8px;background:var(--error-50);color:var(--error-700);font-size:13px}
.PFX-vcard{padding:16px;border:1px solid var(--magenta-50);border-radius:16px;overflow:hidden;background:var(--neutral-100);font-size:13px;line-height:21px}.PFX-vcard>header{margin:-16px -16px 14px;padding:11px 16px;background:#7200BB;color:#fff;font:700 11px/20px var(--font-body);letter-spacing:.08em;text-transform:uppercase}.PFX-vcard>b{display:block;margin-bottom:8px;font-weight:600;font-size:14px}.PFX-vcard>small{display:block;font-size:11.5px;line-height:18px;color:var(--text-muted)}.PFX-vcard>.PFX-row{margin:10px 0 8px}
.PFX-vcard__text{padding:10px 12px;border:1px solid var(--magenta-50);border-radius:10px;background:var(--surface);line-height:20px}.PFX-vcard__thumbs{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.PFX-vcard__thumbs img{width:56px;height:42px;object-fit:cover;border-radius:6px}
.PFX-vfacts{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:12px}.PFX-vfacts span{display:flex;flex-direction:column;gap:2px;min-width:0;padding:8px 10px;border:1px solid var(--magenta-50);border-radius:10px;background:var(--surface)}.PFX-vfacts small{font-size:10.5px;line-height:18px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)}.PFX-vfacts b{font-weight:600;font-size:13px}.PFX-vfacts b.is-good{color:var(--success-800)}
.PFX-vtable.PFX-vtable.PFX-vtable{display:table;width:100%;margin:0;border:0;border-collapse:collapse;background:none;font-size:12.5px;line-height:20px}.PFX-vtable.PFX-vtable.PFX-vtable tr{border:0;background:none}.PFX-vtable.PFX-vtable.PFX-vtable :is(th,td){padding:7px 6px;border:0;border-bottom:1px solid var(--magenta-50);background:none;color:var(--text);text-align:start;vertical-align:top}.PFX-vtable.PFX-vtable.PFX-vtable th{font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--text-muted)}.PFX-vtable.PFX-vtable.PFX-vtable .n{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums}.PFX-vtable b{display:block;font-weight:600}.PFX-vtable small{display:block;font-size:11.5px;color:var(--text-muted)}.PFX-vtable.PFX-vtable.PFX-vtable .is-total td{border-bottom:0;font-weight:700}
.PFX-askvaria>footer{padding:12px 20px 14px}.PFX-askvaria>footer>small{display:block;margin-top:8px;font-size:11px;line-height:16px;text-align:center;color:var(--text-muted)}.PFX-askvaria__asks{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.PFX-askvaria__asks button{height:30px;padding:0 12px;border:1px solid var(--magenta-50);border-radius:999px;background:var(--surface);color:var(--text);box-shadow:0 1px 2px rgb(24 24 27/.08);font:500 12.5px var(--font-body);cursor:pointer}.PFX-askvaria__asks button:hover{border-color:var(--primary-300);background:var(--primary-50);color:var(--primary-600)}
.PFX-askvaria__box{padding:10px 10px 8px 14px;border:1px solid var(--magenta-50);border-radius:20px;background:var(--surface);box-shadow:0 4px 16px rgb(24 24 27/.1)}.PFX-askvaria__box:focus-within{border-color:var(--primary-300);box-shadow:0 0 0 4px rgb(155 0 255/.1),0 4px 16px rgb(24 24 27/.06)}.PFX-askvaria__box textarea{box-sizing:border-box;display:block;width:100%;min-height:44px;padding:2px 0;border:0;outline:0;resize:none;background:none;color:var(--text);font:400 14px/21px var(--font-body)}.PFX-askvaria__box textarea::placeholder{color:var(--text-muted);opacity:1}.PFX-askvaria__box>div:last-child{display:flex;align-items:center;gap:6px;margin-top:4px}
.PFX-askvaria__add,.PFX-askvaria__clear,.PFX-askvaria__send{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;padding:0;border:1px solid var(--magenta-50);border-radius:999px;background:var(--surface);color:var(--text-secondary);font:400 12px var(--font-body);cursor:pointer}.PFX-askvaria__add{width:30px}.PFX-askvaria__clear{padding:0 12px;color:var(--text-muted)}:is(.PFX-askvaria__add,.PFX-askvaria__clear):hover{background:var(--magenta-25);color:var(--text)}.PFX-askvaria__send{width:34px;height:34px;margin-inline-start:auto;border:0;background:#7200BB;color:#fff}.PFX-askvaria__send:disabled{background:var(--neutral-300);color:var(--surface);cursor:default}.PFX-askvaria footer button:focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}
.PFX-askvaria__files{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.PFX-askvaria__files span{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 4px;border:1px dashed var(--neutral-300);border-radius:8px;background:var(--neutral-100);font-size:12px;color:var(--text-secondary)}.PFX-askvaria__files b{font-weight:400}.PFX-askvaria__files img{width:22px;height:22px;object-fit:cover;border-radius:6px}.PFX-askvaria__files button{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:none;color:var(--text-muted);cursor:pointer}
.PFX-fab{width:60px;height:60px;padding:0;border:0;border-radius:50%;background:none;box-shadow:0 8px 24px rgb(114 0 187/.28);cursor:pointer;transition:transform .15s}.PFX-fab img{display:block;width:100%;height:100%;border-radius:50%}.PFX-fab:hover{transform:scale(1.05)}.PFX-fab:focus-visible{outline:2px solid var(--primary-600);outline-offset:3px}@media(prefers-reduced-motion:reduce){.PFX-fab{transition:none}}
""", ["PFX-askvaria", "PFX-vtabs", "PFX-vcard", "PFX-vfacts", "PFX-vtable", "PFX-fab"])

add("client-message", "Client message", "src/components/requests/LeadComms.tsx",
    "Drafts an email or WhatsApp message from the lead's facts. Nothing is sent: people copy the draft.",
    ["In the Comms tab of Ask Varia."],
    ["Channel", "Message type", "Facts to include", "Add context", "Generate", "Draft with versions, copy and rating"],
    ["Keep earlier versions so people can go back.", "Show the subject only for email."],
    ["Don't send straight from here: people copy it after a check."],
    ["Channel and message type are button groups with a pressed state.", "The rating buttons say what they mean."],
    ["--primary-50", "--primary-200", "--primary-600", "--primary-800", "--neutral-50"],
    [["Write", composer()], ["Email draft", message()], ["WhatsApp draft", message("WhatsApp")],
     ["Writing", "<div>" + composer(writing=True) + '<section class="PFX-composer is-result" aria-live="polite"><div class="PFX-composer__busy"><span class="PFX-aispin" aria-hidden="true"></span>Varia is writing your email…</div></section></div>']],
    """.PFX-composer{box-sizing:border-box;width:100%;max-width:560px;margin-inline:auto;display:flex;flex-direction:column;gap:14px;padding:16px;border:1px solid var(--neutral-200);border-radius:16px;background:var(--neutral-50);color:var(--text);font:400 14px/23px var(--font-body)}.PFX-composer+.PFX-composer{margin-top:16px}.PFX-askvaria .PFX-composer{max-width:none}.PFX-askvaria .PFX-composer+.PFX-composer{margin-top:4px}.PFX-composer.is-result{gap:12px;padding:18px}.PFX-composer .PFX-vtabs:not(.is-sq) button{height:36px;gap:7px}
.PFX-point{display:inline-flex;align-items:center;gap:6px;max-width:100%;box-sizing:border-box;padding:4px 6px 4px 12px;border:1px solid var(--neutral-200);border-radius:8px;background:var(--surface);color:var(--text-secondary);font-size:13px;line-height:20px}.PFX-point button{flex:none;width:24px;height:24px;padding:0;border:0;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:none;color:var(--text-muted);cursor:pointer}.PFX-point button:hover{background:var(--neutral-100);color:var(--text)}.PFX-point button:focus-visible{outline:2px solid var(--primary-600)}
.PFX-composer__add{display:flex;gap:8px;flex-wrap:wrap}.PFX-composer__add input{box-sizing:border-box;flex:1 1 140px;min-width:0;height:40px;padding:0 12px;border:0;border-bottom:1px solid var(--neutral-500);border-radius:10px;background:var(--neutral-100);color:var(--text);font:400 14px var(--font-body)}.PFX-composer__add input::placeholder{color:var(--text-muted);opacity:1}.PFX-composer__add input:focus-visible{outline:2px solid var(--primary-600)}
.PFX-composer__plus,.PFX-composer__go{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px;padding:0 18px;border:1px solid var(--primary-600);border-radius:999px;background:none;color:var(--primary-600);font:600 14px var(--font-body);cursor:pointer}.PFX-composer__plus:hover{background:var(--primary-50)}.PFX-composer__go{border:0;background:#7200BB;color:#fff;box-shadow:0 4px 12px rgb(155 0 255/.28)}:is(.PFX-composer__plus,.PFX-composer__go,.PFX-composer__vote):focus-visible{outline:2px solid var(--primary-600);outline-offset:2px}.PFX-composer__go .PFX-aispin{border-color:rgb(255 255 255/.35);border-top-color:#fff}
.PFX-composer header{display:flex;align-items:center;gap:10px;color:var(--primary-600)}.PFX-composer header b{color:var(--text);font-size:15px;font-weight:700}.PFX-composer header span{margin-inline-start:auto;display:inline-flex;align-items:center;gap:2px;padding:2px 4px;border:1px solid var(--neutral-200);border-radius:8px;background:var(--surface);color:var(--text-muted);font-size:12px;font-weight:600}.PFX-composer header button{width:24px;height:24px;padding:0;border:0;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:none;color:inherit;cursor:pointer}.PFX-composer header button:disabled{opacity:.4;cursor:default}
.PFX-composer__key{font:700 11px/16px var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted)}.PFX-composer__text{padding:16px 18px;border:1px solid var(--neutral-200);border-radius:12px;background:var(--surface);overflow-wrap:anywhere}.PFX-composer__text.is-subject{padding:10px 14px;border-radius:10px;line-height:20px}
.PFX-composer__act{display:flex;align-items:center;gap:8px}.PFX-composer__act .PFX-btn{margin-inline-end:auto}.PFX-composer__vote{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;padding:0;border:1px solid var(--neutral-200);border-radius:50%;background:var(--surface);color:var(--primary-600);cursor:pointer}.PFX-composer__vote[aria-pressed=true]{border-color:var(--primary-200);background:var(--primary-50);color:var(--primary-800)}.PFX-composer footer{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;line-height:18px;color:var(--text-muted)}.PFX-composer__busy{display:flex;align-items:center;gap:10px;font-weight:600;color:var(--primary-800)}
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
    [["New lead", drawer("New lead", "Takes about a minute. You can add details later.", '<p class="PFX-eyebrow">Request type</p><div class="PFX-choice" role="radiogroup" aria-label="Request type"><button role="radio" aria-checked="true">Additional service</button><button role="radio" aria-checked="false">Full project (AC, MEP)</button></div><p class="PFX-eyebrow">Client</p>' + field("Client", inp("Client", "Al Ghurair Properties"), True) + field("What is needed", '<textarea class="PFX-textarea" aria-label="What is needed" rows="3" placeholder="e.g. Replace two rooftop AC units"></textarea>', True) + field("Attachments", PHOTO_DROP), '<button class="PFX-btn PFX-btn--outline">Cancel</button><button class="PFX-btn">Create lead</button>', 560)],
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
    [["Outlook thread", f'<section class="PFX-m365" role="dialog" aria-label="Outlook inbox"><h2>{ic("mail", 20)}Outlook · Inbox</h2><h3>Re: Quotation QUO-26-00352</h3>' + mail("K", "teal", "Khalid Al Suwaidi", "khalid@example.com", "16 Dec, 09:12", "Thank you. Does the price include the crane?") + mail("S", "purple", "Sarah Jenkins", "sarah@example.com", "15 Dec, 16:40", "Dear Khalid, please find our quote attached.") + '<footer><button class="PFX-btn PFX-btn--outline">Cancel</button><button class="PFX-btn">Attach to lead</button></footer></section>'],
     ["SharePoint files", f'<section class="PFX-m365" role="dialog" aria-label="SharePoint documents"><h2 class="is-sp">{ic("folder-open", 20)}SharePoint · Documents</h2><nav aria-label="Folder path">Shared Documents › Variable WO › <b>REQ-26-00431</b></nav><div class="PFX-m365__files"><table><thead><tr><th scope="col">Name</th><th scope="col">Modified</th><th scope="col">Size</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>'
      + "".join(f'<tr><td><span style="color:var({c})">{ic(i, 18)}</span>{n}</td><td>{m}</td><td>{s}</td><td><button class="PFX-btn PFX-btn--ghost PFX-btn--sm">Link to lead</button></td></tr>' for i, c, n, m, s in [("file-text", "--info-600", "Survey report.docx", "Yesterday", "1.2 MB"), ("file-type", "--warning-600", "QUO-26-00352.pdf", "2 days ago", "340 KB"), ("file-spreadsheet", "--success-800", "Cost sheet.xlsx", "3 days ago", "88 KB")]) + '</tbody></table></div><footer><button class="PFX-btn">Done</button></footer></section>']],
    """.PFX-m365{box-sizing:border-box;width:100%;max-width:760px;display:flex;flex-direction:column;gap:12px;padding:24px;border:1px solid var(--neutral-200);border-radius:var(--radius-xl);background:var(--surface);box-shadow:var(--shadow-lg);color:var(--text);font:400 14px/20px var(--font-body)}.PFX-m365 h2{display:flex;align-items:center;gap:8px;margin:0;font:600 20px/28px var(--font-heading);color:var(--text)}.PFX-m365 h2 svg{color:var(--info-600)}.PFX-m365 h2.is-sp svg{color:var(--secondary-700)}.PFX-m365 h3{margin:0;font:600 16px/22px var(--font-body);color:var(--text)}.PFX-m365 nav{font-size:13px;color:var(--text-muted)}.PFX-m365 nav b{color:var(--text)}
.PFX-mail{padding:12px;border:1px solid var(--neutral-200);border-radius:var(--radius-md)}.PFX-mail header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.PFX-mail header>span:nth-child(2){flex:1 1 180px;min-width:0}.PFX-mail small{font-size:12px;color:var(--text-muted)}.PFX-mail p{margin:10px 0 0}
.PFX-m365__files{overflow-x:auto}.PFX-m365 table{width:100%;min-width:480px;border-collapse:collapse;font-size:13px}.PFX-m365 th,.PFX-m365 td{padding:8px;border-bottom:1px solid var(--neutral-200);text-align:start}.PFX-m365 th{font-size:12px;font-weight:600;color:var(--text-muted)}.PFX-m365 td>span{display:inline-flex;margin-inline-end:8px;vertical-align:middle}.PFX-m365 footer{display:flex;justify-content:flex-end;gap:8px;padding-top:4px}
""", ["PFX-m365", "PFX-mail"])
