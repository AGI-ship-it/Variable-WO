// Badges and tags: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => `<span class="vwo-badge${a.tone === 'primary' ? '' : ' vwo-badge--' + a.tone}">${a.icon !== 'none' ? ic(a.icon) : ''}${a.label}${a.removable ? `<button type="button" class="vwo-tag-remove" aria-label="Remove ${a.label}">${ic('x')}</button>` : ''}</span>`;

const defaults = {
  "label": "Approved",
  "tone": "success",
  "icon": "check",
  "removable": false
};

export default {
  title: "Stories/Components/Data display/Badges and tags",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "label": {
    "description": "Badge text.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Approved\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "tone": {
    "description": "Meaning and colour.",
    "table": {
      "type": {
        "summary": "'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'neutral' | 'solid'"
      },
      "defaultValue": {
        "summary": "\"success\""
      },
      "category": "Appearance"
    },
    "control": "select",
    "options": [
      "primary",
      "secondary",
      "success",
      "warning",
      "error",
      "neutral",
      "solid"
    ]
  },
  "icon": {
    "description": "Lucide icon.",
    "table": {
      "type": {
        "summary": "'none' | 'check' | 'clock' | 'x' | 'star' | 'tag'"
      },
      "defaultValue": {
        "summary": "\"check\""
      },
      "category": "Icon"
    },
    "control": "select",
    "options": [
      "none",
      "check",
      "clock",
      "x",
      "star",
      "tag"
    ]
  },
  "removable": {
    "description": "Adds a remove button (tag).",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Badges label status or category. Tags can be removed by the user." } },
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
  render: () => `<div class="ds-states">${[["Badge", {}], ["With count", {"label": "12", "icon": "none", "tone": "solid"}], ["Tag", {"label": "Dubai", "tone": "neutral", "icon": "none", "removable": true}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VColours = {
  name: "Colours",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:flex;gap:.5rem;flex-wrap:wrap\"><span class=\"vwo-badge\">Primary</span><span class=\"vwo-badge vwo-badge--secondary\">Secondary</span><span class=\"vwo-badge vwo-badge--success\">Approved</span><span class=\"vwo-badge vwo-badge--warning\">Pending</span><span class=\"vwo-badge vwo-badge--error\">Rejected</span><span class=\"vwo-badge vwo-badge--neutral\">Draft</span><span class=\"vwo-badge vwo-badge--solid\">New</span></div>",
};
