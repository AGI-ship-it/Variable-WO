// Leads table: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-leads\"><div class=\"vwo-leads__tools\"><h2>Active Leads</h2><small>18 leads</small><span><label class=\"vwo-input-group\"><i data-lucide=\"search\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><input class=\"vwo-input\" type=\"search\" aria-label=\"Search leads\" placeholder=\"Search leads\"></label><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"list-filter\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Filter</button><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"arrow-down-wide-narrow\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Sort</button><button class=\"vwo-btn vwo-btn--sm\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>New lead</button></span></div><div class=\"vwo-leads__scroll\"><table><thead><tr><th scope=\"col\"><span class=\"sr-only\">Select</span></th><th scope=\"col\">Lead</th><th scope=\"col\">Client</th><th scope=\"col\">Request ID</th><th scope=\"col\">Stage</th><th scope=\"col\">Value</th><th scope=\"col\">SLA</th></tr></thead><tbody><tr><td><input type=\"checkbox\" aria-label=\"Select Al Ghurair Properties\" checked></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">A</span><b>Replace two rooftop AC units</b></span></td><td>Al Ghurair Properties</td><td class=\"n\">VWO-2051</td><td><span class=\"vwo-stage vwo-stage--pricing\">Pricing &amp; Quotation</span></td><td class=\"n\">\u20c3\u202f24,600</td><td><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due today</span></td></tr><tr><td><input type=\"checkbox\" aria-label=\"Select Reef Mall\"></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">R</span><b>Repair ceiling leak</b></span></td><td>Reef Mall</td><td class=\"n\">VWO-2049</td><td><span class=\"vwo-stage vwo-stage--survey\">Survey &amp; Qualify</span></td><td class=\"n\">\u20c3\u202f6,200</td><td><span class=\"vwo-tag vwo-tag--good\"><i></i>On track</span></td></tr><tr><td><input type=\"checkbox\" aria-label=\"Select Masafi Foods\"></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">M</span><b>Loading bay lighting</b></span></td><td>Masafi Foods</td><td class=\"n\">VWO-2047</td><td><span class=\"vwo-stage vwo-stage--new\">New</span></td><td class=\"n\">\u20c3\u202f3,900</td><td><span class=\"vwo-tag vwo-tag--good\"><i></i>On track</span></td></tr><tr class=\"is-late\"><td><input type=\"checkbox\" aria-label=\"Select BurJuman\"></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">B</span><b>Corroded chilled water pipes</b></span></td><td>BurJuman</td><td class=\"n\">VWO-2039</td><td><span class=\"vwo-stage vwo-stage--po\">PO &amp; Job Code</span></td><td class=\"n\">\u20c3\u202f41,750</td><td><span class=\"vwo-tag vwo-tag--bad\"><i></i>Overdue</span></td></tr></tbody></table></div><div class=\"vwo-leads__foot\">1\u20134 of 18<span><button aria-label=\"Previous page\" disabled><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button aria-label=\"Next page\"><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Leads table",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The list of leads: one line per lead, with stage, value and SLA." } },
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
  render: () => "<div class=\"vwo-leads\"><div class=\"vwo-leads__tools\"><h2>Active Leads</h2><small>18 leads</small><span><label class=\"vwo-input-group\"><i data-lucide=\"search\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><input class=\"vwo-input\" type=\"search\" aria-label=\"Search leads\" placeholder=\"Search leads\"></label><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"list-filter\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Filter</button><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"arrow-down-wide-narrow\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Sort</button><button class=\"vwo-btn vwo-btn--sm\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>New lead</button></span></div><div class=\"vwo-leads__scroll\"><table><thead><tr><th scope=\"col\"><span class=\"sr-only\">Select</span></th><th scope=\"col\">Lead</th><th scope=\"col\">Client</th><th scope=\"col\">Request ID</th><th scope=\"col\">Stage</th><th scope=\"col\">Value</th><th scope=\"col\">SLA</th></tr></thead><tbody><tr><td><input type=\"checkbox\" aria-label=\"Select Al Ghurair Properties\" checked></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">A</span><b>Replace two rooftop AC units</b></span></td><td>Al Ghurair Properties</td><td class=\"n\">VWO-2051</td><td><span class=\"vwo-stage vwo-stage--pricing\">Pricing &amp; Quotation</span></td><td class=\"n\">\u20c3\u202f24,600</td><td><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due today</span></td></tr><tr><td><input type=\"checkbox\" aria-label=\"Select Reef Mall\"></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">R</span><b>Repair ceiling leak</b></span></td><td>Reef Mall</td><td class=\"n\">VWO-2049</td><td><span class=\"vwo-stage vwo-stage--survey\">Survey &amp; Qualify</span></td><td class=\"n\">\u20c3\u202f6,200</td><td><span class=\"vwo-tag vwo-tag--good\"><i></i>On track</span></td></tr><tr><td><input type=\"checkbox\" aria-label=\"Select Masafi Foods\"></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">M</span><b>Loading bay lighting</b></span></td><td>Masafi Foods</td><td class=\"n\">VWO-2047</td><td><span class=\"vwo-stage vwo-stage--new\">New</span></td><td class=\"n\">\u20c3\u202f3,900</td><td><span class=\"vwo-tag vwo-tag--good\"><i></i>On track</span></td></tr><tr class=\"is-late\"><td><input type=\"checkbox\" aria-label=\"Select BurJuman\"></td><td><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">B</span><b>Corroded chilled water pipes</b></span></td><td>BurJuman</td><td class=\"n\">VWO-2039</td><td><span class=\"vwo-stage vwo-stage--po\">PO &amp; Job Code</span></td><td class=\"n\">\u20c3\u202f41,750</td><td><span class=\"vwo-tag vwo-tag--bad\"><i></i>Overdue</span></td></tr></tbody></table></div><div class=\"vwo-leads__foot\">1\u20134 of 18<span><button aria-label=\"Previous page\" disabled><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button aria-label=\"Next page\"><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></span></div></div>",
};
