// Buttons: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const cls = ['vwo-btn', a.variant !== 'primary' && `vwo-btn--${a.variant}`, a.size !== 'md' && `vwo-btn--${a.size}`,
    a.icon === 'only' && 'vwo-btn--icon', a.fullWidth && 'vwo-btn--block', a.loading && 'is-loading',
    a.state !== 'default' && `is-${a.state}`].filter(Boolean).join(' ');
  const i = ic(a.iconName, a.iconName.startsWith('arrow') ? 'vwo-flip' : '');
  const inner = a.icon === 'only' ? i : a.icon === 'leading' ? i + a.label : a.icon === 'trailing' ? a.label + i : a.label;
  return `<button type="button" class="${cls}"${a.disabled ? ' disabled' : ''}${a.loading ? ' aria-busy="true"' : ''}${a.icon === 'only' ? ` aria-label="${a.label}"` : ''}>${inner}</button>`;
};

const defaults = {
  "label": "Continue",
  "variant": "primary",
  "size": "md",
  "state": "default",
  "icon": "none",
  "iconName": "plus",
  "disabled": false,
  "loading": false,
  "fullWidth": false
};

export default {
  title: "Stories/Components/Actions/Buttons",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "label": {
    "description": "Button text. Start with a verb.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Continue\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "variant": {
    "description": "Visual emphasis.",
    "table": {
      "type": {
        "summary": "'primary' | 'secondary' | 'outline' | 'ghost' | 'neutral' | 'danger'"
      },
      "defaultValue": {
        "summary": "\"primary\""
      },
      "category": "Appearance"
    },
    "control": "select",
    "options": [
      "primary",
      "secondary",
      "outline",
      "ghost",
      "neutral",
      "danger"
    ]
  },
  "size": {
    "description": "Height and padding.",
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
    "description": "Force an interaction state for review.",
    "table": {
      "type": {
        "summary": "'default' | 'hover' | 'focus'"
      },
      "defaultValue": {
        "summary": "\"default\""
      },
      "category": "State"
    },
    "control": "inline-radio",
    "options": [
      "default",
      "hover",
      "focus"
    ]
  },
  "icon": {
    "description": "Icon position.",
    "table": {
      "type": {
        "summary": "'none' | 'leading' | 'trailing' | 'only'"
      },
      "defaultValue": {
        "summary": "\"none\""
      },
      "category": "Icon"
    },
    "control": "select",
    "options": [
      "none",
      "leading",
      "trailing",
      "only"
    ]
  },
  "iconName": {
    "description": "Lucide icon name.",
    "table": {
      "type": {
        "summary": "'plus' | 'arrow-right' | 'download' | 'send' | 'check' | 'trash-2'"
      },
      "defaultValue": {
        "summary": "\"plus\""
      },
      "category": "Icon"
    },
    "control": "select",
    "options": [
      "plus",
      "arrow-right",
      "download",
      "send",
      "check",
      "trash-2"
    ]
  },
  "disabled": {
    "description": "Disables the button.",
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
  "loading": {
    "description": "Shows a spinner and sets aria-busy.",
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
  "fullWidth": {
    "description": "Stretches to the container width.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "Appearance"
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Buttons start an action: submit a form, open a dialog, save a change." } },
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
  render: () => `<div class="ds-states">${[["Default", {}], ["Hover", {"state": "hover"}], ["Focus", {"state": "focus"}], ["Disabled", {"disabled": true}], ["Loading", {"loading": true, "label": "Saving"}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VVariants = {
  name: "Variants",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:flex;gap:.75rem;flex-wrap:wrap\"><button class=\"vwo-btn\">Primary</button><button class=\"vwo-btn vwo-btn--secondary\">Secondary</button><button class=\"vwo-btn vwo-btn--outline\">Outline</button><button class=\"vwo-btn vwo-btn--ghost\">Ghost</button><button class=\"vwo-btn vwo-btn--neutral\">Neutral</button><button class=\"vwo-btn vwo-btn--danger\">Delete</button></div>",
};

export const VSizes = {
  name: "Sizes",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:flex;gap:.75rem;align-items:center;flex-wrap:wrap\"><button class=\"vwo-btn vwo-btn--sm\">Small</button><button class=\"vwo-btn\">Medium</button><button class=\"vwo-btn vwo-btn--lg\">Large</button></div>",
};

export const VIcons = {
  name: "Icons",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:flex;gap:.75rem;flex-wrap:wrap\"><button class=\"vwo-btn\"><i data-lucide=\"plus\" class=\"vwo-icon\" aria-hidden=\"true\"></i>Add item</button><button class=\"vwo-btn vwo-btn--outline\">Continue<i data-lucide=\"arrow-right\" class=\"vwo-icon vwo-flip\" aria-hidden=\"true\"></i></button><button class=\"vwo-btn vwo-btn--icon\" aria-label=\"Add\"><i data-lucide=\"plus\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></div>",
};

export const VStates = {
  name: "States",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:flex;gap:.75rem;flex-wrap:wrap\"><button class=\"vwo-btn\">Base</button><button class=\"vwo-btn is-loading\" aria-busy=\"true\">Saving</button><button class=\"vwo-btn\" disabled>Disabled</button></div>",
};

export const VFullWidthAndGroup = {
  name: "Full width and group",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1rem;max-width:420px\"><button class=\"vwo-btn vwo-btn--block\">Submit application</button><div class=\"vwo-btn-group\" role=\"group\" aria-label=\"View\"><button class=\"vwo-btn vwo-btn--outline\">Day</button><button class=\"vwo-btn vwo-btn--outline\">Week</button><button class=\"vwo-btn vwo-btn--outline\">Month</button></div></div>",
};
