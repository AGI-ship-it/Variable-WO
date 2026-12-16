// Due today list: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-due\"><h3>Due today <small>\u00b7 3 due now</small></h3><div class=\"vwo-duerow\"><i class=\"is-brand\"><i data-lucide=\"shield-check\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Site manager approval</b><small>VWO-2051 \u00b7 Reef Mall</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due today</span><button class=\"vwo-btn vwo-btn--sm\">Remind approver</button><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-duerow\"><i class=\"is-bad\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>PO value does not match the quote</b><small>VWO-2039 \u00b7 BurJuman</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--bad\"><i></i>Escalate</span><button class=\"vwo-btn vwo-btn--sm\">Raise to Commercial</button><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-duerow\"><i class=\"is-plain\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Quote due to client</b><small>VWO-2047 \u00b7 Masafi Foods</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--neutral\"><i></i>Tomorrow</span><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Due today list",
  tags: ['!dev', '!autodocs', "beta"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "What needs action now, with a one-click action for each item." } },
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
  render: () => "<section data-tile=\"appbar\" class=\"vwo-due\"><h3>Due today <small>\u00b7 3 due now</small></h3><div class=\"vwo-duerow\"><i class=\"is-brand\"><i data-lucide=\"shield-check\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Site manager approval</b><small>VWO-2051 \u00b7 Reef Mall</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due today</span><button class=\"vwo-btn vwo-btn--sm\">Remind approver</button><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-duerow\"><i class=\"is-bad\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>PO value does not match the quote</b><small>VWO-2039 \u00b7 BurJuman</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--bad\"><i></i>Escalate</span><button class=\"vwo-btn vwo-btn--sm\">Raise to Commercial</button><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-duerow\"><i class=\"is-plain\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Quote due to client</b><small>VWO-2047 \u00b7 Masafi Foods</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--neutral\"><i></i>Tomorrow</span><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div></section>",
};

export const VRowOnHover = {
  name: "Row on hover",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-due\"><div class=\"vwo-duerow is-hover\"><i class=\"is-warn\"><i data-lucide=\"bell-ring\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Quote past validity, no PO</b><small>REQ-26-00412 \u00b7 BurJuman Centre</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--bad\"><i></i>7 days overdue</span><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-duerow\"><i class=\"is-plain\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Send the quote \u00b7 3-day quote SLA</b><small>REQ-26-00431 \u00b7 Al Ghurair Centre, Deira</small></span><span class=\"vwo-duerow__acts\"><span class=\"vwo-tag vwo-tag--bad\"><i></i>3 days overdue</span><button class=\"vwo-iconbtn\" aria-label=\"Open lead\"><i data-lucide=\"external-link\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div></section>",
};

export const VAllClear = {
  name: "All clear",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-due\"><div class=\"vwo-due__clear\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" style=\"width:28px;height:28px\" aria-hidden=\"true\"></i><b>Nothing to do here</b><span>New reminders appear as requests move through the stages.</span></div></section>",
};
