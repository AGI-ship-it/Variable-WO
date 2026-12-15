// Cards: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const body = `${a.badge ? `<span class="vwo-badge">${a.badge}</span>` : ''}<h3>${a.title}</h3><p>${a.body}</p>${a.action ? `<a class="vwo-link" href="#">${a.action}</a>` : ''}`;
  if (a.variant === 'media') return `<article class="vwo-card vwo-card--media" style="max-width:340px"><div class="vwo-ratio vwo-ratio--16x9" style="border-radius:0"></div><div class="vwo-card__body">${body}</div></article>`;
  return `<article class="vwo-card${a.variant === 'filled' ? ' vwo-card--filled' : ''}" style="max-width:340px">${body}</article>`;
};

const defaults = {
  "variant": "default",
  "badge": "Service",
  "title": "Renew a licence",
  "body": "Renew online in about 10 minutes.",
  "action": "Start now"
};

export default {
  title: "Stories/Components/Data display/Cards",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "variant": {
    "description": "Card style.",
    "table": {
      "type": {
        "summary": "'default' | 'filled' | 'media'"
      },
      "defaultValue": {
        "summary": "\"default\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "default",
      "filled",
      "media"
    ]
  },
  "badge": {
    "description": "Badge text; empty hides it.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Service\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "title": {
    "description": "Card title.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Renew a licence\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "body": {
    "description": "Short description.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Renew online in about 10 minutes.\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "action": {
    "description": "Action link text; empty hides it.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Start now\""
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Cards group related content and actions into one block." } },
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

export const VCardVariants = {
  name: "Card: Variants",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem\"><article class=\"vwo-card\"><span class=\"vwo-badge\">Service</span><h3>Renew a licence</h3><p>Renew online in about 10 minutes.</p><a class=\"vwo-link\" href=\"#\">Start now</a></article><article class=\"vwo-card vwo-card--filled\"><h3>Filled card</h3><p>Use to highlight one item in a group.</p></article><article class=\"vwo-card vwo-card--media\"><div class=\"vwo-ratio vwo-ratio--16x9\" style=\"border-radius:0\"></div><div class=\"vwo-card__body\"><h3>Media card</h3><p>Image on top, content below.</p></div></article></div>",
};

export const VStatCardGroup = {
  name: "Stat card: Group",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:1rem\"><div class=\"vwo-stat\"><div class=\"v\">128</div><div class=\"l\">Open requests</div></div><div class=\"vwo-stat\"><div class=\"v\">3.2 days</div><div class=\"l\">Average time</div></div><div class=\"vwo-stat\"><div class=\"v\">97%</div><div class=\"l\">On time</div></div></div>",
};

export const VBlockquoteDefault = {
  name: "Blockquote: Default",
  parameters: { controls: { disable: true } },
  render: () => "<blockquote class=\"vwo-blockquote\">Good services are simple to find, simple to use and simple to trust.<cite>Service standard, principle 1</cite></blockquote>",
};
