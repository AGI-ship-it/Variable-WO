// Form sections: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-groups\"><section class=\"vwo-group\"><h3><i><i data-lucide=\"map-pin\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></i>Site and contract</h3><div class=\"vwo-group__grid\"><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Site<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Site\" value=\"Reef Mall, Deira\" placeholder=\"\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Contract number</span><input class=\"vwo-input\" aria-label=\"Contract number\" value=\"AGP-FM-2291\" placeholder=\"\" readonly><span class=vwo-hint>Found in D365: active to 31 Dec 2027</span></div></div></section><section class=\"vwo-group\"><h3><i><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></i>Scope</h3><div class=\"vwo-group__grid\"><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Scope or work title<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Scope\" value=\"Replace two rooftop package AC units\" placeholder=\"\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Location on site</span><input class=\"vwo-input\" aria-label=\"Location\" value=\"\" placeholder=\"e.g. roof, Block B\"></div></div></section></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Form sections",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Cards that group the fields of a lead under a small uppercase title." } },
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

export const VRequestDetails = {
  name: "Request details",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-groups\"><section class=\"vwo-group\"><h3><i><i data-lucide=\"map-pin\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></i>Site and contract</h3><div class=\"vwo-group__grid\"><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Site<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Site\" value=\"Reef Mall, Deira\" placeholder=\"\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Contract number</span><input class=\"vwo-input\" aria-label=\"Contract number\" value=\"AGP-FM-2291\" placeholder=\"\" readonly><span class=vwo-hint>Found in D365: active to 31 Dec 2027</span></div></div></section><section class=\"vwo-group\"><h3><i><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></i>Scope</h3><div class=\"vwo-group__grid\"><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Scope or work title<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Scope\" value=\"Replace two rooftop package AC units\" placeholder=\"\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Location on site</span><input class=\"vwo-input\" aria-label=\"Location\" value=\"\" placeholder=\"e.g. roof, Block B\"></div></div></section></div>",
};
