// Period picker: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-period\" role=\"radiogroup\" aria-label=\"Dashboard period\"><i data-lucide=\"calendar-days\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><button type=\"button\" role=\"radio\" aria-checked=\"true\">Today</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">This Week</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">This Month</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">Custom Range</button></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Period picker",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Chooses the dates the dashboard counts: today, this week, this month or your own range." } },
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
  render: () => "<div data-tile=\"appbar\" class=\"vwo-period\" role=\"radiogroup\" aria-label=\"Dashboard period\"><i data-lucide=\"calendar-days\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><button type=\"button\" role=\"radio\" aria-checked=\"true\">Today</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">This Week</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">This Month</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">Custom Range</button></div>",
};

export const VCustomRangeSet = {
  name: "Custom range set",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-period\" role=\"radiogroup\" aria-label=\"Dashboard period\"><i data-lucide=\"calendar-days\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><button type=\"button\" role=\"radio\" aria-checked=\"false\">Today</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">This Week</button><button type=\"button\" role=\"radio\" aria-checked=\"false\">This Month</button><button type=\"button\" role=\"radio\" aria-checked=\"true\">1 Dec \u2013 16 Dec</button></div>",
};

export const VChoosingARange = {
  name: "Choosing a range",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Custom range\" style=\"width:340px\"><b>Custom range</b><div class=\"vwo-range2\"><label>From<input class=\"vwo-input\" aria-label=\"From\" value=\"01/12/2026\" placeholder=\"\"></label><label>To<input class=\"vwo-input\" aria-label=\"To\" value=\"16/12/2026\" placeholder=\"\"></label></div><div class=\"vwo-row\" style=\"justify-content:flex-end\"><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Cancel</button><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Apply</button></div></div>",
};
