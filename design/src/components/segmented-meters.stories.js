// Segmented meters: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const n = Math.max(2, Math.min(12, Number(a.segments) || 5)); const f = Math.max(0, Math.min(n, Number(a.filled) || 0));
  return `<div class="vwo-meter${a.tone === 'primary' ? '' : ' vwo-meter--' + a.tone}" role="meter" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${f}" aria-valuetext="${a.valueText || f + ' of ' + n}" aria-label="${a.label}"><div class="vwo-meter__label"><span>${a.label}</span><span>${a.valueText}</span></div><div class="vwo-meter__track">${Array.from({ length: n }, (_, i) => `<span class="vwo-meter__seg${i < f ? ' is-on' : ''}"></span>`).join('')}</div></div>`;
};

const defaults = {
  "label": "Password strength",
  "segments": 5,
  "filled": 3,
  "tone": "success",
  "valueText": "Good"
};

export default {
  title: "Stories/Components/Feedback/Segmented meters",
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
        "summary": "\"Password strength\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "segments": {
    "description": "Total segments.",
    "table": {
      "type": {
        "summary": "number"
      },
      "defaultValue": {
        "summary": "5"
      },
      "category": "Content"
    },
    "control": "number"
  },
  "filled": {
    "description": "Filled segments.",
    "table": {
      "type": {
        "summary": "number"
      },
      "defaultValue": {
        "summary": "3"
      },
      "category": "State"
    },
    "control": "number"
  },
  "tone": {
    "description": "Colour.",
    "table": {
      "type": {
        "summary": "'primary' | 'secondary' | 'success' | 'warning' | 'error'"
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
      "error"
    ]
  },
  "valueText": {
    "description": "Text value shown at the end.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Good\""
      },
      "category": "Content"
    },
    "control": "text"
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Segmented meters show a level out of a fixed number: strength, capacity, score." } },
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
  render: () => `<div class="ds-states">${[["Weak", {"filled": 1, "tone": "error", "valueText": "Weak"}], ["Fair", {"filled": 3, "tone": "warning", "valueText": "Fair"}], ["Strong", {"filled": 5, "tone": "success", "valueText": "Strong"}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VCapacity = {
  name: "Capacity",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-meter\" role=\"meter\" aria-label=\"Storage\" aria-valuemin=\"0\" aria-valuemax=\"10\" aria-valuenow=\"7\"><div class=\"vwo-meter__label\"><span>Storage</span><span>7 of 10 GB</span></div><div class=\"vwo-meter__track\"><span class=\"vwo-meter__seg is-on\"></span><span class=\"vwo-meter__seg is-on\"></span><span class=\"vwo-meter__seg is-on\"></span><span class=\"vwo-meter__seg is-on\"></span><span class=\"vwo-meter__seg is-on\"></span><span class=\"vwo-meter__seg is-on\"></span><span class=\"vwo-meter__seg is-on\"></span><span class=\"vwo-meter__seg\"></span><span class=\"vwo-meter__seg\"></span><span class=\"vwo-meter__seg\"></span></div></div>",
};
