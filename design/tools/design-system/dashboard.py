"""Operations dashboard pattern: greeting + tools, next action, KPI gauges, queue numbers, work table.

Structure only: replace the sample content with your product's. Uses the chart helper (gauges) and the
existing components (buttons, badges, avatars, table, select).
"""
from charts import chart

CSS = r"""
/* ---------- Dashboard (operations layout) ---------- */
.PFX-dash{display:grid;gap:1rem;font-family:var(--font-body);color:var(--text);min-width:0}
.PFX-dash-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem 1.25rem}
.PFX-dash-hello h2{display:flex;gap:.4rem;align-items:center;margin:0;font:600 var(--text-xl)/1.3 var(--font-heading);color:var(--text)}
.PFX-dash-hello p{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin:.35rem 0 0;font-size:var(--text-sm);color:var(--text)}
.PFX-dash-role{display:inline-flex;gap:.35rem;align-items:center;padding:.2rem .6rem;border-radius:var(--radius-full);background:var(--surface-muted);font:600 var(--text-xs) var(--font-body);letter-spacing:.06em;text-transform:uppercase}
.PFX-dash-tools{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.PFX-dash-live{display:inline-flex;gap:.45rem;align-items:center;padding:.4rem .75rem;border-radius:var(--radius-full);background:var(--success-50);color:var(--success-800);font:500 var(--text-sm) var(--font-body);font-variant-numeric:tabular-nums}
.PFX-dash-live::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--success-500);animation:PFX-dash-pulse 1.8s ease-in-out infinite}
@keyframes PFX-dash-pulse{50%{opacity:.35}}
.PFX-dash-range{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--border);border-radius:var(--radius-md);background:var(--surface)}
.PFX-dash-range button{border:0;background:none;padding:.35rem .7rem;border-radius:calc(var(--radius-md) - 2px);font:500 var(--text-sm) var(--font-body);color:var(--text);cursor:pointer}
.PFX-dash-range button:hover{background:var(--surface-muted)}
.PFX-dash-range button[aria-pressed=true]{background:var(--neutral-900);color:var(--surface)}
.PFX-dash-chip{display:inline-flex;gap:.4rem;align-items:center;padding:.4rem .75rem;border:1px solid var(--border);border-radius:var(--radius-md);background:var(--surface);font:500 var(--text-sm) var(--font-body);color:var(--text);cursor:pointer}
.PFX-dash-chip--soft{background:var(--surface-muted);border-color:transparent}
.PFX-dash-chip b{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:var(--neutral-900);color:var(--surface);font-size:11px}
.PFX-dash-next{display:flex;flex-wrap:wrap;align-items:center;gap:1rem;padding:1rem 1.25rem;border-radius:var(--radius-lg);background:var(--surface-muted)}
.PFX-dash-next__icon{display:grid;place-items:center;width:40px;height:40px;border-radius:var(--radius-md);background:var(--error-500);color:#fff;flex:none}
.PFX-dash-next__body{flex:1;min-width:220px}
.PFX-dash-eyebrow{margin:0;font:600 var(--text-xs) var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--text)}
.PFX-dash-eyebrow span{font-weight:400;letter-spacing:0;text-transform:none;color:var(--text-muted)}
.PFX-dash-next__title{margin:.15rem 0;font:600 var(--text-lg) var(--font-heading)}
.PFX-dash-next__meta{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:0;font-size:var(--text-sm);color:var(--text)}
.PFX-dash-urgent{color:var(--error-600);font-weight:600}
.PFX-dash-panel{display:grid;gap:.9rem;padding:1rem;border-radius:var(--radius-xl);background:var(--surface-muted)}
.PFX-dash-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:.75rem}
.PFX-dash-card{display:grid;gap:.35rem;align-content:center;justify-items:center;min-height:132px;padding:1rem .75rem;text-align:center;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg)}
.PFX-dash-card .PFX-viz{width:100%;align-items:center;gap:0}
.PFX-dash-card .PFX-viz__plot{margin-inline:auto}
.PFX-dash-card__label{font:600 var(--text-xs) var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--text)}
.PFX-dash-card__value{font:600 var(--text-2xl)/1.1 var(--font-heading);font-variant-numeric:tabular-nums;color:var(--text)}
.PFX-dash-card__note{font-size:var(--text-xs);color:var(--text-muted)}
.PFX-dash-card--error .PFX-dash-card__value{color:var(--error-600)}
.PFX-dash-card--success .PFX-dash-card__value{color:var(--success-600)}
.PFX-dash-card--warning .PFX-dash-card__value{color:var(--warning-700)}
.PFX-dash-card--alert{background:color-mix(in srgb,var(--error-500) 8%,var(--surface));border-color:color-mix(in srgb,var(--error-500) 30%,var(--surface))}
.PFX-dash-card--alert .PFX-dash-card__value{color:var(--error-600)}
.PFX-dash-table{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden}
.PFX-dash-table__head{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;padding:1rem 1.25rem;border-bottom:1px solid var(--border)}
.PFX-dash-table__head h3{margin:0;font:600 var(--text-base) var(--font-heading)}
.PFX-dash-table__head a{margin-inline-start:auto;display:inline-flex;gap:.35rem;align-items:center;font:600 var(--text-sm) var(--font-body);color:var(--text)}
.PFX-dash-count{padding:.15rem .55rem;border-radius:var(--radius-full);background:var(--surface-muted);font-size:var(--text-xs);color:var(--text-muted)}
.PFX-dash-filters{display:flex;flex-wrap:wrap;gap:.25rem;align-items:center;padding:.6rem 1.25rem;border-bottom:1px solid var(--border)}
.PFX-dash-filters button{border:0;background:none;padding:.35rem .75rem;border-radius:var(--radius-full);font:500 var(--text-sm) var(--font-body);color:var(--text);cursor:pointer}
.PFX-dash-filters button:hover{background:var(--surface-muted)}
.PFX-dash-filters button[aria-pressed=true]{background:var(--neutral-900);color:var(--surface)}
.PFX-dash-table .PFX-table-wrap{border:0;border-radius:0;box-shadow:none}
.PFX-dash-table .PFX-table{margin:0}
.PFX-dash-table th{font:600 var(--text-xs) var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)}
.PFX-dash-table tr.is-urgent td{background:color-mix(in srgb,var(--error-500) 6%,var(--surface))}
.PFX-dash-person{display:flex;gap:.65rem;align-items:center}
.PFX-dash-person b{display:block;font-weight:500}.PFX-dash-person code{font-size:var(--text-xs);color:var(--text-muted)}
.PFX-dash-topic{padding:.2rem .5rem;border-radius:var(--radius-sm);background:var(--surface-muted);font-size:var(--text-xs);font-weight:500}
.PFX-dash-pct--low{color:var(--error-600);font-weight:600}.PFX-dash-pct--ok{color:var(--success-600);font-weight:600}
.PFX-dash-action{display:inline-flex;gap:.2rem;align-items:center;font-weight:600;color:var(--text);text-decoration:none;white-space:nowrap}
.PFX-dash-action:hover{text-decoration:underline}
@media (prefers-reduced-motion:reduce){.PFX-dash-live::before{animation:none}}
"""


def _ic(n, size=16):
    return f'<i data-lucide="{n}" class="PFX-icon" style="width:{size}px;height:{size}px" aria-hidden="true"></i>'


def _gauge(label, value, note, color):
    return (f'<div class="PFX-dash-card"><span class="PFX-dash-card__label">{label}</span>'
            + chart({"kind": "gauge", "title": f"{label}: {value} percent", "value": value, "format": "percent", "size": 140, "color": color})
            + f'<span class="PFX-dash-card__note">{note}</span></div>')


def _stat(label, value, note, mod=""):
    cls = f" PFX-dash-card--{mod}" if mod else ""
    return (f'<div class="PFX-dash-card{cls}"><span class="PFX-dash-card__label">{label}</span>'
            f'<span class="PFX-dash-card__value">{value}</span><span class="PFX-dash-card__note">{note}</span></div>')


ROWS = [  # name, initials, ref, (status, badge), source, topic, (sla, badge), (qa %, tone), next action, urgent, avatar colour slot
    ("Omar Khalid", "OK", "TCK-2026-0412", ("Not actioned", "error"), "Phone", "Billing", ("8m left", "error"), (20, "low"), "Call now", True, 4),
    ("Lina Haddad", "LH", "TCK-2026-0418", ("Contacted", "success"), "WhatsApp", "Onboarding", ("25m left", "success"), (100, "ok"), "Hand over", False, 2),
    ("Rahul Patel", "RP", "TCK-2026-0421", ("Callback", "warning"), "Email", "Billing", ("1h 10m left", "neutral"), (64, ""), "Call back", False, 1),
    ("Sara Mansour", "SM", "TCK-2026-0425", ("New", "secondary"), "Web form", "Technical", ("2h left", "neutral"), (0, "low"), "Review", False, 7),
    ("Chen Wei", "CW", "TCK-2026-0430", ("Returned", "neutral"), "Phone", "Account", ("Today", "neutral"), (88, "ok"), "Fix and resend", False, 5),
]


def operations_dashboard():
    trs = ""
    for name, ini, ref, (st, stc), src, topic, (sla, slac), (q, qc), act, urgent, col in ROWS:
        row_cls = ' class="is-urgent"' if urgent else ""
        dot = "&#9679; " if slac == "error" else ""
        trs += (f'<tr{row_cls}><td><div class="PFX-dash-person"><span class="PFX-avatar PFX-avatar--sm" style="background:var(--chart-{col});color:#fff">{ini}</span>'
                f'<span><b>{name}</b><code>{ref}</code></span></div></td>'
                f'<td><span class="PFX-badge PFX-badge--{stc}">{st}</span></td><td>{src}</td><td><span class="PFX-dash-topic">{topic}</span></td>'
                f'<td><span class="PFX-badge PFX-badge--{slac}">{dot}{sla}</span></td>'
                f'<td><span class="PFX-dash-pct--{qc or "none"}">{q}%</span></td>'
                f'<td><a class="PFX-dash-action" href="#">{act}{_ic("chevron-right", 14)}</a></td></tr>')
    filters = "".join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}">{f}</button>'
                      for i, f in enumerate(["All · 5", "New", "Not actioned", "Callback", "Contacted", "SLA breached", "Returned"]))
    rng = "".join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}">{t}</button>' for i, t in enumerate(["Today", "This week", "This month", "Custom"]))
    return f"""<div class="PFX-dash">
<header class="PFX-dash-head">
  <div class="PFX-dash-hello"><h2>Good afternoon, Sara {_ic("hand", 18)}</h2>
    <p><span class="PFX-dash-role">{_ic("headset", 14)} Support agent</span><span>Thu, 10 Dec 2026</span></p></div>
  <div class="PFX-dash-tools">
    <span class="PFX-dash-live" role="status">On shift · 03:13:09</span>
    <button class="PFX-dash-chip" type="button">{_ic("phone-incoming")} Simulate call</button>
    <button class="PFX-dash-chip PFX-dash-chip--soft" type="button">{_ic("graduation-cap")} Training <b>5</b> due {_ic("chevron-right", 14)}</button>
    <button class="PFX-dash-chip" type="button">{_ic("sliders-horizontal")} Scope: My queue {_ic("chevron-down", 14)}</button>
    <div class="PFX-dash-range" role="group" aria-label="Date range">{rng}</div>
    <button class="PFX-dash-chip" type="button" aria-label="Refresh">{_ic("rotate-cw")}</button>
  </div>
</header>
<section class="PFX-dash-next" aria-label="Next action">
  <span class="PFX-dash-next__icon">{_ic("bell-ring", 20)}</span>
  <div class="PFX-dash-next__body"><p class="PFX-dash-eyebrow">My next call</p>
    <h3 class="PFX-dash-next__title">Call back: Omar Khalid</h3>
    <p class="PFX-dash-next__meta">Billing · Highest priority in your queue · <span class="PFX-dash-urgent">8 min left</span> <span class="PFX-badge PFX-badge--error">Hot</span> · WhatsApp</p></div>
  <button class="PFX-btn PFX-btn--neutral" type="button">Start call {_ic("chevron-right")}</button>
</section>
<div class="PFX-dash-range" role="group" aria-label="Queue" style="justify-self:start"><button type="button" aria-pressed="true">Inbound 5</button><button type="button" aria-pressed="false">Follow-ups 4</button></div>
<section class="PFX-dash-panel" aria-label="Service levels">
  <p class="PFX-dash-eyebrow">Service levels <span>· Compliance vs targets</span></p>
  <div class="PFX-dash-cards">
    {_gauge("First response", 92, "Target 95%", 6)}{_gauge("Resolved first time", 91, "Target 90%", 1)}{_gauge("Reopen rate", 50, "Tickets reopened", 3)}{_gauge("QA completion", 76, "Of handled calls", 7)}
    {_stat("Open &gt; 3 days", 3, "Needs follow-up", "warning")}
  </div>
</section>
<section class="PFX-dash-panel" aria-label="My queue">
  <p class="PFX-dash-eyebrow">My queue <span>· Your queue right now</span></p>
  <div class="PFX-dash-cards">
    {_stat("Assigned", 5, "My queue only")}{_stat("Not actioned", 5, "Action first", "error")}{_stat("Callbacks due", 2, "1 overdue")}
    {_stat("Contacted", 2, "100% qualified", "success")}{_stat("Returned", 2, "Fix and resend")}{_stat("AHT · QA · Reopen", "4m 05s", "QA 88% · Reopen 3%")}
    {_stat("Lost", 1, "Separated from queue", "alert")}
  </div>
</section>
<section class="PFX-dash-table" aria-label="Ticket queue">
  <div class="PFX-dash-table__head"><h3>Ticket queue</h3><span class="PFX-dash-count">5 of 5 · sorted by urgency</span><a href="#">{_ic("columns-3")} Add column</a></div>
  <div class="PFX-dash-filters" role="group" aria-label="Filter"><span style="display:inline-flex;margin-inline-end:.25rem;color:var(--text-muted)">{_ic("list-filter")}</span>{filters}</div>
  <div class="PFX-table-wrap"><table class="PFX-table"><thead><tr><th>Customer</th><th>Status</th><th>Source</th><th>Topic</th><th>SLA</th><th>QA %</th><th>Next action</th></tr></thead><tbody>{trs}</tbody></table></div>
</section>
</div>"""
