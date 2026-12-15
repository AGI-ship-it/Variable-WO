// Record cards and facts: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-panelcard\" aria-label=\"Job code\"><div class=\"vwo-panelcard__head\"><span class=\"vwo-tile\"><i data-lucide=\"key-round\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></span><span><b>Job code</b><small>Costs are charged to this code, not the parent code.</small></span></div><div class=\"vwo-facts\"><div class=\"vwo-fact is-good\"><span>Job code</span><b>VJ-20418</b><small>Active \u00b7 opened by Finance</small></div><div class=\"vwo-fact \"><span>PO value</span><b>\u20c3\u202f24,600</b><small>Before VAT</small></div><div class=\"vwo-fact \"><span>Budget</span><b>\u20c3\u202f24,600</b><small>For this job</small></div><div class=\"vwo-fact \"><span>Budget consumed</span><b>\u20c3\u202f9,840</b><small>40% \u00b7 from CAFM</small></div></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Record cards and facts",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The white card used on record pages, with fact strips and label and value rows." } },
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

export const VCardWithAFactStrip = {
  name: "Card with a fact strip",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-panelcard\" aria-label=\"Job code\"><div class=\"vwo-panelcard__head\"><span class=\"vwo-tile\"><i data-lucide=\"key-round\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></span><span><b>Job code</b><small>Costs are charged to this code, not the parent code.</small></span></div><div class=\"vwo-facts\"><div class=\"vwo-fact is-good\"><span>Job code</span><b>VJ-20418</b><small>Active \u00b7 opened by Finance</small></div><div class=\"vwo-fact \"><span>PO value</span><b>\u20c3\u202f24,600</b><small>Before VAT</small></div><div class=\"vwo-fact \"><span>Budget</span><b>\u20c3\u202f24,600</b><small>For this job</small></div><div class=\"vwo-fact \"><span>Budget consumed</span><b>\u20c3\u202f9,840</b><small>40% \u00b7 from CAFM</small></div></div></section>",
};

export const VLabelAndValueRows = {
  name: "Label and value rows",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-panelcard\" style=\"max-width:380px\" aria-label=\"Snapshot\"><dl class=\"vwo-snap\"><div><dt>Contract</dt><dd>AGP-FM-2291</dd></div><div><dt>Owner</dt><dd>Omar Al Falasi</dd></div><div><dt>Quote value</dt><dd>\u20c3\u202f25,830</dd></div></dl></section>",
};
