// Top bar: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<header data-tile=\"appbar\" class=\"vwo-topbar\"><button type=\"button\" aria-label=\"App launcher\"><i data-lucide=\"grip\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button><b>Dynamics 365</b><span class=\"vwo-topbar__area\">AGFS Variable Work Orders</span><label class=\"vwo-topbar__search\"><i data-lucide=\"search\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><input type=\"search\" aria-label=\"Search\" placeholder=\"Search leads, sites, contracts, quote, PO\u2026\"><kbd>/</kbd></label><span class=\"vwo-topbar__acts\"><button type=\"button\" aria-label=\"Help\"><i data-lucide=\"circle-question-mark\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button><button type=\"button\" aria-label=\"Notifications, 3 new\"><i data-lucide=\"bell\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i><em>3</em></button><button type=\"button\" aria-label=\"Settings\"><i data-lucide=\"settings\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-topbar__me\" aria-label=\"Your account\">S</button></span></header>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Top bar",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The purple bar with app launcher, global search, notifications, help and account." } },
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
  render: () => "<header data-tile=\"appbar\" class=\"vwo-topbar\"><button type=\"button\" aria-label=\"App launcher\"><i data-lucide=\"grip\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button><b>Dynamics 365</b><span class=\"vwo-topbar__area\">AGFS Variable Work Orders</span><label class=\"vwo-topbar__search\"><i data-lucide=\"search\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><input type=\"search\" aria-label=\"Search\" placeholder=\"Search leads, sites, contracts, quote, PO\u2026\"><kbd>/</kbd></label><span class=\"vwo-topbar__acts\"><button type=\"button\" aria-label=\"Help\"><i data-lucide=\"circle-question-mark\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button><button type=\"button\" aria-label=\"Notifications, 3 new\"><i data-lucide=\"bell\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i><em>3</em></button><button type=\"button\" aria-label=\"Settings\"><i data-lucide=\"settings\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-topbar__me\" aria-label=\"Your account\">S</button></span></header>",
};

export const VSearchResults = {
  name: "Search results",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-results\" role=\"listbox\" aria-label=\"Search results\"><div class=\"vwo-eyebrow\">Leads</div><div role=\"option\" aria-selected=\"true\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span><b>VWO-2051 \u00b7 Al Ghurair Properties</b><small>Pricing &amp; Quotation \u00b7 Reef Mall \u00b7 Replace two rooftop units</small></span></div><div role=\"option\" aria-selected=\"false\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span><b>VWO-2047 \u00b7 Al Ghurair Foods</b><small>New \u00b7 Jebel Ali plant \u00b7 Repair loading bay lights</small></span></div></div>",
};
