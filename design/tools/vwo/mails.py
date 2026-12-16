"""Email templates for variable work orders. Replaces the builder's generic account and sign-in set: people sign in
with Dynamics 365, so this app never sends those. Used by Storybook, index.html and src/emails/.

To add an email, add one entry in templates(). In src/emails/ every sample value becomes a merge tag."""
import datetime
import pathlib
import re
import sys
from html import escape as esc

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "design-system"))
import emails as EM  # noqa: E402
import portal  # noqa: E402

FONT = "Inter, Arial, Helvetica, sans-serif"
HEAD = "Outfit, Inter, Arial, Helvetica, sans-serif"
GROUPS = ["To the client", "Approvals", "Lead updates"]
INTRO = "The emails a variable work order sends: the quote and PO reminder to the client, approvals, and updates to the lead owner. Email-safe HTML with inline styles."
RULES = [
    "Put the lead or quote number in the subject, so people can search for it.",
    "Say what is needed and by when in the first two lines.",
    "One main button per email. It opens the record: nobody approves from the email itself.",
    "Client emails never show cost, margin, approver names or internal notes.",
    "Show values before VAT, and say so.",
    "Tables and inline styles only, 560 px wide at most. Email apps drop scripts, forms and most CSS.",
    "Inter and Outfit show where they are installed. Arial is the fallback.",
    "Host the logo as PNG (Gmail blocks SVG). The email must still read well with images off.",
]
TAGS = [("client_name / first_name", "Greeting"), ("lead_id / lead_title", "Lead details"), ("client / site", "Lead details"), ("quote_id / quote_value / valid_until", "Quote emails"),
        ("margin", "Approval emails, internal only"), ("po_id / po_value / job_code", "PO and job code"), ("action_url / settings_url", "Links"), ("logo_url / company_address", "Header and footer")]


def build(cfg, scales, logo_src, preview=True, mark=False):
    p, n = scales["primary"], scales["neutral"]
    org, brand = cfg.get("organization") or cfg["name"], cfg.get("short_name") or cfg["name"]
    ink, body, muted, line, soft = "#2A2320", "#3F3F46", "#66574F", n[200], n[50]
    logo = logo_src if preview else "{{logo_url}}"

    def v(sample, tag):
        return sample if preview else "{{" + tag + "}}"

    def url(tag="action_url"):
        return "#" if preview else "{{" + tag + "}}"

    def para(t, small=False):
        return f'<p style="margin:0 0 16px;font:400 {13 if small else 15}px/1.6 {FONT};color:{muted if small else body}">{t}</p>'

    def rows(*items):
        def cell(i, x, w, c, extra=""):
            edge = f"border-top:1px solid {line};" if i else ""
            return f'<td valign="top" style="padding:11px 16px;{edge}font:{w} 13px/1.45 {FONT};color:{c};{extra}">{x}</td>'
        return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;border:1px solid {line};border-radius:12px;border-collapse:separate">'
                + "".join(f'<tr>{cell(i, k, 400, muted, "width:34%")}{cell(i, x, 600, ink)}</tr>' for i, (k, x) in enumerate(items)) + "</table>")

    def amount(value, sub):
        return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 12px"><tr><td style="padding:18px 20px;border-radius:12px;background:{p[50]}">'
                f'<div style="font:600 26px/1.2 {HEAD};color:{p[800]}">{value}</div><div style="margin-top:4px;font:400 13px/1.4 {FONT};color:{muted}">{sub}</div></td></tr></table>')

    def note(t, tone):
        bg, c = {"warn": ("#FFF4E4", "#952F00"), "bad": ("#FFF1F2", "#B82A27"), "good": ("#E6EDDD", "#365314")}[tone]
        return f'<div style="margin:0 0 20px;padding:12px 16px;border-radius:12px;background:{bg};font:400 13px/1.55 {FONT};color:{c}">{t}</div>'

    def button(label):
        return (f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="border-radius:999px;background:{p[800]}">'
                f'<a href="{url()}" target="_blank" style="display:inline-block;padding:13px 24px;border-radius:999px;font:600 14px/1 {FONT};color:#FFFFFF;text-decoration:none">{label}</a></td></tr></table>')

    def sign(who, role):
        return f'<p style="margin:8px 0 0;font:400 15px/1.6 {FONT};color:{body}">Kind regards,<br><b style="color:{ink}">{who}</b><br><span style="font-size:13px;color:{muted}">{role}</span></p>'

    T = []

    def add(key, group, name, subject, pre, title, inner):
        T.append(dict(key=key, group=group, name=name, subject=subject, preheader=pre, kind="client" if group == GROUPS[0] else "team",
                      inner=f'<h1 style="margin:28px 0 12px;font:600 22px/1.35 {HEAD};color:{ink}">{title}</h1>{inner}'))

    lead, title = v("LEAD-26-00417", "lead_id"), v("Replace two rooftop package AC units, Block B retail corridor", "lead_title")
    client, site = v("Al Ghurair Properties LLC", "client"), v("Al Ghurair Centre, Deira", "site")
    quote, value, until = v("QUO-26-00352", "quote_id"), v("AED 121,293", "quote_value"), v("30 Dec 2026", "valid_until")
    contact = v("Khalid Al Suwaidi", "client_name")
    owner, owner_role = v("Faisal Al Marzooqi", "owner_name"), v("Site supervisor, Al Ghurair Centre", "owner_role")

    # ---------- to the client ----------
    add("quote-to-client", GROUPS[0], "Quote to the client", f"Quotation {quote}: {title}", f"{value} before VAT, valid until {until}.", "Your quotation is ready",
        para(f"Dear {contact},") + para(f"Please find attached our quotation for the work you asked for at {site}.") + amount(value, f"Before VAT · valid until {until}")
        + rows(("Quotation", quote), ("Work", title), ("Attached", f"{quote}.pdf"))
        + para("To go ahead, reply to this email with your purchase order. We book the team when we receive it.") + button("View the quotation") + sign(owner, owner_role))
    add("po-reminder", GROUPS[0], "PO reminder", f"Reminder: {quote} is valid until {until}", "Send your purchase order to keep this price.", "Your quotation expires soon",
        para(f"Dear {contact},") + para(f"Our quotation <b>{quote}</b> is valid until <b>{until}</b>. Please send your purchase order before then to keep this price.")
        + rows(("Work", title), ("Value before VAT", value), ("Valid until", until)) + button("View the quotation")
        + para("Already sent it? Please ignore this reminder.", small=True) + sign(owner, owner_role))

    # ---------- approvals ----------
    facts = [("Lead", f"{lead}<br>{title}"), ("Client", client), ("Margin", v("22.0%", "margin")), ("Submitted by", v("Arjun Menon", "submitted_by"))]
    add("approval-needed", GROUPS[1], "Approval needed", f"Approval needed: {quote}, {value}", "Please review it within 2 working days.", "A quote needs your approval",
        para(f"Hi {v('Mariam', 'first_name')}, this quote is above AED 100,000, so it needs your approval as well as the site manager's.") + amount(value, f"Before VAT · {quote}")
        + rows(*facts, ("Site manager", v("Approved by Omar Al Falasi", "first_approval"))) + button("Review the quote"))
    add("approval-reminder", GROUPS[1], "Approval reminder", f"Still waiting: {quote} needs your approval", "The client is waiting for this quote.", "This quote is still waiting for you",
        para(f"Hi {v('Mariam', 'first_name')}, {quote} was sent to you {v('2 days ago', 'requested_ago')}.") + note("The 3-day quote SLA has passed. The client is waiting for this quote.", "bad")
        + rows(("Lead", f"{lead}<br>{title}"), ("Value before VAT", value)) + button("Review the quote"))
    add("quote-approved", GROUPS[1], "Quote approved", f"Approved: {quote} is ready to send", "Send it to the client.", "Your quote is approved",
        para(f"Hi {v('Faisal', 'first_name')}, {quote} has all its approvals. Send it to the client to start the 14-day validity.") + note(v("Approved by Omar Al Falasi and Mariam Al Shamsi.", "approved_by"), "good")
        + rows(("Lead", f"{lead}<br>{title}"), ("Client", client), ("Value before VAT", value)) + button("Send the quote"))

    # ---------- lead updates ----------
    l2, t2 = v("LEAD-26-00398", "lead_id"), v("Clear roof drains before rains", "lead_title")
    add("lead-assigned", GROUPS[2], "Lead assigned", f"New lead for you: {l2}", f"{t2}", "You have a new lead",
        para(f"Hi {v('Noura', 'first_name')}, this lead is yours. Start with the site survey: pricing needs your photos and findings.")
        + rows(("Lead", f"{l2}<br>{t2}"), ("Client", v("Dar Al Marefa Private School", "client")), ("Location", v("Roofs, blocks A to C", "location")), ("Next step", "Survey &amp; Qualify")) + button("Open the lead"))
    add("quote-expired", GROUPS[2], "Quote expired, no PO", f"{v('QUO-26-00340', 'quote_id')} expired without a PO", "Ask the client, or price it again.", "This quote has expired",
        para(f"Hi {v('Sanjay', 'first_name')}, the client did not send a purchase order in time. Ask if they still want the work, then issue a new quote.")
        + note(v("QUO-26-00340 expired on 9 Dec 2026.", "expired_note"), "warn")
        + rows(("Lead", f"{v('LEAD-26-00415', 'lead_id')}<br>{v('Repaint stair core 3', 'lead_title')}"), ("Client", v("BurJuman Centre Management LLC", "client"))) + button("Open the lead"))
    add("job-code-issued", GROUPS[2], "PO received, job code issued", f"Job code ready: {v('LEAD-26-00410', 'lead_id')}", "The work can start.", "The job code is ready",
        para(f"Hi {v('Sanjay', 'first_name')}, the client's purchase order is recorded and the job code is open. The work can start.")
        + rows(("Job code", v("BJC-IFM-2025-VAR", "job_code")), ("Client PO", v("4500770652", "po_id")), ("PO value before VAT", v("AED 16,903", "po_value")),
               ("Lead", f"{v('LEAD-26-00410', 'lead_id')}<br>{v('Add CCTV cameras, car park P2', 'lead_title')}")) + button("Open the lead"))

    def plain(t):
        return esc(re.sub(r"<[^>]+>", " ", t))

    out = []
    for t in T:
        link = f'<a href="{url("settings_url")}" style="color:{p[800]};text-decoration:underline">Change email settings</a>'
        foot = f"{esc(org)} · " + v("Dubai, United Arab Emirates", "company_address") + ("" if t["kind"] == "client" else f"<br>You get this because you work on this lead. {link}")
        head = (f'<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:10px"><img src="{logo}" width="36" height="36" alt="" style="display:block;border:0;border-radius:9px"></td>'
                f'<td style="font:600 15px/1.3 {FONT};color:{ink}">{esc(org)}<br><span style="font-weight:400;font-size:12px;color:{muted}">{esc(brand)}</span></td></tr></table>')
        card = (f'<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#FFFFFF;border-radius:16px;border:1px solid {line}">'
                f'<tr><td style="padding:32px 32px 28px;font-family:{FONT};color:{ink}">{head}{t["inner"]}</td></tr></table>'
                f'<p style="margin:20px 0 0;font:400 12px/1.6 {FONT};color:{muted};text-align:center">{foot}</p>')
        doc = (f'<!DOCTYPE html>\n<html lang="en" dir="ltr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
               f'<meta name="color-scheme" content="light">\n<meta name="supported-color-schemes" content="light">\n<title>{plain(t["subject"])}</title>\n</head>\n'
               f'<body style="margin:0;padding:0;background:{soft}">\n<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">{plain(t["preheader"])}</div>\n'
               f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{soft}"><tr><td align="center" style="padding:32px 16px">\n{card}\n</td></tr></table>\n</body>\n</html>\n')
        out.append({**t, "html": doc, "body": f'<div style="background:{soft};padding:32px 16px;border-radius:12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">{card}</td></tr></table></div>'})
    return out


def page(cfg, scales, mark=False):
    """Patterns > Email templates."""
    mails = build(cfg, scales, f"./{cfg['_logo_url']}" if cfg.get("_logo_url") else "")
    parts = []
    for g in GROUPS:
        parts.append(f"## {g}\n")
        for t in (x for x in mails if x["group"] == g):
            meta = (f'<div class="ds-mail-meta"><span><b>Subject</b>{esc(t["subject"])}</span><span><b>Preheader</b>{esc(t["preheader"])}</span>'
                    f'<span><b>File</b><code>src/emails/{t["key"]}.html</code></span></div>')
            parts.append(f"### {t['name']}\n\n" + portal.html_block(f'{meta}<div class="ds-preview sb-unstyled ds-mail">{t["body"]}</div>') + "\n")
    tags = '<table class="ds-table"><thead><tr><th>Merge tag</th><th>Used for</th></tr></thead><tbody>' + "".join(
        "<tr><td>" + " ".join(f"<code>{{{{{k}}}}}</code>" for k in keys.split(" / ")) + f"</td><td>{esc(d)}</td></tr>" for keys, d in TAGS) + "</tbody></table>"
    anatomy = '<ol class="ds-list ds-anatomy">' + "".join(f"<li>{x}</li>" for x in [
        "Preheader: hidden text shown after the subject in the inbox", "Logo, company and app name", "Heading: the news or the request", "What is needed, and by when",
        "Value before VAT, when there is a quote", "Lead details", "One main button", "Sign-off (client emails) or email settings (team emails)"]) + "</ol>"
    rules = '<ul class="ds-list">' + "".join(f"<li>{esc(r)}</li>" for r in RULES) + "</ul>"
    return portal.mdx_page("Patterns/Email templates", INTRO, [("Anatomy", anatomy), ("Rules", rules), (None, ("md", "\n".join(parts))), (
        "Use in your app", ("md", "`src/emails/` has each email as a full HTML file with merge tags. Load it in your email service and replace the tags.\n\n" + portal.html_block(tags)))])


def apply():
    EM.build, EM.GROUPS, EM.RULES = build, GROUPS, RULES
    portal.email_page = page
