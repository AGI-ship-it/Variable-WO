// Avatars: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => `<span class="vwo-avatar-wrap"><span class="vwo-avatar${a.size !== 'md' ? ' vwo-avatar--' + a.size : ''}${a.shape === 'square' ? ' vwo-avatar--square' : ''}" role="img" aria-label="${a.initials}${a.status !== 'none' ? ', ' + a.status : ''}">${a.photo ? '<img src="./brand/avatar.svg" alt="">' : a.initials}</span>${a.status !== 'none' ? `<span class="vwo-avatar-status vwo-avatar-status--${a.status}" aria-hidden="true"></span>` : ''}</span>`;

const defaults = {
  "photo": true,
  "initials": "AK",
  "size": "md",
  "shape": "circle",
  "status": "online"
};

export default {
  title: "Stories/Components/Data display/Avatars",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "photo": {
    "description": "Show the photo. Off shows initials.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "true"
      },
      "category": "Content"
    },
    "control": "boolean"
  },
  "initials": {
    "description": "Shown when there is no photo.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"AK\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "size": {
    "description": "Size.",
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
  "shape": {
    "description": "Shape.",
    "table": {
      "type": {
        "summary": "'circle' | 'square'"
      },
      "defaultValue": {
        "summary": "\"circle\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "circle",
      "square"
    ]
  },
  "status": {
    "description": "Presence dot.",
    "table": {
      "type": {
        "summary": "'none' | 'online' | 'away' | 'busy'"
      },
      "defaultValue": {
        "summary": "\"online\""
      },
      "category": "State"
    },
    "control": "select",
    "options": [
      "none",
      "online",
      "away",
      "busy"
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Avatars show a person or team with a photo or initials." } },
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
  render: () => `<div class="ds-states">${[["Online", {}], ["Away", {"status": "away"}], ["Busy", {"status": "busy"}], ["Initials", {"photo": false, "status": "none"}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VSizesAndGroup = {
  name: "Sizes and group",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:flex;gap:1.5rem;align-items:center\"><span class=\"vwo-avatar vwo-avatar--sm\">AK</span><span class=\"vwo-avatar\">MS</span><span class=\"vwo-avatar vwo-avatar--lg\">RH</span><span class=\"vwo-avatar vwo-avatar--square\">NV</span><div class=\"vwo-avatar-group\"><span class=\"vwo-avatar\">A</span><span class=\"vwo-avatar\">B</span><span class=\"vwo-avatar\">C</span><span class=\"vwo-avatar\">+4</span></div></div>",
};
