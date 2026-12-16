// Select and dropdown: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const id = 's-' + Math.random().toString(36).slice(2, 7);
  const tick = '<svg class="vwo-cselect__tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const box = '<span class="vwo-cselect__box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>';
  const opts = csv(a.options).map((o) => `<li role="option" class="vwo-cselect__opt" data-value="${o}" aria-selected="false">${a.multiple ? box : ''}<span class="vwo-cselect__label"><span>${o}</span></span>${a.multiple ? '' : tick}</li>`).join('');
  const srch = a.searchable ? `<div class="vwo-cselect__search"><i data-lucide="search" class="vwo-icon" aria-hidden="true"></i><input type="text" placeholder="Search" aria-label="Search ${a.label}" autocomplete="off"></div>` : '';
  const err = a.state === 'error' ? `<span class="vwo-error-msg" id="${id}-e">Choose an option</span>` : '';
  const hint = a.hint ? `<span class="vwo-hint" id="${id}-h">${a.hint}</span>` : '';
  const desc = [a.hint && `${id}-h`, err && `${id}-e`].filter(Boolean).join(' ');
  return `<div class="vwo-field" style="max-width:340px"><span class="vwo-label" id="${id}-l">${a.label}</span><div class="vwo-cselect" data-select${a.multiple ? ' data-multiple' : ''} data-placeholder="${a.placeholder}"><button type="button" class="vwo-cselect__trigger${a.state === 'focus' ? ' is-focus' : ''}" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}-l ${id}-v"${desc ? ` aria-describedby="${desc}"` : ''}${a.state === 'error' ? ' aria-invalid="true"' : ''}${a.disabled ? ' disabled' : ''}><span class="vwo-cselect__value is-placeholder" id="${id}-v">${a.placeholder}</span><i data-lucide="chevrons-up-down" class="vwo-icon" aria-hidden="true"></i></button><div class="vwo-cselect__pop" hidden>${srch}<ul class="vwo-cselect__list" role="listbox" id="${id}-lb" aria-labelledby="${id}-l"${a.multiple ? ' aria-multiselectable="true"' : ''} tabindex="-1">${opts}</ul></div></div>${err}${hint}</div>`;
};

const defaults = {
  "label": "City",
  "placeholder": "Choose a city",
  "options": "Abu Dhabi, Ajman, Dubai, Fujairah, Ras Al Khaimah, Sharjah",
  "searchable": false,
  "multiple": false,
  "hint": "",
  "state": "default",
  "disabled": false
};

export default {
  title: "Stories/Components/Forms/Select and dropdown",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "label": {
    "description": "Visible label.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"City\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "placeholder": {
    "description": "Shown when nothing is picked.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Choose a city\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "options": {
    "description": "Options.",
    "table": {
      "type": {
        "summary": "string (comma separated)"
      },
      "defaultValue": {
        "summary": "\"Abu Dhabi, Ajman, Dubai, Fujairah, Ras Al Khaimah, Sharjah\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "searchable": {
    "description": "Adds a search field to the list.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "Content"
    },
    "control": "boolean"
  },
  "multiple": {
    "description": "Lets people pick more than one.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "Content"
    },
    "control": "boolean"
  },
  "hint": {
    "description": "Helper text.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "state": {
    "description": "Force a state for review.",
    "table": {
      "type": {
        "summary": "'default' | 'focus' | 'error'"
      },
      "defaultValue": {
        "summary": "\"default\""
      },
      "category": "State"
    },
    "control": "inline-radio",
    "options": [
      "default",
      "focus",
      "error"
    ]
  },
  "disabled": {
    "description": "Disables the field.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "State"
    },
    "control": "boolean"
  },
  "dir": {
    "control": "inline-radio",
    "options": [
      "auto",
      "ltr",
      "rtl"
    ],
    "description": "Preview direction (LTR / RTL).",
    "table": {
      "category": "Preview",
      "defaultValue": {
        "summary": "'auto'"
      }
    }
  },
  "theme": {
    "control": "inline-radio",
    "options": [
      "auto",
      "light",
      "dark"
    ],
    "description": "Preview theme.",
    "table": {
      "category": "Preview",
      "defaultValue": {
        "summary": "'auto'"
      }
    }
  }
},
  render: (a) => template(a),
  parameters: {
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Select picks one value from a list. Dropdown menus show actions." } },
  },
  decorators: [
    (story, ctx) => {
      const html = story();
      requestAnimationFrame(() => init());
      const a = ctx.args || {};
      const dir = a.dir && a.dir !== 'auto' ? ` dir="${a.dir}"` : '';
      const th = a.theme && a.theme !== 'auto' ? ` data-theme="${a.theme}"` : '';
      return `<div class="ds-preview"${dir}${th}>${html}</div>`;
    },
  ],
};

export const Playground = {};

export const States = {
  name: 'Interaction states',
  parameters: { controls: { disable: true } },
  render: () => `<div class="ds-states">${[["Default", {}], ["Focus", {"state": "focus"}], ["Error", {"state": "error"}], ["Disabled", {"disabled": true}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VSelectSingleSelect = {
  name: "Select: Single select",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:340px\"><div class=\"vwo-field\"><span class=\"vwo-label\" id=\"cs1-l\">City</span><div class=\"vwo-cselect\" data-select data-placeholder=\"Choose a city\"><button type=\"button\" class=\"vwo-cselect__trigger\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-labelledby=\"cs1-l cs1-v\" aria-describedby=\"cs1-h\"><span class=\"vwo-cselect__value is-placeholder\" id=\"cs1-v\">Choose a city</span><i data-lucide=\"chevrons-up-down\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button><div class=\"vwo-cselect__pop\" hidden><ul class=\"vwo-cselect__list\" role=\"listbox\" aria-labelledby=\"cs1-l\" tabindex=\"-1\"><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Abu Dhabi\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Abu Dhabi</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Ajman\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Ajman</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Dubai\" aria-selected=\"true\"><span class=\"vwo-cselect__label\"><span>Dubai</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Fujairah\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Fujairah</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Ras Al Khaimah\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Ras Al Khaimah</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Sharjah\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Sharjah</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Umm Al Quwain\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Umm Al Quwain</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li></ul></div></div><span class=\"vwo-hint\" id=\"cs1-h\">Where the service takes place</span></div></div>",
};

export const VSelectStates = {
  name: "Select: States",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:340px\"><div class=\"vwo-field\"><span class=\"vwo-label\" id=\"cs6-l\">Priority</span><div class=\"vwo-cselect\" data-select data-placeholder=\"Choose a priority\"><button type=\"button\" class=\"vwo-cselect__trigger\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-labelledby=\"cs6-l cs6-v\" aria-describedby=\"cs6-e\" aria-invalid=\"true\"><span class=\"vwo-cselect__value is-placeholder\" id=\"cs6-v\">Choose a priority</span><i data-lucide=\"chevrons-up-down\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button><div class=\"vwo-cselect__pop\" hidden><ul class=\"vwo-cselect__list\" role=\"listbox\" aria-labelledby=\"cs6-l\" tabindex=\"-1\"><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Low\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Low</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Medium\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Medium</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"High\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>High</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li></ul></div></div><span class=\"vwo-error-msg\" id=\"cs6-e\">Choose a priority</span></div><div class=\"vwo-field\"><span class=\"vwo-label\" id=\"cs7-l\">Team</span><div class=\"vwo-cselect\" data-select data-placeholder=\"Support\"><button type=\"button\" class=\"vwo-cselect__trigger\" aria-haspopup=\"listbox\" aria-expanded=\"false\" aria-labelledby=\"cs7-l cs7-v\" disabled><span class=\"vwo-cselect__value is-placeholder\" id=\"cs7-v\">Support</span><i data-lucide=\"chevrons-up-down\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button><div class=\"vwo-cselect__pop\" hidden><ul class=\"vwo-cselect__list\" role=\"listbox\" aria-labelledby=\"cs7-l\" tabindex=\"-1\"><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Sales\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Sales</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li><li role=\"option\" class=\"vwo-cselect__opt\" data-value=\"Support\" aria-selected=\"false\"><span class=\"vwo-cselect__label\"><span>Support</span></span><svg class=\"vwo-cselect__tick\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"/></svg></li></ul></div></div></div></div>",
};

export const VDropdownActionMenu = {
  name: "Dropdown: Action menu",
  parameters: { controls: { disable: true } },
  render: () => "<details class=\"vwo-dropdown\"><summary class=\"vwo-btn vwo-btn--outline\">Actions <i data-lucide=\"chevron-down\" class=\"vwo-icon\" aria-hidden=\"true\"></i></summary><ul class=\"vwo-dropdown__menu\" role=\"menu\"><li class=\"vwo-dropdown__label\" role=\"presentation\">Request</li><li><button type=\"button\" role=\"menuitem\"><i data-lucide=\"pencil\" class=\"vwo-icon\" aria-hidden=\"true\"></i>Edit<kbd>E</kbd></button></li><li><button type=\"button\" role=\"menuitem\"><i data-lucide=\"copy\" class=\"vwo-icon\" aria-hidden=\"true\"></i>Duplicate<kbd>\u2318D</kbd></button></li><li><button type=\"button\" role=\"menuitem\"><i data-lucide=\"share-2\" class=\"vwo-icon\" aria-hidden=\"true\"></i>Share</button></li><li class=\"vwo-dropdown__sep\" role=\"separator\"></li><li><button type=\"button\" role=\"menuitem\" class=\"is-danger\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" aria-hidden=\"true\"></i>Delete</button></li></ul></details>",
};

export const VPopoverDefault = {
  name: "Popover: Default",
  parameters: { controls: { disable: true } },
  render: () => "<details class=\"vwo-popover\"><summary class=\"vwo-btn vwo-btn--ghost\">What is this?</summary><div class=\"vwo-popover__panel\"><h4>Reference number</h4><p class=\"vwo-hint\">You can find it in the email we sent you.</p></div></details>",
};
