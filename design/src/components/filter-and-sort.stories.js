// Filter and sort: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Filter leads\" style=\"width:260px\"><div class=\"vwo-filters\"><fieldset class=\"vwo-fieldset\"><legend>Channel</legend><label class=\"vwo-check\"><input type=\"checkbox\"> Client form</label><label class=\"vwo-check\"><input type=\"checkbox\" checked> Site app</label></fieldset><fieldset class=\"vwo-fieldset\"><legend>Request type</legend><label class=\"vwo-check\"><input type=\"checkbox\"> Full project</label><label class=\"vwo-check\"><input type=\"checkbox\"> Additional service</label></fieldset><fieldset class=\"vwo-fieldset\"><legend>Site supervisor</legend><label class=\"vwo-check\"><input type=\"checkbox\"> Faisal Al Marzooqi</label><label class=\"vwo-check\"><input type=\"checkbox\"> Sanjay Pillai</label><label class=\"vwo-check\"><input type=\"checkbox\"> Noura Al Hammadi</label></fieldset><fieldset class=\"vwo-fieldset\"><legend>SLA</legend><label class=\"vwo-check\"><input type=\"checkbox\" checked> Breached only</label></fieldset><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Clear filters</button></div></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Filter and sort",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Narrow the leads list by channel, type, supervisor or SLA, and change its order." } },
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

export const VFilter = {
  name: "Filter",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Filter leads\" style=\"width:260px\"><div class=\"vwo-filters\"><fieldset class=\"vwo-fieldset\"><legend>Channel</legend><label class=\"vwo-check\"><input type=\"checkbox\"> Client form</label><label class=\"vwo-check\"><input type=\"checkbox\" checked> Site app</label></fieldset><fieldset class=\"vwo-fieldset\"><legend>Request type</legend><label class=\"vwo-check\"><input type=\"checkbox\"> Full project</label><label class=\"vwo-check\"><input type=\"checkbox\"> Additional service</label></fieldset><fieldset class=\"vwo-fieldset\"><legend>Site supervisor</legend><label class=\"vwo-check\"><input type=\"checkbox\"> Faisal Al Marzooqi</label><label class=\"vwo-check\"><input type=\"checkbox\"> Sanjay Pillai</label><label class=\"vwo-check\"><input type=\"checkbox\"> Noura Al Hammadi</label></fieldset><fieldset class=\"vwo-fieldset\"><legend>SLA</legend><label class=\"vwo-check\"><input type=\"checkbox\" checked> Breached only</label></fieldset><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Clear filters</button></div></div>",
};

export const VSort = {
  name: "Sort",
  parameters: { controls: { disable: true } },
  render: () => "<ul class=\"vwo-cmdmenu\" role=\"menu\" aria-label=\"Sort\"><li role=\"none\"><button type=\"button\" role=\"menuitemradio\" aria-checked=\"true\"><span style=\"width:16px;display:inline-flex\"><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></span>SLA urgency</button></li><li role=\"none\"><button type=\"button\" role=\"menuitemradio\" aria-checked=\"false\"><span style=\"width:16px;display:inline-flex\"></span>Newest first</button></li><li role=\"none\"><button type=\"button\" role=\"menuitemradio\" aria-checked=\"false\"><span style=\"width:16px;display:inline-flex\"></span>Oldest first</button></li><li role=\"none\"><button type=\"button\" role=\"menuitemradio\" aria-checked=\"false\"><span style=\"width:16px;display:inline-flex\"></span>Value: high to low</button></li></ul>",
};

export const VButtons = {
  name: "Buttons",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\"><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\" aria-label=\"Filter by keyword\"><i data-lucide=\"search\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"list-filter\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Filter (2)</button><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"arrow-down-wide-narrow\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Sort</button></div>",
};
