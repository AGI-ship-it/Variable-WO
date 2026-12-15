// Progress indicators: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  if (a.type === 'spinner') return `<div style="display:flex;gap:.75rem;align-items:center"><div class="vwo-spinner" role="status" aria-label="${a.label}"></div><span>${a.label}…</span></div>`;
  if (a.type === 'steps') { const s = csv(a.steps); const c = Number(a.current) || 0;
    return `<ol class="vwo-steps" style="max-width:560px">${s.map((x, i) => `<li${i < c ? ' class="is-done"' : ''}${i === c ? ' aria-current="step"' : ''}>${x}</li>`).join('')}</ol>`; }
  const id = 'p-' + Math.random().toString(36).slice(2, 6);
  return `<div style="max-width:420px"><div class="vwo-hint" id="${id}">${a.label}: ${a.value}%</div><div class="vwo-progress${a.tone === 'secondary' ? ' vwo-progress--secondary' : ''}" role="progressbar" aria-labelledby="${id}" aria-valuenow="${a.value}" aria-valuemin="0" aria-valuemax="100"><span style="width:${a.value}%"></span></div></div>`;
};

const defaults = {
  "type": "bar",
  "value": 60,
  "label": "Uploading",
  "tone": "primary",
  "steps": "Details, Documents, Payment, Review",
  "current": 2
};

export default {
  title: "Stories/Components/Feedback/Progress indicators",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "type": {
    "description": "Indicator type.",
    "table": {
      "type": {
        "summary": "'bar' | 'steps' | 'spinner'"
      },
      "defaultValue": {
        "summary": "\"bar\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "bar",
      "steps",
      "spinner"
    ]
  },
  "value": {
    "description": "Progress value (bar).",
    "table": {
      "type": {
        "summary": "number (0\u2013100)"
      },
      "defaultValue": {
        "summary": "60"
      },
      "category": "Content"
    },
    "control": {
      "type": "range",
      "min": 0,
      "max": 100,
      "step": 5
    }
  },
  "label": {
    "description": "Visible label.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Uploading\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "tone": {
    "description": "Bar colour.",
    "table": {
      "type": {
        "summary": "'primary' | 'secondary'"
      },
      "defaultValue": {
        "summary": "\"primary\""
      },
      "category": "Appearance"
    },
    "control": "select",
    "options": [
      "primary",
      "secondary"
    ]
  },
  "steps": {
    "description": "Step names (steps).",
    "table": {
      "type": {
        "summary": "string (comma separated)"
      },
      "defaultValue": {
        "summary": "\"Details, Documents, Payment, Review\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "current": {
    "description": "Current step index (steps).",
    "table": {
      "type": {
        "summary": "number"
      },
      "defaultValue": {
        "summary": "2"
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Show how far a task or process has moved." } },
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
  render: () => `<div class="ds-states">${[["0%", {"value": 0}], ["60%", {}], ["100%", {"value": 100, "label": "Done"}], ["Steps", {"type": "steps"}], ["Spinner", {"type": "spinner", "label": "Loading"}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VProgressBarAndSteps = {
  name: "Progress: Bar and steps",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1.5rem;max-width:520px\"><div><div class=\"vwo-hint\" id=\"pg-l\">Uploading: 60%</div><div class=\"vwo-progress\" role=\"progressbar\" aria-labelledby=\"pg-l\" aria-valuenow=\"60\" aria-valuemin=\"0\" aria-valuemax=\"100\"><span style=\"width:60%\"></span></div></div><ol class=\"vwo-steps\"><li class=\"is-done\">Details</li><li class=\"is-done\">Documents</li><li aria-current=\"step\">Payment</li><li>Review</li></ol></div>",
};

export const VTimelineDefault = {
  name: "Timeline: Default",
  parameters: { controls: { disable: true } },
  render: () => "<ol class=\"vwo-timeline\"><li><time>Mar 2026</time><h4>Application received</h4><p class=\"vwo-hint\">We checked your documents.</p></li><li><time>Apr 2026</time><h4>Under review</h4><p class=\"vwo-hint\">A specialist is reviewing your case.</p></li><li><time>May 2026</time><h4>Decision</h4></li></ol>",
};
