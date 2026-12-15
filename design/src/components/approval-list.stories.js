// Approvals: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<ol class=\"vwo-approvals\"><li><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">S</span><span><b>Sarah Jenkins</b><small>Pricing</small></span><span class=\"vwo-tag vwo-tag--good\"><i></i>Approved 14 Dec</span></li><li><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">O</span><span><b>Omar Farouk</b><small>Site manager</small></span><span class=\"vwo-tag vwo-tag--warn\"><i></i>Waiting for approval</span><button class=\"vwo-iconbtn\" aria-label=\"Nudge Omar Farouk in Teams\"><i data-lucide=\"messages-square\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></li><li><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">L</span><span><b>Layla Haddad</b><small>Commercial</small></span><span class=\"vwo-tag vwo-tag--neutral\">Waiting for site manager</span></li></ol>";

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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Who has to approve a quote, in order, and where each one stands." } },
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

export const VWaitingForTheSiteManager = {
  name: "Waiting for the site manager",
  parameters: { controls: { disable: true } },
  render: () => "<ol class=\"vwo-approvals\"><li><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">S</span><span><b>Sarah Jenkins</b><small>Pricing</small></span><span class=\"vwo-tag vwo-tag--good\"><i></i>Approved 14 Dec</span></li><li><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">O</span><span><b>Omar Farouk</b><small>Site manager</small></span><span class=\"vwo-tag vwo-tag--warn\"><i></i>Waiting for approval</span><button class=\"vwo-iconbtn\" aria-label=\"Nudge Omar Farouk in Teams\"><i data-lucide=\"messages-square\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></li><li><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">L</span><span><b>Layla Haddad</b><small>Commercial</small></span><span class=\"vwo-tag vwo-tag--neutral\">Waiting for site manager</span></li></ol>",
};

export const VQuestionFromTheApprover = {
  name: "Question from the approver",
  parameters: { controls: { disable: true } },
  render: () => "<ol class=\"vwo-approvals\"><li><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">O</span><span><b>Omar Farouk</b><small>Site manager</small></span><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Mark answered</button></li><li class=\"vwo-approvals__q\"><i data-lucide=\"triangle-alert\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Query: \u201cDoes the price include the crane?\u201d</li></ol>",
};
