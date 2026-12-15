"""Component documentation catalogue for the Storybook portal.

Each PAGE is one documented component (Storybook: Components/<title>) with:
  playground  args (name, control, options, default, type, description, category) + a JS template
  states      list of (label, arg overrides) rendered side by side
  variants    starter demos re-used from components.py (by slug) or new (title, html)
  docs        when / anatomy / do / dont / a11y / keyboard / tokens / related / classes
All markup uses the PFX- placeholder (replaced by the class prefix).
"""

A = lambda name, control, options, default, type_, desc, cat="Content": dict(
    name=name, control=control, options=options, default=default, type=type_, desc=desc, cat=cat)

PAGES = [
    # ------------------------------------------------------------------ BUTTONS
    dict(slug="buttons", title="Buttons", maturity="stable",
         summary="Buttons start an action: submit a form, open a dialog, save a change.",
         when=["Use for actions on the current screen.", "Use a link instead when it only goes to another page."],
         anatomy=["Container", "Leading icon (optional)", "Label", "Trailing icon (optional)", "Focus ring"],
         args=[A("label", "text", None, "Continue", "string", "Button text. Start with a verb."),
               A("variant", "select", ["primary", "secondary", "outline", "ghost", "neutral", "danger"], "primary", "string", "Visual emphasis.", "Appearance"),
               A("size", "inline-radio", ["sm", "md", "lg"], "md", "string", "Height and padding.", "Appearance"),
               A("state", "inline-radio", ["default", "hover", "focus"], "default", "string", "Force an interaction state for review.", "State"),
               A("icon", "select", ["none", "leading", "trailing", "only"], "none", "string", "Icon position.", "Icon"),
               A("iconName", "select", ["plus", "arrow-right", "download", "send", "check", "trash-2"], "plus", "string", "Lucide icon name.", "Icon"),
               A("disabled", "boolean", None, False, "boolean", "Disables the button.", "State"),
               A("loading", "boolean", None, False, "boolean", "Shows a spinner and sets aria-busy.", "State"),
               A("fullWidth", "boolean", None, False, "boolean", "Stretches to the container width.", "Appearance")],
         template=r"""(a) => {
  const cls = ['PFX-btn', a.variant !== 'primary' && `PFX-btn--${a.variant}`, a.size !== 'md' && `PFX-btn--${a.size}`,
    a.icon === 'only' && 'PFX-btn--icon', a.fullWidth && 'PFX-btn--block', a.loading && 'is-loading',
    a.state !== 'default' && `is-${a.state}`].filter(Boolean).join(' ');
  const i = ic(a.iconName, a.iconName.startsWith('arrow') ? 'PFX-flip' : '');
  const inner = a.icon === 'only' ? i : a.icon === 'leading' ? i + a.label : a.icon === 'trailing' ? a.label + i : a.label;
  return `<button type="button" class="${cls}"${a.disabled ? ' disabled' : ''}${a.loading ? ' aria-busy="true"' : ''}${a.icon === 'only' ? ` aria-label="${a.label}"` : ''}>${inner}</button>`;
}""",
         states=[("Default", {}), ("Hover", {"state": "hover"}), ("Focus", {"state": "focus"}), ("Disabled", {"disabled": True}), ("Loading", {"loading": True, "label": "Saving"})],
         variants=["button"],
         do=["One primary button per view.", "Start labels with a verb: Save, Pay, Continue.", "Keep labels to 1–3 words."],
         dont=["Don't place more than three buttons side by side.", "Don't disable a submit button to hide errors. Show the errors.", "Don't use a button to navigate."],
         a11y=["Minimum target 44 × 44 px (40 px in compact density).", "Icon-only buttons need aria-label.", "Loading sets aria-busy=\"true\".", "Focus ring 3 px, at least 3:1 contrast."],
         keys=[("Tab", "Moves focus to the button"), ("Enter / Space", "Activates the button")],
         tokens=["--color-primary", "--color-on-primary", "--btn-radius", "--btn-weight", "--btn-px", "--btn-py", "--control-height", "--focus-ring"],
         related=["inputs", "dialogs-and-modals", "toast-notifications"],
         classes=["PFX-btn", "PFX-btn--secondary", "PFX-btn--outline", "PFX-btn--ghost", "PFX-btn--neutral", "PFX-btn--danger", "PFX-btn--sm", "PFX-btn--lg", "PFX-btn--icon", "PFX-btn--block", "is-loading", "PFX-btn-group"]),

    # ------------------------------------------------------------------ INPUTS
    dict(slug="inputs", title="Inputs", maturity="stable",
         summary="Text fields let people enter and edit text: names, emails, numbers, search terms.",
         when=["Use for short, free-text answers.", "Use a textarea for answers longer than one line."],
         anatomy=["Label", "Hint (optional)", "Field", "Leading icon or prefix (optional)", "Error message"],
         args=[A("label", "text", None, "Email address", "string", "Visible label."),
               A("hint", "text", None, "We will send the receipt here", "string", "Helper text under the label."),
               A("placeholder", "text", None, "name@example.com", "string", "Example value. Never use it as the label."),
               A("value", "text", None, "", "string", "Current value."),
               A("state", "inline-radio", ["default", "hover", "focus", "error"], "default", "string", "Force a state for review.", "State"),
               A("errorText", "text", None, "Enter an email address like name@example.com", "string", "Shown when state is error.", "State"),
               A("disabled", "boolean", None, False, "boolean", "Disables the field.", "State"),
               A("required", "boolean", None, True, "boolean", "Marks the field as required."),
               A("leadingIcon", "select", ["none", "mail", "search", "phone", "user"], "mail", "string", "Lucide icon inside the field.", "Icon"),
               A("prefix", "text", None, "", "string", "Text add-on before the field, e.g. https://.", "Appearance")],
         template=r"""(a) => {
  const id = 'f-' + Math.random().toString(36).slice(2, 7);
  const err = a.state === 'error';
  const desc = [a.hint && `${id}-h`, err && `${id}-e`].filter(Boolean).join(' ');
  const input = `<input class="PFX-input${a.state === 'hover' || a.state === 'focus' ? ' is-' + a.state : ''}" id="${id}" type="text" placeholder="${a.placeholder}" value="${a.value}"${a.required ? ' required' : ''}${a.disabled ? ' disabled' : ''}${err ? ' aria-invalid="true"' : ''}${desc ? ` aria-describedby="${desc}"` : ''}>`;
  const lead = a.leadingIcon !== 'none' ? ic(a.leadingIcon) : '';
  const field = a.prefix || lead ? `<div class="PFX-input-group${a.state === 'focus' ? ' is-focus' : ''}">${lead}${a.prefix ? `<span class="PFX-addon">${a.prefix}</span>` : ''}${input}</div>` : input;
  return `<div class="PFX-field"><label class="PFX-label" for="${id}">${a.label}${a.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>${a.hint ? `<span class="PFX-hint" id="${id}-h">${a.hint}</span>` : ''}${err ? `<span class="PFX-error-msg" id="${id}-e">${a.errorText}</span>` : ''}${field}</div>`;
}""",
         states=[("Default", {}), ("Hover", {"state": "hover"}), ("Focus", {"state": "focus"}), ("Error", {"state": "error", "value": "name@"}), ("Disabled", {"disabled": True, "value": "Not editable"})],
         variants=["input", "form-field", "textarea", "otp", "range", "file-upload", "label"],
         do=["Always show a visible label.", "Put the error above the field and say how to fix it.", "Use the right type and autocomplete."],
         dont=["Don't use the placeholder as a label.", "Don't block copy and paste.", "Don't validate while the person is still typing."],
         a11y=["Label linked with for/id.", "Hint and error linked with aria-describedby.", "aria-invalid=\"true\" on error.", "Required fields use the required attribute."],
         keys=[("Tab", "Moves focus into the field"), ("Esc", "Clears search fields (type=search)")],
         tokens=["--control-height", "--control-radius", "--control-border", "--border-width", "--focus-ring", "--error-600"],
         related=["select-and-dropdown", "date-picker", "checkbox-and-radio"],
         classes=["PFX-field", "PFX-label", "PFX-hint", "PFX-error-msg", "PFX-input", "PFX-input-group", "PFX-addon", "PFX-input-icon", "PFX-textarea", "PFX-otp", "PFX-range", "PFX-upload"]),

    # ------------------------------------------------------------------ SELECT
    dict(slug="select-and-dropdown", title="Select and dropdown", maturity="stable",
         summary="Select picks one value from a list. Dropdown menus show actions.",
         when=["Select: 7 or more options.", "Dropdown: secondary actions for an item.", "Use radios for fewer than 7 options."],
         anatomy=["Label", "Field with chevron", "Option list", "Menu items (dropdown)"],
         args=[A("label", "text", None, "City", "string", "Visible label."),
               A("placeholder", "text", None, "Choose a city", "string", "Shown when nothing is picked."),
               A("options", "text", None, "Abu Dhabi, Ajman, Dubai, Fujairah, Ras Al Khaimah, Sharjah", "string (comma separated)", "Options."),
               A("searchable", "boolean", None, False, "boolean", "Adds a search field to the list."),
               A("multiple", "boolean", None, False, "boolean", "Lets people pick more than one."),
               A("hint", "text", None, "", "string", "Helper text."),
               A("state", "inline-radio", ["default", "focus", "error"], "default", "string", "Force a state for review.", "State"),
               A("disabled", "boolean", None, False, "boolean", "Disables the field.", "State")],
         template=r"""(a) => {
  const id = 's-' + Math.random().toString(36).slice(2, 7);
  const tick = '<svg class="PFX-cselect__tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const box = '<span class="PFX-cselect__box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>';
  const opts = csv(a.options).map((o) => `<li role="option" class="PFX-cselect__opt" data-value="${o}" aria-selected="false">${a.multiple ? box : ''}<span class="PFX-cselect__label"><span>${o}</span></span>${a.multiple ? '' : tick}</li>`).join('');
  const srch = a.searchable ? `<div class="PFX-cselect__search"><i data-lucide="search" class="PFX-icon" aria-hidden="true"></i><input type="text" placeholder="Search" aria-label="Search ${a.label}" autocomplete="off"></div>` : '';
  const err = a.state === 'error' ? `<span class="PFX-error-msg" id="${id}-e">Choose an option</span>` : '';
  const hint = a.hint ? `<span class="PFX-hint" id="${id}-h">${a.hint}</span>` : '';
  const desc = [a.hint && `${id}-h`, err && `${id}-e`].filter(Boolean).join(' ');
  return `<div class="PFX-field" style="max-width:340px"><span class="PFX-label" id="${id}-l">${a.label}</span><div class="PFX-cselect" data-select${a.multiple ? ' data-multiple' : ''} data-placeholder="${a.placeholder}"><button type="button" class="PFX-cselect__trigger${a.state === 'focus' ? ' is-focus' : ''}" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}-l ${id}-v"${desc ? ` aria-describedby="${desc}"` : ''}${a.state === 'error' ? ' aria-invalid="true"' : ''}${a.disabled ? ' disabled' : ''}><span class="PFX-cselect__value is-placeholder" id="${id}-v">${a.placeholder}</span><i data-lucide="chevrons-up-down" class="PFX-icon" aria-hidden="true"></i></button><div class="PFX-cselect__pop" hidden>${srch}<ul class="PFX-cselect__list" role="listbox" id="${id}-lb" aria-labelledby="${id}-l"${a.multiple ? ' aria-multiselectable="true"' : ''} tabindex="-1">${opts}</ul></div></div>${err}${hint}</div>`;
}""",
         states=[("Default", {}), ("Searchable", {"searchable": True}), ("Multiple", {"multiple": True, "searchable": True}), ("Focus", {"state": "focus"}), ("Error", {"state": "error"}), ("Disabled", {"disabled": True})],
         variants=["select", "dropdown", "popover"],
         do=["Order options logically: alphabetical, or most used first.", "Keep dropdown menus to 7 items or fewer."],
         dont=["Don't hide the main action in a dropdown.", "Don't use a select for yes/no."],
         a11y=["The trigger is a button with aria-haspopup=\"listbox\" and aria-expanded.", "Options use role=\"option\" and aria-selected; the active one is set with aria-activedescendant.", "Lists and menus close with Esc and on outside click.", "Menu items are links or buttons."],
         keys=[("Space / Enter / ↓", "Opens the list"), ("↑ ↓ Home End", "Move between options"), ("Enter", "Picks the option"), ("Type letters", "Jumps to a match"), ("Esc", "Closes without change")],
         tokens=["--control-height", "--control-radius", "--control-border", "--control-ring", "--shadow-lg", "--radius-lg"],
         related=["inputs", "checkbox-and-radio"],
         classes=["PFX-cselect", "PFX-cselect__trigger", "PFX-cselect__pop", "PFX-cselect__opt", "PFX-dropdown", "PFX-dropdown__menu", "PFX-popover", "PFX-popover__panel"]),

    # ------------------------------------------------------------------ CHECKBOX & RADIO
    dict(slug="checkbox-and-radio", title="Checkbox and radio", maturity="stable",
         summary="Checkboxes pick zero or more options. Radios pick exactly one.",
         when=["Checkbox: several answers allowed, or a single opt-in.", "Radio: one answer from 2–6 options."],
         anatomy=["Fieldset", "Legend", "Control", "Label", "Hint (optional)"],
         args=[A("type", "inline-radio", ["checkbox", "radio"], "checkbox", "string", "Control type.", "Appearance"),
               A("legend", "text", None, "How should we contact you?", "string", "Group question."),
               A("options", "text", None, "Email, SMS, Phone call", "string (comma separated)", "Options."),
               A("checked", "number", None, 0, "number", "Index of the checked option (-1 for none)."),
               A("layout", "inline-radio", ["vertical", "horizontal"], "vertical", "string", "Direction of the list.", "Appearance"),
               A("disabled", "boolean", None, False, "boolean", "Disables the group.", "State")],
         template=r"""(a) => {
  const name = 'g-' + Math.random().toString(36).slice(2, 7);
  const items = csv(a.options).map((o, i) => `<label class="PFX-check"><input type="${a.type}" name="${name}"${i === Number(a.checked) ? ' checked' : ''}${a.disabled ? ' disabled' : ''}> ${o}</label>`).join('');
  return `<fieldset class="PFX-fieldset"><legend>${a.legend}</legend><div style="display:flex;gap:1rem 1.5rem;flex-direction:${a.layout === 'horizontal' ? 'row;flex-wrap:wrap' : 'column'}">${items}</div></fieldset>`;
}""",
         states=[("Unchecked", {"checked": -1, "options": "Option"}), ("Checked", {"checked": 0, "options": "Option"}), ("Disabled", {"disabled": True, "options": "Option"}), ("Radio", {"type": "radio", "options": "Option A, Option B"})],
         variants=["checkbox", "radio"],
         do=["Group related options in a fieldset with a legend.", "Make the label clickable."],
         dont=["Don't pre-select consent boxes.", "Don't use one checkbox for two meanings."],
         a11y=["fieldset + legend for groups.", "Radios move with arrow keys.", "Use native inputs."],
         keys=[("Space", "Toggles the checkbox"), ("Arrow keys", "Move between radios")],
         tokens=["--color-primary", "--focus-ring"],
         related=["toggle-and-switch", "select-and-dropdown"],
         classes=["PFX-fieldset", "PFX-check"]),

    # ------------------------------------------------------------------ TOGGLE
    dict(slug="toggle-and-switch", title="Toggle and switch", maturity="stable",
         summary="A switch turns a setting on or off right away.",
         when=["Use when the change applies immediately.", "Use a checkbox when the change waits for a Save button."],
         anatomy=["Track", "Thumb", "Label", "Description (optional)"],
         args=[A("label", "text", None, "Email notifications", "string", "Setting name."),
               A("description", "text", None, "Get an email when a request changes status.", "string", "Extra detail."),
               A("checked", "boolean", None, True, "boolean", "On or off.", "State"),
               A("disabled", "boolean", None, False, "boolean", "Disables the switch.", "State")],
         template=r"""(a) => `<label class="PFX-toggle"><input type="checkbox" role="switch"${a.checked ? ' checked' : ''}${a.disabled ? ' disabled' : ''}><span><strong style="font-weight:500">${a.label}</strong>${a.description ? `<br><span class="PFX-hint">${a.description}</span>` : ''}</span></label>`""",
         states=[("Off", {"checked": False, "description": ""}), ("On", {"checked": True, "description": ""}), ("Disabled", {"disabled": True, "description": ""})],
         variants=["toggle"],
         do=["Label the setting, not the state.", "Apply the change immediately."],
         dont=["Don't use inside forms that need a submit."],
         a11y=["role=\"switch\" on the input.", "The label is clickable.", "Off is an outlined track, on is filled, so the state does not rely on colour alone."],
         keys=[("Space", "Toggles on or off")],
         tokens=["--switch-on", "--control-border", "--focus-ring"],
         related=["checkbox-and-radio"],
         classes=["PFX-toggle"]),

    # ------------------------------------------------------------------ DATE PICKER
    dict(slug="date-picker", title="Date picker", maturity="beta",
         summary="Picks one date or a date range. Quick presets (Today, Yesterday, Last 7 days) and a compact calendar.",
         when=["Single date: deadlines, bookings, a day near today.", "Range with presets: reports, filters, dashboards.",
               "For known dates (date of birth), use three fields: see Patterns > Forms."],
         anatomy=["Label", "Field (calendar icon, value, chevron)", "Presets (range)", "Quick chips (single)", "Calendar", "Footer: summary, Cancel, Apply (range)"],
         args=[A("label", "text", None, "Date range", "string", "Visible label."),
               A("mode", "inline-radio", ["single", "range"], "range", "'single' | 'range'", "One date or a range."),
               A("preset", "select", ["today", "yesterday", "last7", "last30", "thisMonth", "lastMonth"], "last7", "string", "Starting range (range mode)."),
               A("hint", "text", None, "", "string", "Help text under the label."),
               A("error", "boolean", None, False, "boolean", "Shows an error.", "State"),
               A("disabled", "boolean", None, False, "boolean", "Disables the field.", "State")],
         template=r"""(a) => {
  const id = 'd-' + Math.random().toString(36).slice(2, 7);
  const desc = [a.hint && id + '-h', a.error && id + '-e'].filter(Boolean).join(' ');
  return `<div class="PFX-field"><span class="PFX-label" id="${id}-l">${a.label}</span>${a.hint ? `<span class="PFX-hint" id="${id}-h">${a.hint}</span>` : ''}${a.error ? `<span class="PFX-error-msg" id="${id}-e">Choose a date</span>` : ''}<div class="PFX-datepicker" data-datepicker data-mode="${a.mode}" data-preset="${a.mode === 'range' ? a.preset : ''}"><button type="button" class="PFX-dp-trigger" aria-haspopup="dialog" aria-expanded="false" aria-labelledby="${id}-l ${id}-v"${desc ? ` aria-describedby="${desc}"` : ''}${a.error ? ' aria-invalid="true"' : ''}${a.disabled ? ' disabled' : ''}>${ic('calendar')}<span class="PFX-dp-value" id="${id}-v">${a.mode === 'range' ? 'Last 7 days' : 'Pick a date'}</span>${ic('chevron-down')}</button></div></div>`;
}""",
         states=[("Single", {"mode": "single", "label": "Due date"}), ("Range", {}), ("Error", {"error": True}), ("Disabled", {"disabled": True})],
         variants=["datepicker"],
         do=["Offer presets for ranges people use often.", "Show the chosen range in words and dates.", "Start the week on Monday where that is local practice."],
         dont=["Don't force the calendar for dates far in the past.", "Don't apply a range before the user presses Apply."],
         a11y=["The field is a button with aria-haspopup=\"dialog\" and aria-expanded.", "Arrow keys move between days; Page Up/Down change month; Esc closes and returns focus.",
               "Presets are toggle buttons (aria-pressed); each day has a full date as its label."],
         keys=[("Enter / Space", "Opens the calendar, picks a day"), ("Arrow keys", "Previous / next day or week"), ("Page Up / Page Down", "Previous / next month"), ("Esc", "Closes")],
         tokens=["--control-height", "--control-radius", "--color-primary", "--primary-50"],
         related=["inputs", "select-and-dropdown"],
         classes=["PFX-datepicker", "PFX-dp-trigger", "PFX-dp-pop", "PFX-dp-presets", "PFX-dp-day"]),

    # ------------------------------------------------------------------ BADGES
    dict(slug="badges-and-tags", title="Badges and tags", maturity="stable",
         summary="Badges label status or category. Tags can be removed by the user.",
         when=["Badge: status (Approved, Pending) or a count.", "Tag: a filter or keyword the user can remove."],
         anatomy=["Container", "Icon (optional)", "Label", "Remove button (tags)"],
         args=[A("label", "text", None, "Approved", "string", "Badge text."),
               A("tone", "select", ["primary", "secondary", "success", "warning", "error", "neutral", "solid"], "success", "string", "Meaning and colour.", "Appearance"),
               A("icon", "select", ["none", "check", "clock", "x", "star", "tag"], "check", "string", "Lucide icon.", "Icon"),
               A("removable", "boolean", None, False, "boolean", "Adds a remove button (tag).", "Behaviour")],
         template=r"""(a) => `<span class="PFX-badge${a.tone === 'primary' ? '' : ' PFX-badge--' + a.tone}">${a.icon !== 'none' ? ic(a.icon) : ''}${a.label}${a.removable ? `<button type="button" class="PFX-tag-remove" aria-label="Remove ${a.label}">${ic('x')}</button>` : ''}</span>`""",
         states=[("Badge", {}), ("With count", {"label": "12", "icon": "none", "tone": "solid"}), ("Tag", {"label": "Dubai", "tone": "neutral", "icon": "none", "removable": True})],
         variants=["badge"],
         do=["Use one or two words.", "Match colour to meaning."],
         dont=["Don't make badges clickable.", "Don't rely on colour alone."],
         a11y=["Text carries the meaning, not colour.", "Remove buttons have aria-label=\"Remove <label>\"."],
         keys=[("Tab", "Moves to a tag's remove button"), ("Enter", "Removes the tag")],
         tokens=["--badge-radius", "--success-100", "--success-800"],
         related=["chips", "avatars", "tables-and-data-grids"],
         classes=["PFX-badge", "PFX-badge--secondary", "PFX-badge--success", "PFX-badge--warning", "PFX-badge--error", "PFX-badge--neutral", "PFX-badge--solid", "PFX-tag-remove"]),

    # ------------------------------------------------------------------ CHIPS
    dict(slug="chips", title="Chips", maturity="stable",
         summary="Light, tinted pills to filter a list, pick options or show values the user entered.",
         when=["Filter chips: quick multi-select filters above a list.", "Choice chips: pick one or more options in a small set.",
               "Input chips: values the user typed or picked, each removable."],
         anatomy=["Container (light tint)", "Leading icon (optional)", "Label", "Count (optional)", "Remove button (input chips)"],
         args=[A("label", "text", None, "Dubai", "string", "Chip text."),
               A("icon", "select", ["none", "map-pin", "tag", "star", "calendar", "user", "circle-check"], "map-pin", "string", "Lucide icon before the label.", "Icon"),
               A("tone", "select", ["neutral", "primary", "success", "warning", "error", "info"], "neutral", "string", "Colour of the light tint.", "Appearance"),
               A("size", "inline-radio", ["sm", "md", "lg"], "md", "string", "24, 28 or 32 px high.", "Appearance"),
               A("state", "select", ["default", "hover", "pressed", "focus", "selected", "disabled"], "default", "string", "Interaction state.", "State"),
               A("count", "text", None, "", "string", "Optional count after the label.", "Content"),
               A("removable", "boolean", None, False, "boolean", "Input chip with a remove button.", "Behaviour")],
         template=r"""(a) => {
  const sel = a.state === 'selected', dis = a.state === 'disabled';
  const mod = { hover: ' is-hover', pressed: ' is-active', focus: ' is-focus' }[a.state] || '';
  const cls = `PFX-chip${a.tone !== 'neutral' ? ' PFX-chip--' + a.tone : ''}${a.size !== 'md' ? ' PFX-chip--' + a.size : ''}${mod}`;
  const lead = a.icon !== 'none' ? ic(a.icon) : sel ? ic('check') : '';
  const inner = `${lead}<span>${a.label}</span>${a.count ? `<span class="PFX-chip__count">${a.count}</span>` : ''}`;
  return a.removable
    ? `<span class="${cls} PFX-chip--input${sel ? ' is-selected' : ''}"${dis ? ' aria-disabled="true"' : ''}>${inner}<button type="button" class="PFX-chip__remove" aria-label="Remove ${a.label}"${dis ? ' disabled' : ''} data-chip-remove>${ic('x')}</button></span>`
    : `<button type="button" class="${cls}" aria-pressed="${sel}"${dis ? ' disabled' : ''} data-chip-toggle>${inner}</button>`;
}""",
         states=[("Default", {}), ("Hover", {"state": "hover"}), ("Pressed", {"state": "pressed"}), ("Focus", {"state": "focus"}),
                 ("Selected", {"state": "selected"}), ("Disabled", {"state": "disabled"}),
                 ("No icon", {"icon": "none"}), ("No icon, selected", {"icon": "none", "state": "selected"}), ("Removable", {"removable": True})],
         variants=["chip"],
         do=["Keep labels to one or two words.", "Show a check when a chip without an icon is selected.", "Group related chips in one row with a label."],
         dont=["Don't use chips for main actions: use buttons.", "Don't mix filter chips and input chips in one row."],
         a11y=["Toggle chips are buttons with aria-pressed.", "Remove buttons have aria-label=\"Remove <label>\".", "Selected state uses a border and a check, not colour alone."],
         keys=[("Tab", "Moves between chips"), ("Enter / Space", "Toggles a chip or removes an input chip")],
         tokens=["--neutral-100", "--neutral-200", "--primary-50", "--primary-200", "--focus-ring"],
         related=["badges-and-tags", "select-and-dropdown"],
         classes=["PFX-chip", "PFX-chip-group", "PFX-chip--sm", "PFX-chip--lg", "PFX-chip--primary", "PFX-chip--input", "PFX-chip__count", "PFX-chip__remove"]),

    # ------------------------------------------------------------------ AVATARS
    dict(slug="avatars", title="Avatars", maturity="stable",
         summary="Avatars show a person or team with a photo or initials.",
         when=["Use next to a name in lists, headers and comments."],
         anatomy=["Container", "Image or initials", "Status dot (optional)"],
         args=[A("photo", "boolean", None, True, "boolean", "Show the photo. Off shows initials."),
               A("initials", "text", None, "AK", "string", "Shown when there is no photo."),
               A("size", "inline-radio", ["sm", "md", "lg"], "md", "string", "Size.", "Appearance"),
               A("shape", "inline-radio", ["circle", "square"], "circle", "string", "Shape.", "Appearance"),
               A("status", "select", ["none", "online", "away", "busy"], "online", "string", "Presence dot.", "State")],
         template=r"""(a) => `<span class="PFX-avatar-wrap"><span class="PFX-avatar${a.size !== 'md' ? ' PFX-avatar--' + a.size : ''}${a.shape === 'square' ? ' PFX-avatar--square' : ''}" role="img" aria-label="${a.initials}${a.status !== 'none' ? ', ' + a.status : ''}">${a.photo ? '<img src="./AVATAR_URL" alt="">' : a.initials}</span>${a.status !== 'none' ? `<span class="PFX-avatar-status PFX-avatar-status--${a.status}" aria-hidden="true"></span>` : ''}</span>`""",
         states=[("Online", {}), ("Away", {"status": "away"}), ("Busy", {"status": "busy"}), ("Initials", {"photo": False, "status": "none"})],
         variants=["avatar"],
         do=["Use initials when there is no photo."],
         dont=["Don't use the avatar as the only label for a person."],
         a11y=["Name and status in aria-label or visible text nearby."],
         keys=[],
         tokens=["--primary-100", "--primary-800", "--radius-md"],
         related=["badges-and-tags"],
         classes=["PFX-avatar", "PFX-avatar--sm", "PFX-avatar--lg", "PFX-avatar--square", "PFX-avatar-group", "PFX-avatar-status"]),

    # ------------------------------------------------------------------ CARDS
    dict(slug="cards", title="Cards", maturity="stable",
         summary="Cards group related content and actions into one block.",
         when=["Use for items people scan and compare: services, records, summaries."],
         anatomy=["Container", "Media (optional)", "Badge (optional)", "Title", "Body", "Action"],
         args=[A("variant", "inline-radio", ["default", "filled", "media"], "default", "string", "Card style.", "Appearance"),
               A("badge", "text", None, "Service", "string", "Badge text; empty hides it."),
               A("title", "text", None, "Renew a licence", "string", "Card title."),
               A("body", "text", None, "Renew online in about 10 minutes.", "string", "Short description."),
               A("action", "text", None, "Start now", "string", "Action link text; empty hides it.")],
         template=r"""(a) => {
  const body = `${a.badge ? `<span class="PFX-badge">${a.badge}</span>` : ''}<h3>${a.title}</h3><p>${a.body}</p>${a.action ? `<a class="PFX-link" href="#">${a.action}</a>` : ''}`;
  if (a.variant === 'media') return `<article class="PFX-card PFX-card--media" style="max-width:340px"><div class="PFX-ratio PFX-ratio--16x9" style="border-radius:0"></div><div class="PFX-card__body">${body}</div></article>`;
  return `<article class="PFX-card${a.variant === 'filled' ? ' PFX-card--filled' : ''}" style="max-width:340px">${body}</article>`;
}""",
         states=[],
         variants=["card", "stat-card", "blockquote"],
         do=["Keep cards in a group the same structure.", "One main action per card."],
         dont=["Don't nest cards.", "Don't use cards just to add a border."],
         a11y=["Each card has a heading.", "If the whole card is clickable, use one link, not many."],
         keys=[],
         tokens=["--card-radius", "--card-shadow", "--card-border", "--card-pad"],
         related=["badges-and-tags", "empty-states"],
         classes=["PFX-card", "PFX-card--filled", "PFX-card--media", "PFX-card__body", "PFX-stat", "PFX-blockquote"]),

    # ------------------------------------------------------------------ TABS
    dict(slug="tabs", title="Tabs", maturity="stable",
         summary="Tabs switch between related views in the same space.",
         when=["Use for 2–6 related views of the same item."],
         anatomy=["Tab list", "Tab", "Active indicator", "Panel"],
         args=[A("style", "inline-radio", ["underline", "pills"], "underline", "string", "Tab style.", "Appearance"),
               A("tabs", "text", None, "Overview, Requirements, Fees", "string (comma separated)", "Tab labels."),
               A("selected", "number", None, 0, "number", "Index of the active tab.", "State")],
         template=r"""(a) => {
  const t = csv(a.tabs); const s = Math.min(Number(a.selected) || 0, t.length - 1);
  return `<div class="PFX-tabs${a.style === 'pills' ? ' PFX-tabs--pills' : ''}" data-tabs><div role="tablist" aria-label="Tabs">${t.map((x, i) => `<button role="tab" aria-selected="${i === s}"${i === s ? '' : ' tabindex="-1"'}>${x}</button>`).join('')}</div>${t.map((x, i) => `<div role="tabpanel"${i === s ? '' : ' hidden'}>Content for ${x}.</div>`).join('')}</div>`;
}""",
         states=[],
         variants=["tabs"],
         do=["Use short labels.", "Order tabs by importance."],
         dont=["Don't use tabs for steps in a process.", "Don't nest tabs."],
         a11y=["ARIA tabs pattern: tablist, tab, tabpanel.", "Only the active tab is in the tab order."],
         keys=[("Arrow left / right", "Move between tabs (mirrored in RTL)"), ("Tab", "Moves into the panel")],
         tokens=["--color-primary", "--primary-100", "--border"],
         related=["navigation", "accordion"],
         classes=["PFX-tabs", "PFX-tabs--pills"]),

    # ------------------------------------------------------------------ ACCORDION
    dict(slug="accordion", title="Accordion", maturity="stable",
         summary="Stacked headings that show or hide content.",
         when=["Use to shorten long pages: FAQs, settings groups."],
         anatomy=["Container", "Summary row", "Indicator", "Body"],
         args=[A("items", "number", None, 3, "number", "Number of items."),
               A("openFirst", "boolean", None, True, "boolean", "First item open.", "State"),
               A("exclusive", "boolean", None, False, "boolean", "Only one item open at a time.", "Behaviour")],
         template=r"""(a) => {
  const n = Math.max(1, Math.min(8, Number(a.items) || 1)); const g = 'acc-' + Math.random().toString(36).slice(2, 6);
  const q = ['Who can apply?', 'How long does it take?', 'What does it cost?', 'Can I save and continue later?', 'Which documents do I need?', 'Can I cancel?', 'How do I get help?', 'Is my data safe?'];
  return `<div class="PFX-accordion">${Array.from({ length: n }, (_, i) => `<details${a.exclusive ? ` name="${g}"` : ''}${i === 0 && a.openFirst ? ' open' : ''}><summary>${q[i]}</summary><div class="PFX-accordion__body">Answer ${i + 1} in one or two short sentences.</div></details>`).join('')}</div>`;
}""",
         states=[],
         variants=["accordion"],
         do=["Keep summary text short and specific."],
         dont=["Don't hide content everyone must read.", "Don't nest accordions."],
         a11y=["Native details/summary.", "Enter or Space toggles."],
         keys=[("Enter / Space", "Opens or closes an item")],
         tokens=["--border", "--primary-600"],
         related=["tabs"],
         classes=["PFX-accordion", "PFX-accordion__body"]),

    # ------------------------------------------------------------------ TABLES
    dict(slug="tables-and-data-grids", title="Data table", maturity="stable",
         summary="A simple table for short reference lists, and a dynamic data table for dense data grids: pinned columns, sort, search, filter chips, inline edits and pagination. Neutral colours, so it sits in any screen.",
         when=["Simple table: short, read-only lists that fit the screen, such as a legend or a summary.",
               "Data table: many columns or rows, people compare, sort, filter and edit values in place.",
               "Data table: rows that need states, such as not planned or missing data.",
               "Not for layout, and not for two or three values: use a description list or cards."],
         anatomy=["Toolbar: icon, title and count badge, search with icon, status chip that filters, Filter (outline) and Export (filled)",
                  "Header row: uppercase, small, semi-bold labels on a muted surface; sort arrow on sortable columns; pin on every header; sticky on vertical scroll",
                  "Pinned columns: pinning a column pins every column up to it; a divider shadow shows once you scroll sideways",
                  "Checkbox column: the system checkbox, always pinned; the header box selects the page and shows a mixed state",
                  "Body rows: one cell type per column (text, code, number, currency, empty, select-compact, select-pill, status-pill, two-line, input, action)",
                  "Row states: default, hover, selected, focused, disabled (not planned), warning (missing data), editing",
                  "Footer: Unfreeze with an info tooltip, rows per page, the range (“1–10 of 24”) and pagination"],
         args=[A("variant", "inline-radio", ["dynamic", "simple"], "dynamic", "'dynamic' | 'simple'", "Dynamic data table or simple table.", "Appearance"),
               A("density", "inline-radio", ["default", "compact"], "default", "'default' | 'compact'", "Row height and padding.", "Appearance"),
               A("pinnedUntil", "select", ["none", "priority", "programme", "station", "plan", "part"], "station", "string | null", "Pins every column up to this one.", "Behaviour"),
               A("sort", "select", ["none", "part-asc", "desc-asc", "value-desc", "stock-desc"], "none", "{ id, dir } | null", "Sorted column and direction.", "Behaviour"),
               A("search", "text", None, "", "string", "Client-side search on part number, description and mission.", "Behaviour"),
               A("pageSize", "select", [0, 10, 25], 10, "number", "Rows per page. 0 turns pagination off.", "Behaviour"),
               A("selectable", "boolean", None, True, "boolean", "Adds the checkbox column.", "Behaviour"),
               A("missingOnly", "boolean", None, False, "boolean", "Turns on the Missing data filter chip.", "Behaviour"),
               A("state", "inline-radio", ["data", "loading", "empty"], "data", "'data' | 'loading' | 'empty'", "Data, skeleton rows or empty state.", "State"),
               A("toolbar", "boolean", None, True, "boolean", "Shows the toolbar.", "Content")],
         template=r"""(a) => {
  if (a.variant === 'simple') {
    const rows = [[0, 'Critical path', 'Plan A applies', 9], [1, 'Mission support', 'Plan B applies', 11], [2, 'Long lead', 'Plan B applies', 0], [3, 'Supplied by a partner', 'Not planned', 2], [4, 'Retired, no future need', 'Not planned', 2]];
    return `<div class="PFX-table-wrap"><table class="PFX-table PFX-table--lines${a.density === 'compact' ? ' PFX-table--compact' : ''}"><thead><tr><th scope="col">Priority</th><th scope="col">Description</th><th scope="col">Supply plan</th><th scope="col" class="num">Parts</th></tr></thead><tbody>${rows.map((r) => `<tr><td><span class="PFX-badge PFX-badge--neutral">${r[0]}</span></td><td>${r[1]}</td><td class="is-muted">${r[2]}</td><td class="num">${r[3]}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const [sid, sdir] = a.sort && a.sort !== 'none' ? a.sort.split('-') : [];
  const cfg = { preset: 'planning', density: a.density, pinnedUntil: a.pinnedUntil, toolbar: a.toolbar, search: a.search || '', pageSize: Number(a.pageSize) || 0, selectable: !!a.selectable };
  if (sid) cfg.sort = { id: sid, dir: sdir };
  if (a.missingOnly) cfg.activeFilters = ['missing'];
  if (a.state === 'loading') cfg.loading = true;
  if (a.state === 'empty') cfg.rows = 'none';
  return `<div class="PFX-dt-host sb-unstyled" data-datatable='${JSON.stringify(cfg).replace(/'/g, '&#39;')}'></div>`;
}""",
         states=[],
         variants=["data-table"],
         do=["Pin the columns that identify a row (code, BU), so they stay in view.",
             "End-align numbers and currency, with tabular figures and the same decimals in a column.",
             "Show a missing value as a muted em dash, never as 0.",
             "Tie row states to a filter chip, so people can find every row that needs attention.",
             "Keep the header and the footer visible while the body scrolls."],
         dont=["Don't use the data table for short reference lists: use the simple table.",
               "Don't use colour alone for a row state: add an icon, a pill or text.",
               "Don't add brand colour inside the grid: keep it neutral and let status colours carry meaning.",
               "Don't put more than one control in a cell, or a control in a column that can't be edited.",
               "Don't truncate codes: they never wrap and never shorten.",
               "Don't auto-save a cell on every key press: commit on Enter or blur, cancel on Esc."],
         a11y=["role=\"grid\" with aria-rowcount, aria-colcount and aria-colindex; one Tab stop, then arrow keys move between cells.",
               "Enter or F2 edits a cell or opens its select; Esc cancels and returns focus to the cell.",
               "Sort buttons sit in headers with aria-sort; pin buttons say what they do (“Pin columns 1 to 4”, “Unpin this column”).",
               "Disabled rows use aria-disabled and muted text that still passes 4.5:1, in light and dark.",
               "Select menus are listboxes with aria-activedescendant; they open outside the scroll area, so they never clip.",
               "Empty and no-results states use role=\"status\"; the row count is a live region."],
         keys=[("Tab", "Moves into the grid, then out of it"), ("↑ ↓ ← →", "Moves between cells (mirrored in RTL)"), ("Home / End", "First or last cell in the row"),
               ("Ctrl + Home / End", "First or last row"), ("Page Up / Down", "Next or previous page"), ("Enter / F2", "Edits the cell, opens its select, or sorts a header"),
               ("Esc", "Cancels the edit or closes the menu"), ("Space", "Ticks the row checkbox")],
         tokens=["--table-header-bg", "--table-header-color", "--table-row-hover", "--table-row-selected", "--table-accent", "--table-row-warning", "--table-row-warning-edge",
                 "--table-cell-px", "--table-cell-py", "--table-control-height", "--table-pin-shadow", "--table-max-height", "--border", "--surface-muted", "--text-muted"],
         api=[("columns", "Column[]", "—", "id, label, type, width, align, sortable, pinnable, format, options, required, muted, placeholder, actions."),
              ("rows", "Row[]", "—", "Your records. Values keyed by column id."),
              ("rowKey", "string | (row) => string", "'id'", "Unique key per row."),
              ("title", "string", "''", "Toolbar title; the count badge shows rows.length."),
              ("pinnedUntil", "string | number | null", "null", "Pins every column up to this column id (or count)."),
              ("sort / onSortChange", "{ id, dir: 'asc' | 'desc' } | null", "null", "Sorted column. Click cycles asc → desc → none."),
              ("search / onSearchChange", "string", "''", "Client-side search on searchKeys (default: text, code and two-line columns)."),
              ("filters", "{ id, label, test(row), tone?, icon? }[]", "[]", "System chips that filter rows, with live counts."),
              ("activeFilters / onFilterChange", "string[]", "[]", "Chips that are on."),
              ("onRowChange", "({ row, rowKey, columnId, value, previous }) => void", "—", "Fires when a select or inline input commits."),
              ("rowState", "(row) => 'disabled' | 'warning' | 'selected' | null | string[]", "() => null", "Row state: disabled (not planned) mutes the row and swaps selects for a pill."),
              ("density", "'default' | 'compact'", "'default'", "Cell padding and control height."),
              ("loading", "boolean", "false", "Shows skeleton rows."),
              ("emptyState / noResultsState", "{ title, text, action?, onAction? }", "built-in", "Messages for no data and for no matches."),
              ("selectable / selected / onSelectionChange", "boolean / string[]", "false", "Checkbox column (the system checkbox), Space toggles, the header box selects the page."),
              ("height", "number | string", "var(--table-max-height)", "Max height of the scroll area; header and footer stay put."),
              ("onExport / onFilterClick / onAction", "functions, or false to hide", "CSV download", "Toolbar and action-cell callbacks."),
              ("pageSize / page / onPageChange", "number / number / (page, size) => void", "0 (off)", "Pagination with the system pagination component and a rows-per-page menu."),
              ("pageSizeOptions", "number[]", "[10, 25, 50]", "Choices in the rows-per-page menu."),
              ("titleIcon", "Lucide icon name | false", "'orbit'", "Icon before the title."),
              ("locale", "string", "browser", "Number formatting (thousand separators, decimals).")],
         react=r"""import { DataTable } from './components/data-table/DataTable';
import type { Column } from './components/data-table/data-table';

const columns: Column[] = [
  { id: 'priority', label: 'Priority', type: 'select-compact', width: 96, sortable: true, options: [0, 1, 2, 3, 4] },
  { id: 'station', label: 'Station', type: 'code', width: 96, sortable: true },
  { id: 'plan', label: 'Supply plan', type: 'select-pill', width: 256, options: [
    { value: 1, label: 'Plan A — from the flight model' }, { value: 2, label: 'Plan B — from past missions' }] },
  { id: 'part', label: 'Part number', type: 'code', width: 172, sortable: true },
  { id: 'desc', label: 'Description', type: 'text', width: 240, sortable: true },
  { id: 'mission', label: 'Mission', type: 'two-line', width: 180 },
  { id: 'stock', label: 'In stock', type: 'number', width: 104, sortable: true },
  { id: 'batch', label: 'Batch size', type: 'input', align: 'end', required: true, format: { inputMode: 'numeric' } },
  { id: 'value', label: 'Order value', type: 'currency', width: 156, format: { currency: 'AED' } },
];

<DataTable
  title="Mission parameters"
  columns={columns}
  rows={rows}
  pinnedUntil="station"
  selectable
  pageSize={10}
  sort={sort} onSortChange={setSort}
  search={q} onSearchChange={setQ}
  filters={[{ id: 'missing', label: 'Missing data', tone: 'warning', test: (r) => r.batch == null }]}
  rowState={(r) => (r.priority >= 3 ? 'disabled' : r.batch == null ? 'warning' : null)}
  onRowChange={({ rowKey, columnId, value }) => save(rowKey, columnId, value)}
/>""",
         related=["badges-and-tags", "chips", "select-and-dropdown", "empty-states", "skeleton-loaders"],
         classes=["PFX-table-wrap", "PFX-table", "PFX-table--compact", "PFX-table--lines", "PFX-dt", "PFX-dt--compact", "PFX-dt__bar", "PFX-dt__scroll", "PFX-dt-th", "PFX-dt-td", "PFX-dt-select", "PFX-dt-pill", "PFX-dt-edit", "PFX-dt__foot"]),

    # ------------------------------------------------------------------ PROGRESS
    dict(slug="progress-indicators", title="Progress indicators", maturity="stable",
         summary="Show how far a task or process has moved.",
         when=["Bar: known progress (uploads).", "Steps: multi-step flows.", "Spinner: short, unknown waits."],
         anatomy=["Track", "Bar", "Label", "Steps (optional)"],
         args=[A("type", "inline-radio", ["bar", "steps", "spinner"], "bar", "string", "Indicator type.", "Appearance"),
               A("value", "range", None, 60, "number (0–100)", "Progress value (bar)."),
               A("label", "text", None, "Uploading", "string", "Visible label."),
               A("tone", "select", ["primary", "secondary"], "primary", "string", "Bar colour.", "Appearance"),
               A("steps", "text", None, "Details, Documents, Payment, Review", "string (comma separated)", "Step names (steps)."),
               A("current", "number", None, 2, "number", "Current step index (steps).", "State")],
         template=r"""(a) => {
  if (a.type === 'spinner') return `<div style="display:flex;gap:.75rem;align-items:center"><div class="PFX-spinner" role="status" aria-label="${a.label}"></div><span>${a.label}…</span></div>`;
  if (a.type === 'steps') { const s = csv(a.steps); const c = Number(a.current) || 0;
    return `<ol class="PFX-steps" style="max-width:560px">${s.map((x, i) => `<li${i < c ? ' class="is-done"' : ''}${i === c ? ' aria-current="step"' : ''}>${x}</li>`).join('')}</ol>`; }
  const id = 'p-' + Math.random().toString(36).slice(2, 6);
  return `<div style="max-width:420px"><div class="PFX-hint" id="${id}">${a.label}: ${a.value}%</div><div class="PFX-progress${a.tone === 'secondary' ? ' PFX-progress--secondary' : ''}" role="progressbar" aria-labelledby="${id}" aria-valuenow="${a.value}" aria-valuemin="0" aria-valuemax="100"><span style="width:${a.value}%"></span></div></div>`;
}""",
         states=[("0%", {"value": 0}), ("60%", {}), ("100%", {"value": 100, "label": "Done"}), ("Steps", {"type": "steps"}), ("Spinner", {"type": "spinner", "label": "Loading"})],
         variants=["progress", "timeline"],
         do=["Say what is happening: Uploading, Saving."],
         dont=["Don't show progress for tasks under 1 second."],
         a11y=["role=\"progressbar\" with aria-valuenow.", "Spinner has role=\"status\" and a label."],
         keys=[],
         tokens=["--color-primary", "--neutral-200", "--radius-full"],
         related=["segmented-meters", "skeleton-loaders"],
         classes=["PFX-progress", "PFX-progress--secondary", "PFX-steps", "PFX-spinner", "PFX-timeline"]),

    # ------------------------------------------------------------------ SEGMENTED METER
    dict(slug="segmented-meters", title="Segmented meters", maturity="beta",
         summary="Segmented meters show a level out of a fixed number: strength, capacity, score.",
         when=["Use for a value with few levels: password strength, plan usage, rating."],
         anatomy=["Label row", "Segments", "Filled segments", "Value (optional)"],
         args=[A("label", "text", None, "Password strength", "string", "Visible label."),
               A("segments", "number", None, 5, "number", "Total segments."),
               A("filled", "number", None, 3, "number", "Filled segments.", "State"),
               A("tone", "select", ["primary", "secondary", "success", "warning", "error"], "success", "string", "Colour.", "Appearance"),
               A("valueText", "text", None, "Good", "string", "Text value shown at the end.")],
         template=r"""(a) => {
  const n = Math.max(2, Math.min(12, Number(a.segments) || 5)); const f = Math.max(0, Math.min(n, Number(a.filled) || 0));
  return `<div class="PFX-meter${a.tone === 'primary' ? '' : ' PFX-meter--' + a.tone}" role="meter" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${f}" aria-valuetext="${a.valueText || f + ' of ' + n}" aria-label="${a.label}"><div class="PFX-meter__label"><span>${a.label}</span><span>${a.valueText}</span></div><div class="PFX-meter__track">${Array.from({ length: n }, (_, i) => `<span class="PFX-meter__seg${i < f ? ' is-on' : ''}"></span>`).join('')}</div></div>`;
}""",
         states=[("Weak", {"filled": 1, "tone": "error", "valueText": "Weak"}), ("Fair", {"filled": 3, "tone": "warning", "valueText": "Fair"}), ("Strong", {"filled": 5, "tone": "success", "valueText": "Strong"})],
         variants=[("Capacity", '<div class="PFX-meter" role="meter" aria-label="Storage" aria-valuemin="0" aria-valuemax="10" aria-valuenow="7"><div class="PFX-meter__label"><span>Storage</span><span>7 of 10 GB</span></div><div class="PFX-meter__track">' + '<span class="PFX-meter__seg is-on"></span>' * 7 + '<span class="PFX-meter__seg"></span>' * 3 + '</div></div>')],
         do=["Always show the value as text too.", "Use 3–10 segments."],
         dont=["Don't use for precise numbers: use a progress bar."],
         a11y=["role=\"meter\" with aria-valuenow and aria-valuetext.", "Colour is never the only signal."],
         keys=[],
         tokens=["--color-primary", "--success-600", "--warning-500", "--error-600", "--neutral-200"],
         related=["progress-indicators"],
         classes=["PFX-meter", "PFX-meter__label", "PFX-meter__track", "PFX-meter__seg", "PFX-meter--success", "PFX-meter--warning", "PFX-meter--error"]),

    # ------------------------------------------------------------------ TOOLTIPS
    dict(slug="tooltips", title="Tooltips", maturity="stable",
         summary="Tooltips show a short label on hover or focus.",
         when=["Use to name icon-only buttons or explain a short term."],
         anatomy=["Trigger", "Tip", "Arrow (none in this system)"],
         args=[A("text", "text", None, "Download report", "string", "Tip text: a few words."),
               A("position", "inline-radio", ["top", "bottom"], "top", "string", "Where the tip appears.", "Appearance"),
               A("alwaysShow", "boolean", None, True, "boolean", "Keep visible for review.", "State")],
         template=r"""(a) => { const id = 't-' + Math.random().toString(36).slice(2, 6);
  return `<div style="padding:3rem 2rem"><span class="PFX-tooltip${a.position === 'bottom' ? ' PFX-tooltip--bottom' : ''}${a.alwaysShow ? ' PFX-tooltip--static' : ''}"><button class="PFX-btn PFX-btn--outline PFX-btn--icon" aria-describedby="${id}" aria-label="${a.text}">${ic('download')}</button><span role="tooltip" id="${id}">${a.text}</span></span></div>`; }""",
         states=[],
         variants=["tooltip"],
         do=["Keep tips to a few words."],
         dont=["Don't put key information or links in a tooltip."],
         a11y=["Shows on focus and hover.", "Linked with aria-describedby."],
         keys=[("Tab", "Focus shows the tip"), ("Esc", "Hides the tip")],
         tokens=["--neutral-900", "--radius-sm", "--text-xs"],
         related=["buttons"],
         classes=["PFX-tooltip", "PFX-tooltip--bottom"]),

    # ------------------------------------------------------------------ TOAST
    dict(slug="toast-notifications", title="Toast notifications", maturity="stable",
         summary="Toasts confirm an action, then disappear. Callouts and banners stay on the page.",
         when=["Toast: confirm a completed action.", "Callout: a message inside the page.", "Banner: a site-wide notice."],
         anatomy=["Region", "Toast", "Icon", "Message", "Action (optional)"],
         args=[A("message", "text", None, "Changes saved", "string", "Short message."),
               A("tone", "inline-radio", ["default", "success", "error", "info"], "success", "string", "Meaning.", "Appearance"),
               A("action", "text", None, "Undo", "string", "Action text; empty hides it.")],
         template=r"""(a) => { const icon = { success: 'circle-check', error: 'circle-x', info: 'info', default: 'bell' }[a.tone];
  return `<div class="PFX-toast PFX-toast--inline${a.tone === 'default' ? '' : ' PFX-toast--' + a.tone}" role="status">${ic(icon)}<span>${a.message}</span>${a.action ? `<button type="button" class="PFX-toast__action">${a.action}</button>` : ''}</div><p style="margin-top:1rem"><button class="PFX-btn PFX-btn--outline PFX-btn--sm" data-toast="${a.message}">Show live toast</button></p>`; }""",
         states=[("Success", {}), ("Error", {"tone": "error", "message": "Could not save", "action": "Retry"}), ("Info", {"tone": "info", "message": "New version available", "action": ""})],
         variants=["toast", "callout", "banner"],
         do=["Confirm what happened in a few words.", "Offer Undo for reversible actions."],
         dont=["Don't put errors that need action in a toast. Use a callout.", "Don't stack more than three toasts."],
         a11y=["Region uses role=\"status\" (polite).", "Stays at least 5 seconds; pauses on hover."],
         keys=[("Tab", "Reaches the toast action")],
         tokens=["--neutral-900", "--success-500", "--error-500", "--shadow-lg"],
         related=["dialogs-and-modals"],
         classes=["PFX-toast-region", "PFX-toast", "PFX-toast--success", "PFX-toast--error", "PFX-toast--info", "PFX-callout", "PFX-banner"]),

    # ------------------------------------------------------------------ MODALS
    dict(slug="dialogs-and-modals", title="Dialogs and modals", maturity="stable",
         summary="Dialogs ask for a decision before people continue. Drawers hold side tasks.",
         when=["Modal: confirmations and short decisions.", "Drawer: filters, details, secondary tasks."],
         anatomy=["Backdrop", "Panel", "Title", "Close button", "Body", "Actions"],
         args=[A("title", "text", None, "Delete request?", "string", "Dialog title."),
               A("body", "text", None, "REQ-1024 will be deleted. This cannot be undone.", "string", "Body text."),
               A("confirm", "text", None, "Delete", "string", "Confirm button."),
               A("cancel", "text", None, "Cancel", "string", "Cancel button."),
               A("tone", "inline-radio", ["primary", "danger"], "danger", "string", "Confirm button style.", "Appearance")],
         template=r"""(a) => { const id = 'm-' + Math.random().toString(36).slice(2, 6);
  const inner = (h) => `<div class="PFX-modal__head"><h2 id="${h}">${a.title}</h2><button class="PFX-close" data-close aria-label="Close">${ic('x')}</button></div><div class="PFX-modal__body">${a.body}</div><div class="PFX-modal__foot"><button class="PFX-btn PFX-btn--outline" data-close>${a.cancel}</button><button class="PFX-btn${a.tone === 'danger' ? ' PFX-btn--danger' : ''}" data-close>${a.confirm}</button></div>`;
  return `<div class="PFX-modal PFX-modal--static" role="dialog" aria-labelledby="${id}-s">${inner(id + '-s')}</div><p style="margin-top:1rem"><button class="PFX-btn PFX-btn--outline PFX-btn--sm" data-open="${id}">Open live dialog</button></p><dialog id="${id}" class="PFX-modal" aria-labelledby="${id}-t">${inner(id + '-t')}</dialog>`; }""",
         states=[],
         variants=["modal", "drawer"],
         do=["Title as a question for confirmations.", "Name the confirm button after the action: Delete, not OK."],
         dont=["Don't open a dialog on page load.", "Don't stack dialogs."],
         a11y=["Native dialog: focus trapped, Esc closes.", "Focus returns to the trigger.", "aria-labelledby points at the title."],
         keys=[("Esc", "Closes"), ("Tab", "Cycles inside the dialog")],
         tokens=["--surface", "--surface-muted", "--radius-lg", "--shadow-lg"],
         related=["buttons", "toast-notifications"],
         classes=["PFX-modal", "PFX-modal__head", "PFX-modal__body", "PFX-modal__foot", "PFX-drawer", "PFX-close"]),

    # ------------------------------------------------------------------ NAVIGATION
    dict(slug="navigation", title="Navigation", maturity="stable",
         summary="App bar, side navigation, breadcrumbs, navbar, pagination and links.",
         when=["Side navigation: main sections of the app.", "App bar: product name, search, user menu.", "Breadcrumbs: deep hierarchies."],
         anatomy=["Container", "Section label", "Item (icon + label + count)", "Current item"],
         args=[A("items", "text", None, "Dashboard, Requests, Reports, Settings", "string (comma separated)", "Item labels."),
               A("icons", "text", None, "layout-dashboard, inbox, chart-column, settings", "string (comma separated)", "Lucide icon per item.", "Icon"),
               A("active", "number", None, 0, "number", "Index of the current page.", "State"),
               A("collapsed", "boolean", None, False, "boolean", "Icon-only rail.", "Appearance"),
               A("counts", "boolean", None, True, "boolean", "Shows a count on the second item.", "Content")],
         template=r"""(a) => { const it = csv(a.items), icn = csv(a.icons);
  return `<nav class="PFX-sidenav${a.collapsed ? ' PFX-sidenav--collapsed' : ''}" aria-label="Main">${it.map((x, i) => `<a href="#"${i === Number(a.active) ? ' aria-current="page"' : ''}${a.collapsed ? ` aria-label="${x}"` : ''}>${ic(icn[i] || 'circle')}<span>${x}</span>${a.counts && i === 1 ? '<b class="count">12</b>' : ''}</a>`).join('')}</nav>`; }""",
         states=[("Expanded", {}), ("Collapsed", {"collapsed": True})],
         variants=["app-bar", "side-nav", "breadcrumbs", "navbar", "pagination", "link"],
         do=["5–9 top-level items.", "Keep the same navigation on every screen."],
         dont=["Don't nest more than one level.", "Don't mix links and buttons in one menu."],
         a11y=["nav landmark with aria-label.", "aria-current=\"page\" on the current item.", "Collapsed items keep an aria-label."],
         keys=[("Tab", "Moves through items")],
         tokens=["--surface-muted", "--primary-100", "--primary-800", "--radius-md"],
         related=["tabs", "breadcrumbs"],
         classes=["PFX-appbar", "PFX-sidenav", "PFX-sidenav--collapsed", "PFX-breadcrumbs", "PFX-navbar", "PFX-pagination", "PFX-link"]),

    # ------------------------------------------------------------------ EMPTY STATES
    dict(slug="empty-states", title="Empty states", maturity="stable",
         summary="Every case where a screen or area has nothing to show: first use, no results, filters, all done, errors, offline, no access, not found, set-up, upload, notifications, select an item, no data, coming soon, trash and maintenance. Each has a flat illustration and clear next steps.",
         when=["First use: nothing created yet. Lead with the action that creates the first item.",
               "No results or no filter matches: say what was searched, and offer to clear it.",
               "All done: celebrate briefly; no action needed.",
               "Errors, offline, maintenance: say what happened and offer to retry or check status.",
               "No access or not found: explain, and offer a way out (request access, go home).",
               "Set-up, upload, coming soon: show the first step.",
               "Select an item: guide the eye in master-detail layouts.",
               "Use page size for whole screens, section size inside a page, compact in cards, side panels and table bodies."],
         anatomy=["Illustration: flat, neutral, one brand accent, decorative", "Title: what is missing (h2 on a page, h3 in a section)", "Message: why, and what to do next", "Primary action (optional)", "Secondary action (optional, ghost)"],
         args=[A("scenario", "select", ["first-use", "no-results", "no-filter-results", "all-done", "error", "offline", "no-access", "not-found", "setup", "upload", "notifications", "select", "no-data", "coming-soon", "trash", "maintenance"], "first-use", "string", "Which empty case.", "Content"),
               A("size", "inline-radio", ["page", "section", "compact"], "section", "'page' | 'section' | 'compact'", "Whole screen, area in a page, or a small panel.", "Appearance"),
               A("visual", "inline-radio", ["illustration", "icon", "none"], "illustration", "'illustration' | 'icon' | 'none'", "Flat illustration, Lucide icon, or text only.", "Appearance"),
               A("actions", "boolean", None, True, "boolean", "Shows the buttons.", "Content")],
         template=r"""(a) => { const D = @@ES_DATA@@;
  const [icon, title, msg, a1, a2] = D.s[a.scenario] || D.s['first-use'];
  const sm = a.size === 'compact';
  const vis = a.visual === 'illustration' ? `<svg class="PFX-empty__art" viewBox="0 0 160 120" width="${a.size === 'page' ? 200 : sm ? 64 : 160}" height="${a.size === 'page' ? 150 : sm ? 48 : 120}" aria-hidden="true" focusable="false">${D.art[a.scenario]}</svg>`
    : a.visual === 'icon' ? `<div class="PFX-empty__icon">${ic(icon)}</div>` : '';
  const acts = a.actions && (a1 || a2) ? `<div class="PFX-empty__actions">${a1 ? `<button type="button" class="PFX-btn${sm ? ' PFX-btn--sm' : ''}">${a1}</button>` : ''}${a2 ? `<button type="button" class="PFX-btn PFX-btn--ghost${sm ? ' PFX-btn--sm' : ''}">${a2}</button>` : ''}</div>` : '';
  const h = a.size === 'page' ? 'h2' : 'h3';
  const role = ['error', 'offline'].includes(a.scenario) ? 'alert' : 'status';
  return `<div class="PFX-empty PFX-empty--${a.size}" role="${role}">${vis}<div class="PFX-empty__body"><${h} class="PFX-empty__title">${title}</${h}><p class="PFX-empty__text">${msg}</p>${acts}</div></div>`; }""".replace("@@ES_DATA@@", __import__("empty_states").js_data()),
         states=[(t, {"scenario": k}) for k, _i, t, *_r in __import__("empty_states").SCENARIOS],
         variants=["empty-state"],
         do=["Say what is missing and what to do next.", "Offer one clear primary action, and at most one secondary.", "Keep search words in the message, so people see what they searched.", "Use the compact size inside tables, cards and side panels."],
         dont=["Don't leave a screen blank.", "Don't blame the user (“You entered…”).", "Don't use an illustration in small spaces.", "Don't show an empty state while data is still loading: use a skeleton."],
         a11y=["Container uses role=\"status\"; error and offline use role=\"alert\".", "Illustrations are decorative (aria-hidden); the title carries the meaning.", "Titles fit the page outline: h2 for a page, h3 inside a section.", "Actions are real buttons, reachable by keyboard."],
         keys=[("Tab", "Moves to the actions")],
         tokens=["--neutral-100", "--neutral-300", "--neutral-900", "--color-primary", "--surface", "--text-muted"],
         related=["tables-and-data-grids", "skeleton-loaders", "toast-notifications"],
         classes=["PFX-empty", "PFX-empty--page", "PFX-empty--compact", "PFX-empty__art", "PFX-empty__icon", "PFX-empty__body", "PFX-empty__title", "PFX-empty__text", "PFX-empty__actions"]),

    # ------------------------------------------------------------------ SKELETON
    dict(slug="skeleton-loaders", title="Skeleton loaders", maturity="beta",
         summary="Skeletons show the shape of content while it loads.",
         when=["Use for loads over 300 ms where the layout is known."],
         anatomy=["Block shapes", "Shimmer (optional)"],
         args=[A("type", "inline-radio", ["text", "card", "list", "table"], "card", "string", "Shape.", "Appearance"),
               A("lines", "number", None, 3, "number", "Text lines."),
               A("animated", "boolean", None, True, "boolean", "Shimmer animation (off with reduced motion).", "Behaviour")],
         template=r"""(a) => { const k = `PFX-skeleton${a.animated ? ' PFX-skeleton--animated' : ''}`;
  const line = (w) => `<span class="${k}" style="width:${w}%"></span>`;
  const lines = (n) => Array.from({ length: Math.max(1, Number(n) || 1) }, (_, i) => line(i === n - 1 ? 60 : 100 - i * 6)).join('');
  let inner;
  if (a.type === 'text') inner = `<div style="display:grid;gap:.6rem;max-width:420px">${lines(a.lines)}</div>`;
  else if (a.type === 'list') inner = `<div style="display:grid;gap:1rem;max-width:420px">${[1, 2, 3].map(() => `<div style="display:flex;gap:.75rem;align-items:center"><span class="${k} PFX-skeleton--circle" style="width:40px;height:40px"></span><div style="flex:1;display:grid;gap:.4rem">${line(70)}${line(40)}</div></div>`).join('')}</div>`;
  else if (a.type === 'table') inner = `<div style="display:grid;gap:.75rem;max-width:560px">${[1, 2, 3, 4].map(() => `<div style="display:grid;grid-template-columns:2fr 2fr 1fr 1fr;gap:1rem">${line(90)}${line(70)}${line(60)}${line(80)}</div>`).join('')}</div>`;
  else inner = `<div class="PFX-card" style="max-width:340px"><span class="${k}" style="height:140px;border-radius:var(--radius-md)"></span>${line(60)}${lines(a.lines)}</div>`;
  return `<div role="status" aria-label="Loading">${inner}<span class="sr-only">Loading…</span></div>`; }""",
         states=[("Text", {"type": "text"}), ("List", {"type": "list"}), ("Card", {})],
         variants=[],
         do=["Match the real layout.", "Swap in content all at once."],
         dont=["Don't use for loads under 300 ms.", "Don't animate when reduced motion is on."],
         a11y=["Container has role=\"status\" and a Loading label.", "Animation stops with prefers-reduced-motion."],
         keys=[],
         tokens=["--neutral-200", "--neutral-100", "--radius-sm"],
         related=["progress-indicators", "empty-states"],
         classes=["PFX-skeleton", "PFX-skeleton--animated", "PFX-skeleton--circle"]),
]
