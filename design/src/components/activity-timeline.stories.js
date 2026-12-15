// Activity timeline: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<ol class=\"vwo-activity\"><li><i style=\"background:var(--secondary-600)\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--secondary-700)\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Outlook</span><small>Sarah Jenkins \u00b7 2 hours ago</small><p>Quote Q-2051 sent to Khalid Al Suwaidi with the PDF attached.</p></div></li><li><i style=\"background:var(--primary-600)\"><i data-lucide=\"phone-call\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--primary-600)\"><i data-lucide=\"phone-call\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Teams call</span><small>Omar Al Falasi \u00b7 yesterday</small><p>Client confirmed roof access from 07:00.</p></div></li><li><i style=\"background:var(--secondary-700)\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--secondary-700)\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>SharePoint</span><small>Omar Al Falasi \u00b7 2 days ago</small><p>Survey report linked from SharePoint folder \u201cVariable WO/VWO-2051\u201d.</p></div></li><li><i style=\"background:var(--text-muted)\"><i data-lucide=\"sticky-note\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--text-muted)\"><i data-lucide=\"sticky-note\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Note</span><small>Sarah Jenkins \u00b7 3 days ago</small><p>Crane permit needed for the lift.</p></div></li></ol>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Activity timeline",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Emails, calls, documents and notes on a lead, newest first." } },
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
  render: () => "<ol class=\"vwo-activity\"><li><i style=\"background:var(--secondary-600)\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--secondary-700)\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Outlook</span><small>Sarah Jenkins \u00b7 2 hours ago</small><p>Quote Q-2051 sent to Khalid Al Suwaidi with the PDF attached.</p></div></li><li><i style=\"background:var(--primary-600)\"><i data-lucide=\"phone-call\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--primary-600)\"><i data-lucide=\"phone-call\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Teams call</span><small>Omar Al Falasi \u00b7 yesterday</small><p>Client confirmed roof access from 07:00.</p></div></li><li><i style=\"background:var(--secondary-700)\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--secondary-700)\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>SharePoint</span><small>Omar Al Falasi \u00b7 2 days ago</small><p>Survey report linked from SharePoint folder \u201cVariable WO/VWO-2051\u201d.</p></div></li><li><i style=\"background:var(--text-muted)\"><i data-lucide=\"sticky-note\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></i><div><span style=\"color:var(--text-muted)\"><i data-lucide=\"sticky-note\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Note</span><small>Sarah Jenkins \u00b7 3 days ago</small><p>Crane permit needed for the lift.</p></div></li></ol>",
};
