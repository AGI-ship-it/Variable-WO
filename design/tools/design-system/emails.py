"""Email templates: account, sign-in, password and notification emails.

Layout (as in the reference the team uses): light grey page, white rounded card with the logo on top, a greeting,
short copy, one primary button, a help line, a sign-off and a small footer. A faint logo mark sits in the card as
a watermark. Email-safe: tables, inline styles, web-safe font stack, 560 px max width, a hidden preheader, no
scripts, and every button is a real link. Colours come from the brand scales.

build(cfg, scales, logo_src, preview=True) -> list of dicts with key, group, name, subject, preheader, html (full
document) and body (card markup, for previews). With preview=False, sample values become merge tags such as
{{first_name}} and image sources become {{logo_url}} / {{watermark_url}}, ready for an email service.
"""
import base64
import datetime
from html import escape as esc

FONT = "Arial, Helvetica, sans-serif"


def _mark_svg(color):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 64 64"><g fill="none" stroke="{color}" stroke-width="3.2" stroke-linecap="round">'
            f'<circle cx="32" cy="32" r="5.5"/><path d="M20.5 22.5 A15 15 0 0 1 44 19.5"/><path d="M43.5 41.5 A15 15 0 0 1 20 44.5"/></g>'
            f'<circle cx="45.8" cy="19.6" r="3.4" fill="none" stroke="{color}" stroke-width="3"/><circle cx="18.2" cy="44.4" r="3.4" fill="none" stroke="{color}" stroke-width="3"/></svg>')


def build(cfg, scales, logo_src, preview=True, mark=True):
    p, n = scales["primary"], scales["neutral"]
    brand = cfg.get("short_name") or cfg["name"]
    org = cfg.get("organization") or brand
    year = datetime.date.today().year
    C = {"bg": n[50], "card": "#FFFFFF", "ink": n[900], "body": n[700], "muted": n[500], "line": n[200], "soft": n[100],
         "btn": p[600], "btn_ink": "#FFFFFF", "link": p[700], "tint": p[50], "warn": scales.get("warning", p)[50], "warn_ink": scales.get("warning", p)[800]}
    wm = "data:image/svg+xml;base64," + base64.b64encode(_mark_svg(p[100]).encode()).decode() if preview else "{{watermark_url}}"
    logo = logo_src if preview else "{{logo_url}}"
    bgimg = f"url('{wm}') no-repeat right -60px top 120px;background-size:240px 240px" if mark else ""

    def v(sample, tag):
        return sample if preview else "{{" + tag + "}}"

    name = v("Maya", "first_name")
    ws = v("Orbit Station", "workspace_name")

    # ---------- building blocks (inline styles only) ----------
    def h(t):
        return f'<h1 style="margin:28px 0 12px;font:700 20px/1.35 {FONT};color:{C["ink"]}">{t}</h1>'

    def para(t, small=False):
        return f'<p style="margin:0 0 16px;font:400 {13 if small else 15}px/1.6 {FONT};color:{C["muted"] if small else C["body"]}">{t}</p>'

    def btn(label, href="#", kind="primary"):
        if kind == "primary":
            st = f"background:{C['btn']};color:{C['btn_ink']};border:1px solid {C['btn']}"
        else:
            st = f"background:#FFFFFF;color:{C['ink']};border:1px solid {C['line']}"
        return (f'<a href="{href}" style="display:inline-block;padding:13px 26px;border-radius:10px;{st};font:700 15px/1 {FONT};text-decoration:none;'
                f'mso-padding-alt:0" target="_blank">{label}</a>')

    def buttons(*bs):
        return ('<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr>'
                + "".join(f'<td style="padding-right:10px">{b}</td>' for b in bs) + "</tr></table>")

    def link(t, href="#"):
        return f'<a href="{href}" style="color:{C["link"]};text-decoration:underline" target="_blank">{t}</a>'

    def code(c):
        return (f'<div style="margin:8px 0 20px;padding:18px 0;border-radius:12px;background:{C["soft"]};text-align:center;'
                f'font:700 30px/1 {FONT};letter-spacing:8px;color:{C["ink"]}">{c}</div>')

    def rows(items):
        return ('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;border:1px solid '
                f'{C["line"]};border-radius:12px;border-collapse:separate">' + "".join(
                    f'<tr><td style="padding:11px 16px;{"border-top:1px solid " + C["line"] + ";" if i else ""}font:400 13px/1.4 {FONT};color:{C["muted"]};width:38%">{k}</td>'
                    f'<td style="padding:11px 16px;{"border-top:1px solid " + C["line"] + ";" if i else ""}font:700 13px/1.4 {FONT};color:{C["ink"]}">{val}</td></tr>'
                    for i, (k, val) in enumerate(items)) + "</table>")

    def note(t, tone="soft"):
        bg, ink = (C["warn"], C["warn_ink"]) if tone == "warn" else (C["soft"], C["body"])
        return f'<div style="margin:0 0 20px;padding:14px 16px;border-radius:12px;background:{bg};font:400 13px/1.55 {FONT};color:{ink}">{t}</div>'

    def bullets(items):
        return ('<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px">' + "".join(
            f'<tr><td valign="top" style="padding:0 10px 10px 0;font:700 15px/1.5 {FONT};color:{C["btn"]}">•</td>'
            f'<td style="padding:0 0 10px;font:400 15px/1.5 {FONT};color:{C["body"]}">{t}</td></tr>' for t in items) + "</table>")

    def stats(items):
        return ('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px"><tr>' + "".join(
            f'<td align="center" style="padding:14px 6px;background:{C["soft"]};border-radius:12px;{"border-left:6px solid #FFFFFF;" if i else ""}">'
            f'<div style="font:700 22px/1.1 {FONT};color:{C["ink"]}">{a}</div><div style="margin-top:4px;font:400 12px/1.3 {FONT};color:{C["muted"]}">{b}</div></td>'
            for i, (a, b) in enumerate(items)) + "</tr></table>")

    def pill(t):
        return f'<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:{C["tint"]};font:700 12px/1.3 {FONT};color:{C["link"]}">{t}</span>'

    help_line = para(f'If you have any questions, {link("contact us")}.')
    ignore = para("If you didn't ask for this, you can ignore this email. Your account is safe.", small=True)
    sign = f'<p style="margin:28px 0 0;font:400 15px/1.6 {FONT};color:{C["body"]}">Best,<br>The {esc(brand)} Team</p>'

    T = []

    def add(key, group, label, subject, pre, body, kind="transactional"):
        T.append(dict(key=key, group=group, name=label, subject=subject, preheader=pre, inner=body, kind=kind))

    # ---------- account ----------
    add("welcome", "Account", "Welcome", f"Welcome to {brand}", f"Your {brand} account is ready.",
        h(f"Welcome to {esc(brand)}, {name}") + para(f"Your account is ready. Here are three things to do first:")
        + bullets(["Complete your profile so your team knows who you are.", "Invite the people you work with.", "Explore the dashboard to see what needs attention."])
        + buttons(btn("Go to your workspace")) + help_line + sign)
    add("invitation", "Account", "Invitation", f"You're invited to join {brand}", f"Accept the invitation and set your password.",
        h(f"Hello {name},") + para(f"You have been invited to join the {esc(brand)} workspace <b>{ws}</b>. Accept the invitation to set your password and get started.")
        + buttons(btn("Accept invitation")) + para("This invitation expires in 7 days.", small=True) + help_line + sign)
    add("verify-email", "Account", "Verify email", "Confirm your email address", "One click to confirm it's you.",
        h("Confirm your email address") + para(f"Hi {name}, please confirm that <b>{v('maya@example.com', 'email')}</b> is your email address.")
        + buttons(btn("Confirm email")) + para(f"Button not working? Paste this link into your browser:<br>{link(v('https://app.example.com/verify/7XQ2-91KD', 'verify_url'))}", small=True) + ignore + sign)
    add("account-locked", "Sign-in", "Account locked", "Your account is temporarily locked", "Too many sign-in attempts.",
        h("Your account is locked") + para(f"Hi {name}, we locked your account after 5 failed sign-in attempts, to keep it safe.")
        + note("It unlocks on its own in 30 minutes. To get in now, reset your password.", "warn")
        + buttons(btn("Reset password")) + help_line + sign)

    # ---------- sign-in ----------
    add("sign-in-code", "Sign-in", "Sign-in code", f"Your {brand} sign-in code", "Use this code to finish signing in.",
        h("Your sign-in code") + para(f"Hi {name}, use this code to finish signing in. It works for 10 minutes.")
        + code(v("482 913", "code")) + para("Never share this code. Our team will never ask you for it.", small=True) + ignore + sign)
    add("magic-link", "Sign-in", "Sign-in link", f"Sign in to {brand}", "Your one-click sign-in link.",
        h("Sign in with one click") + para(f"Hi {name}, use the button below to sign in. The link works once, for 15 minutes.")
        + buttons(btn(f"Sign in to {esc(brand)}")) + ignore + sign)
    add("new-sign-in", "Sign-in", "New sign-in alert", "New sign-in to your account", "Was this you?",
        h("New sign-in to your account") + para(f"Hi {name}, your account was just used to sign in on a new device.")
        + rows([("Device", v("MacBook Pro, Chrome", "device")), ("Location", v("Dubai, United Arab Emirates", "location")), ("Time", v("11 Dec 2026, 13:41 GST", "time"))])
        + para("If this was you, there is nothing to do. If not, secure your account now.") + buttons(btn("Secure my account")) + sign)

    # ---------- password ----------
    add("forgot-password", "Password", "Forgot password", "Reset your password", "Use this link to choose a new password.",
        h("Reset your password") + para(f"Hi {name}, we got a request to reset the password for your {esc(brand)} account.")
        + buttons(btn("Choose a new password")) + para("The link works for 60 minutes and only once.", small=True) + ignore + sign)
    add("password-changed", "Password", "Password changed", "Your password was changed", "Didn't change it? Act now.",
        h("Your password was changed") + para(f"Hi {name}, the password for your {esc(brand)} account was just changed.")
        + rows([("Time", v("11 Dec 2026, 13:52 GST", "time")), ("Device", v("iPhone, Safari", "device"))])
        + para("If this was you, you're all set. If not, reset your password now and sign out of other devices.") + buttons(btn("Reset password", kind="secondary")) + sign)
    add("password-reset-admin", "Password", "Reset by an admin", "Set a new password", "An admin reset your password.",
        h("Set a new password") + para(f"Hi {name}, an admin of <b>{ws}</b> reset your password. Choose a new one to sign in again.")
        + buttons(btn("Set new password")) + para("For your safety we never send passwords by email.", small=True) + help_line + sign)

    # ---------- notifications ----------
    add("assigned", "Notifications", "Assigned to you", f"Lina assigned you {v('REQ-1024', 'item_id')}", "A new item needs you.",
        h("You have a new assignment") + para(f"Hi {name}, <b>Lina Haddad</b> assigned you a request.")
        + rows([("Request", v("REQ-1024 · Thruster test slot", "item_title")), ("Priority", "High"), ("Due", v("14 Dec 2026", "due_date"))])
        + buttons(btn("Open request")) + para(f"You get this email because you follow {ws}. {link('Notification settings')}", small=True), kind="notification")
    add("approval", "Notifications", "Approval needed", f"Approval needed: order {v('MSN-ORB-07', 'item_id')}", "Review and approve the order.",
        h("Approval needed") + para(f"Hi {name}, an order is waiting for your approval.")
        + rows([("Order", v("MSN-ORB-07 · Orbit Relay 7", "item_title")), ("Amount", v("AED 714,000.00", "amount")), ("Requested by", "Omar Saeed")])
        + buttons(btn("Approve"), btn("Review details", kind="secondary")) + para("Approve from the email or open it to see every line.", small=True), kind="notification")
    add("status-update", "Notifications", "Status update", f"{v('REQ-1024', 'item_id')} is complete", "Your request moved to Complete.",
        h("Your request is complete") + para(f"Hi {name}, <b>{v('REQ-1024 · Thruster test slot', 'item_title')}</b> moved to {pill('Complete')}")
        + buttons(btn("View request")) + para(f"{link('Notification settings')}", small=True), kind="notification")
    add("reminder", "Notifications", "Reminder", "Reminder: 3 items due tomorrow", "Three items are due soon.",
        h("3 items are due tomorrow") + para(f"Hi {name}, here is what's due on <b>12 Dec 2026</b>:")
        + bullets(["REQ-1026 · Battery heater check", "REQ-1031 · Star tracker calibration", "REQ-1040 · Docking seal inspection"])
        + buttons(btn("Open my tasks")) + para(f"{link('Change reminder settings')}", small=True), kind="notification")
    add("digest", "Notifications", "Weekly summary", f"Your week in {brand}", "Your summary for 1–7 Dec.",
        h("Your weekly summary") + para(f"Hi {name}, here's what happened in <b>{ws}</b> from 1 to 7 Dec.")
        + stats([("42", "Completed"), ("7", "Overdue"), ("96%", "On time")])
        + bullets(["Orbit Relay 7 passed its final review.", "Two new members joined the team.", "Lunar Lander 2 order is waiting for approval."])
        + buttons(btn("See the full report")) + para(f"{link('Unsubscribe from summaries')}", small=True), kind="notification")
    add("maintenance", "Notifications", "Maintenance notice", "Planned maintenance on 14 Dec", f"{brand} will be offline for 2 hours.",
        h("Planned maintenance") + para(f"Hi {name}, we're upgrading {esc(brand)} to make it faster.")
        + rows([("Date", "Sunday 14 Dec 2026"), ("Time", "02:00–04:00 GST"), ("Impact", f"{esc(brand)} will be offline")])
        + note("Save your work before the window starts. Nothing else to do.") + buttons(btn("View status page", kind="secondary")) + sign, kind="notification")

    footer_extra = {"notification": f'<br>{v("Orbit Labs, Dubai, United Arab Emirates", "company_address")} · {link("Unsubscribe")}',
                    "transactional": ""}

    out = []
    for t in T:
        card = (f'<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:{C["card"]} '
                f'{bgimg};border-radius:16px;border:1px solid {C["line"]}">'
                f'<tr><td style="padding:40px 40px 36px;font-family:{FONT};color:{C["ink"]}">'
                f'<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:10px"><img src="{logo}" width="40" height="40" alt="{esc(brand)}" style="display:block;border:0;border-radius:10px"></td>'
                f'<td style="font:700 22px/1 {FONT};color:{C["ink"]};letter-spacing:-.3px">{esc(brand)}</td></tr></table>'
                f'{t["inner"]}</td></tr></table>'
                f'<p style="margin:20px 0 0;font:400 12px/1.6 {FONT};color:{C["muted"]};text-align:center">© {year} {esc(org)}. All rights reserved.{footer_extra[t["kind"]]}</p>')
        body = (f'<div style="background:{C["bg"]};padding:32px 16px;border-radius:12px">'
                f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">{card}</td></tr></table></div>')
        doc = (f'<!DOCTYPE html>\n<html lang="en" dir="ltr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
               f'<meta name="color-scheme" content="light">\n<meta name="supported-color-schemes" content="light">\n<title>{esc(t["subject"])}</title>\n</head>\n'
               f'<body style="margin:0;padding:0;background:{C["bg"]}">\n'
               f'<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">{esc(t["preheader"])}</div>\n'
               f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{C["bg"]}"><tr><td align="center" style="padding:32px 16px">\n'
               f'{card}\n</td></tr></table>\n</body>\n</html>\n')
        out.append({**t, "html": doc, "body": body})
    return out


GROUPS = ["Account", "Sign-in", "Password", "Notifications"]

RULES = [
    "Tables and inline styles only: email clients drop most CSS. No scripts, no forms, no web fonts.",
    "560 px wide at most; padding shrinks the card on phones.",
    "One primary button per email. A second action is a white secondary button or a link.",
    "Write the subject as the action or the news (“Reset your password”). Add a preheader: the grey line after the subject in the inbox.",
    "Links that sign people in or reset passwords expire, and the email says when.",
    "Never put a password in an email. Codes are short-lived and come with “never share this code”.",
    "Security emails (new sign-in, password changed) say what to do if it wasn't them.",
    "Notification emails link to their settings and carry an unsubscribe link and address. Transactional emails don't need unsubscribe.",
    "Images: host the logo and watermark as PNG (Gmail blocks SVG) and set {{logo_url}} / {{watermark_url}}. Every image has alt text; the email reads well with images off.",
    "Arabic: send the Arabic version with dir=\"rtl\" on html and the right font stack; mirror the logo row.",
]
