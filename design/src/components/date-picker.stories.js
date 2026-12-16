// Date picker: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const id = 'd-' + Math.random().toString(36).slice(2, 7);
  const desc = [a.hint && id + '-h', a.error && id + '-e'].filter(Boolean).join(' ');
  return `<div class="vwo-field"><span class="vwo-label" id="${id}-l">${a.label}</span>${a.hint ? `<span class="vwo-hint" id="${id}-h">${a.hint}</span>` : ''}${a.error ? `<span class="vwo-error-msg" id="${id}-e">Choose a date</span>` : ''}<div class="vwo-datepicker" data-datepicker data-mode="${'single'}" data-preset="${'single' === 'range' ? '' : ''}"><button type="button" class="vwo-dp-trigger" aria-haspopup="dialog" aria-expanded="false" aria-labelledby="${id}-l ${id}-v"${desc ? ` aria-describedby="${desc}"` : ''}${a.error ? ' aria-invalid="true"' : ''}${a.disabled ? ' disabled' : ''}>${ic('calendar')}<span class="vwo-dp-value" id="${id}-v">${'single' === 'range' ? 'Last 7 days' : 'Pick a date'}</span>${ic('chevron-down')}</button></div></div>`;
};

const defaults = {
  "label": "Needed by",
  "hint": "",
  "error": false,
  "disabled": false
};

export default {
  title: "Stories/Components/Forms/Date picker",
  tags: ['!dev', '!autodocs', "beta"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "label": {
    "description": "Visible label.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Needed by\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "hint": {
    "description": "Help text under the label.",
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
  "error": {
    "description": "Shows an error.",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Picks one date. For the dashboard dates, see Period picker." } },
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
  render: () => `<div class="ds-states">${[["Single", {"label": "Due date"}], ["Error", {"error": true}], ["Disabled", {"disabled": true}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VSingleDate = {
  name: "Single date",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-field\"><span class=\"vwo-label\" id=\"dps-l\">Due date</span><span class=\"vwo-hint\" id=\"dps-h\">Today, yesterday or any day</span><div class=\"vwo-datepicker\" data-datepicker data-mode=\"single\" data-preset=\"\"><button type=\"button\" class=\"vwo-dp-trigger\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-labelledby=\"dps-l dps-v\"><i data-lucide=\"calendar\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span class=\"vwo-dp-value\" id=\"dps-v\">Pick a date</span><i data-lucide=\"chevron-down\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></div></div>",
};
