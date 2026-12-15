// Checkbox and radio: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const name = 'g-' + Math.random().toString(36).slice(2, 7);
  const items = csv(a.options).map((o, i) => `<label class="vwo-check"><input type="${a.type}" name="${name}"${i === Number(a.checked) ? ' checked' : ''}${a.disabled ? ' disabled' : ''}> ${o}</label>`).join('');
  return `<fieldset class="vwo-fieldset"><legend>${a.legend}</legend><div style="display:flex;gap:1rem 1.5rem;flex-direction:${a.layout === 'horizontal' ? 'row;flex-wrap:wrap' : 'column'}">${items}</div></fieldset>`;
};

const defaults = {
  "type": "checkbox",
  "legend": "How should we contact you?",
  "options": "Email, SMS, Phone call",
  "checked": 0,
  "layout": "vertical",
  "disabled": false
};

export default {
  title: "Stories/Components/Forms/Checkbox and radio",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "type": {
    "description": "Control type.",
    "table": {
      "type": {
        "summary": "'checkbox' | 'radio'"
      },
      "defaultValue": {
        "summary": "\"checkbox\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "checkbox",
      "radio"
    ]
  },
  "legend": {
    "description": "Group question.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"How should we contact you?\""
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
        "summary": "\"Email, SMS, Phone call\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "checked": {
    "description": "Index of the checked option (-1 for none).",
    "table": {
      "type": {
        "summary": "number"
      },
      "defaultValue": {
        "summary": "0"
      },
      "category": "Content"
    },
    "control": "number"
  },
  "layout": {
    "description": "Direction of the list.",
    "table": {
      "type": {
        "summary": "'vertical' | 'horizontal'"
      },
      "defaultValue": {
        "summary": "\"vertical\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "vertical",
      "horizontal"
    ]
  },
  "disabled": {
    "description": "Disables the group.",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Checkboxes pick zero or more options. Radios pick exactly one." } },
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
  render: () => `<div class="ds-states">${[["Unchecked", {"checked": -1, "options": "Option"}], ["Checked", {"checked": 0, "options": "Option"}], ["Disabled", {"disabled": true, "options": "Option"}], ["Radio", {"type": "radio", "options": "Option A, Option B"}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VCheckboxGroup = {
  name: "Checkbox: Group",
  parameters: { controls: { disable: true } },
  render: () => "<fieldset class=\"vwo-fieldset\"><legend>How should we contact you?</legend><label class=\"vwo-check\"><input type=\"checkbox\" checked> Email</label><label class=\"vwo-check\"><input type=\"checkbox\"> SMS</label><label class=\"vwo-check\"><input type=\"checkbox\" disabled> Post (not available)</label></fieldset>",
};

export const VRadioGroup = {
  name: "Radio: Group",
  parameters: { controls: { disable: true } },
  render: () => "<fieldset class=\"vwo-fieldset\"><legend>Delivery method</legend><label class=\"vwo-check\"><input type=\"radio\" name=\"rd\" checked> Collect in person</label><label class=\"vwo-check\"><input type=\"radio\" name=\"rd\"> Courier (2 to 3 days)</label></fieldset>",
};
