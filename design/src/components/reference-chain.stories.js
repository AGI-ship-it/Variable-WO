// Reference chain: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-panelcard\" style=\"max-width:460px\"><div class=\"vwo-refchain\"><button type=\"button\"><i class=\"is-done\"><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Request</small><b>VWO-2051</b></span><span class=\"vwo-tag vwo-tag--info\">Raised in D365</span></button><button type=\"button\"><i class=\"is-done\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>D365 lead</small><b>LD-88213</b></span><span class=\"vwo-tag vwo-tag--good\">Created</span></button><button type=\"button\"><i class=\"is-done\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Quote</small><b>Q-2051</b></span><span class=\"vwo-tag vwo-tag--good\">Sent</span></button><button type=\"button\"><i class=\"\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Client PO</small><b>\u2014</b></span><span class=\"vwo-tag vwo-tag--warn\">Awaiting</span></button><button type=\"button\"><i class=\"\"><i data-lucide=\"key-round\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Job code</small><b>\u2014</b></span><span class=\"vwo-tag vwo-tag--neutral\">Not yet</span></button><button type=\"button\"><i class=\"\"><i data-lucide=\"hammer\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Work order \u00b7 CAFM</small><b>\u2014</b></span><span class=\"vwo-tag vwo-tag--neutral\">Not raised</span></button></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Reference chain",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Every number tied to one lead, from request to work order." } },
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
  render: () => "<section class=\"vwo-panelcard\" style=\"max-width:460px\"><div class=\"vwo-refchain\"><button type=\"button\"><i class=\"is-done\"><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Request</small><b>VWO-2051</b></span><span class=\"vwo-tag vwo-tag--info\">Raised in D365</span></button><button type=\"button\"><i class=\"is-done\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>D365 lead</small><b>LD-88213</b></span><span class=\"vwo-tag vwo-tag--good\">Created</span></button><button type=\"button\"><i class=\"is-done\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Quote</small><b>Q-2051</b></span><span class=\"vwo-tag vwo-tag--good\">Sent</span></button><button type=\"button\"><i class=\"\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Client PO</small><b>\u2014</b></span><span class=\"vwo-tag vwo-tag--warn\">Awaiting</span></button><button type=\"button\"><i class=\"\"><i data-lucide=\"key-round\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Job code</small><b>\u2014</b></span><span class=\"vwo-tag vwo-tag--neutral\">Not yet</span></button><button type=\"button\"><i class=\"\"><i data-lucide=\"hammer\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></i><span><small>Work order \u00b7 CAFM</small><b>\u2014</b></span><span class=\"vwo-tag vwo-tag--neutral\">Not raised</span></button></div></section>",
};
