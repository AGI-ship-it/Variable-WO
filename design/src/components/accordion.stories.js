// Accordion: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const n = Math.max(1, Math.min(8, Number(a.items) || 1)); const g = 'acc-' + Math.random().toString(36).slice(2, 6);
  const q = ['Who can apply?', 'How long does it take?', 'What does it cost?', 'Can I save and continue later?', 'Which documents do I need?', 'Can I cancel?', 'How do I get help?', 'Is my data safe?'];
  return `<div class="vwo-accordion">${Array.from({ length: n }, (_, i) => `<details${a.exclusive ? ` name="${g}"` : ''}${i === 0 && a.openFirst ? ' open' : ''}><summary>${q[i]}</summary><div class="vwo-accordion__body">Answer ${i + 1} in one or two short sentences.</div></details>`).join('')}</div>`;
};

const defaults = {
  "items": 3,
  "openFirst": true,
  "exclusive": false
};

export default {
  title: "Stories/Components/Data display/Accordion",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "items": {
    "description": "Number of items.",
    "table": {
      "type": {
        "summary": "number"
      },
      "defaultValue": {
        "summary": "3"
      },
      "category": "Content"
    },
    "control": "number"
  },
  "openFirst": {
    "description": "First item open.",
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
  "exclusive": {
    "description": "Only one item open at a time.",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Stacked headings that show or hide content." } },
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
  render: () => "<div class=\"vwo-accordion\"><details open><summary>Who can apply for this service?</summary><div class=\"vwo-accordion__body\">Any resident aged 18 or over with a valid national ID.</div></details><details><summary>How long does it take?</summary><div class=\"vwo-accordion__body\">Most requests are completed within 3 working days.</div></details><details><summary>What does it cost?</summary><div class=\"vwo-accordion__body\">The service is free of charge.</div></details></div>",
};
