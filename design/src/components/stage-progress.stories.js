// Stage progress: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<nav data-tile=\"appbar\" class=\"vwo-stagebar\" aria-label=\"Stages\"><button type=\"button\" class=\"vwo-stagecard is-done\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em>Done</em></span><small>Step 1</small><b>New</b><span>Completed</span><u><s style=\"width:100%\"></s></u></button><button type=\"button\" class=\"vwo-stagecard is-active is-view\" aria-current=\"step\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"clipboard-check\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em>In progress</em></span><small>Step 2</small><b>Survey &amp; Qualify</b><span>2 of 3 checks done</span><u><s style=\"width:66%\"></s></u></button><button type=\"button\" class=\"vwo-stagecard is-next\" aria-disabled=\"true\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"calculator\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em>Up next</em></span><small>Step 3</small><b>Pricing &amp; Quotation</b><span>Price, approve, send</span><u><s style=\"width:0%\"></s></u></button><button type=\"button\" class=\"vwo-stagecard is-locked\" aria-disabled=\"true\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"receipt-text\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em><i data-lucide=\"lock\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i>Locked</em></span><small>Step 4</small><b>PO &amp; Job Code</b><span>Client PO, Finance check</span><u><s style=\"width:0%\"></s></u></button></nav>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Stage progress",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The four stages of a lead as cards, each with a checklist." } },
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

export const VStages = {
  name: "Stages",
  parameters: { controls: { disable: true } },
  render: () => "<nav data-tile=\"appbar\" class=\"vwo-stagebar\" aria-label=\"Stages\"><button type=\"button\" class=\"vwo-stagecard is-done\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em>Done</em></span><small>Step 1</small><b>New</b><span>Completed</span><u><s style=\"width:100%\"></s></u></button><button type=\"button\" class=\"vwo-stagecard is-active is-view\" aria-current=\"step\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"clipboard-check\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em>In progress</em></span><small>Step 2</small><b>Survey &amp; Qualify</b><span>2 of 3 checks done</span><u><s style=\"width:66%\"></s></u></button><button type=\"button\" class=\"vwo-stagecard is-next\" aria-disabled=\"true\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"calculator\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em>Up next</em></span><small>Step 3</small><b>Pricing &amp; Quotation</b><span>Price, approve, send</span><u><s style=\"width:0%\"></s></u></button><button type=\"button\" class=\"vwo-stagecard is-locked\" aria-disabled=\"true\"><span class=\"vwo-stagecard__top\"><i class=\"vwo-stagecard__ic\"><i data-lucide=\"receipt-text\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></i><em><i data-lucide=\"lock\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i>Locked</em></span><small>Step 4</small><b>PO &amp; Job Code</b><span>Client PO, Finance check</span><u><s style=\"width:0%\"></s></u></button></nav>",
};

export const VChecklist = {
  name: "Checklist",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-gate\"><div><b>2. Survey &amp; Qualify</b><em>2 / 3</em></div><small>Complete to move to Pricing &amp; Quotation</small><u><s style=\"width:66%\"></s></u><ul><li class=\"is-done\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Surveyor assigned</li><li class=\"is-done\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Findings recorded</li><li><i></i>Survey report attached</li></ul></div>",
};

export const VBackAndNext = {
  name: "Back and Next",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-wizard\"><button class=\"vwo-btn vwo-btn--outline\">Cancel</button><span><small>1 open item before Pricing &amp; Quotation</small><button class=\"vwo-btn vwo-btn--outline\"><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Back</button><button class=\"vwo-btn\" disabled>Next: Pricing &amp; Quotation<i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div>",
};
