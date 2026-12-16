// Dialogs: stories. Yours to edit: the generator never overwrites this file.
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
  title: "Stories/Components/Overlays/Dialogs",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Ask for a decision before people continue." } },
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

export const VUnsavedChanges = {
  name: "Unsaved changes",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-modal vwo-modal--static\" data-tile=\"appbar\" style=\"max-width:480px;margin-inline:auto\" role=\"dialog\" aria-label=\"Unsaved changes\"><div class=\"vwo-modal__head\"><h2>Unsaved changes</h2></div><div class=\"vwo-modal__body\">This record has changes that haven't been saved. Save them before leaving?</div><div class=\"vwo-modal__foot\"><button type=\"button\" class=\"vwo-btn vwo-btn--outline\">Cancel</button><button type=\"button\" class=\"vwo-btn vwo-btn--outline\">Discard</button><button type=\"button\" class=\"vwo-btn\">Save and continue</button></div></div>",
};

export const VDeleteLeads = {
  name: "Delete leads",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-modal vwo-modal--static\" data-tile=\"appbar\" style=\"max-width:480px;margin-inline:auto\" role=\"dialog\" aria-label=\"Delete 2 leads?\"><div class=\"vwo-modal__head\"><h2>Delete 2 leads?</h2></div><div class=\"vwo-modal__body\"><b>LEAD-26-00421</b> \u00b7 Install bollards at loading bay 3<br><b>LEAD-26-00425</b> \u00b7 Replace gym flooring tiles<br><br>Their quotes, survey and activity log are removed too.</div><div class=\"vwo-modal__foot\"><button type=\"button\" class=\"vwo-btn vwo-btn--outline\">Cancel</button><button type=\"button\" class=\"vwo-btn vwo-btn--danger\">Delete</button></div></div>",
};

export const VSendTheQuote = {
  name: "Send the quote",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-modal vwo-modal--static\" data-tile=\"appbar\" style=\"max-width:480px;margin-inline:auto\" role=\"dialog\" aria-label=\"Send quote to the client?\"><div class=\"vwo-modal__head\"><h2>Send quote to the client?</h2></div><div class=\"vwo-modal__body\"><b>QUO-26-00352</b> goes to Khalid Al Suwaidi by email with the PDF attached. It is valid for 14 days, until 30 Dec 2026.</div><div class=\"vwo-modal__foot\"><button type=\"button\" class=\"vwo-btn vwo-btn--outline\">Cancel</button><button type=\"button\" class=\"vwo-btn\">Send</button></div></div>",
};
