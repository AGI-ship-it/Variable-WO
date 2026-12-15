// Tooltips: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => { const id = 't-' + Math.random().toString(36).slice(2, 6);
  return `<div style="padding:3rem 2rem"><span class="vwo-tooltip${a.position === 'bottom' ? ' vwo-tooltip--bottom' : ''}${a.alwaysShow ? ' vwo-tooltip--static' : ''}"><button class="vwo-btn vwo-btn--outline vwo-btn--icon" aria-describedby="${id}" aria-label="${a.text}">${ic('download')}</button><span role="tooltip" id="${id}">${a.text}</span></span></div>`; };

const defaults = {
  "text": "Download report",
  "position": "top",
  "alwaysShow": true
};

export default {
  title: "Stories/Components/Overlays/Tooltips",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "text": {
    "description": "Tip text: a few words.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Download report\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "position": {
    "description": "Where the tip appears.",
    "table": {
      "type": {
        "summary": "'top' | 'bottom'"
      },
      "defaultValue": {
        "summary": "\"top\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "top",
      "bottom"
    ]
  },
  "alwaysShow": {
    "description": "Keep visible for review.",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Tooltips show a short label on hover or focus." } },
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

export const VDefault = {
  name: "Default",
  parameters: { controls: { disable: true } },
  render: () => "<span class=\"vwo-tooltip\"><button class=\"vwo-btn vwo-btn--icon vwo-btn--outline\" aria-describedby=\"tt1\"><i data-lucide=\"info\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span class=\"sr-only\">Info</span></button><span role=\"tooltip\" id=\"tt1\">Opens in a new tab</span></span>",
};
