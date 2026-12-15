// Dashboard tiles: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-kpis\"><h3>Request flow <small>\u00b7 Your leads by status</small></h3><div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About New and survey\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>New and survey</span><b>6</b><small>\u20c3\u202f48k</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Pricing\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Pricing</span><b>7</b><small>\u20c3\u202f182k</small></div><div class=\"vwo-kpitile is-bad\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Quote sent\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Quote sent</span><b>3</b><small>\u20c3\u202f96k</small></div><div class=\"vwo-kpitile is-good\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Job code active\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Job code active</span><b>5</b><small>\u20c3\u202f210k</small></div></div></section>";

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
  render: () => "<section data-tile=\"appbar\" class=\"vwo-kpis\"><h3>Request flow <small>\u00b7 Your leads by status</small></h3><div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About New and survey\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>New and survey</span><b>6</b><small>\u20c3\u202f48k</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Pricing\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Pricing</span><b>7</b><small>\u20c3\u202f182k</small></div><div class=\"vwo-kpitile is-bad\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Quote sent\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Quote sent</span><b>3</b><small>\u20c3\u202f96k</small></div><div class=\"vwo-kpitile is-good\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Job code active\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Job code active</span><b>5</b><small>\u20c3\u202f210k</small></div></div></section>",
};

export const VAtAGlance = {
  name: "At a glance",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-kpis\"><h3>At a glance <small>\u00b7 Before VAT</small></h3><div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Open work value\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Open work value</span><b>\u20c3\u202f326k</b><small>16 open leads</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Being priced\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Being priced</span><b>\u20c3\u202f182k</b><small>7 leads</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Waiting for a PO\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Waiting for a PO</span><b>\u20c3\u202f96k</b><small>3 quotes</small></div><div class=\"vwo-kpitile \"><button type=\"button\" class=\"vwo-info\" aria-label=\"About PO received\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>PO received</span><b>\u20c3\u202f210k</b><small>5 job codes</small></div></div></section>",
};
