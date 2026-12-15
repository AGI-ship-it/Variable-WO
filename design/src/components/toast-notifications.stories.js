// Toast notifications: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => { const icon = { success: 'circle-check', error: 'circle-x', info: 'info', default: 'bell' }[a.tone];
  return `<div class="vwo-toast vwo-toast--inline${a.tone === 'default' ? '' : ' vwo-toast--' + a.tone}" role="status">${ic(icon)}<span>${a.message}</span>${a.action ? `<button type="button" class="vwo-toast__action">${a.action}</button>` : ''}</div><p style="margin-top:1rem"><button class="vwo-btn vwo-btn--outline vwo-btn--sm" data-toast="${a.message}">Show live toast</button></p>`; };

const defaults = {
  "message": "Changes saved",
  "tone": "success",
  "action": "Undo"
};

export default {
  title: "Stories/Components/Feedback/Toast notifications",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "message": {
    "description": "Short message.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Changes saved\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "tone": {
    "description": "Meaning.",
    "table": {
      "type": {
        "summary": "'default' | 'success' | 'error' | 'info'"
      },
      "defaultValue": {
        "summary": "\"success\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "default",
      "success",
      "error",
      "info"
    ]
  },
  "action": {
    "description": "Action text; empty hides it.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Undo\""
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Toasts confirm an action, then disappear. Callouts and banners stay on the page." } },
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
  render: () => `<div class="ds-states">${[["Success", {}], ["Error", {"tone": "error", "message": "Could not save", "action": "Retry"}], ["Info", {"tone": "info", "message": "New version available", "action": ""}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VToastTrigger = {
  name: "Toast: Trigger",
  parameters: { controls: { disable: true } },
  render: () => "<button class=\"vwo-btn vwo-btn--outline\" data-toast=\"Changes saved\">Show toast</button>",
};

export const VCalloutTypes = {
  name: "Callout: Types",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:.75rem\"><div class=\"vwo-callout\" role=\"note\"><i data-lucide=\"info\" class=\"vwo-icon\" aria-hidden=\"true\"></i><div><strong>Before you start</strong>Have your national ID and a recent photo ready.</div></div><div class=\"vwo-callout vwo-callout--success\" role=\"status\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" aria-hidden=\"true\"></i><div><strong>Application sent</strong>We will email you within 3 working days.</div></div><div class=\"vwo-callout vwo-callout--warning\" role=\"note\"><i data-lucide=\"triangle-alert\" class=\"vwo-icon\" aria-hidden=\"true\"></i><div><strong>Your licence expires soon</strong>Renew before the end of the month to avoid a fine.</div></div><div class=\"vwo-callout vwo-callout--error\" role=\"alert\"><i data-lucide=\"circle-x\" class=\"vwo-icon\" aria-hidden=\"true\"></i><div><strong>There is a problem</strong>Enter a valid email address.</div></div></div>",
};

export const VBannerDefaultAndSecondary = {
  name: "Banner: Default and secondary",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:.75rem\"><div class=\"vwo-banner\" role=\"region\" aria-label=\"Notice\">This is a new service. <a href=\"#\">Give feedback</a></div><div class=\"vwo-banner vwo-banner--secondary\" role=\"region\" aria-label=\"Notice\">Planned maintenance on Friday from 22:00. <a href=\"#\">Details</a></div></div>",
};
