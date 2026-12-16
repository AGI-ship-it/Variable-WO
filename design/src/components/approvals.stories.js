// Approvals: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-approvals\" aria-label=\"Approvals\"><header>Approvals<span>1 of 2</span></header><ol><li class=\"\"><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">O</span><b>Omar Al Falasi</b><span class=\"vwo-tag vwo-tag--good\">Approved</span></li><li class=\"is-now\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">M</span><b>Mariam Al Shamsi</b><span class=\"vwo-tag vwo-tag--warn\">Waiting</span><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Simulate: Mariam Al Shamsi approves\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></li></ol></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Approvals",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Who has to approve a quote, in order, and what happened so far." } },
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

export const VOnADraft = {
  name: "On a draft",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-approvals\" aria-label=\"Approvals\"><header>Approvals<span>1 of 2</span></header><ol><li class=\"\"><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">O</span><b>Omar Al Falasi</b><span class=\"vwo-tag vwo-tag--good\">Approved</span></li><li class=\"is-now\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">M</span><b>Mariam Al Shamsi</b><span class=\"vwo-tag vwo-tag--warn\">Waiting</span><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Simulate: Mariam Al Shamsi approves\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></li></ol></section>",
};

export const VFirstApproverWaiting = {
  name: "First approver waiting",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-approvals\" aria-label=\"Approvals\"><header>Approvals<span>0 of 2</span></header><ol><li class=\"is-now\"><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">O</span><b>Omar Al Falasi</b><span class=\"vwo-tag vwo-tag--warn\">Waiting</span><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Simulate: Omar Al Falasi approves\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></li><li class=\"\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">M</span><b>Mariam Al Shamsi</b><span class=\"vwo-tag vwo-tag--neutral\">Next</span></li></ol></section>",
};

export const VApprovalTimeline = {
  name: "Approval timeline",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Approval timeline\" style=\"width:340px\"><b>Approval timeline</b><ol class=\"vwo-events\"><li><i class=\"is-idle\"><i data-lucide=\"arrow-right\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i></i><span>QUO-26-00352 submitted for approval by Arjun Menon<small>13 Dec 2026</small></span></li><li><i class=\"is-ok\"><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i></i><span>Approved by Omar Al Falasi<small>14 Dec 2026</small></span></li><li><i class=\"is-warn\"><i data-lucide=\"clock-3\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i></i><span>Waiting for Mariam Al Shamsi</span></li></ol></div>",
};
