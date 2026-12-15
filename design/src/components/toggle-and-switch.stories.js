// Toggle and switch: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => `<label class="vwo-toggle"><input type="checkbox" role="switch"${a.checked ? ' checked' : ''}${a.disabled ? ' disabled' : ''}><span><strong style="font-weight:500">${a.label}</strong>${a.description ? `<br><span class="vwo-hint">${a.description}</span>` : ''}</span></label>`;

const defaults = {
  "label": "Email notifications",
  "description": "Get an email when a request changes status.",
  "checked": true,
  "disabled": false
};

export default {
  title: "Stories/Components/Forms/Toggle and switch",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "label": {
    "description": "Setting name.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Email notifications\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "description": {
    "description": "Extra detail.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Get an email when a request changes status.\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "checked": {
    "description": "On or off.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "true"
      },
      "category": "State"
    },
    "control": "boolean"
  },
  "disabled": {
    "description": "Disables the switch.",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "A switch turns a setting on or off right away." } },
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
  render: () => `<div class="ds-states">${[["Off", {"checked": false, "description": ""}], ["On", {"checked": true, "description": ""}], ["Disabled", {"disabled": true, "description": ""}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VDefault = {
  name: "Default",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1rem\"><label class=\"vwo-toggle\"><input type=\"checkbox\" role=\"switch\" checked> Email notifications</label><label class=\"vwo-toggle\"><input type=\"checkbox\" role=\"switch\"> Dark mode</label></div>",
};
