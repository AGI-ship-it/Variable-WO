// Dashboard tiles: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-kpis\"><h3>Request flow <small>\u00b7 Your leads by status</small></h3><div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Lead created\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Lead created</span><b>8</b><small>New and survey</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Being priced\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Being priced</span><b>4</b><small>\u20c3\u202f130.4K</small></div><div class=\"vwo-kpitile is-bad\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Quote sent\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Quote sent</span><b>4</b><small>\u20c3\u202f33K</small></div><div class=\"vwo-kpitile is-good\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Job code issued\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Job code issued</span><b>0</b><small>Handed to CAFM</small></div></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Dashboard tiles",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Centred figures in a grey panel: request flow and money at a glance." } },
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

export const VRequestFlow = {
  name: "Request flow",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-kpis\"><h3>Request flow <small>\u00b7 Your leads by status</small></h3><div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Lead created\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Lead created</span><b>8</b><small>New and survey</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Being priced\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Being priced</span><b>4</b><small>\u20c3\u202f130.4K</small></div><div class=\"vwo-kpitile is-bad\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Quote sent\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Quote sent</span><b>4</b><small>\u20c3\u202f33K</small></div><div class=\"vwo-kpitile is-good\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Job code issued\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Job code issued</span><b>0</b><small>Handed to CAFM</small></div></div></section>",
};

export const VAtAGlance = {
  name: "At a glance",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-kpis\"><h3>At a glance <small>\u00b7 Before VAT</small></h3><div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Open work value\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Open work value</span><b>\u20c3\u202f163.4K</b><small>16 open leads</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Being priced\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Being priced</span><b>\u20c3\u202f130.4K</b><small>4 leads</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Waiting for a PO\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Waiting for a PO</span><b>\u20c3\u202f33K</b><small>4 quotes sent</small></div><div class=\"vwo-kpitile is-good\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About PO received\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>PO received</span><b>\u20c3\u202f0</b><small>0 job codes issued</small></div></div></section>",
};
