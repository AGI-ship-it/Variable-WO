// Skeleton loaders: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => { const k = `vwo-skeleton${a.animated ? ' vwo-skeleton--animated' : ''}`;
  const line = (w) => `<span class="${k}" style="width:${w}%"></span>`;
  const lines = (n) => Array.from({ length: Math.max(1, Number(n) || 1) }, (_, i) => line(i === n - 1 ? 60 : 100 - i * 6)).join('');
  let inner;
  if (a.type === 'text') inner = `<div style="display:grid;gap:.6rem;max-width:420px">${lines(a.lines)}</div>`;
  else if (a.type === 'list') inner = `<div style="display:grid;gap:1rem;max-width:420px">${[1, 2, 3].map(() => `<div style="display:flex;gap:.75rem;align-items:center"><span class="${k} vwo-skeleton--circle" style="width:40px;height:40px"></span><div style="flex:1;display:grid;gap:.4rem">${line(70)}${line(40)}</div></div>`).join('')}</div>`;
  else if (a.type === 'table') inner = `<div style="display:grid;gap:.75rem;max-width:560px">${[1, 2, 3, 4].map(() => `<div style="display:grid;grid-template-columns:2fr 2fr 1fr 1fr;gap:1rem">${line(90)}${line(70)}${line(60)}${line(80)}</div>`).join('')}</div>`;
  else inner = `<div class="vwo-card" style="max-width:340px"><span class="${k}" style="height:140px;border-radius:var(--radius-md)"></span>${line(60)}${lines(a.lines)}</div>`;
  return `<div role="status" aria-label="Loading">${inner}<span class="sr-only">Loading…</span></div>`; };

const defaults = {
  "type": "card",
  "lines": 3,
  "animated": true
};

export default {
  title: "Stories/Components/Feedback/Skeleton loaders",
  tags: ['!dev', '!autodocs', "beta"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "type": {
    "description": "Shape.",
    "table": {
      "type": {
        "summary": "'text' | 'card' | 'list' | 'table'"
      },
      "defaultValue": {
        "summary": "\"card\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "text",
      "card",
      "list",
      "table"
    ]
  },
  "lines": {
    "description": "Text lines.",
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
  "animated": {
    "description": "Shimmer animation (off with reduced motion).",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "true"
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Skeletons show the shape of content while it loads." } },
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
  render: () => `<div class="ds-states">${[["Text", {"type": "text"}], ["List", {"type": "list"}], ["Card", {}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};
