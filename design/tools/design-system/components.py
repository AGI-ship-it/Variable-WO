"""STARTER component catalogue: neutral CSS, live demos and docs.

This is a placeholder set, not a copy of any existing system. Its look is
driven by component tokens (--btn-*, --control-*, --card-*) which build.py
fills from config "style". Teams restyle by changing "style", by adding
"custom_css", or by replacing a component's demo/docs via "components".

Every class uses the placeholder PFX- which build.py swaps for the
configured class prefix (e.g. nv-). Built for applications (no website header/footer).
Each component entry drives one
documentation page with the same section order:
Overview > Anatomy > Variants (live) > States > RTL > Usage > Accessibility > API.
"""

ICON_ARROW = '<i data-lucide="arrow-right" class="PFX-icon PFX-flip" aria-hidden="true"></i>'
ICON_PLUS = '<i data-lucide="plus" class="PFX-icon" aria-hidden="true"></i>'
ICON_INFO = '<i data-lucide="info" class="PFX-icon" aria-hidden="true"></i>'


def icon(name, extra=""):
    """Lucide icon placeholder; replaced by an <svg> at runtime (lucide.createIcons)."""
    return f'<i data-lucide="{name}" class="PFX-icon{(" " + extra) if extra else ""}" aria-hidden="true"></i>'

CSS = r"""
/* ---------- Utilities ---------- */
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

/* ---------- Icons (Lucide) ---------- */
.PFX-icon,svg.lucide{width:var(--icon-size);height:var(--icon-size);stroke-width:var(--icon-stroke);flex:none;vertical-align:middle}
.PFX-icon--sm{--icon-size:16px}.PFX-icon--lg{--icon-size:24px}.PFX-icon--xl{--icon-size:32px}
.PFX-btn svg.lucide,.PFX-dropdown svg.lucide,.PFX-pagination svg.lucide{width:1.15em;height:1.15em}
.PFX-close svg.lucide{width:20px;height:20px}
.PFX-upload svg.lucide{width:32px;height:32px;color:var(--primary-600)}

/* ---------- Buttons ---------- */
.PFX-btn{box-sizing:border-box;--_bg:var(--color-primary);--_fg:var(--color-on-primary);--_bd:transparent;display:inline-flex;align-items:center;justify-content:center;gap:.5rem;font:var(--btn-weight) var(--text-base)/1 var(--font-body);text-transform:var(--btn-case);letter-spacing:var(--btn-tracking);padding:var(--btn-py) var(--btn-px);min-height:var(--control-height);border-radius:var(--btn-radius);border:var(--border-width) solid var(--_bd);background:var(--_bg);color:var(--_fg);cursor:pointer;text-decoration:none;transition:background .15s,box-shadow .15s,transform .05s}
.PFX-btn:hover{--_bg:color-mix(in srgb,var(--color-primary) 82%,#000)}
.PFX-btn:active{transform:translateY(1px)}
.PFX-btn:focus-visible{outline:3px solid var(--focus-ring);outline-offset:2px}
.PFX-btn--secondary{--_bg:var(--color-secondary);--_fg:var(--color-on-secondary)}
.PFX-btn--secondary:hover{--_bg:color-mix(in srgb,var(--color-secondary) 85%,#000)}
.PFX-btn--outline{--_bg:transparent;--_fg:var(--primary-700);--_bd:var(--primary-600)}
.PFX-btn--outline:hover{--_bg:var(--primary-50)}
.PFX-btn--ghost{--_bg:transparent;--_fg:var(--primary-700)}
.PFX-btn--ghost:hover{--_bg:var(--primary-50)}
.PFX-btn--neutral{--_bg:var(--neutral-900);--_fg:var(--neutral-50)}
.PFX-btn--neutral:hover{--_bg:var(--neutral-700)}
.PFX-btn--danger{--_bg:var(--error-600);--_fg:#fff}
.PFX-btn--danger:hover{--_bg:var(--error-700)}
.PFX-btn--sm{padding:.5rem .875rem;min-height:36px;font-size:var(--text-sm)}
.PFX-btn--lg{padding:1rem 1.75rem;min-height:52px;font-size:var(--text-lg)}
.PFX-btn--icon{padding:0;width:44px}
.PFX-btn--block{width:100%}
.PFX-btn[disabled],.PFX-btn[aria-disabled=true]{--_bg:var(--neutral-200);--_fg:var(--neutral-500);--_bd:transparent;cursor:not-allowed}
.PFX-btn.is-loading::before{content:"";width:1em;height:1em;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:PFX-spin .7s linear infinite}
@keyframes PFX-spin{to{transform:rotate(360deg)}}
.PFX-btn-group{display:inline-flex}
.PFX-btn-group .PFX-btn{border-radius:0}
.PFX-btn-group .PFX-btn:first-child{border-start-start-radius:var(--btn-radius);border-end-start-radius:var(--btn-radius)}
.PFX-btn-group .PFX-btn:last-child{border-start-end-radius:var(--btn-radius);border-end-end-radius:var(--btn-radius)}
.PFX-btn-group .PFX-btn+.PFX-btn{margin-inline-start:-1.5px}
[dir=rtl] .PFX-flip{transform:scaleX(-1)}

/* ---------- Link ---------- */
.PFX-link,.PFX-link:visited{color:var(--primary-700);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px;font-weight:500}
.PFX-link:hover{text-decoration-thickness:2px;color:var(--primary-800)}
.PFX-link:focus-visible{outline:3px solid var(--focus-ring);outline-offset:2px;border-radius:2px}

/* ---------- Badge ---------- */
.PFX-badge{display:inline-flex;align-items:center;gap:.25rem;font:600 var(--text-xs)/1 var(--font-body);padding:.35rem .6rem;border-radius:var(--badge-radius);background:var(--primary-100);color:var(--primary-800)}
.PFX-badge--secondary{background:var(--secondary-100);color:var(--secondary-900)}
.PFX-badge--success{background:var(--success-100);color:var(--success-800)}
.PFX-badge--warning{background:var(--warning-100);color:var(--warning-900)}
.PFX-badge--error{background:var(--error-100);color:var(--error-800)}
.PFX-badge--neutral{background:var(--neutral-100);color:var(--neutral-800)}
.PFX-badge--solid{background:var(--color-primary);color:var(--color-on-primary)}

/* ---------- Avatar ---------- */
.PFX-avatar{display:inline-grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--primary-100);color:var(--primary-800);font:600 var(--text-base) var(--font-body);overflow:hidden;flex:none}
.PFX-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.PFX-avatar--sm{width:32px;height:32px;font-size:var(--text-xs)}
.PFX-avatar--lg{width:64px;height:64px;font-size:var(--text-xl)}
.PFX-avatar--square{border-radius:var(--radius-md)}
.PFX-avatar-group{display:flex}.PFX-avatar-group .PFX-avatar{border:2px solid var(--surface);margin-inline-start:-10px}.PFX-avatar-group .PFX-avatar:first-child{margin:0}

/* ---------- Aspect ratio ---------- */
.PFX-ratio{position:relative;width:100%;overflow:hidden;border-radius:var(--radius-lg);background:linear-gradient(135deg,var(--primary-200),var(--secondary-200))}
.PFX-ratio>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.PFX-ratio--16x9{aspect-ratio:16/9}.PFX-ratio--4x3{aspect-ratio:4/3}.PFX-ratio--1x1{aspect-ratio:1}

/* ---------- Accordion ---------- */
.PFX-accordion{border-top:1px solid var(--border)}
.PFX-accordion details{border-bottom:1px solid var(--border)}
.PFX-accordion summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem .25rem;font:600 var(--text-lg) var(--font-heading);color:var(--text)}
.PFX-accordion summary::-webkit-details-marker{display:none}
.PFX-accordion summary::after{content:"+";font-size:1.5rem;color:var(--primary-600);transition:transform .2s}
.PFX-accordion details[open] summary::after{transform:rotate(45deg)}
.PFX-accordion summary:focus-visible{outline:3px solid var(--focus-ring);outline-offset:2px}
.PFX-accordion .PFX-accordion__body{padding:0 .25rem 1.25rem;color:var(--text-muted)}

/* ---------- Banner ---------- */
.PFX-banner{display:flex;gap:.75rem;align-items:center;justify-content:center;padding:.75rem 1rem;background:var(--primary-900);color:#fff;font-size:var(--text-sm);border-radius:var(--radius-md)}
.PFX-banner a{color:#fff;font-weight:600}
.PFX-banner--secondary{background:var(--secondary-100);color:var(--secondary-900)}.PFX-banner--secondary a{color:inherit}

/* ---------- Blockquote ---------- */
.PFX-blockquote{margin:0;padding:1rem 1.5rem;border-inline-start:4px solid var(--color-secondary);font:500 var(--text-xl)/1.5 var(--font-heading);color:var(--text)}
.PFX-blockquote cite{display:block;margin-top:.75rem;font:400 var(--text-sm) var(--font-body);color:var(--text-muted);font-style:normal}

/* ---------- Breadcrumbs ---------- */
.PFX-breadcrumbs ol{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;margin:0;padding:0;font-size:var(--text-sm)}
.PFX-breadcrumbs li{display:flex;gap:.5rem;align-items:center;color:var(--text-muted)}
.PFX-breadcrumbs li+li::before{content:"/";color:var(--neutral-400)}
.PFX-breadcrumbs a{color:var(--primary-700)}
.PFX-breadcrumbs [aria-current]{color:var(--text);font-weight:600}

/* ---------- Callout ---------- */
.PFX-callout{display:flex;gap:.75rem;padding:1rem 1.25rem;border-radius:var(--radius-md);background:var(--info-50);border:1px solid var(--info-200);color:var(--info-900)}
.PFX-callout strong{display:block;margin-bottom:.25rem}
.PFX-callout--success{background:var(--success-50);border-color:var(--success-200);color:var(--success-900)}
.PFX-callout--warning{background:var(--warning-50);border-color:var(--warning-200);color:var(--warning-900)}
.PFX-callout--error{background:var(--error-50);border-color:var(--error-200);color:var(--error-900)}

/* ---------- Card ---------- */
.PFX-card{display:flex;flex-direction:column;gap:.75rem;background:var(--surface);border:var(--card-border);border-radius:var(--card-radius);padding:var(--card-pad);box-shadow:var(--card-shadow);transition:box-shadow .2s,border-color .2s}
.PFX-card:hover{box-shadow:var(--card-shadow-hover)}
.PFX-card h3,.PFX-card h4{margin:0;font-family:var(--font-heading)}
.PFX-card p{margin:0;color:var(--text-muted)}
.PFX-card--filled{background:var(--primary-50);border-color:var(--primary-100)}
.PFX-card--media{padding:0;overflow:hidden}.PFX-card--media .PFX-card__body{padding:1.25rem;display:flex;flex-direction:column;gap:.5rem}

/* ---------- Dialogs: modal + drawer ---------- */
.PFX-modal{border:none;border-radius:var(--radius-lg);padding:0;width:min(520px,92vw);box-shadow:var(--shadow-lg);color:var(--text);background:var(--surface)}
.PFX-modal::backdrop{background:rgb(10 15 20/.55)}
.PFX-modal__head{display:flex;justify-content:space-between;align-items:center;padding:1.25rem 1.5rem;border-bottom:1px solid var(--border)}
.PFX-modal__head h2{margin:0;font-size:var(--text-xl)}
.PFX-modal__body{padding:1.5rem;color:var(--text-muted)}
.PFX-modal__foot{display:flex;gap:.75rem;justify-content:flex-end;padding:1rem 1.5rem;background:var(--surface-muted)}
.PFX-close{display:inline-grid;place-items:center;background:none;border:none;font-size:1.5rem;line-height:1;cursor:pointer;color:var(--text-muted);width:40px;height:40px;border-radius:var(--radius-md)}
.PFX-close:hover{background:var(--neutral-100)}
.PFX-drawer{margin:0;margin-inline-start:auto;height:100vh;max-height:100vh;width:min(400px,90vw);border-radius:0}
.PFX-drawer[open]{animation:PFX-slide .25s ease}
@keyframes PFX-slide{from{transform:translateX(100%)}}
[dir=rtl] .PFX-drawer[open]{animation-name:PFX-slide-rtl}
@keyframes PFX-slide-rtl{from{transform:translateX(-100%)}}

/* ---------- Dropdown + popover (details based) ---------- */
.PFX-dropdown,.PFX-popover{position:relative;display:inline-block}
.PFX-dropdown>summary,.PFX-popover>summary{list-style:none}
.PFX-dropdown>summary::-webkit-details-marker,.PFX-popover>summary::-webkit-details-marker{display:none}
.PFX-dropdown__menu{position:absolute;z-index:20;top:calc(100% + 6px);inset-inline-start:0;min-width:200px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-md);box-shadow:var(--shadow-lg);padding:.375rem;margin:0;list-style:none}
.PFX-dropdown__menu a,.PFX-dropdown__menu button{display:block;width:100%;text-align:start;padding:.6rem .75rem;border-radius:var(--radius-sm);color:var(--text);text-decoration:none;background:none;border:none;font:inherit;cursor:pointer}
.PFX-dropdown__menu a:hover,.PFX-dropdown__menu button:hover{background:var(--primary-50);color:var(--primary-800)}
.PFX-popover__panel{position:absolute;z-index:20;top:calc(100% + 8px);inset-inline-start:0;width:280px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-md);box-shadow:var(--shadow-lg);padding:1rem}
.PFX-popover__panel h4{margin:0 0 .25rem}

/* ---------- Navbar ---------- */
.PFX-navbar{display:flex;gap:.25rem;flex-wrap:wrap;padding:.375rem;background:var(--surface-muted);border-radius:var(--radius-md)}
.PFX-navbar a{padding:.6rem 1rem;border-radius:var(--radius-sm);color:var(--text);text-decoration:none;font-weight:500}
.PFX-navbar a:hover{background:var(--surface)}
.PFX-navbar a[aria-current]{background:var(--surface);color:var(--primary-700);box-shadow:var(--shadow-sm)}

/* ---------- Pagination ---------- */
.PFX-pagination ul{display:flex;gap:.375rem;list-style:none;margin:0;padding:0}
.PFX-pagination a{display:grid;place-items:center;min-width:40px;height:40px;padding:0 .5rem;border-radius:var(--radius-md);color:var(--text);text-decoration:none;border:1px solid var(--border)}
.PFX-pagination a:hover{border-color:var(--primary-500)}
.PFX-pagination a[aria-current]{background:var(--color-primary);color:var(--color-on-primary);border-color:transparent}

/* ---------- Progress ---------- */
.PFX-progress{height:8px;background:var(--neutral-200);border-radius:var(--radius-full);overflow:hidden}
.PFX-progress>span{display:block;height:100%;background:var(--color-primary);border-radius:inherit}
.PFX-progress--secondary>span{background:var(--color-secondary)}
.PFX-steps{display:flex;gap:.5rem;list-style:none;padding:0;margin:0;counter-reset:s}
.PFX-steps li{flex:1;counter-increment:s;font-size:var(--text-sm);color:var(--text-muted);border-top:4px solid var(--neutral-200);padding-top:.5rem}
.PFX-steps li::before{content:"Step " counter(s);display:block;font-weight:600}
.PFX-steps .is-done{border-color:var(--color-primary)}.PFX-steps [aria-current]{border-color:var(--color-secondary);color:var(--text)}

/* ---------- Separator ---------- */
.PFX-separator{border:none;border-top:1px solid var(--border);margin:1.5rem 0}
.PFX-separator--text{display:flex;align-items:center;gap:1rem;color:var(--text-muted);font-size:var(--text-sm);border:none}
.PFX-separator--text::before,.PFX-separator--text::after{content:"";flex:1;border-top:1px solid var(--border)}

/* ---------- Tabs ---------- */
.PFX-tabs [role=tablist]{display:flex;gap:.25rem;border-bottom:1px solid var(--border);overflow-x:auto}
.PFX-tabs [role=tab]{background:none;border:none;border-bottom:3px solid transparent;padding:.75rem 1rem;font:500 var(--text-base) var(--font-body);color:var(--text-muted);cursor:pointer;margin-bottom:-1px}
.PFX-tabs [role=tab][aria-selected=true]{color:var(--primary-700);border-color:var(--color-primary);font-weight:600}
.PFX-tabs [role=tab]:focus-visible{outline:3px solid var(--focus-ring)}
.PFX-tabs [role=tabpanel]{padding:1rem 0;color:var(--text-muted)}
.PFX-tabs--pills [role=tablist]{border:none}.PFX-tabs--pills [role=tab]{border:none;border-radius:var(--radius-full)}.PFX-tabs--pills [role=tab][aria-selected=true]{background:var(--primary-100)}

/* ---------- Timeline ---------- */
.PFX-timeline{list-style:none;margin:0;padding:0;border-inline-start:2px solid var(--primary-200)}
.PFX-timeline li{position:relative;padding:0 0 1.5rem 1.5rem;padding-inline-start:1.5rem;padding-inline-end:0}
.PFX-timeline li::before{content:"";position:absolute;inset-inline-start:-7px;top:.35rem;width:12px;height:12px;border-radius:50%;background:var(--color-primary);box-shadow:0 0 0 4px var(--primary-100)}
.PFX-timeline time{font-size:var(--text-sm);color:var(--text-muted)}
.PFX-timeline h4{margin:.125rem 0 .25rem}

/* ---------- Toast ---------- */
.PFX-toast-region{position:fixed;z-index:100;bottom:1.5rem;inset-inline-end:1.5rem;display:flex;flex-direction:column;gap:.5rem}
.PFX-toast{display:flex;gap:.75rem;align-items:flex-start;min-width:280px;max-width:380px;padding:1rem;background:var(--neutral-900);color:#fff;border-radius:var(--radius-md);box-shadow:var(--shadow-lg);animation:PFX-up .2s ease}
.PFX-toast--success{border-inline-start:4px solid var(--success-500)}
@keyframes PFX-up{from{transform:translateY(12px);opacity:0}}

/* ---------- Tooltip ---------- */
.PFX-tooltip{position:relative;display:inline-flex}
.PFX-tooltip [role=tooltip]{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:var(--neutral-900);color:#fff;font-size:var(--text-xs);padding:.4rem .6rem;border-radius:var(--radius-sm);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}
.PFX-tooltip:hover [role=tooltip],.PFX-tooltip:focus-within [role=tooltip]{opacity:1}

/* ---------- Forms ---------- */
/* fields: label on top, the control, then error and hint below (modern order, whatever the markup order) */
.PFX-field{display:flex;flex-direction:column;gap:.375rem;max-width:360px}
.PFX-field>*{order:1}.PFX-field>.PFX-label{order:0}.PFX-field>.PFX-error-msg{order:2}.PFX-field>.PFX-hint{order:3}.PFX-field>.PFX-count{order:4}
.PFX-label{display:flex;align-items:baseline;gap:.25rem;font:500 var(--text-sm)/1.4 var(--font-body);color:var(--text)}
.PFX-label .PFX-optional{font-weight:400;color:var(--text-muted)}
.PFX-label .req{color:var(--error-600)}
.PFX-hint{font-size:.8125rem;line-height:1.4;color:var(--text-muted)}
.PFX-error-msg{display:flex;align-items:flex-start;gap:.35rem;font-size:.8125rem;line-height:1.4;color:var(--error-700);font-weight:500}
.PFX-error-msg::before{content:"";flex:none;width:14px;height:14px;margin-top:.1rem;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpath d='M12 8v4M12 16h.01'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpath d='M12 8v4M12 16h.01'/%3E%3C/svg%3E") center/contain no-repeat}
.PFX-count{align-self:flex-end;font-size:var(--text-xs);color:var(--text-muted);font-variant-numeric:tabular-nums}
.PFX-input,.PFX-select,.PFX-textarea{box-sizing:border-box;width:100%;font:400 var(--text-sm)/1.4 var(--font-body);color:var(--text);background:var(--surface);border:var(--border-width) solid var(--control-border);border-radius:var(--control-radius);padding:var(--control-py) var(--control-px);min-height:var(--control-height);box-shadow:var(--control-shadow);transition:border-color .15s,box-shadow .15s,background .15s}
.PFX-input::placeholder,.PFX-textarea::placeholder{color:var(--neutral-400);opacity:1}
.PFX-select{appearance:none;-webkit-appearance:none;padding-inline-end:2.5rem;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23737373' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right .75rem center;background-size:16px;cursor:pointer}
[dir=rtl] .PFX-select{background-position:left .75rem center}
.PFX-select[multiple]{background-image:none;padding-inline-end:var(--control-px)}
.PFX-input:hover,.PFX-select:hover,.PFX-textarea:hover{border-color:var(--control-border-hover)}
.PFX-input:focus,.PFX-select:focus,.PFX-textarea:focus{outline:none;border-color:var(--color-primary);box-shadow:0 0 0 3px var(--control-ring),var(--control-shadow)}
.PFX-input[aria-invalid=true],.PFX-textarea[aria-invalid=true],.PFX-select[aria-invalid=true]{border-color:var(--error-500)}
.PFX-input[aria-invalid=true]:focus,.PFX-textarea[aria-invalid=true]:focus{border-color:var(--error-600);box-shadow:0 0 0 3px var(--control-ring-error)}
.PFX-input[readonly]{background:var(--surface-muted);box-shadow:none}
.PFX-input:disabled,.PFX-select:disabled,.PFX-textarea:disabled{background:var(--surface-muted);border-color:var(--control-border);color:var(--text-muted);box-shadow:none;cursor:not-allowed}
.PFX-textarea{min-height:84px;resize:vertical}
.PFX-input-group{box-sizing:border-box;display:flex;align-items:center;width:100%;min-height:var(--control-height);background:var(--surface);border:var(--border-width) solid var(--control-border);border-radius:var(--control-radius);box-shadow:var(--control-shadow);transition:border-color .15s,box-shadow .15s}
.PFX-input-group:hover{border-color:var(--control-border-hover)}
.PFX-input-group:focus-within{border-color:var(--color-primary);box-shadow:0 0 0 3px var(--control-ring),var(--control-shadow)}
.PFX-input-group:has([aria-invalid=true]){border-color:var(--error-500)}
.PFX-input-group:has(:disabled){background:var(--surface-muted);box-shadow:none}
.PFX-input-group>.PFX-input{flex:1;min-width:0;min-height:calc(var(--control-height) - 2 * var(--border-width));border:0;border-radius:0;background:transparent;box-shadow:none;padding-inline:.5rem}
.PFX-input-group>.PFX-input:first-child{padding-inline-start:var(--control-px)}.PFX-input-group>.PFX-input:last-child{padding-inline-end:var(--control-px)}
.PFX-input-group>.PFX-input:focus,.PFX-input-group>.PFX-input.is-focus{box-shadow:none;border:0}
.PFX-input-group.is-focus{border-color:var(--color-primary);box-shadow:0 0 0 3px var(--control-ring),var(--control-shadow)}
.PFX-input-group .PFX-addon{display:inline-flex;align-items:center;padding-inline:var(--control-px) 0;color:var(--text-muted);font:400 var(--text-sm) var(--font-body);white-space:nowrap}
.PFX-input-group .PFX-addon--end{padding-inline:0 var(--control-px)}
.PFX-input-group>svg.lucide,.PFX-input-group>.PFX-input-lead{flex:none;width:16px;height:16px;margin-inline-start:var(--control-px);color:var(--text-muted)}
.PFX-input-btn{display:inline-grid;place-items:center;flex:none;width:28px;height:28px;margin-inline-end:3px;padding:0;border:0;border-radius:calc(var(--control-radius) - 2px);background:none;color:var(--text-muted);cursor:pointer}
.PFX-input-btn:hover{background:var(--surface-muted);color:var(--text)}.PFX-input-btn:focus-visible{outline:2px solid var(--focus-ring);outline-offset:0}
.PFX-input-btn svg.lucide{width:16px;height:16px}
.PFX-kbd{flex:none;margin-inline-end:.5rem;padding:.05rem .4rem;border:1px solid var(--border);border-bottom-width:2px;border-radius:5px;font:500 var(--text-xs) var(--font-mono);color:var(--text-muted)}
.PFX-check{display:flex;gap:.55rem;align-items:flex-start;cursor:pointer;font-size:var(--text-sm);line-height:1.45}
.PFX-check input{appearance:none;-webkit-appearance:none;display:grid;place-content:center;width:18px;height:18px;margin:.05rem 0 0;flex:none;background:var(--surface);border:1.5px solid var(--control-border);border-radius:5px;cursor:pointer;transition:background .12s,border-color .12s}
.PFX-check input[type=radio]{border-radius:50%}
.PFX-check input:hover{border-color:var(--neutral-600)}
.PFX-check input:checked,.PFX-check input:indeterminate{background:var(--color-primary);border-color:var(--color-primary)}
.PFX-check input[type=checkbox]:checked::after{content:"";width:12px;height:12px;background:var(--color-on-primary);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E") center/contain no-repeat}
.PFX-check input[type=checkbox]:indeterminate::after{content:"";width:9px;height:2px;border-radius:1px;background:var(--color-on-primary)}
.PFX-check input[type=radio]:checked{background:var(--surface);border-width:5px}
.PFX-check input:disabled{opacity:.45;cursor:not-allowed}
.PFX-check:has(input:disabled){color:var(--text-muted);cursor:not-allowed}
.PFX-check input:focus-visible{outline:2px solid var(--focus-ring);outline-offset:2px}
/* switch: iOS shape. Off = outlined track (a thin line); on = filled track. Colour: --switch-on */
.PFX-toggle{--switch-on:var(--success-500);display:inline-flex;gap:.6rem;align-items:center;cursor:pointer;font-size:var(--text-sm)}
.PFX-toggle input{appearance:none;-webkit-appearance:none;position:relative;flex:none;width:40px;height:24px;margin:0;border-radius:999px;background:transparent;box-shadow:inset 0 0 0 1.5px var(--control-border);cursor:pointer;transition:background .25s,box-shadow .25s}
.PFX-toggle input::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:18px;height:18px;border-radius:50%;background:var(--surface);box-shadow:0 2px 4px rgb(0 0 0/.18),0 0 0 .5px rgb(0 0 0/.08),inset 0 0 0 1.5px var(--control-border);transition:transform .25s cubic-bezier(.3,.7,.4,1),box-shadow .25s}
.PFX-toggle input:checked{background:var(--switch-on);box-shadow:none}
.PFX-toggle input:checked::after{transform:translateX(16px);background:#fff;box-shadow:0 2px 4px rgb(0 0 0/.18),0 0 0 .5px rgb(0 0 0/.04)}
[dir=rtl] .PFX-toggle input:checked::after{transform:translateX(-16px)}
.PFX-toggle input:active::after{width:22px}
.PFX-toggle input:disabled{opacity:.45;cursor:not-allowed}
.PFX-toggle input:focus-visible{outline:2px solid var(--focus-ring);outline-offset:2px}
.PFX-toggle--brand{--switch-on:var(--color-primary)}
@media (prefers-reduced-motion:reduce){.PFX-toggle input,.PFX-toggle input::after{transition:none}}
/* date picker: compact field + popover with presets and calendar */
.PFX-datepicker{position:relative;display:inline-block;max-width:100%}
.PFX-dp-trigger{box-sizing:border-box;display:inline-flex;align-items:center;gap:.5rem;min-width:240px;max-width:100%;min-height:var(--control-height);padding:0 var(--control-px);border:var(--border-width) solid var(--control-border);border-radius:var(--control-radius);background:var(--surface);font:400 var(--text-sm)/1.4 var(--font-body);color:var(--text);text-align:start;cursor:pointer;transition:border-color .15s,box-shadow .15s}
.PFX-dp-trigger svg{width:16px;height:16px;flex:none;color:var(--text-muted)}
.PFX-dp-value{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.PFX-dp-value small{color:var(--text-muted);font-size:inherit}
.PFX-dp-trigger:hover{border-color:var(--neutral-600)}
.PFX-dp-trigger:focus-visible,.PFX-dp-trigger[aria-expanded=true]{outline:none;border-color:var(--color-primary);box-shadow:0 0 0 3px var(--focus-ring)}
.PFX-dp-trigger[aria-invalid=true]{border-color:var(--error-600)}
.PFX-dp-trigger:disabled{background:var(--neutral-100);color:var(--neutral-500);cursor:not-allowed}
.PFX-dp-pop{position:absolute;z-index:60;width:max-content;max-width:calc(100vw - 16px);top:calc(100% + 6px);inset-inline-start:0;display:flex;background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);overflow:hidden}
.PFX-dp-pop.is-end{inset-inline-start:auto;inset-inline-end:0}
.PFX-dp-presets{display:flex;flex-direction:column;gap:2px;min-width:136px;padding:.5rem;border-inline-end:1px solid var(--border);background:var(--surface-muted)}
.PFX-dp-preset{padding:.4rem .6rem;border:0;border-radius:var(--radius-sm);background:none;font:400 var(--text-sm) var(--font-body);color:var(--text);text-align:start;white-space:nowrap;cursor:pointer}
.PFX-dp-preset:hover{background:var(--surface)}
.PFX-dp-preset[aria-pressed=true]{background:var(--surface);color:var(--primary-700);font-weight:600;box-shadow:inset 0 0 0 1px var(--border)}
.PFX-dp-main{display:grid;gap:.4rem;padding:.6rem .7rem .55rem}
.PFX-dp-quick{display:flex;gap:.35rem}
.PFX-dp-chip{height:26px;padding:0 .6rem;border:1px solid var(--border);border-radius:999px;background:var(--surface);font:500 var(--text-xs) var(--font-body);color:var(--text);cursor:pointer}
.PFX-dp-chip:hover{background:var(--surface-muted)}.PFX-dp-chip[aria-pressed=true]{background:var(--primary-50);border-color:var(--primary-300);color:var(--primary-800)}
.PFX-dp-head{display:flex;align-items:center;justify-content:space-between;font:600 var(--text-sm) var(--font-body)}
.PFX-dp-nav{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:var(--radius-sm);background:none;color:var(--text);cursor:pointer}
.PFX-dp-nav:hover{background:var(--surface-muted)}.PFX-dp-nav svg{width:16px;height:16px}
[dir=rtl] .PFX-dp-nav svg{transform:scaleX(-1)}
.PFX-dp-grid{display:grid;grid-template-columns:repeat(7,32px);row-gap:2px}
.PFX-dp-dow{display:grid;place-items:center;height:22px;font:500 var(--text-xs) var(--font-body);color:var(--text-muted)}
.PFX-dp-day{width:32px;height:30px;border:0;border-radius:var(--radius-sm);background:none;font:500 var(--text-xs) var(--font-body);color:var(--text);font-variant-numeric:tabular-nums;cursor:pointer}
.PFX-dp-day:hover{background:var(--surface-muted)}
.PFX-dp-day.is-out{color:var(--text-muted);opacity:.55}
.PFX-dp-day.is-today{color:var(--primary-700);font-weight:700}
.PFX-dp-day.is-in{background:var(--primary-50);border-radius:0}
.PFX-dp-day.is-sel{background:var(--color-primary);color:var(--color-on-primary)}
.PFX-dp-day:focus-visible,.PFX-dp-preset:focus-visible,.PFX-dp-chip:focus-visible,.PFX-dp-nav:focus-visible{outline:2px solid var(--focus-ring);outline-offset:1px}
.PFX-dp-foot{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding-top:.5rem;border-top:1px solid var(--border);font-size:var(--text-xs);color:var(--text-muted)}
.PFX-dp-foot>div{display:flex;gap:.35rem}
@media (max-width:540px){.PFX-dp-pop{flex-direction:column}.PFX-dp-presets{flex-direction:row;flex-wrap:wrap;border-inline-end:0;border-bottom:1px solid var(--border)}}
.PFX-range{width:100%;max-width:420px;accent-color:var(--color-primary)}
.PFX-otp{display:flex;gap:.5rem;direction:ltr}
.PFX-otp input{box-sizing:border-box;width:40px;height:44px;text-align:center;font:600 var(--text-lg) var(--font-mono);color:var(--text);background:var(--surface);border:var(--border-width) solid var(--control-border);border-radius:var(--control-radius)}
.PFX-otp input:focus{outline:none;border-color:var(--color-primary);box-shadow:0 0 0 3px var(--focus-ring)}
.PFX-upload{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:2rem;border:2px dashed var(--neutral-300);border-radius:var(--radius-lg);text-align:center;color:var(--text-muted);cursor:pointer;max-width:520px;position:relative}
.PFX-upload:hover,.PFX-upload:focus-within{border-color:var(--color-primary);background:var(--primary-50)}
.PFX-upload input{position:absolute;inset:0;opacity:0;cursor:pointer}
.PFX-upload strong{color:var(--primary-700)}
fieldset.PFX-fieldset{border:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.75rem}
fieldset.PFX-fieldset legend{font:600 var(--text-base) var(--font-body);margin-bottom:.5rem;padding:0}

/* ---------- App bar ---------- */
.PFX-appbar{display:flex;align-items:center;gap:1rem;height:64px;padding:0 1rem;background:var(--surface);border-bottom:1px solid var(--border)}
.PFX-appbar__title{font:700 var(--text-lg) var(--font-heading);color:var(--text);display:flex;align-items:center;gap:.6rem}
.PFX-appbar__title i{width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,var(--color-primary),var(--color-secondary))}
.PFX-appbar__search{flex:1;max-width:420px}
.PFX-appbar__actions{margin-inline-start:auto;display:flex;align-items:center;gap:.5rem}

/* ---------- Side navigation ---------- */
.PFX-sidenav{width:248px;padding:.75rem;background:var(--surface-muted);border-inline-end:1px solid var(--border);display:flex;flex-direction:column;gap:2px}
.PFX-sidenav h6{margin:1rem .75rem .35rem;font:600 var(--text-xs) var(--font-body);text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted)}
.PFX-sidenav a{display:flex;align-items:center;gap:.75rem;padding:.6rem .75rem;border-radius:var(--radius-md);color:var(--text);text-decoration:none;font-weight:500}
.PFX-sidenav a:hover{background:var(--neutral-100)}
.PFX-sidenav a[aria-current]{background:var(--primary-100);color:var(--primary-800)}
.PFX-sidenav a:focus-visible{outline:3px solid var(--focus-ring)}
.PFX-sidenav .count{margin-inline-start:auto;font-size:var(--text-xs);background:var(--neutral-200);border-radius:var(--radius-full);padding:.1rem .5rem}
.PFX-sidenav--collapsed{width:64px}.PFX-sidenav--collapsed span,.PFX-sidenav--collapsed h6,.PFX-sidenav--collapsed .count{display:none}

/* ---------- Data table ---------- */
.PFX-sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.PFX-dt-dark{padding:var(--space-4);border-radius:var(--radius-lg);background:var(--surface);color:var(--text)}
.PFX-dt-cells{display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(var(--space-24) * 2.9),1fr));gap:var(--space-4);width:100%}
.PFX-dt-cells figure{margin:0;display:grid;gap:var(--space-2);align-content:start}
.PFX-dt-cells figcaption{display:grid;gap:2px;font-size:var(--text-xs);color:var(--text-muted)}
.PFX-dt-cells figcaption code{font:var(--weight-semibold) var(--text-sm) var(--font-mono);color:var(--text)}
.PFX-dt-cells .PFX-dt__scroll{max-height:none}
.PFX-dt-host{display:block;width:100%;min-width:0}
.PFX-table-wrap{border:1px solid var(--border);border-radius:var(--radius-lg);overflow:auto;background:var(--surface)}
.PFX-table{width:100%;border-collapse:collapse;font-size:var(--text-sm)}
.PFX-table th button{all:unset;cursor:pointer;display:inline-flex;gap:.35rem;align-items:center}
.PFX-table th button:focus-visible{outline:3px solid var(--focus-ring)}
.PFX-table .num{text-align:end;font-variant-numeric:tabular-nums}
.PFX-table-foot{display:flex;justify-content:space-between;align-items:center;gap:var(--space-3);padding:var(--space-3) var(--space-4);font-size:var(--text-sm);color:var(--text-muted)}

/* ---------- Empty state ---------- */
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

/* ---------- Forced states (docs previews) ---------- */
.PFX-btn.is-hover{--_bg:color-mix(in srgb,var(--color-primary) 82%,#000)}
.PFX-btn--outline.is-hover,.PFX-btn--ghost.is-hover{--_bg:var(--primary-50)}
.PFX-btn.is-focus,.PFX-input.is-focus,.PFX-select.is-focus{outline:3px solid var(--focus-ring);outline-offset:2px}
.PFX-input.is-hover,.PFX-select.is-hover{border-color:var(--control-border-hover)}
.PFX-input.is-focus,.PFX-select.is-focus{outline:none;border-color:var(--color-primary);box-shadow:0 0 0 3px var(--control-ring),var(--control-shadow)}
.PFX-input-icon{position:relative}
.PFX-input-icon>svg.lucide{position:absolute;inset-inline-start:.65rem;top:50%;transform:translateY(-50%);color:var(--text-muted);pointer-events:none;width:16px;height:16px}
.PFX-input-icon .PFX-input{padding-inline-start:2.1rem}

/* ---------- Tag (removable badge) ---------- */
.PFX-badge .PFX-tag-remove{all:unset;cursor:pointer;display:inline-grid;place-items:center;border-radius:50%;width:16px;height:16px;margin-inline-start:.1rem}
.PFX-badge .PFX-tag-remove:hover{background:rgb(0 0 0/.08)}.PFX-badge .PFX-tag-remove:focus-visible{outline:2px solid var(--focus-ring)}
.PFX-badge .PFX-tag-remove svg.lucide{width:12px;height:12px}
.PFX-badge svg.lucide{width:14px;height:14px}

/* ---------- Avatar status ---------- */
.PFX-avatar-wrap{position:relative;display:inline-flex}
.PFX-avatar-status{position:absolute;bottom:0;inset-inline-end:0;width:12px;height:12px;border-radius:50%;border:2px solid var(--surface);background:var(--neutral-400)}
.PFX-avatar-status--online{background:var(--success-500)}.PFX-avatar-status--away{background:var(--warning-500)}.PFX-avatar-status--busy{background:var(--error-500)}

/* ---------- Spinner ---------- */
.PFX-spinner{width:24px;height:24px;border:3px solid var(--primary-100);border-top-color:var(--color-primary);border-radius:50%;animation:PFX-spin .8s linear infinite}

/* ---------- Segmented meter ---------- */
.PFX-meter{display:grid;gap:.4rem;max-width:420px}
.PFX-meter__track{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}
.PFX-meter__seg{height:8px;border-radius:var(--radius-full);background:var(--neutral-200)}
.PFX-meter__seg.is-on{background:var(--_tone,var(--color-primary))}
.PFX-meter--success{--_tone:var(--success-600)}.PFX-meter--warning{--_tone:var(--warning-500)}.PFX-meter--error{--_tone:var(--error-600)}.PFX-meter--secondary{--_tone:var(--color-secondary)}
.PFX-meter__label{display:flex;justify-content:space-between;font-size:var(--text-sm);color:var(--text-muted)}

/* ---------- Skeleton ---------- */
.PFX-skeleton{display:block;background:var(--neutral-200);border-radius:var(--radius-sm);height:12px}
.PFX-skeleton--animated{background:linear-gradient(90deg,var(--neutral-200) 25%,var(--neutral-100) 50%,var(--neutral-200) 75%);background-size:200% 100%;animation:PFX-shimmer 1.4s ease infinite}
.PFX-skeleton--circle{border-radius:50%}
@keyframes PFX-shimmer{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.PFX-skeleton--animated,.PFX-spinner,.PFX-btn.is-loading::before{animation:none}}

/* ---------- Static previews (docs) ---------- */
.PFX-modal--static{position:relative;display:block;margin:0;border:1px solid var(--border)}
.PFX-toast--inline{animation:none}
.PFX-toast--error{border-inline-start:4px solid var(--error-500)}.PFX-toast--info{border-inline-start:4px solid var(--info-500)}
.PFX-toast .PFX-toast__action{margin-inline-start:auto;background:none;border:none;color:var(--primary-300);font-weight:600;cursor:pointer}
.PFX-tooltip--bottom [role=tooltip]{bottom:auto;top:calc(100% + 8px)}
.PFX-tooltip--static [role=tooltip]{opacity:1}

/* ---------- AI / Copilot ---------- */
.PFX-chat{display:flex;flex-direction:column;gap:1rem;max-width:640px;padding:1rem;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--surface)}
.PFX-chat__msg{display:flex;gap:.75rem;align-items:flex-start}
.PFX-chat__msg--user{flex-direction:row-reverse}
.PFX-chat__bubble{padding:.75rem 1rem;border-radius:var(--radius-lg);background:var(--surface-muted);max-width:80%;color:var(--text)}
.PFX-chat__msg--user .PFX-chat__bubble{background:var(--primary-100);color:var(--primary-900)}
.PFX-chat__meta{display:flex;gap:.5rem;align-items:center;margin-top:.5rem;font-size:var(--text-xs);color:var(--text-muted)}
.PFX-chat__ai{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--primary-100);color:var(--primary-700);flex:none}
.PFX-chat__suggestions{display:flex;flex-wrap:wrap;gap:.5rem}
.PFX-chip{display:inline-flex;align-items:center;gap:.35rem;padding:.4rem .8rem;border:1px solid var(--border);border-radius:var(--radius-full);background:var(--surface);color:var(--text);font:500 var(--text-sm) var(--font-body);cursor:pointer}
.PFX-chip:hover{border-color:var(--primary-400);background:var(--primary-50)}
.PFX-chat__composer{display:flex;gap:.5rem;align-items:flex-end;border:1.5px solid var(--control-border);border-radius:var(--radius-lg);padding:.5rem}
.PFX-chat__composer textarea{flex:1;border:none;resize:none;font:inherit;color:var(--text);background:transparent;min-height:44px;padding:.5rem}
.PFX-chat__composer textarea:focus{outline:none}
.PFX-chat__composer:focus-within{border-color:var(--color-primary);box-shadow:0 0 0 3px var(--focus-ring)}

/* ---------- Simple bar chart ---------- */
.PFX-chart{display:grid;gap:.6rem;max-width:520px}
.PFX-chart__row{display:grid;grid-template-columns:90px 1fr 48px;gap:.75rem;align-items:center;font-size:var(--text-sm)}
.PFX-chart__bar{height:12px;border-radius:var(--radius-full);background:var(--_c,var(--color-primary))}
.PFX-chart__val{text-align:end;font-variant-numeric:tabular-nums;color:var(--text-muted)}
.PFX-legend{display:flex;gap:1rem;flex-wrap:wrap;font-size:var(--text-sm);color:var(--text-muted)}
.PFX-legend span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:.4rem;background:var(--_c)}

/* ---------- Table extras ---------- */
.PFX-table--striped tbody tr:nth-child(even){background:var(--surface-muted)}

/* ---------- Stats ---------- */
.PFX-stat{padding:1.25rem;border-radius:var(--radius-lg);background:var(--surface);border:1px solid var(--border)}
.PFX-stat .v{font:700 var(--text-3xl) var(--font-heading);color:var(--primary-800)}.PFX-stat .l{color:var(--text-muted);font-size:var(--text-sm)}

/* chips: light, tinted background; filter (toggle), choice and input (removable) chips */
.PFX-chip-group{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.PFX-chip{box-sizing:border-box;display:inline-flex;align-items:center;gap:.375rem;height:28px;padding:0 .75rem;border:1px solid transparent;border-radius:999px;background:var(--neutral-100);color:var(--neutral-800);font:500 var(--text-sm)/1 var(--font-body);white-space:nowrap;text-decoration:none;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.PFX-chip svg.lucide{width:14px;height:14px;flex:none}
.PFX-chip:hover,.PFX-chip.is-hover{background:var(--neutral-200)}
.PFX-chip:active,.PFX-chip.is-active{background:var(--neutral-300)}
.PFX-chip:focus-visible,.PFX-chip.is-focus{outline:2px solid var(--focus-ring);outline-offset:2px}
.PFX-chip[aria-pressed=true],.PFX-chip.is-selected{background:var(--primary-50);border-color:var(--primary-200);color:var(--primary-800)}
.PFX-chip[aria-pressed=true]:hover,.PFX-chip.is-selected:hover,.PFX-chip.is-selected.is-hover{background:var(--primary-100)}
.PFX-chip:disabled,.PFX-chip[aria-disabled=true]{background:var(--neutral-50);border-color:transparent;color:var(--neutral-400);cursor:not-allowed}
.PFX-chip--primary{background:var(--primary-50);color:var(--primary-800)}.PFX-chip--primary:hover,.PFX-chip--primary.is-hover{background:var(--primary-100)}
.PFX-chip--success{background:var(--success-50);color:var(--success-800)}.PFX-chip--success:hover,.PFX-chip--success.is-hover{background:var(--success-100)}
.PFX-chip--warning{background:var(--warning-50);color:var(--warning-800)}.PFX-chip--warning:hover,.PFX-chip--warning.is-hover{background:var(--warning-100)}
.PFX-chip--error{background:var(--error-50);color:var(--error-800)}.PFX-chip--error:hover,.PFX-chip--error.is-hover{background:var(--error-100)}
.PFX-chip--info{background:var(--info-50);color:var(--info-800)}.PFX-chip--info:hover,.PFX-chip--info.is-hover{background:var(--info-100)}
.PFX-chip--sm{height:24px;padding:0 .6rem;font-size:var(--text-xs);gap:.3rem}.PFX-chip--sm svg.lucide{width:12px;height:12px}
.PFX-chip--lg{height:32px;padding:0 .9rem;gap:.45rem}.PFX-chip--lg svg.lucide{width:16px;height:16px}
.PFX-chip--input{cursor:default;padding-inline-end:.3rem}
.PFX-chip__count{padding:0 .35rem;border-radius:999px;background:rgb(0 0 0/.06);font-size:var(--text-xs);font-variant-numeric:tabular-nums}
.PFX-chip__remove{display:inline-grid;place-items:center;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}
.PFX-chip__remove:hover{background:rgb(0 0 0/.08)}.PFX-chip__remove:focus-visible{outline:2px solid var(--focus-ring);outline-offset:1px}
.PFX-chip__remove:disabled{cursor:not-allowed;opacity:.6}
.PFX-chip__remove svg.lucide{width:12px;height:12px}
[data-theme=dark] .PFX-chip__count{background:rgb(255 255 255/.1)}[data-theme=dark] .PFX-chip__remove:hover{background:rgb(255 255 255/.12)}
@media (prefers-reduced-motion:reduce){.PFX-chip{transition:none}}

/* custom select (listbox): no system dropdown. Single, multi, search, groups, icons, descriptions */
.PFX-cselect{position:relative;display:block;width:100%}
.PFX-cselect *,.PFX-cselect *::before,.PFX-dropdown__menu,.PFX-dropdown__menu *{box-sizing:border-box}
.PFX-cselect__trigger{box-sizing:border-box;display:flex;align-items:center;gap:.5rem;width:100%;min-height:var(--control-height);padding:0 .6rem 0 var(--control-px);border:var(--border-width) solid var(--control-border);border-radius:var(--control-radius);background:var(--surface);box-shadow:var(--control-shadow);font:400 var(--text-sm)/1.4 var(--font-body);color:var(--text);text-align:start;cursor:pointer;transition:border-color .15s,box-shadow .15s}
.PFX-cselect__trigger:hover{border-color:var(--control-border-hover)}
.PFX-cselect__trigger:focus-visible,.PFX-cselect__trigger[aria-expanded=true],.PFX-cselect__trigger.is-focus{outline:none;border-color:var(--color-primary);box-shadow:0 0 0 3px var(--control-ring),var(--control-shadow)}
.PFX-cselect__trigger[aria-invalid=true]{border-color:var(--error-500)}
.PFX-cselect__trigger:disabled{background:var(--surface-muted);color:var(--text-muted);box-shadow:none;cursor:not-allowed}
.PFX-cselect__value{flex:1;min-width:0;display:flex;align-items:center;gap:.4rem;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.PFX-cselect__value.is-placeholder{color:var(--neutral-400)}
.PFX-cselect__more{flex:none;padding:0 .4rem;border-radius:999px;background:var(--surface-muted);font-size:var(--text-xs);color:var(--text-muted)}
.PFX-cselect__trigger>svg.lucide{flex:none;width:16px;height:16px;color:var(--text-muted);transition:transform .15s}
.PFX-cselect__trigger[aria-expanded=true]>svg.lucide:last-child{transform:rotate(180deg)}
.PFX-cselect__pop{position:absolute;z-index:60;top:calc(100% + 6px);inset-inline:0;min-width:220px;padding:.3rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg)}
.PFX-cselect__pop[hidden]{display:none}.PFX-cselect__pop.is-up{top:auto;bottom:calc(100% + 6px)}
.PFX-cselect__search{display:flex;align-items:center;gap:.45rem;margin:0 0 .3rem;padding:0 .55rem;height:34px;border-bottom:1px solid var(--border);color:var(--text-muted)}
.PFX-cselect__search svg.lucide{width:15px;height:15px;flex:none}
.PFX-cselect__search input{flex:1;min-width:0;border:0;background:none;outline:0;font:400 var(--text-sm) var(--font-body);color:var(--text)}
.PFX-cselect__list{max-height:264px;overflow:auto;margin:0!important;padding:0!important;list-style:none!important;outline:none}
.PFX-cselect__list>li,.PFX-dropdown__menu>li{margin:0!important;padding-inline-start:0;line-height:1.4;font-family:var(--font-body)}
.PFX-dropdown__menu{margin:0!important;padding:.3rem!important;list-style:none!important}
.PFX-cselect__group{padding:.5rem .6rem .25rem!important;font:600 var(--text-xs) var(--font-body);color:var(--text-muted)}
.PFX-cselect__opt{display:flex;align-items:center;gap:.55rem;min-height:34px;padding:.35rem .6rem!important;border-radius:var(--radius-sm);font-size:var(--text-sm);color:var(--text);cursor:pointer}
.PFX-cselect__opt[hidden]{display:none}
.PFX-cselect__opt.is-active{background:var(--surface-muted)}
.PFX-cselect__opt[aria-selected=true]{font-weight:500}
.PFX-cselect__opt[aria-disabled=true]{color:var(--text-muted);cursor:not-allowed;opacity:.6}
.PFX-cselect__opt>svg.lucide{width:16px;height:16px;flex:none;color:var(--text-muted)}
.PFX-cselect__label{flex:1;min-width:0;display:grid;gap:1px}.PFX-cselect__label>span,.PFX-cselect__value>span,.PFX-dropdown__menu a,.PFX-dropdown__menu button{font-size:var(--text-sm)!important;line-height:1.35!important;margin:0!important}.PFX-cselect__label small{font-size:var(--text-xs);font-weight:400;color:var(--text-muted)}
.PFX-cselect__tick{width:16px;height:16px;flex:none;color:var(--color-primary);visibility:hidden}
.PFX-cselect__opt[aria-selected=true] .PFX-cselect__tick{visibility:visible}
.PFX-cselect__box{display:grid;place-content:center;width:16px;height:16px;flex:none;border:1.5px solid var(--control-border);border-radius:4px;background:var(--surface)}
.PFX-cselect__opt[aria-selected=true] .PFX-cselect__box{background:var(--color-primary);border-color:var(--color-primary)}
.PFX-cselect__box svg{width:11px;height:11px;color:var(--color-on-primary);visibility:hidden}.PFX-cselect__opt[aria-selected=true] .PFX-cselect__box svg{visibility:visible}
.PFX-cselect__dot{width:8px;height:8px;border-radius:50%;flex:none}
.PFX-cselect__empty{padding:.75rem .6rem;font-size:var(--text-sm);color:var(--text-muted)}
.PFX-cselect__foot{display:flex;justify-content:space-between;align-items:center;margin-top:.3rem;padding:.4rem .35rem 0;border-top:1px solid var(--border);font-size:var(--text-xs);color:var(--text-muted)}
.PFX-cselect__foot button{border:0;background:none;padding:.25rem .4rem;border-radius:var(--radius-sm);font:600 var(--text-xs) var(--font-body);color:var(--primary-700);cursor:pointer}
.PFX-cselect__foot button:hover{background:var(--surface-muted)}
/* action menu (dropdown): modern items, icons, shortcuts, separators, danger */
.PFX-dropdown__menu{min-width:220px;padding:.3rem;border-radius:var(--radius-lg);border-color:var(--border)}
.PFX-dropdown__menu li{list-style:none}
.PFX-dropdown__menu a,.PFX-dropdown__menu button{display:flex;align-items:center;gap:.55rem;min-height:34px;padding:.35rem .6rem;border-radius:var(--radius-sm);font:400 var(--text-sm) var(--font-body)}
.PFX-dropdown__menu a:hover,.PFX-dropdown__menu button:hover,.PFX-dropdown__menu a:focus-visible,.PFX-dropdown__menu button:focus-visible{background:var(--surface-muted);color:var(--text);outline:none}
.PFX-dropdown__menu svg.lucide{width:16px;height:16px;color:var(--text-muted)}
.PFX-dropdown__menu kbd{margin-inline-start:auto;font:500 var(--text-xs) var(--font-mono);color:var(--text-muted)}
.PFX-dropdown__menu .is-danger,.PFX-dropdown__menu .is-danger svg.lucide{color:var(--error-600)}
.PFX-dropdown__menu .is-danger:hover{background:var(--error-50);color:var(--error-700)}
.PFX-dropdown__sep{height:1px;margin:.3rem .25rem;background:var(--border)}
.PFX-dropdown__label{padding:.4rem .6rem .2rem!important;font:600 var(--text-xs) var(--font-body);color:var(--text-muted)}
@media (prefers-reduced-motion:reduce){.PFX-cselect__trigger,.PFX-cselect__trigger>svg.lucide{transition:none}}

/* ---------- Data table dynamic ---------- */
/* Simple table (PFX-table) and dynamic data table (PFX-dt). Only tokens: see the table tokens in tokens.css. */
.PFX-table th{position:sticky;top:0;white-space:nowrap;text-align:start;background:var(--table-header-bg);color:var(--table-header-color);font-size:var(--text-xs);font-weight:var(--weight-semibold);text-transform:uppercase;letter-spacing:var(--tracking-wide);padding:var(--space-3) var(--space-4);border-bottom:var(--border-width) solid var(--border)}
.PFX-table td{color:var(--text);padding:var(--space-3) var(--space-4);border-bottom:var(--border-width) solid var(--border);vertical-align:middle}
.PFX-table tbody tr:hover{background:var(--table-row-hover)}
.PFX-table tr[aria-selected=true]{background:var(--table-row-selected)}
.PFX-table--compact td,.PFX-table--compact th{padding:var(--space-2) var(--space-3)}
.PFX-table--lines td+td,.PFX-table--lines th+th{border-inline-start:var(--border-width) solid var(--border)}
.PFX-table .is-muted{color:var(--text-muted)}
.PFX-table .num,.PFX-table .is-num{text-align:end;font-variant-numeric:tabular-nums}

.PFX-dt,.PFX-table-wrap{--color-primary:var(--table-accent);--color-on-primary:var(--neutral-50);--focus-ring:color-mix(in srgb,var(--table-accent) 40%,transparent);--control-ring:color-mix(in srgb,var(--table-accent) 14%,transparent)}
.PFX-dt{display:flex;flex-direction:column;gap:var(--space-4);font:var(--weight-regular) var(--text-sm)/1.4 var(--font-body);color:var(--text);min-width:0}
.PFX-dt *,.PFX-dt *::before,.PFX-dt *::after{box-sizing:border-box}
.PFX-dt-i{width:calc(var(--icon-size) * .75);height:calc(var(--icon-size) * .75);flex:none}
.PFX-dt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.PFX-dt__bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--space-3)}
.PFX-dt__title{display:flex;align-items:center;gap:var(--space-2);margin:0;font:var(--weight-semibold) var(--text-lg)/1.3 var(--font-heading);color:var(--text)}
.PFX-dt__title-i{width:var(--icon-size);height:var(--icon-size);color:var(--text-muted)}
.PFX-dt__count{display:inline-grid;place-items:center;min-width:calc(var(--space-6) - var(--space-1));height:calc(var(--space-6) - var(--space-1));padding:0 var(--space-2);border-radius:var(--radius-full);background:var(--surface-muted);font:var(--weight-semibold) var(--text-xs) var(--font-body);color:var(--text-muted);font-variant-numeric:tabular-nums}
.PFX-dt__tools{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-2)}
.PFX-dt-search{position:relative;display:flex;align-items:center;gap:var(--space-2);height:var(--table-control-height);min-width:calc(var(--space-24) * 2.6);padding:0 var(--space-3);border:var(--border-width) solid var(--control-border);border-radius:var(--radius-full);background:var(--surface);color:var(--text-muted);box-shadow:var(--control-shadow)}
.PFX-dt-search:focus-within{border-color:var(--color-primary);box-shadow:0 0 0 3px var(--control-ring)}
.PFX-dt-search input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;color:var(--text)}
.PFX-dt-search input::placeholder{color:var(--text-muted)}
.PFX-dt-search input::-webkit-search-cancel-button{cursor:pointer}
.PFX-dt-chip{height:var(--table-control-height);padding:0 var(--space-3);cursor:pointer;font-variant-numeric:tabular-nums}
.PFX-dt-chip .PFX-dt-i{width:calc(var(--icon-size) * .7);height:calc(var(--icon-size) * .7)}
.PFX-dt-chip__n{display:inline-grid;place-items:center;min-width:calc(var(--space-5) - 2px);height:calc(var(--space-5) - 2px);padding:0 var(--space-1);margin-inline-start:var(--space-1);border-radius:var(--radius-full);background:var(--surface);font-size:var(--text-xs);font-weight:var(--weight-semibold)}
.PFX-dt .PFX-dt-chip[aria-pressed=true]{background:var(--table-accent);border-color:var(--table-accent);color:var(--neutral-50)}
.PFX-dt .PFX-dt-chip[aria-pressed=true] .PFX-dt-chip__n{background:color-mix(in srgb,var(--neutral-50) 18%,transparent)}
.PFX-dt .PFX-dt-chip--warning .PFX-dt-i{color:var(--warning-600)}
.PFX-dt .PFX-dt-chip--warning[aria-pressed=true]{background:var(--warning-50);border-color:var(--warning-300);color:var(--warning-800)}
.PFX-dt .PFX-dt-chip--warning[aria-pressed=true] .PFX-dt-chip__n{background:var(--surface)}
.PFX-dt-chip:focus-visible,.PFX-dt-textbtn:focus-visible,.PFX-dt-info:focus-visible,.PFX-dt-icobtn:focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}
.PFX-dt .PFX-btn--sm{min-height:var(--table-control-height);height:var(--table-control-height);padding:0 var(--space-4);border-radius:var(--radius-full);gap:var(--space-2)}
.PFX-dt .PFX-btn--outline{--_fg:var(--text);--_bd:var(--control-border)}
.PFX-dt .PFX-btn--outline:hover{--_bd:var(--control-border-hover);background:var(--surface-muted)}
.PFX-dt .PFX-btn--ghost{--_fg:var(--text)}
.PFX-dt .PFX-btn .PFX-dt-i{width:calc(var(--icon-size) * .8);height:calc(var(--icon-size) * .8)}

.PFX-dt__scroll{position:relative;overflow:auto;max-height:var(--table-max-height);border:var(--border-width) solid var(--border);border-radius:var(--radius-lg);background:var(--surface);overscroll-behavior-x:contain}
.PFX-dt__scroll:focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}
.PFX-dt__grid{min-width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0}
.PFX-dt-th,.PFX-dt-td{padding:var(--table-cell-py) var(--table-cell-px);border-bottom:var(--border-width) solid var(--border);border-inline-end:var(--border-width) solid var(--border);background:var(--surface);text-align:start;vertical-align:middle;overflow:hidden}
.PFX-dt-th:last-child,.PFX-dt-td:last-child{border-inline-end:0}
.PFX-dt-th{position:sticky;top:0;z-index:var(--z-sticky);background:var(--table-header-bg);font:var(--weight-semibold) var(--text-xs)/1.2 var(--font-body);text-transform:uppercase;letter-spacing:var(--tracking-wide);color:var(--table-header-color);white-space:nowrap}
.PFX-dt-th__in{display:flex;align-items:center;justify-content:space-between;gap:var(--space-2);min-height:calc(var(--space-6) - var(--space-1))}
.PFX-dt-th.is-end .PFX-dt-th__in{flex-direction:row-reverse}
.PFX-dt-sort{all:unset;display:inline-flex;align-items:center;gap:var(--space-1);cursor:pointer;min-width:0;overflow:hidden;text-overflow:ellipsis}
.PFX-dt-sort:hover,.PFX-dt-sort.is-sorted{color:var(--text)}
.PFX-dt-arrow{width:calc(var(--icon-size) * .7);height:calc(var(--icon-size) * .7);opacity:0;transition:opacity .15s}
.PFX-dt-sort.is-sorted .PFX-dt-arrow{opacity:1}
.PFX-dt-th:hover .PFX-dt-arrow,.PFX-dt-th:focus .PFX-dt-arrow,.PFX-dt-sort:focus-visible .PFX-dt-arrow{opacity:1}
.PFX-dt-th:hover .PFX-dt-sort:not(.is-sorted) .PFX-dt-arrow{opacity:.55}
.PFX-dt-hl{overflow:hidden;text-overflow:ellipsis}
.PFX-dt-pin{display:grid;place-items:center;width:calc(var(--space-5) + var(--space-1));height:calc(var(--space-5) + var(--space-1));padding:0;border:0;border-radius:var(--radius-sm);background:none;color:var(--table-header-color);cursor:pointer;opacity:0;flex:none}
.PFX-dt-pin .PFX-dt-i{width:calc(var(--icon-size) * .7);height:calc(var(--icon-size) * .7)}
.PFX-dt-th:hover .PFX-dt-pin,.PFX-dt-th:focus-within .PFX-dt-pin,.PFX-dt-th:focus .PFX-dt-pin,.PFX-dt-pin[aria-pressed=true]{opacity:1}
.PFX-dt-pin:hover{background:var(--neutral-200);color:var(--text)}
.PFX-dt-pin[aria-pressed=false]{color:var(--text-muted)}
.PFX-dt-pin[aria-pressed=true]{color:var(--text)}
.PFX-dt-th.is-pinned,.PFX-dt-td.is-pinned{position:sticky;z-index:1}
.PFX-dt-th.is-pinned{z-index:calc(var(--z-sticky) + 1)}
.PFX-dt.is-scrolled-x .is-pin-edge{box-shadow:var(--table-pin-shadow)}
[dir=rtl] .PFX-dt.is-scrolled-x .is-pin-edge,.PFX-dt[dir=rtl].is-scrolled-x .is-pin-edge{box-shadow:-8px 0 8px -6px rgb(16 24 40/.16)}
.PFX-dt.is-scrolled-y .PFX-dt-th{box-shadow:0 var(--border-width) 0 var(--border)}
.PFX-dt.is-scrolled-y.is-scrolled-x .PFX-dt-th.is-pin-edge{box-shadow:var(--table-pin-shadow)}
.PFX-dt-td.is-end,.PFX-dt-th.is-end{text-align:end}
.PFX-dt-td.is-center,.PFX-dt-th.is-center{text-align:center}

/* rows and states */
.PFX-dt-td:focus,.PFX-dt-th:focus{outline:none}
.PFX-dt-td:focus-visible,.PFX-dt-th:focus-visible{box-shadow:inset 0 0 0 2px var(--color-primary)}
.PFX-dt tbody tr:hover>.PFX-dt-td{background:var(--table-row-hover)}
.PFX-dt tbody tr:focus-within>.PFX-dt-td{background:var(--table-row-hover)}
.PFX-dt tbody tr.is-selected>.PFX-dt-td{background:var(--table-row-selected)}
.PFX-dt tbody tr.is-warning>.PFX-dt-td{background:var(--table-row-warning)}
.PFX-dt tbody tr.is-warning>.PFX-dt-td:first-child{box-shadow:inset 3px 0 0 var(--table-row-warning-edge)}
[dir=rtl] .PFX-dt tbody tr.is-warning>.PFX-dt-td:first-child{box-shadow:inset -3px 0 0 var(--table-row-warning-edge)}
.PFX-dt tbody tr.is-disabled>.PFX-dt-td{color:var(--text-muted)}
.PFX-dt tbody tr.is-disabled .PFX-dt-code,.PFX-dt tbody tr.is-disabled .PFX-dt-text,.PFX-dt tbody tr.is-disabled .PFX-dt-num{color:var(--text-muted)}
.PFX-dt-td.is-editing{box-shadow:inset 0 0 0 2px var(--color-primary)}

.PFX-table th[aria-sort] button::after{content:"";width:calc(var(--icon-size) * .7);height:calc(var(--icon-size) * .7);background:currentColor;-webkit-mask:var(--_arrow) center/contain no-repeat;mask:var(--_arrow) center/contain no-repeat}
.PFX-table th[aria-sort=ascending] button::after{--_arrow:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12 7-7 7 7'/%3E%3Cpath d='M12 19V5'/%3E%3C/svg%3E")}
.PFX-table th[aria-sort=descending] button::after{--_arrow:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 5v14'/%3E%3Cpath d='m19 12-7 7-7-7'/%3E%3C/svg%3E")}
.PFX-table th button:hover{color:var(--text)}
.PFX-table .is-sel{width:var(--space-12);padding-inline:var(--space-4) 0}
.PFX-table .PFX-check input{margin:0}
.PFX-table-foot .PFX-pagination ul{gap:var(--space-1)}
.PFX-table-foot .PFX-pagination a{min-width:calc(var(--control-height) - var(--space-1));height:calc(var(--control-height) - var(--space-1));font-size:var(--text-sm)}
.PFX-table-foot .PFX-pagination a:hover{border-color:var(--control-border-hover)}
.PFX-table-foot .PFX-pagination svg{width:calc(var(--icon-size) * .8);height:calc(var(--icon-size) * .8)}

/* checkbox column: the system checkbox */
.PFX-dt-th.is-sel,.PFX-dt-td.is-sel{padding-inline:0;text-align:center}
.PFX-dt-check{display:inline-flex;justify-content:center;align-items:center;vertical-align:middle}
.PFX-dt-check input{margin:0}

/* cell types */
.PFX-dt-text{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.PFX-dt-text.is-muted{color:var(--text-muted)}
.PFX-dt-code{white-space:nowrap;font-variant-numeric:tabular-nums;letter-spacing:.01em;font-weight:var(--weight-medium)}
.PFX-dt-num{white-space:nowrap;font-variant-numeric:tabular-nums}
.PFX-dt-cur{margin-inline-end:var(--space-1);font-size:var(--text-xs);color:var(--text-muted)}
.PFX-dt-empty{color:var(--text-muted)}
.PFX-dt-pill{display:inline-flex;align-items:center;gap:var(--space-1);height:calc(var(--table-control-height) - var(--space-1));padding:0 var(--space-3);border-radius:var(--radius-full);background:var(--surface-muted);border:var(--border-width) solid var(--border);font:var(--weight-semibold) var(--text-xs) var(--font-body);color:var(--text-muted);white-space:nowrap}
.PFX-dt-pill .PFX-dt-i{width:calc(var(--icon-size) * .6);height:calc(var(--icon-size) * .6)}
.PFX-dt-2l{display:grid;gap:1px;line-height:1.3}
.PFX-dt-2l .PFX-dt-code{color:var(--text)}
.PFX-dt-2l__sub{font-size:var(--text-xs);color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.PFX-dt-select{display:inline-flex;align-items:center;justify-content:space-between;gap:var(--space-2);max-width:100%;height:var(--table-control-height);padding-block:0;padding-inline:var(--space-3) var(--space-2);border:var(--border-width) solid var(--control-border);background:var(--surface);color:var(--text);font:var(--weight-regular) var(--text-sm) var(--font-body);cursor:pointer;text-align:start}
.PFX-dt-select--compact{width:100%;border-radius:var(--radius-full)}
.PFX-dt-select--pill{width:100%;border-radius:var(--radius-full)}
.PFX-dt-select__v{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.PFX-dt-select__chev{color:var(--text-muted)}
.PFX-dt-select:hover:not(:disabled){border-color:var(--control-border-hover)}
.PFX-dt-select[aria-expanded=true]{border-color:var(--color-primary);box-shadow:0 0 0 3px var(--control-ring)}
.PFX-dt-select:disabled{background:var(--surface-muted);color:var(--text-muted);border-color:var(--border);cursor:not-allowed}
.PFX-dt-edit{display:flex;align-items:center;gap:var(--space-1);min-height:var(--table-control-height);padding:0 var(--space-2);margin:0 calc(var(--space-2) * -1);border-radius:var(--radius-sm);cursor:text}
.PFX-dt-edit.is-num{justify-content:flex-end;font-variant-numeric:tabular-nums}
.PFX-dt-edit:hover{background:var(--surface-muted)}
tr.is-disabled .PFX-dt-edit{cursor:not-allowed}
.PFX-dt-edit.is-missing{color:var(--warning-800);font-weight:var(--weight-medium)}
.PFX-dt-miss-i{color:var(--warning-600)}
.PFX-dt-field{width:100%;height:var(--table-control-height);padding:0 var(--space-2);border:var(--border-width) solid var(--color-primary);border-radius:var(--radius-sm);background:var(--surface);color:var(--text);font:inherit;outline:0;box-shadow:0 0 0 3px var(--control-ring)}
.PFX-dt-td.is-end .PFX-dt-field{text-align:end}
.PFX-dt-actions{display:inline-flex;gap:var(--space-1)}
.PFX-dt-icobtn{display:grid;place-items:center;width:var(--table-control-height);height:var(--table-control-height);padding:0;border:0;border-radius:var(--radius-md);background:none;color:var(--text-muted);cursor:pointer}
.PFX-dt-icobtn:hover:not(:disabled){background:var(--surface-muted);color:var(--text)}
.PFX-dt-icobtn:disabled{opacity:.45;cursor:not-allowed}

/* select menu */
.PFX-dt-menu{position:fixed;z-index:var(--z-popover);max-height:calc(var(--space-24) * 2.75);overflow:auto;margin:0;padding:var(--space-1);list-style:none;background:var(--surface);border:var(--border-width) solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);outline:none;font:var(--weight-regular) var(--text-sm) var(--font-body);color:var(--text)}
.PFX-dt-menu li{display:flex;align-items:center;gap:var(--space-2);min-height:calc(var(--table-control-height) + var(--space-1));padding:var(--space-1) var(--space-2);border-radius:var(--radius-sm);cursor:pointer;white-space:nowrap}
.PFX-dt-menu li.is-active{background:var(--surface-muted)}
.PFX-dt-menu__tick{visibility:hidden;color:var(--text)}
.PFX-dt-menu li[aria-selected=true]{font-weight:var(--weight-medium)}
.PFX-dt-menu li[aria-selected=true] .PFX-dt-menu__tick{visibility:visible}

/* loading, empty, no results */
.PFX-dt-skel{display:inline-block;height:calc(var(--space-3) - 2px);border-radius:var(--radius-sm);background:linear-gradient(90deg,var(--neutral-200) 25%,var(--neutral-100) 50%,var(--neutral-200) 75%);background-size:200% 100%;animation:PFX-shimmer 1.4s ease infinite;vertical-align:middle}
tr.is-skeleton>.PFX-dt-td{height:calc(var(--table-control-height) + var(--table-cell-py) * 2)}
.PFX-dt-statecell{padding:0;border-bottom:0}
.PFX-dt-state{position:sticky;inset-inline-start:0;display:grid;justify-items:center;gap:var(--space-2);width:min(100%,calc(var(--space-24) * 7));padding:var(--space-12) var(--space-6);text-align:center;color:var(--text-muted)}
.PFX-dt-state b{font:var(--weight-semibold) var(--text-base) var(--font-heading);color:var(--text)}
.PFX-dt-state__ic{display:grid;place-items:center;width:var(--space-12);height:var(--space-12);border-radius:var(--radius-full);background:var(--surface-muted);color:var(--text-muted)}
.PFX-dt-state__ic .PFX-dt-i{width:var(--icon-size);height:var(--icon-size)}
.PFX-dt-state .PFX-btn{margin-top:var(--space-2)}

/* footer */
.PFX-dt__foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--space-3);font-size:var(--text-sm)}
.PFX-dt__foot-r{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-3)}
.PFX-dt__pp{margin-inline-end:calc(var(--space-1) * -1)}
.PFX-dt-ppsel{width:auto;min-width:calc(var(--space-16) + var(--space-1))}
.PFX-dt-pager ul{gap:var(--space-1)}
.PFX-dt-pager button{display:grid;place-items:center;min-width:var(--table-control-height);height:var(--table-control-height);padding:0 var(--space-3);border:var(--border-width) solid var(--border);border-radius:var(--radius-md);background:var(--surface);color:var(--text);font:var(--weight-medium) var(--text-sm) var(--font-body);font-variant-numeric:tabular-nums;cursor:pointer}
.PFX-dt-pager button:hover:not(:disabled){border-color:var(--control-border-hover);background:var(--surface-muted)}
.PFX-dt-pager button[aria-current]{background:var(--table-accent);border-color:var(--table-accent);color:var(--neutral-50)}
.PFX-dt-pager button:disabled{color:var(--text-muted);opacity:.5;cursor:not-allowed}
.PFX-dt-pager button:focus-visible{outline:2px solid var(--table-accent);outline-offset:2px}
.PFX-dt-pager .PFX-dt-i{width:calc(var(--icon-size) * .8);height:calc(var(--icon-size) * .8)}
.PFX-dt-gap{display:grid;place-items:center;min-width:var(--space-6);color:var(--text-muted)}
.PFX-dt__foot-l{display:flex;align-items:center;gap:var(--space-2)}
.PFX-dt__muted{color:var(--text-muted);font-variant-numeric:tabular-nums}
.PFX-dt-textbtn{padding:var(--space-1) var(--space-2);margin-inline-start:calc(var(--space-2) * -1);border:0;border-radius:var(--radius-sm);background:none;font:var(--weight-semibold) var(--text-sm) var(--font-body);color:var(--text);cursor:pointer}
.PFX-dt-textbtn:hover{background:var(--surface-muted)}
.PFX-dt-tip{position:relative;display:inline-flex}
.PFX-dt-info{display:grid;place-items:center;padding:0;border:0;border-radius:var(--radius-full);background:none;color:var(--text-muted);cursor:help}
.PFX-dt-info:hover{color:var(--text)}
.PFX-dt-info .PFX-dt-i{width:calc(var(--icon-size) * .85);height:calc(var(--icon-size) * .85)}
.PFX-dt-tip [role=tooltip]{position:absolute;bottom:calc(100% + var(--space-2));inset-inline-start:calc(var(--space-2) * -1);z-index:var(--z-popover);width:max-content;max-width:calc(var(--space-24) * 3.2);padding:var(--space-2) var(--space-3);border-radius:var(--radius-md);background:var(--neutral-900);color:var(--neutral-50);font-size:var(--text-xs);line-height:1.45;box-shadow:var(--shadow-md);opacity:0;visibility:hidden;transition:opacity .15s}
.PFX-dt-tip:hover [role=tooltip],.PFX-dt-tip:focus-within [role=tooltip]{opacity:1;visibility:visible}

/* density */
.PFX-dt--compact{--table-cell-py:var(--space-1);--table-cell-px:var(--space-3);--table-control-height:calc(var(--control-height) - var(--space-3))}
.PFX-dt--compact .PFX-dt-text{-webkit-line-clamp:1}
@media (prefers-reduced-motion:reduce){.PFX-dt-skel{animation:none}.PFX-dt-tip [role=tooltip]{transition:none}}
"""


def _c(slug, name, group, summary, anatomy, demos, usage_do, usage_dont, a11y, classes):
    return dict(slug=slug, name=name, group=group, summary=summary, anatomy=anatomy,
                demos=demos, do=usage_do, dont=usage_dont, a11y=a11y, classes=classes)


def _dp(id_, label, mode, preset="", hint=""):
    h = f'<span class="PFX-hint" id="{id_}-h">{hint}</span>' if hint else ""
    return (f'<div class="PFX-field"><span class="PFX-label" id="{id_}-l">{label}</span>{h}'
            f'<div class="PFX-datepicker" data-datepicker data-mode="{mode}" data-preset="{preset}">'
            f'<button type="button" class="PFX-dp-trigger" aria-haspopup="dialog" aria-expanded="false" aria-labelledby="{id_}-l {id_}-v">'
            f'<i data-lucide="calendar" class="PFX-icon" aria-hidden="true"></i><span class="PFX-dp-value" id="{id_}-v">{"Last 7 days" if mode == "range" else "Pick a date"}</span>'
            f'<i data-lucide="chevron-down" class="PFX-icon" aria-hidden="true"></i></button></div></div>')


DP_SINGLE = _dp("dps", "Due date", "single", hint="Today, yesterday or any day")
DP_RANGE = _dp("dpr", "Date range", "range", "last7")
DP_RANGE_PLAIN = _dp("dpn", "Stay", "range", "last7").replace('data-preset="last7"', 'data-preset="last7" data-presets="false"')


def _ic(n):
    return f'<i data-lucide="{n}" class="PFX-icon" aria-hidden="true"></i>'


def cselect(id_, label, options, placeholder="Select", selected=(), multi=False, search=False, groups=None, hint="", error="", disabled=False, width=""):
    """Custom select markup. options: list of str or dict(label, value, icon, dot, desc, disabled). groups: [(name, options)]."""
    def opt(o):
        o = {"label": o} if isinstance(o, str) else o
        v = o.get("value", o["label"])
        lead = (f'<span class="PFX-cselect__dot" style="background:{o["dot"]}"></span>' if o.get("dot")
                else _ic(o["icon"]) if o.get("icon") else "")
        mark = ('<span class="PFX-cselect__box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>' if multi else "")
        tick = "" if multi else '<svg class="PFX-cselect__tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
        desc = f'<small>{o["desc"]}</small>' if o.get("desc") else ""
        return (f'<li role="option" class="PFX-cselect__opt" data-value="{v}" aria-selected="{"true" if v in selected else "false"}"'
                f'{" aria-disabled=\"true\"" if o.get("disabled") else ""}>{mark}{lead}<span class="PFX-cselect__label"><span>{o["label"]}</span>{desc}</span>{tick}</li>')
    body = "".join(f'<li class="PFX-cselect__group" role="presentation">{g}</li>' + "".join(opt(o) for o in os_) for g, os_ in groups) if groups else "".join(opt(o) for o in options)
    srch = f'<div class="PFX-cselect__search">{_ic("search")}<input type="text" placeholder="Search" aria-label="Search {label.lower()}" autocomplete="off"></div>' if search else ""
    h = f'<span class="PFX-hint" id="{id_}-h">{hint}</span>' if hint else ""
    e = f'<span class="PFX-error-msg" id="{id_}-e">{error}</span>' if error else ""
    desc = " ".join(x for x in [hint and f"{id_}-h", error and f"{id_}-e"] if x)
    return (f'<div class="PFX-field"{f" style=\"width:{width}\"" if width else ""}><span class="PFX-label" id="{id_}-l">{label}</span>'
            f'<div class="PFX-cselect" data-select{" data-multiple" if multi else ""} data-placeholder="{placeholder}">'
            f'<button type="button" class="PFX-cselect__trigger" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="{id_}-l {id_}-v"'
            f'{f" aria-describedby=\"{desc}\"" if desc else ""}{" aria-invalid=\"true\"" if error else ""}{" disabled" if disabled else ""}>'
            f'<span class="PFX-cselect__value is-placeholder" id="{id_}-v">{placeholder}</span>{_ic("chevrons-up-down")}</button>'
            f'<div class="PFX-cselect__pop" hidden>{srch}<ul class="PFX-cselect__list" role="listbox" aria-labelledby="{id_}-l"{" aria-multiselectable=\"true\"" if multi else ""} tabindex="-1">{body}</ul></div>'
            f'</div>{e}{h}</div>')


CITIES = ["Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain"]
COUNTRIES = ["Bahrain", "Egypt", "France", "Germany", "India", "Jordan", "Kuwait", "Oman", "Pakistan", "Qatar", "Saudi Arabia", "United Arab Emirates", "United Kingdom", "United States"]
_W = '<div style="display:grid;gap:1.1rem;width:100%;max-width:340px">{}</div>'
SEL_DEMOS = [
    ("Single select", _W.format(cselect("cs1", "City", CITIES, "Choose a city", selected=("Dubai",), hint="Where the service takes place"))),
    ("With search and groups", _W.format(cselect("cs2", "Country", [], "Choose a country", search=True,
        groups=[("Gulf", ["Bahrain", "Kuwait", "Oman", "Qatar", "Saudi Arabia", "United Arab Emirates"]), ("Other", ["Egypt", "France", "Germany", "India", "Jordan", "Pakistan", "United Kingdom", "United States"])]))),
    ("Multi-select", _W.format(cselect("cs3", "Services", ["Cleaning & Hygiene", "Facility Maintenance", "IT Support", "Landscaping", "Pest Control", "Security Services"],
        "Choose services", selected=("Cleaning & Hygiene", "IT Support"), multi=True, search=True))),
    ("Icons, colours and descriptions", _W.format(
        cselect("cs4", "Status", [dict(label="Open", dot="var(--info-500)", desc="Waiting for an agent"), dict(label="In progress", dot="var(--warning-500)", desc="An agent is working on it"),
                                  dict(label="Resolved", dot="var(--success-500)", desc="Closed with an answer"), dict(label="Cancelled", dot="var(--neutral-400)", desc="Closed without an answer", disabled=True)], "Set status", selected=("In progress",))
        + cselect("cs5", "Channel", [dict(label="Email", icon="mail"), dict(label="Phone", icon="phone"), dict(label="Chat", icon="message-circle"), dict(label="WhatsApp", icon="message-square")], "Choose a channel", selected=("Phone",)))),
    ("States", _W.format(cselect("cs6", "Priority", ["Low", "Medium", "High"], "Choose a priority", error="Choose a priority")
        + cselect("cs7", "Team", ["Sales", "Support"], "Support", disabled=True))),
]
DROPDOWN_DEMO = ('<details class="PFX-dropdown"><summary class="PFX-btn PFX-btn--outline">Actions ' + _ic("chevron-down") + '</summary>'
                 '<ul class="PFX-dropdown__menu" role="menu"><li class="PFX-dropdown__label" role="presentation">Request</li>'
                 '<li><button type="button" role="menuitem">' + _ic("pencil") + 'Edit<kbd>E</kbd></button></li>'
                 '<li><button type="button" role="menuitem">' + _ic("copy") + 'Duplicate<kbd>⌘D</kbd></button></li>'
                 '<li><button type="button" role="menuitem">' + _ic("share-2") + 'Share</button></li>'
                 '<li class="PFX-dropdown__sep" role="separator"></li>'
                 '<li><button type="button" role="menuitem" class="is-danger">' + _ic("trash-2") + 'Delete</button></li></ul></details>')

def _dt(cfg, label=""):
    """Dynamic data table placeholder: interactions.init() mounts createDataTable() on it with the sample preset."""
    import json as _j
    a = _j.dumps(cfg, separators=(",", ":")).replace("'", "&#39;")
    return f'<div class="PFX-dt-host sb-unstyled" data-datatable=\'{a}\'{f" aria-label=\"{label}\"" if label else ""}></div>'


SIMPLE_TABLE = ('<div class="PFX-table-wrap"><table class="PFX-table PFX-table--lines"><caption class="PFX-sr-only">Priority legend</caption>'
                '<thead><tr><th scope="col">Priority</th><th scope="col">Description</th><th scope="col">Supply plan</th><th scope="col" class="num">Parts</th></tr></thead><tbody>'
                + "".join(f'<tr><td><span class="PFX-badge PFX-badge--neutral">{n}</span></td><td>{d}</td><td class="is-muted">{w}</td><td class="num">{m}</td></tr>'
                          for n, d, w, m in [(0, "Critical path", "Plan A applies", 9), (1, "Mission support", "Plan B applies", 11),
                                             (2, "Long lead", "Plan B applies", 0), (3, "Supplied by a partner", "Not planned", 2),
                                             (4, "Retired, no future need", "Not planned", 2)])
                + '</tbody></table></div>')
SIMPLE_TABLE_SORT = ('<div class="PFX-table-wrap"><table class="PFX-table"><thead><tr><th scope="col" class="is-sel"><label class="PFX-check"><input type="checkbox" aria-label="Select all launches"></label></th><th scope="col" aria-sort="ascending"><button>Launch</button></th><th scope="col"><button>Vehicle</button></th><th scope="col">Status</th><th scope="col" class="num"><button>Payload (kg)</button></th></tr></thead><tbody>'
                     '<tr aria-selected="true"><td class="is-sel"><label class="PFX-check"><input type="checkbox" checked aria-label="Select LCH-0418"></label></td><td>LCH-0418</td><td>Orbit Lifter II</td><td><span class="PFX-badge PFX-badge--neutral">Scheduled</span></td><td class="num">4,250</td></tr>'
                     '<tr><td class="is-sel"><label class="PFX-check"><input type="checkbox" aria-label="Select LCH-0419"></label></td><td>LCH-0419</td><td>Lunar Shuttle</td><td><span class="PFX-badge PFX-badge--neutral">On hold</span></td><td class="num">1,980</td></tr>'
                     '<tr><td class="is-sel"><label class="PFX-check"><input type="checkbox" aria-label="Select LCH-0420"></label></td><td>LCH-0420</td><td>Deep Probe Booster</td><td><span class="PFX-badge PFX-badge--neutral">Scrubbed</span></td><td class="num">640</td></tr></tbody></table>'
                     '<div class="PFX-table-foot"><span>1 of 3 selected</span><nav class="PFX-pagination PFX-table-pager" aria-label="Pages of launches"><ul><li><a href="#" aria-label="Previous page"><svg class="PFX-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></a></li><li><a href="#" aria-current="page">1</a></li><li><a href="#">2</a></li><li><a href="#">3</a></li><li><a href="#" aria-label="Next page"><svg class="PFX-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a></li></ul></nav></div></div>')
CELL_TYPES = ['text', 'code', 'number', 'currency', 'empty', 'select-compact', 'select-pill', 'status-pill', 'two-line', 'input', 'action']
CELL_USE = ['Wraps to 2 lines max', 'Tabular figures, no wrap', 'End-aligned, separators, set decimals', '2 decimals, optional currency', 'Muted em dash', 'Short codes (priority 0–4)',
            'Longer choices (supply plan)', 'Read-only state', 'Code, then name', 'Inline edit: Enter, Esc', 'Icon buttons']
DT_DEMOS = [
    ("Simple table", SIMPLE_TABLE),
    ("Simple table with sorting and selection", SIMPLE_TABLE_SORT),
    ("Default", _dt({"preset": "planning", "selected": ["AVN-STR-TRK-002"]}, "Mission parameters")),
    ("Pinned columns", _dt({"preset": "planning", "pinnedUntil": "part", "scrollX": 320})),
    ("Sorted", _dt({"preset": "planning", "sort": {"id": "value", "dir": "desc"}})),
    ("With search", _dt({"preset": "planning", "search": "thruster"})),
    ("Missing-data filter", _dt({"preset": "planning", "activeFilters": ["missing"]})),
    ("Not-planned rows", _dt({"preset": "planning", "sort": {"id": "priority", "dir": "desc"}})),
    ("Editing cell", _dt({"preset": "planning", "editing": "first", "remark": "Confirm thruster test slot", "pinnedUntil": "part", "scrollToEnd": True})),
    ("Compact density", _dt({"preset": "planning", "density": "compact"})),
    ("Loading", _dt({"preset": "planning", "loading": True})),
    ("Empty", _dt({"preset": "planning", "rows": "none", "height": 300})),
    ("No results", _dt({"preset": "planning", "search": "xyz-123"})),
    ("Dark theme", '<div data-theme="dark" class="PFX-dt-dark">' + _dt({"preset": "planning", "selected": ["AVN-STR-TRK-002"]}) + "</div>"),
    ("Cell types", '<div class="PFX-dt-cells">' + "".join(
        f'<figure><figcaption><code>{t}</code><span>{u}</span></figcaption>{_dt({"preset": "cell", "index": i})}</figure>' for i, (t, u) in enumerate(zip(CELL_TYPES, CELL_USE))) + "</div>"),
]


import empty_states as _ES
EMPTY_DEMOS = [
    ("All empty states", '<div class="PFX-empty-grid">' + "".join(f'<figure>{_ES.html(k)}<figcaption>{w}</figcaption></figure>' for k, *_r, w in _ES.SCENARIOS) + "</div>"),
    ("Full page: not found", _ES.html("not-found", "page")),
    ("Full page: no access", _ES.html("no-access", "page")),
    ("Compact: in a card or side panel", '<div style="display:grid;gap:12px;max-width:520px">' + _ES.html("notifications", "compact") + _ES.html("no-filter-results", "compact") + _ES.html("error", "compact") + "</div>"),
    ("Icon only", '<div class="PFX-empty-grid">' + _ES.html("first-use", visual="icon") + _ES.html("no-results", visual="icon") + "</div>"),
]


COMPONENTS = [
    # ------------------------------------------------ COMMON
    _c("accordion", "Accordion", "common",
       "Stacked headings that show or hide related content. Use it to shorten long pages such as FAQs.",
       ["Container", "Summary row (heading + icon)", "Expandable body"],
       [("Default", '<div class="PFX-accordion"><details open><summary>Who can apply for this service?</summary><div class="PFX-accordion__body">Any resident aged 18 or over with a valid national ID.</div></details><details><summary>How long does it take?</summary><div class="PFX-accordion__body">Most requests are completed within 3 working days.</div></details><details><summary>What does it cost?</summary><div class="PFX-accordion__body">The service is free of charge.</div></details></div>')],
       ["Use for content people can scan and open on demand.", "Keep summary text short and specific."],
       ["Do not hide content everyone must read.", "Do not nest accordions."],
       ["Built on native details/summary, so it works with keyboard and screen readers.", "Enter or Space toggles each item."],
       ["PFX-accordion", "PFX-accordion__body"]),
    _c("aspect-ratio", "Aspect Ratio", "common",
       "Keeps media in a fixed shape at every screen size.",
       ["Ratio wrapper", "Media (img, video, iframe)"],
       [("16:9, 4:3, 1:1", '<div style="display:grid;grid-template-columns:2fr 1.5fr 1fr;gap:1rem;align-items:start"><div class="PFX-ratio PFX-ratio--16x9"></div><div class="PFX-ratio PFX-ratio--4x3"></div><div class="PFX-ratio PFX-ratio--1x1"></div></div>')],
       ["Use for images, video and maps.", "Pick one ratio per content type."],
       ["Do not stretch images to fit."],
       ["Give every image a meaningful alt text, or alt=\"\" if decorative."],
       ["PFX-ratio", "PFX-ratio--16x9", "PFX-ratio--4x3", "PFX-ratio--1x1"]),
    _c("avatar", "Avatar", "common",
       "Shows a person or entity with a photo or initials.",
       ["Container", "Image or initials"],
       [("Sizes and group", '<div style="display:flex;gap:1.5rem;align-items:center"><span class="PFX-avatar PFX-avatar--sm">AK</span><span class="PFX-avatar">MS</span><span class="PFX-avatar PFX-avatar--lg">RH</span><span class="PFX-avatar PFX-avatar--square">NV</span><div class="PFX-avatar-group"><span class="PFX-avatar">A</span><span class="PFX-avatar">B</span><span class="PFX-avatar">C</span><span class="PFX-avatar">+4</span></div></div>')],
       ["Use initials when there is no photo."], ["Do not use avatars as the only label for a person."],
       ["Add the person's name as alt text or visible text nearby."],
       ["PFX-avatar", "PFX-avatar--sm", "PFX-avatar--lg", "PFX-avatar--square", "PFX-avatar-group"]),
    _c("chip", "Chip", "common",
       "Compact, light-tinted pills to filter, choose or show entered values.",
       ["Container (light tint)", "Leading icon (optional)", "Label", "Count (optional)", "Remove button (input chip)"],
       [["States, without icon", "<div class=\"PFX-chip-group\"><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"false\"><span>Default</span></button><button type=\"button\" class=\"PFX-chip is-hover\" aria-pressed=\"false\"><span>Hover</span></button><button type=\"button\" class=\"PFX-chip is-active\" aria-pressed=\"false\"><span>Pressed</span></button><button type=\"button\" class=\"PFX-chip is-focus\" aria-pressed=\"false\"><span>Focus</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"true\"><i data-lucide=\"check\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Selected</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"false\" disabled><span>Disabled</span></button></div>"], ["States, with icon", "<div class=\"PFX-chip-group\"><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Default</span></button><button type=\"button\" class=\"PFX-chip is-hover\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Hover</span></button><button type=\"button\" class=\"PFX-chip is-active\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Pressed</span></button><button type=\"button\" class=\"PFX-chip is-focus\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Focus</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"true\"><i data-lucide=\"tag\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Selected</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"false\" disabled><i data-lucide=\"tag\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Disabled</span></button></div>"], ["Tones", "<div style=\"display:grid;gap:.85rem\"><div class=\"PFX-chip-group\"><span class=\"PFX-chip\"><span>Neutral</span></span><span class=\"PFX-chip PFX-chip--primary\"><span>Primary</span></span><span class=\"PFX-chip PFX-chip--success\"><span>Success</span></span><span class=\"PFX-chip PFX-chip--warning\"><span>Warning</span></span><span class=\"PFX-chip PFX-chip--error\"><span>Error</span></span><span class=\"PFX-chip PFX-chip--info\"><span>Info</span></span></div><div class=\"PFX-chip-group\"><span class=\"PFX-chip\"><i data-lucide=\"tag\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Neutral</span></span><span class=\"PFX-chip PFX-chip--primary\"><i data-lucide=\"star\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Primary</span></span><span class=\"PFX-chip PFX-chip--success\"><i data-lucide=\"circle-check\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Success</span></span><span class=\"PFX-chip PFX-chip--warning\"><i data-lucide=\"clock\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Warning</span></span><span class=\"PFX-chip PFX-chip--error\"><i data-lucide=\"circle-x\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Error</span></span><span class=\"PFX-chip PFX-chip--info\"><i data-lucide=\"info\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Info</span></span></div></div>"], ["Sizes", "<div class=\"PFX-chip-group\"><button type=\"button\" class=\"PFX-chip PFX-chip--sm\" aria-pressed=\"false\"><i data-lucide=\"map-pin\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Small</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"false\"><i data-lucide=\"map-pin\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Medium</span></button><button type=\"button\" class=\"PFX-chip PFX-chip--lg\" aria-pressed=\"false\"><i data-lucide=\"map-pin\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Large</span></button></div>"], ["Filter chips (multi-select)", "<div class=\"PFX-chip-group\" role=\"group\" aria-label=\"Filter by channel\"><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"true\" data-chip-toggle><i data-lucide=\"check\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Email</span><span class=\"PFX-chip__count\">24</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"false\" data-chip-toggle><span>Phone</span><span class=\"PFX-chip__count\">12</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"true\" data-chip-toggle><i data-lucide=\"check\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Chat</span><span class=\"PFX-chip__count\">31</span></button><button type=\"button\" class=\"PFX-chip\" aria-pressed=\"false\" data-chip-toggle><span>WhatsApp</span><span class=\"PFX-chip__count\">8</span></button></div>"], ["Input chips (removable)", "<div style=\"display:grid;gap:.85rem\"><div class=\"PFX-chip-group\"><span class=\"PFX-chip PFX-chip--input\"><span>Dubai</span><button type=\"button\" class=\"PFX-chip__remove\" aria-label=\"Remove Dubai\" data-chip-remove><i data-lucide=\"x\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></span><span class=\"PFX-chip PFX-chip--input\"><span>Abu Dhabi</span><button type=\"button\" class=\"PFX-chip__remove\" aria-label=\"Remove Abu Dhabi\" data-chip-remove><i data-lucide=\"x\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></span><span class=\"PFX-chip PFX-chip--input\"><span>Sharjah</span><button type=\"button\" class=\"PFX-chip__remove\" aria-label=\"Remove Sharjah\" data-chip-remove><i data-lucide=\"x\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></span></div><div class=\"PFX-chip-group\"><span class=\"PFX-chip PFX-chip--input\"><i data-lucide=\"map-pin\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Dubai</span><button type=\"button\" class=\"PFX-chip__remove\" aria-label=\"Remove Dubai\" data-chip-remove><i data-lucide=\"x\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></span><span class=\"PFX-chip PFX-chip--input\"><i data-lucide=\"map-pin\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Abu Dhabi</span><button type=\"button\" class=\"PFX-chip__remove\" aria-label=\"Remove Abu Dhabi\" data-chip-remove><i data-lucide=\"x\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></span><span class=\"PFX-chip PFX-chip--input\"><i data-lucide=\"map-pin\" class=\"PFX-icon\" aria-hidden=\"true\"></i><span>Sharjah</span><button type=\"button\" class=\"PFX-chip__remove\" aria-label=\"Remove Sharjah\" data-chip-remove><i data-lucide=\"x\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></span></div></div>"]],
       ["Use filter chips for quick multi-select filters.", "Show a check icon when a chip without an icon is selected."],
       ["Don't use chips for primary actions: use buttons."],
       ["Toggle chips are buttons with aria-pressed.", "Remove buttons have aria-label=\"Remove <label>\"."],
       ["PFX-chip", "PFX-chip-group", "PFX-chip--sm", "PFX-chip--lg", "PFX-chip--input", "PFX-chip__count", "PFX-chip__remove"]),
    _c("badge", "Badge", "common",
       "Small label for status, count or category.",
       ["Container", "Optional icon", "Label"],
       [("Colours", '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><span class="PFX-badge">Primary</span><span class="PFX-badge PFX-badge--secondary">Secondary</span><span class="PFX-badge PFX-badge--success">Approved</span><span class="PFX-badge PFX-badge--warning">Pending</span><span class="PFX-badge PFX-badge--error">Rejected</span><span class="PFX-badge PFX-badge--neutral">Draft</span><span class="PFX-badge PFX-badge--solid">New</span></div>')],
       ["Use one or two words.", "Match colour to meaning."], ["Do not make badges clickable."],
       ["Never rely on colour alone. The text must carry the meaning."],
       ["PFX-badge", "PFX-badge--secondary", "PFX-badge--success", "PFX-badge--warning", "PFX-badge--error", "PFX-badge--neutral", "PFX-badge--solid"]),
    _c("banner", "Banner", "common",
       "A full-width message at the top of a page for site-wide notices.",
       ["Container", "Message", "Optional link"],
       [("Default and secondary", '<div style="display:grid;gap:.75rem"><div class="PFX-banner" role="region" aria-label="Notice">This is a new service. <a href="#">Give feedback</a></div><div class="PFX-banner PFX-banner--secondary" role="region" aria-label="Notice">Planned maintenance on Friday from 22:00. <a href="#">Details</a></div></div>')],
       ["Use for one message at a time."], ["Do not use for form errors. Use a callout."],
       ["Give the banner a landmark label so it can be found."], ["PFX-banner", "PFX-banner--secondary"]),
    _c("blockquote", "Blockquote", "common",
       "Highlights a quote with its source.",
       ["Border accent", "Quote text", "Citation"],
       [("Default", '<blockquote class="PFX-blockquote">Good services are simple to find, simple to use and simple to trust.<cite>Service standard, principle 1</cite></blockquote>')],
       ["Always show who said it."], ["Do not use for decoration."],
       ["Use the native blockquote and cite elements."], ["PFX-blockquote"]),
    _c("breadcrumbs", "Breadcrumbs", "common",
       "Shows where the page sits in the site and lets people move up a level.",
       ["Nav landmark", "Ordered list", "Links", "Current page"],
       [("Default", '<nav class="PFX-breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="#">Home</a></li><li><a href="#">Services</a></li><li><span aria-current="page">Renew licence</span></li></ol></nav>')],
       ["Place at the top of the page, under the header."], ["Do not use on the home page."],
       ["Wrap in nav with aria-label=\"Breadcrumb\". Mark the last item with aria-current=\"page\"."],
       ["PFX-breadcrumbs"]),
    _c("button", "Button", "common",
       "Starts an action, such as submitting a form or opening a dialog.",
       ["Container", "Leading icon (optional)", "Label", "Trailing icon (optional)"],
       [("Variants", '<div style="display:flex;gap:.75rem;flex-wrap:wrap"><button class="PFX-btn">Primary</button><button class="PFX-btn PFX-btn--secondary">Secondary</button><button class="PFX-btn PFX-btn--outline">Outline</button><button class="PFX-btn PFX-btn--ghost">Ghost</button><button class="PFX-btn PFX-btn--neutral">Neutral</button><button class="PFX-btn PFX-btn--danger">Delete</button></div>'),
        ("Sizes", '<div style="display:flex;gap:.75rem;align-items:center;flex-wrap:wrap"><button class="PFX-btn PFX-btn--sm">Small</button><button class="PFX-btn">Medium</button><button class="PFX-btn PFX-btn--lg">Large</button></div>'),
        ("Icons", '<div style="display:flex;gap:.75rem;flex-wrap:wrap"><button class="PFX-btn">' + ICON_PLUS + 'Add item</button><button class="PFX-btn PFX-btn--outline">Continue' + ICON_ARROW + '</button><button class="PFX-btn PFX-btn--icon" aria-label="Add">' + ICON_PLUS + '</button></div>'),
        ("States", '<div style="display:flex;gap:.75rem;flex-wrap:wrap"><button class="PFX-btn">Base</button><button class="PFX-btn is-loading" aria-busy="true">Saving</button><button class="PFX-btn" disabled>Disabled</button></div>'),
        ("Full width and group", '<div style="display:grid;gap:1rem;max-width:420px"><button class="PFX-btn PFX-btn--block">Submit application</button><div class="PFX-btn-group" role="group" aria-label="View"><button class="PFX-btn PFX-btn--outline">Day</button><button class="PFX-btn PFX-btn--outline">Week</button><button class="PFX-btn PFX-btn--outline">Month</button></div></div>')],
       ["Use one primary button per view.", "Start labels with a verb: Submit, Pay, Continue.", "Use a link instead if it only goes to another page."],
       ["Do not use more than three buttons side by side.", "Do not disable the submit button to hide errors. Show the errors."],
       ["Minimum target 44 by 44 px.", "Icon-only buttons need aria-label.", "Loading state sets aria-busy=\"true\".", "Focus ring is 3px and meets 3:1 contrast."],
       ["PFX-btn", "PFX-btn--secondary", "PFX-btn--outline", "PFX-btn--ghost", "PFX-btn--neutral", "PFX-btn--danger", "PFX-btn--sm", "PFX-btn--lg", "PFX-btn--icon", "PFX-btn--block", "is-loading", "PFX-btn-group"]),
    _c("callout", "Callout", "common",
       "A highlighted message inside the page: info, success, warning or error.",
       ["Container", "Icon", "Title", "Message"],
       [("Types", '<div style="display:grid;gap:.75rem"><div class="PFX-callout" role="note">' + ICON_INFO + '<div><strong>Before you start</strong>Have your national ID and a recent photo ready.</div></div><div class="PFX-callout PFX-callout--success" role="status">' + icon("circle-check") + '<div><strong>Application sent</strong>We will email you within 3 working days.</div></div><div class="PFX-callout PFX-callout--warning" role="note">' + icon("triangle-alert") + '<div><strong>Your licence expires soon</strong>Renew before the end of the month to avoid a fine.</div></div><div class="PFX-callout PFX-callout--error" role="alert">' + icon("circle-x") + '<div><strong>There is a problem</strong>Enter a valid email address.</div></div></div>')],
       ["Lead with the most important point."], ["Do not stack more than two callouts."],
       ["Use role=\"alert\" only for errors that appear after an action."],
       ["PFX-callout", "PFX-callout--success", "PFX-callout--warning", "PFX-callout--error"]),
    _c("card", "Card", "common",
       "Groups related content and actions into one block.",
       ["Container", "Media (optional)", "Title", "Body", "Actions"],
       [("Variants", '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem"><article class="PFX-card"><span class="PFX-badge">Service</span><h3>Renew a licence</h3><p>Renew online in about 10 minutes.</p><a class="PFX-link" href="#">Start now</a></article><article class="PFX-card PFX-card--filled"><h3>Filled card</h3><p>Use to highlight one item in a group.</p></article><article class="PFX-card PFX-card--media"><div class="PFX-ratio PFX-ratio--16x9" style="border-radius:0"></div><div class="PFX-card__body"><h3>Media card</h3><p>Image on top, content below.</p></div></article></div>')],
       ["Keep cards in a group the same height and structure."], ["Do not put more than two actions in a card."],
       ["Use a heading inside each card so people can jump between them."],
       ["PFX-card", "PFX-card--filled", "PFX-card--media", "PFX-card__body"]),
    _c("drawer", "Drawer", "common",
       "A panel that slides in from the side for filters, menus or extra detail.",
       ["Dialog", "Header with close", "Body", "Footer actions"],
       [("Default", '<button class="PFX-btn PFX-btn--outline" data-open="demo-drawer">Open drawer</button><dialog id="demo-drawer" class="PFX-modal PFX-drawer" aria-labelledby="dr-t"><div class="PFX-modal__head"><h2 id="dr-t">Filters</h2><button class="PFX-close" data-close aria-label="Close"><i data-lucide="x" class="PFX-icon" aria-hidden="true"></i></button></div><div class="PFX-modal__body"><fieldset class="PFX-fieldset"><legend>Status</legend><label class="PFX-check"><input type="checkbox" checked> Open</label><label class="PFX-check"><input type="checkbox"> Closed</label></fieldset></div><div class="PFX-modal__foot"><button class="PFX-btn" data-close>Apply</button></div></dialog>')],
       ["Use for secondary tasks that keep page context."], ["Do not put a full form flow in a drawer."],
       ["Built on native dialog: focus is trapped and Esc closes it.", "Focus returns to the trigger on close."],
       ["PFX-modal", "PFX-drawer"]),
    _c("dropdown", "Dropdown", "common",
       "A button that opens a short list of actions or links.",
       ["Trigger button", "Menu panel", "Items"],
       [("Action menu", DROPDOWN_DEMO)],
       ["Keep to 7 items or fewer."], ["Do not hide the main action in a dropdown."],
       ["Esc closes the menu. Tab moves through items."], ["PFX-dropdown", "PFX-dropdown__menu"]),
    _c("link", "Link", "common",
       "Takes people to another page or place.",
       ["Text", "Underline", "External icon (optional)"],
       [("Default", '<p>Read the <a class="PFX-link" href="#">eligibility rules</a> before you apply. Or see <a class="PFX-link" href="#" target="_blank" rel="noopener">the full policy (opens in a new tab)</a>.</p>')],
       ["Link text must make sense on its own."], ["Do not use \"click here\"."],
       ["Underline links in body text.", "Say when a link opens a new tab."], ["PFX-link"]),
    _c("modal", "Modal", "common",
       "A dialog that needs a response before people can continue.",
       ["Backdrop", "Dialog", "Title", "Body", "Actions"],
       [("Default", '<button class="PFX-btn" data-open="demo-modal">Open modal</button><dialog id="demo-modal" class="PFX-modal" aria-labelledby="md-t"><div class="PFX-modal__head"><h2 id="md-t">Cancel application?</h2><button class="PFX-close" data-close aria-label="Close"><i data-lucide="x" class="PFX-icon" aria-hidden="true"></i></button></div><div class="PFX-modal__body">Your answers will not be saved.</div><div class="PFX-modal__foot"><button class="PFX-btn PFX-btn--outline" data-close>Keep editing</button><button class="PFX-btn PFX-btn--danger" data-close>Cancel application</button></div></dialog>')],
       ["Use for confirmations and short decisions."], ["Do not open a modal on page load."],
       ["Native dialog traps focus and closes on Esc.", "Label it with aria-labelledby."], ["PFX-modal", "PFX-modal__head", "PFX-modal__body", "PFX-modal__foot"]),
    _c("navbar", "Navbar", "common",
       "Horizontal navigation between sections of the same area.",
       ["Container", "Links", "Current item"],
       [("Default", '<nav class="PFX-navbar" aria-label="Account"><a href="#" aria-current="page">Overview</a><a href="#">Applications</a><a href="#">Payments</a><a href="#">Settings</a></nav>')],
       ["Use 3 to 7 items."], ["Do not mix links and buttons."],
       ["Mark the current item with aria-current=\"page\"."], ["PFX-navbar"]),
    _c("pagination", "Pagination", "common",
       "Moves between pages of results.",
       ["Previous", "Page numbers", "Next"],
       [("Default", '<nav class="PFX-pagination" aria-label="Pagination"><ul><li><a href="#" aria-label="Previous page"><i data-lucide="chevron-left" class="PFX-icon PFX-flip" aria-hidden="true"></i></a></li><li><a href="#">1</a></li><li><a href="#" aria-current="page">2</a></li><li><a href="#">3</a></li><li><a href="#">&hellip;</a></li><li><a href="#">9</a></li><li><a href="#" aria-label="Next page"><i data-lucide="chevron-right" class="PFX-icon PFX-flip" aria-hidden="true"></i></a></li></ul></nav>')],
       ["Show the first, last and nearby pages."], ["Do not use for fewer than 2 pages."],
       ["Arrows need aria-label.", "Mark the current page with aria-current."], ["PFX-pagination"]),
    _c("popover", "Popover", "common",
       "A small panel with extra information, opened on click.",
       ["Trigger", "Panel", "Title", "Body"],
       [("Default", '<details class="PFX-popover"><summary class="PFX-btn PFX-btn--ghost">What is this?</summary><div class="PFX-popover__panel"><h4>Reference number</h4><p class="PFX-hint">You can find it in the email we sent you.</p></div></details>')],
       ["Keep content short."], ["Do not put form fields in a popover."],
       ["Opens on click, not hover, so it works on touch and keyboard."], ["PFX-popover", "PFX-popover__panel"]),
    _c("progress", "Progress", "common",
       "Shows how far a task or process has moved.",
       ["Track", "Bar", "Label", "Steps (optional)"],
       [("Bar and steps", '<div style="display:grid;gap:1.5rem;max-width:520px"><div><div class="PFX-hint" id="pg-l">Uploading: 60%</div><div class="PFX-progress" role="progressbar" aria-labelledby="pg-l" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100"><span style="width:60%"></span></div></div><ol class="PFX-steps"><li class="is-done">Details</li><li class="is-done">Documents</li><li aria-current="step">Payment</li><li>Review</li></ol></div>')],
       ["Show steps for flows of 3 to 6 stages."], ["Do not show progress for very short tasks."],
       ["Use role=\"progressbar\" with aria-valuenow."], ["PFX-progress", "PFX-steps"]),
    _c("separator", "Separator", "common",
       "A line that divides content groups.",
       ["Line", "Label (optional)"],
       [("Default and text", '<p>Section one</p><hr class="PFX-separator"><p>Section two</p><div class="PFX-separator--text" role="separator">or</div>')],
       ["Use white space first; add a line only when needed."], ["Do not use as decoration."],
       ["Use hr or role=\"separator\"."], ["PFX-separator", "PFX-separator--text"]),
    _c("tabs", "Tabs", "common",
       "Switches between related views in the same space.",
       ["Tab list", "Tabs", "Panels"],
       [("Underline", '<div class="PFX-tabs" data-tabs><div role="tablist" aria-label="Service info"><button role="tab" aria-selected="true">Overview</button><button role="tab" aria-selected="false" tabindex="-1">Requirements</button><button role="tab" aria-selected="false" tabindex="-1">Fees</button></div><div role="tabpanel">What the service is and who it is for.</div><div role="tabpanel" hidden>Documents you need before you start.</div><div role="tabpanel" hidden>The service costs nothing.</div></div>'),
        ("Pills", '<div class="PFX-tabs PFX-tabs--pills" data-tabs><div role="tablist" aria-label="Period"><button role="tab" aria-selected="true">Monthly</button><button role="tab" aria-selected="false" tabindex="-1">Yearly</button></div><div role="tabpanel">Monthly view</div><div role="tabpanel" hidden>Yearly view</div></div>')],
       ["Use short labels.", "Order tabs by importance."], ["Do not use tabs for steps in a process."],
       ["Arrow keys move between tabs. Tab moves into the panel.", "Uses the ARIA tabs pattern."], ["PFX-tabs", "PFX-tabs--pills"]),
    _c("timeline", "Timeline", "common",
       "Shows events in date order.",
       ["Line", "Marker", "Date", "Title", "Text"],
       [("Default", '<ol class="PFX-timeline"><li><time>Mar 2026</time><h4>Application received</h4><p class="PFX-hint">We checked your documents.</p></li><li><time>Apr 2026</time><h4>Under review</h4><p class="PFX-hint">A specialist is reviewing your case.</p></li><li><time>May 2026</time><h4>Decision</h4></li></ol>')],
       ["Newest first for news; oldest first for case history."], ["Do not use for unordered items."],
       ["Use an ordered list and the time element."], ["PFX-timeline"]),
    _c("toast", "Toast", "common",
       "A short message that confirms an action, then disappears.",
       ["Region", "Toast", "Message", "Close"],
       [("Trigger", '<button class="PFX-btn PFX-btn--outline" data-toast="Changes saved">Show toast</button>')],
       ["Use for confirmations only."], ["Do not put errors or links in a toast."],
       ["The region uses role=\"status\" so screen readers announce it.", "Stays at least 5 seconds."], ["PFX-toast-region", "PFX-toast"]),
    _c("tooltip", "Tooltip", "common",
       "A short label shown on hover or focus.",
       ["Trigger", "Tip"],
       [("Default", '<span class="PFX-tooltip"><button class="PFX-btn PFX-btn--icon PFX-btn--outline" aria-describedby="tt1">' + ICON_INFO + '<span class="sr-only">Info</span></button><span role="tooltip" id="tt1">Opens in a new tab</span></span>')],
       ["Use only for short helper text."], ["Do not hide key information in a tooltip."],
       ["Shows on focus as well as hover.", "Linked with aria-describedby."], ["PFX-tooltip"]),
    # ------------------------------------------------ FORMS
    _c("checkbox", "Checkbox", "forms",
       "Lets people pick one or more options.",
       ["Fieldset", "Legend", "Box", "Label", "Hint"],
       [("Group", '<fieldset class="PFX-fieldset"><legend>How should we contact you?</legend><label class="PFX-check"><input type="checkbox" checked> Email</label><label class="PFX-check"><input type="checkbox"> SMS</label><label class="PFX-check"><input type="checkbox" disabled> Post (not available)</label></fieldset>')],
       ["Use when more than one answer is allowed."], ["Do not pre-select consent boxes."],
       ["Group in a fieldset with a legend.", "The label is clickable."], ["PFX-check", "PFX-fieldset"]),
    _c("datepicker", "Datepicker", "forms",
       "Picks a date from a calendar.",
       ["Label", "Hint with format", "Input", "Calendar"],
       [("Single date", DP_SINGLE), ("Date range with presets", DP_RANGE),
        ("Range without presets", DP_RANGE_PLAIN)],
       ["Use for dates close to today."], ["Do not use for date of birth. Use three fields."],
       ["Typed entry must always work, not only the calendar."], ["PFX-input"]),
    _c("file-upload", "File upload", "forms",
       "Lets people attach documents.",
       ["Drop zone", "Instructions", "File list"],
       [("Default", '<label class="PFX-upload"><input type="file" multiple data-upload><i data-lucide="upload" class="PFX-icon" aria-hidden="true"></i><strong>Choose files</strong> or drag them here<span class="PFX-hint">PDF, JPG or PNG. Max 5 MB each.</span><span class="PFX-hint" data-upload-list></span></label>')],
       ["State file types and size limit."], ["Do not ask for files you can get yourself."],
       ["The native input stays focusable and labelled."], ["PFX-upload"]),
    _c("form-field", "Form field", "forms",
       "The wrapper that holds a label, hint, control and error.",
       ["Label", "Hint", "Control", "Error message"],
       [("Default and error", '<div style="display:grid;gap:1.5rem"><div class="PFX-field"><label class="PFX-label" for="ff1">Full name <span class="req">*</span></label><span class="PFX-hint" id="ff1h">As shown on your ID</span><input class="PFX-input" id="ff1" aria-describedby="ff1h" required></div><div class="PFX-field"><label class="PFX-label" for="ff2">Email address</label><span class="PFX-error-msg" id="ff2e">Enter an email address like name@example.com</span><input class="PFX-input" id="ff2" aria-invalid="true" aria-describedby="ff2e" value="name@"></div></div>')],
       ["Put the error above the input.", "Say how to fix it."], ["Do not use placeholder as the label."],
       ["Link hint and error with aria-describedby.", "Set aria-invalid on error."], ["PFX-field", "PFX-label", "PFX-hint", "PFX-error-msg"]),
    _c("input", "Input", "forms",
       "A single-line text field.",
       ["Label", "Field", "Prefix (optional)"],
       [["States", "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:360px\"><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in1\">Full name</label><input class=\"PFX-input\" id=\"in1\" placeholder=\"Sara Mansour\"></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in2\">Email <span class=\"PFX-optional\">(optional)</span></label><input class=\"PFX-input is-focus\" id=\"in2\" value=\"sara@orbit.app\"></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in3\">Phone <span class=\"req\" aria-hidden=\"true\">*</span></label><input class=\"PFX-input\" id=\"in3\" value=\"05012\" aria-invalid=\"true\" aria-describedby=\"in3e\"><span class=\"PFX-error-msg\" id=\"in3e\">Enter a 10-digit mobile number</span></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in4\">Customer ID</label><input class=\"PFX-input\" id=\"in4\" value=\"CUS-20481\" readonly aria-describedby=\"in4h\"><span class=\"PFX-hint\" id=\"in4h\">Read only. Set by the system.</span></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in5\">Company</label><input class=\"PFX-input\" id=\"in5\" value=\"Orbit LLC\" disabled></div></div>"], ["Icons, prefix and suffix", "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:360px\"><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in6\">Email</label><div class=\"PFX-input-group\"><i data-lucide=\"mail\" class=\"PFX-icon\" aria-hidden=\"true\"></i><input class=\"PFX-input\" id=\"in6\" type=\"email\" placeholder=\"name@company.com\"></div></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in7\">Website</label><div class=\"PFX-input-group\"><span class=\"PFX-addon\">https://</span><input class=\"PFX-input\" id=\"in7\" placeholder=\"orbit.app\"></div></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in8\">Budget</label><div class=\"PFX-input-group\"><input class=\"PFX-input\" id=\"in8\" inputmode=\"decimal\" value=\"12,500\" style=\"text-align:end\"><span class=\"PFX-addon PFX-addon--end\">AED</span></div><span class=\"PFX-hint\">Excluding VAT</span></div></div>"], ["Search, password, clear and counter", "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:360px\"><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in9\">Search</label><div class=\"PFX-input-group\"><i data-lucide=\"search\" class=\"PFX-icon\" aria-hidden=\"true\"></i><input class=\"PFX-input\" id=\"in9\" type=\"search\" placeholder=\"Search requests\"><kbd class=\"PFX-kbd\">⌘K</kbd></div></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in10\">Password</label><div class=\"PFX-input-group\"><i data-lucide=\"lock\" class=\"PFX-icon\" aria-hidden=\"true\"></i><input class=\"PFX-input\" id=\"in10\" type=\"password\" value=\"orbit-2026\"><button type=\"button\" class=\"PFX-input-btn\" data-reveal aria-label=\"Show password\" aria-pressed=\"false\"><i data-lucide=\"eye\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></div><span class=\"PFX-hint\">At least 8 characters</span></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in11\">Tag</label><div class=\"PFX-input-group\"><input class=\"PFX-input\" id=\"in11\" value=\"Priority customer\"><button type=\"button\" class=\"PFX-input-btn\" data-clear aria-label=\"Clear\"><i data-lucide=\"x\" class=\"PFX-icon\" aria-hidden=\"true\"></i></button></div></div><div class=\"PFX-field\"><label class=\"PFX-label\" for=\"in12\">Notes</label><textarea class=\"PFX-textarea\" id=\"in12\" maxlength=\"200\" data-count placeholder=\"Add a short note\" aria-describedby=\"in12c\"></textarea><span class=\"PFX-count\" id=\"in12c\" aria-live=\"polite\">0 / 200</span></div></div>"]],
       ["Size the field to the expected answer."], ["Do not disable copy and paste."],
       ["Use the right type and autocomplete values.", "Icon buttons inside a field need an aria-label."], ["PFX-input", "PFX-input-group", "PFX-addon", "PFX-addon--end", "PFX-input-btn", "PFX-kbd", "PFX-count"]),
    _c("label", "Label", "forms",
       "Names a form control.",
       ["Text", "Required marker"],
       [("Default", '<label class="PFX-label" for="lb1">Mobile number <span class="req" aria-hidden="true">*</span></label>')],
       ["Keep labels short and visible."], ["Do not hide labels."],
       ["Always use for/id pairing."], ["PFX-label"]),
    _c("otp", "OTP", "forms",
       "Enters a one-time code, one digit per box.",
       ["Label", "Digit boxes", "Resend link"],
       [("6 digits", '<div class="PFX-field"><span class="PFX-label" id="otpl">Enter the code we sent to your phone</span><div class="PFX-otp" role="group" aria-labelledby="otpl" data-otp>' + "".join(f'<input inputmode="numeric" maxlength="1" aria-label="Digit {i}" autocomplete="one-time-code">' for i in range(1, 7)) + '</div><a class="PFX-link" href="#">Send a new code</a></div>')],
       ["Move focus to the next box after each digit.", "Allow paste of the full code."], ["Do not expire the code in under 2 minutes."],
       ["Each box has its own label.", "Always left to right, also in RTL."], ["PFX-otp"]),
    _c("radio", "Radio", "forms",
       "Lets people pick one option from a list.",
       ["Fieldset", "Legend", "Radios", "Labels"],
       [("Group", '<fieldset class="PFX-fieldset"><legend>Delivery method</legend><label class="PFX-check"><input type="radio" name="rd" checked> Collect in person</label><label class="PFX-check"><input type="radio" name="rd"> Courier (2 to 3 days)</label></fieldset>')],
       ["Use for up to 6 options."], ["Do not use for yes/no when a checkbox fits."],
       ["Arrow keys move between options."], ["PFX-check", "PFX-fieldset"]),
    _c("range", "Range", "forms",
       "Picks a value on a scale.",
       ["Label", "Track", "Thumb", "Value"],
       [("Default", '<div class="PFX-field"><label class="PFX-label" for="rg1">Budget: <output id="rgo">50</output>%</label><input class="PFX-range" type="range" id="rg1" value="50" oninput="rgo.value=this.value"></div>')],
       ["Show the current value."], ["Do not use when an exact number is needed."],
       ["Native input supports arrow keys."], ["PFX-range"]),
    _c("select", "Select", "forms",
       "Picks one option from a long list.",
       ["Label", "Field", "Options"],
       SEL_DEMOS,
       ["Use for 7 or more options."], ["Do not use for fewer options. Use radios."],
       ["Button with aria-haspopup=\"listbox\"; options are role=\"option\" with aria-selected; arrows, Enter, Esc and type-ahead work."], ["PFX-cselect", "PFX-cselect__trigger", "PFX-cselect__pop", "PFX-cselect__opt"]),
    _c("textarea", "Textarea", "forms",
       "A multi-line text field.",
       ["Label", "Hint", "Field", "Counter"],
       [("Default", '<div class="PFX-field"><label class="PFX-label" for="ta1">Describe the problem</label><span class="PFX-hint" id="ta1h">Up to 500 characters</span><textarea class="PFX-textarea" id="ta1" aria-describedby="ta1h"></textarea></div>')],
       ["Size it to the expected answer."], ["Do not limit length without saying so."],
       ["Announce the character limit in the hint."], ["PFX-textarea"]),
    _c("toggle", "Toggle", "forms",
       "Switches a setting on or off right away.",
       ["Track", "Thumb", "Label"],
       [("Default", '<div style="display:grid;gap:1rem"><label class="PFX-toggle"><input type="checkbox" role="switch" checked> Email notifications</label><label class="PFX-toggle"><input type="checkbox" role="switch"> Dark mode</label></div>')],
       ["Use when the change applies at once."], ["Do not use inside forms that need submit."],
       ["Uses role=\"switch\"."], ["PFX-toggle"]),
    # ------------------------------------------------ APP LAYOUT
    _c("app-bar", "App bar", "app",
       "The top bar of the application: product name, global search, actions and the user menu.",
       ["Product name", "Search (optional)", "Actions", "User menu"],
       [("Default", '<header class="PFX-appbar"><div class="PFX-appbar__title"><i></i>{SHORT}</div><div class="PFX-appbar__search"><label class="sr-only" for="ab-s">Search</label><input class="PFX-input" id="ab-s" type="search" placeholder="Search"></div><div class="PFX-appbar__actions"><button class="PFX-btn PFX-btn--ghost PFX-btn--icon" aria-label="Notifications"><i data-lucide="bell" class="PFX-icon" aria-hidden="true"></i></button><span class="PFX-avatar PFX-avatar--sm">AK</span></div></header>')],
       ["Keep it the same on every screen.", "Put only global actions here."], ["Do not put page actions in the app bar."],
       ["Use the header landmark.", "Icon buttons need aria-label."], ["PFX-appbar", "PFX-appbar__title", "PFX-appbar__search", "PFX-appbar__actions"]),
    _c("side-nav", "Side navigation", "app",
       "The main navigation of the application, grouped by section.",
       ["Container", "Section label", "Item (icon + label + count)", "Current item"],
       [("Expanded", '<nav class="PFX-sidenav" aria-label="Main"><a href="#" aria-current="page"><i data-lucide="layout-dashboard" class="PFX-icon" aria-hidden="true"></i><span>Dashboard</span></a><a href="#"><i data-lucide="list" class="PFX-icon" aria-hidden="true"></i><span>Requests</span><b class="count">12</b></a><h6>Admin</h6><a href="#"><i data-lucide="settings" class="PFX-icon" aria-hidden="true"></i><span>Settings</span></a></nav>'),
        ("Collapsed", '<nav class="PFX-sidenav PFX-sidenav--collapsed" aria-label="Main"><a href="#" aria-current="page" aria-label="Dashboard"><i data-lucide="layout-dashboard" class="PFX-icon" aria-hidden="true"></i><span>Dashboard</span></a><a href="#" aria-label="Requests"><i data-lucide="list" class="PFX-icon" aria-hidden="true"></i><span>Requests</span></a><a href="#" aria-label="Settings"><i data-lucide="settings" class="PFX-icon" aria-hidden="true"></i><span>Settings</span></a></nav>')],
       ["Use 5 to 9 top items.", "Group items under short section labels."], ["Do not nest more than one level."],
       ["Mark the current page with aria-current=\"page\".", "Collapsed items keep an aria-label."], ["PFX-sidenav", "PFX-sidenav--collapsed"]),
    _c("data-table", "Data table", "app",
       "Two tables: a simple table for short reference lists, and a dynamic data table for dense, editable planning grids.",
       ["Toolbar: title, count, search, filter chip, Filter, Export", "Header row: uppercase labels, sort, pin", "Pinned columns with a divider shadow", "Body rows and cell types", "Footer: Unfreeze, info tooltip, row count"],
       DT_DEMOS,
       ["Use the simple table for short, read-only lists.", "Use the data table for many columns, edits and filters.", "Align numbers to the end with tabular figures.", "Pin the columns that identify a row."],
       ["Do not use tables for layout.", "Do not hide key columns on small screens. Let the table scroll.", "Do not use colour alone for row states."],
       ["role=grid, arrow keys move between cells, Enter edits, Esc cancels.", "Sort and pin buttons have aria-labels; sorted columns have aria-sort."],
       ["PFX-table-wrap", "PFX-table", "PFX-table--compact", "PFX-table--lines", "PFX-table-foot", "PFX-dt", "PFX-dt--compact", "PFX-dt-select", "PFX-dt-pill", "PFX-dt-edit"]),
    _c("empty-state", "Empty state", "app",
       "Explains why a screen or area is empty and what to do next, with a flat illustration.",
       ["Illustration (or icon)", "Title", "Message", "Primary action", "Secondary action"],
       EMPTY_DEMOS,
       ["Say what is missing and what to do next, in plain words.", "Match the size to the space: page, section or compact."],
       ["Don't leave a screen blank.", "Don't blame the user.", "Don't use an illustration in small spaces like table rows."],
       ["Use role=\"status\"; errors and offline use role=\"alert\".", "Illustrations are decorative (aria-hidden); the title carries the meaning.", "Actions are real buttons."],
       ["PFX-empty", "PFX-empty--page", "PFX-empty--compact", "PFX-empty__art", "PFX-empty__icon", "PFX-empty__actions"]),
    _c("stat-card", "Stat card", "app",
       "Shows one key number on a dashboard.",
       ["Container", "Value", "Label"],
       [("Group", '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:1rem"><div class="PFX-stat"><div class="v">128</div><div class="l">Open requests</div></div><div class="PFX-stat"><div class="v">3.2 days</div><div class="l">Average time</div></div><div class="PFX-stat"><div class="v">97%</div><div class="l">On time</div></div></div>')],
       ["Use a short label.", "Show units."], ["Do not show more than 6 at once."],
       ["Keep value and label in the same element order as they read."], ["PFX-stat"]),
]

GROUPS = [("common", "Common components"), ("forms", "Form components"), ("app", "App layout")]


# Charts (data visualization) live in charts.py and join the component CSS.
from charts import CSS as _CHART_CSS  # noqa: E402
CSS += _CHART_CSS
from dashboard import CSS as _DASH_CSS  # noqa: E402
CSS += _DASH_CSS
from filters import CSS as _FILTER_CSS  # noqa: E402
CSS += _FILTER_CSS
