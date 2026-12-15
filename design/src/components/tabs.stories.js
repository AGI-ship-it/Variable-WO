// Tabs: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const t = csv(a.tabs); const s = Math.min(Number(a.selected) || 0, t.length - 1);
  return `<div class="vwo-tabs${a.style === 'pills' ? ' vwo-tabs--pills' : ''}" data-tabs><div role="tablist" aria-label="Tabs">${t.map((x, i) => `<button role="tab" aria-selected="${i === s}"${i === s ? '' : ' tabindex="-1"'}>${x}</button>`).join('')}</div>${t.map((x, i) => `<div role="tabpanel"${i === s ? '' : ' hidden'}>Content for ${x}.</div>`).join('')}</div>`;
};

const defaults = {
  "style": "underline",
  "tabs": "Overview, Requirements, Fees",
  "selected": 0
};

export default {
  title: "Stories/Components/Navigation/Tabs",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "style": {
    "description": "Tab style.",
    "table": {
      "type": {
        "summary": "'underline' | 'pills'"
      },
      "defaultValue": {
        "summary": "\"underline\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "underline",
      "pills"
    ]
  },
  "tabs": {
    "description": "Tab labels.",
    "table": {
      "type": {
        "summary": "string (comma separated)"
      },
      "defaultValue": {
        "summary": "\"Overview, Requirements, Fees\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "selected": {
    "description": "Index of the active tab.",
    "table": {
      "type": {
        "summary": "number"
      },
      "defaultValue": {
        "summary": "0"
      },
      "category": "State"
    },
    "control": "number"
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Tabs switch between related views in the same space." } },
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

export const VUnderline = {
  name: "Underline",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-tabs\" data-tabs><div role=\"tablist\" aria-label=\"Service info\"><button role=\"tab\" aria-selected=\"true\">Overview</button><button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\">Requirements</button><button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\">Fees</button></div><div role=\"tabpanel\">What the service is and who it is for.</div><div role=\"tabpanel\" hidden>Documents you need before you start.</div><div role=\"tabpanel\" hidden>The service costs nothing.</div></div>",
};

export const VPills = {
  name: "Pills",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-tabs vwo-tabs--pills\" data-tabs><div role=\"tablist\" aria-label=\"Period\"><button role=\"tab\" aria-selected=\"true\">Monthly</button><button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\">Yearly</button></div><div role=\"tabpanel\">Monthly view</div><div role=\"tabpanel\" hidden>Yearly view</div></div>",
};
