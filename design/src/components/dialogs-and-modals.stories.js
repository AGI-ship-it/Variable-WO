// Dialogs and modals: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => { const id = 'm-' + Math.random().toString(36).slice(2, 6);
  const inner = (h) => `<div class="vwo-modal__head"><h2 id="${h}">${a.title}</h2><button class="vwo-close" data-close aria-label="Close">${ic('x')}</button></div><div class="vwo-modal__body">${a.body}</div><div class="vwo-modal__foot"><button class="vwo-btn vwo-btn--outline" data-close>${a.cancel}</button><button class="vwo-btn${a.tone === 'danger' ? ' vwo-btn--danger' : ''}" data-close>${a.confirm}</button></div>`;
  return `<div class="vwo-modal vwo-modal--static" role="dialog" aria-labelledby="${id}-s">${inner(id + '-s')}</div><p style="margin-top:1rem"><button class="vwo-btn vwo-btn--outline vwo-btn--sm" data-open="${id}">Open live dialog</button></p><dialog id="${id}" class="vwo-modal" aria-labelledby="${id}-t">${inner(id + '-t')}</dialog>`; };

const defaults = {
  "title": "Delete request?",
  "body": "REQ-1024 will be deleted. This cannot be undone.",
  "confirm": "Delete",
  "cancel": "Cancel",
  "tone": "danger"
};

export default {
  title: "Stories/Components/Overlays/Dialogs and modals",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "title": {
    "description": "Dialog title.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Delete request?\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "body": {
    "description": "Body text.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"REQ-1024 will be deleted. This cannot be undone.\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "confirm": {
    "description": "Confirm button.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Delete\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "cancel": {
    "description": "Cancel button.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Cancel\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "tone": {
    "description": "Confirm button style.",
    "table": {
      "type": {
        "summary": "'primary' | 'danger'"
      },
      "defaultValue": {
        "summary": "\"danger\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "primary",
      "danger"
    ]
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Dialogs ask for a decision before people continue. Drawers hold side tasks." } },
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

export const VModalDefault = {
  name: "Modal: Default",
  parameters: { controls: { disable: true } },
  render: () => "<button class=\"vwo-btn\" data-open=\"demo-modal\">Open modal</button><dialog id=\"demo-modal\" class=\"vwo-modal\" aria-labelledby=\"md-t\"><div class=\"vwo-modal__head\"><h2 id=\"md-t\">Cancel application?</h2><button class=\"vwo-close\" data-close aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></div><div class=\"vwo-modal__body\">Your answers will not be saved.</div><div class=\"vwo-modal__foot\"><button class=\"vwo-btn vwo-btn--outline\" data-close>Keep editing</button><button class=\"vwo-btn vwo-btn--danger\" data-close>Cancel application</button></div></dialog>",
};

export const VDrawerDefault = {
  name: "Drawer: Default",
  parameters: { controls: { disable: true } },
  render: () => "<button class=\"vwo-btn vwo-btn--outline\" data-open=\"demo-drawer\">Open drawer</button><dialog id=\"demo-drawer\" class=\"vwo-modal vwo-drawer\" aria-labelledby=\"dr-t\"><div class=\"vwo-modal__head\"><h2 id=\"dr-t\">Filters</h2><button class=\"vwo-close\" data-close aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></div><div class=\"vwo-modal__body\"><fieldset class=\"vwo-fieldset\"><legend>Status</legend><label class=\"vwo-check\"><input type=\"checkbox\" checked> Open</label><label class=\"vwo-check\"><input type=\"checkbox\"> Closed</label></fieldset></div><div class=\"vwo-modal__foot\"><button class=\"vwo-btn\" data-close>Apply</button></div></dialog>",
};
