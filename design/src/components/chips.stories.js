// Chips: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const sel = a.state === 'selected', dis = a.state === 'disabled';
  const mod = { hover: ' is-hover', pressed: ' is-active', focus: ' is-focus' }[a.state] || '';
  const cls = `vwo-chip${a.tone !== 'neutral' ? ' vwo-chip--' + a.tone : ''}${a.size !== 'md' ? ' vwo-chip--' + a.size : ''}${mod}`;
  const lead = a.icon !== 'none' ? ic(a.icon) : sel ? ic('check') : '';
  const inner = `${lead}<span>${a.label}</span>${a.count ? `<span class="vwo-chip__count">${a.count}</span>` : ''}`;
  return a.removable
    ? `<span class="${cls} vwo-chip--input${sel ? ' is-selected' : ''}"${dis ? ' aria-disabled="true"' : ''}>${inner}<button type="button" class="vwo-chip__remove" aria-label="Remove ${a.label}"${dis ? ' disabled' : ''} data-chip-remove>${ic('x')}</button></span>`
    : `<button type="button" class="${cls}" aria-pressed="${sel}"${dis ? ' disabled' : ''} data-chip-toggle>${inner}</button>`;
};

const defaults = {
  "label": "Dubai",
  "icon": "map-pin",
  "tone": "neutral",
  "size": "md",
  "state": "default",
  "count": "",
  "removable": false
};

export default {
  title: "Stories/Components/Data display/Chips",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "label": {
    "description": "Chip text.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Dubai\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "icon": {
    "description": "Lucide icon before the label.",
    "table": {
      "type": {
        "summary": "'none' | 'map-pin' | 'tag' | 'star' | 'calendar' | 'user' | 'circle-check'"
      },
      "defaultValue": {
        "summary": "\"map-pin\""
      },
      "category": "Icon"
    },
    "control": "select",
    "options": [
      "none",
      "map-pin",
      "tag",
      "star",
      "calendar",
      "user",
      "circle-check"
    ]
  },
  "tone": {
    "description": "Colour of the light tint.",
    "table": {
      "type": {
        "summary": "'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info'"
      },
      "defaultValue": {
        "summary": "\"neutral\""
      },
      "category": "Appearance"
    },
    "control": "select",
    "options": [
      "neutral",
      "primary",
      "success",
      "warning",
      "error",
      "info"
    ]
  },
  "size": {
    "description": "24, 28 or 32 px high.",
    "table": {
      "type": {
        "summary": "'sm' | 'md' | 'lg'"
      },
      "defaultValue": {
        "summary": "\"md\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "sm",
      "md",
      "lg"
    ]
  },
  "state": {
    "description": "Interaction state.",
    "table": {
      "type": {
        "summary": "'default' | 'hover' | 'pressed' | 'focus' | 'selected' | 'disabled'"
      },
      "defaultValue": {
        "summary": "\"default\""
      },
      "category": "State"
    },
    "control": "select",
    "options": [
      "default",
      "hover",
      "pressed",
      "focus",
      "selected",
      "disabled"
    ]
  },
  "count": {
    "description": "Optional count after the label.",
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
  "removable": {
    "description": "Input chip with a remove button.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "Behaviour"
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Light, tinted pills to filter a list, pick options or show values the user entered." } },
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
  render: () => `<div class="ds-states">${[["Default", {}], ["Hover", {"state": "hover"}], ["Pressed", {"state": "pressed"}], ["Focus", {"state": "focus"}], ["Selected", {"state": "selected"}], ["Disabled", {"state": "disabled"}], ["No icon", {"icon": "none"}], ["No icon, selected", {"icon": "none", "state": "selected"}], ["Removable", {"removable": true}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VStatesWithoutIcon = {
  name: "States, without icon",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-chip-group\"><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"false\"><span>Default</span></button><button type=\"button\" class=\"vwo-chip is-hover\" aria-pressed=\"false\"><span>Hover</span></button><button type=\"button\" class=\"vwo-chip is-active\" aria-pressed=\"false\"><span>Pressed</span></button><button type=\"button\" class=\"vwo-chip is-focus\" aria-pressed=\"false\"><span>Focus</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"true\"><i data-lucide=\"check\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Selected</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"false\" disabled><span>Disabled</span></button></div>",
};

export const VStatesWithIcon = {
  name: "States, with icon",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-chip-group\"><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Default</span></button><button type=\"button\" class=\"vwo-chip is-hover\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Hover</span></button><button type=\"button\" class=\"vwo-chip is-active\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Pressed</span></button><button type=\"button\" class=\"vwo-chip is-focus\" aria-pressed=\"false\"><i data-lucide=\"tag\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Focus</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"true\"><i data-lucide=\"tag\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Selected</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"false\" disabled><i data-lucide=\"tag\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Disabled</span></button></div>",
};

export const VTones = {
  name: "Tones",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:.85rem\"><div class=\"vwo-chip-group\"><span class=\"vwo-chip\"><span>Neutral</span></span><span class=\"vwo-chip vwo-chip--primary\"><span>Primary</span></span><span class=\"vwo-chip vwo-chip--success\"><span>Success</span></span><span class=\"vwo-chip vwo-chip--warning\"><span>Warning</span></span><span class=\"vwo-chip vwo-chip--error\"><span>Error</span></span><span class=\"vwo-chip vwo-chip--info\"><span>Info</span></span></div><div class=\"vwo-chip-group\"><span class=\"vwo-chip\"><i data-lucide=\"tag\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Neutral</span></span><span class=\"vwo-chip vwo-chip--primary\"><i data-lucide=\"star\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Primary</span></span><span class=\"vwo-chip vwo-chip--success\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Success</span></span><span class=\"vwo-chip vwo-chip--warning\"><i data-lucide=\"clock\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Warning</span></span><span class=\"vwo-chip vwo-chip--error\"><i data-lucide=\"circle-x\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Error</span></span><span class=\"vwo-chip vwo-chip--info\"><i data-lucide=\"info\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Info</span></span></div></div>",
};

export const VSizes = {
  name: "Sizes",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-chip-group\"><button type=\"button\" class=\"vwo-chip vwo-chip--sm\" aria-pressed=\"false\"><i data-lucide=\"map-pin\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Small</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"false\"><i data-lucide=\"map-pin\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Medium</span></button><button type=\"button\" class=\"vwo-chip vwo-chip--lg\" aria-pressed=\"false\"><i data-lucide=\"map-pin\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Large</span></button></div>",
};

export const VFilterChipsMultiSelect = {
  name: "Filter chips (multi-select)",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-chip-group\" role=\"group\" aria-label=\"Filter by channel\"><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"true\" data-chip-toggle><i data-lucide=\"check\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Email</span><span class=\"vwo-chip__count\">24</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"false\" data-chip-toggle><span>Phone</span><span class=\"vwo-chip__count\">12</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"true\" data-chip-toggle><i data-lucide=\"check\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Chat</span><span class=\"vwo-chip__count\">31</span></button><button type=\"button\" class=\"vwo-chip\" aria-pressed=\"false\" data-chip-toggle><span>WhatsApp</span><span class=\"vwo-chip__count\">8</span></button></div>",
};

export const VInputChipsRemovable = {
  name: "Input chips (removable)",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:.85rem\"><div class=\"vwo-chip-group\"><span class=\"vwo-chip vwo-chip--input\"><span>Dubai</span><button type=\"button\" class=\"vwo-chip__remove\" aria-label=\"Remove Dubai\" data-chip-remove><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-chip vwo-chip--input\"><span>Abu Dhabi</span><button type=\"button\" class=\"vwo-chip__remove\" aria-label=\"Remove Abu Dhabi\" data-chip-remove><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-chip vwo-chip--input\"><span>Sharjah</span><button type=\"button\" class=\"vwo-chip__remove\" aria-label=\"Remove Sharjah\" data-chip-remove><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-chip-group\"><span class=\"vwo-chip vwo-chip--input\"><i data-lucide=\"map-pin\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Dubai</span><button type=\"button\" class=\"vwo-chip__remove\" aria-label=\"Remove Dubai\" data-chip-remove><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-chip vwo-chip--input\"><i data-lucide=\"map-pin\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Abu Dhabi</span><button type=\"button\" class=\"vwo-chip__remove\" aria-label=\"Remove Abu Dhabi\" data-chip-remove><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-chip vwo-chip--input\"><i data-lucide=\"map-pin\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Sharjah</span><button type=\"button\" class=\"vwo-chip__remove\" aria-label=\"Remove Sharjah\" data-chip-remove><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></span></div></div>",
};
