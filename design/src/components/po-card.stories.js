// Purchase order card: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-panelcard\" aria-label=\"Client PO\"><div class=\"vwo-panelcard__head\"><span class=\"vwo-tile\"><i data-lucide=\"receipt-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></span><span><b>PO</b><span class=\"vwo-tag vwo-tag--warn\"><i></i>Waiting for PO</span></span></div><div class=\"vwo-group__grid\"><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Client PO number<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Client PO number\" value=\"\" placeholder=\"e.g. 4500771214\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">PO value before VAT<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"PO value\" value=\"24,600\" placeholder=\"\"></div></div><div class=\"vwo-drop\" role=\"button\" tabindex=\"0\" aria-label=\"Attach the client's PO\"><i><i data-lucide=\"file-up\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag the client's PO here, or browse</b><small>PDF or photo. Varia checks the number and value.</small></div><button class=\"vwo-btn\" disabled>Record PO &amp; Generate Job Code</button></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Purchase order card",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Records the client's PO, checks it against the quote and opens the job code." } },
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

export const VWaitingForThePo = {
  name: "Waiting for the PO",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-panelcard\" aria-label=\"Client PO\"><div class=\"vwo-panelcard__head\"><span class=\"vwo-tile\"><i data-lucide=\"receipt-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></span><span><b>PO</b><span class=\"vwo-tag vwo-tag--warn\"><i></i>Waiting for PO</span></span></div><div class=\"vwo-group__grid\"><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Client PO number<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Client PO number\" value=\"\" placeholder=\"e.g. 4500771214\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">PO value before VAT<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"PO value\" value=\"24,600\" placeholder=\"\"></div></div><div class=\"vwo-drop\" role=\"button\" tabindex=\"0\" aria-label=\"Attach the client's PO\"><i><i data-lucide=\"file-up\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag the client's PO here, or browse</b><small>PDF or photo. Varia checks the number and value.</small></div><button class=\"vwo-btn\" disabled>Record PO &amp; Generate Job Code</button></section>",
};

export const VAttachedAndChecked = {
  name: "Attached and checked",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-panelcard\" aria-label=\"PO file\"><div class=\"vwo-filerow\"><i aria-hidden=\"true\">PDF</i><span><b>PO 4500771214.pdf</b><small class=\"is-ai\"><i data-lucide=\"sparkles\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Varia checked the number and value against the document</small></span><button class=\"vwo-iconbtn\" aria-label=\"Remove PO 4500771214.pdf\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div><button class=\"vwo-btn\">Record PO &amp; Generate Job Code</button></section>",
};

export const VQuoteValidity = {
  name: "Quote validity",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-validity\"><b>Quote valid until 30 Dec 2026</b><small>4 days left \u00b7 day 10 of 14</small><div role=\"img\" aria-label=\"Day 10 of 14, PO reminder on day 12\"><i style=\"width:71%\"></i><u style=\"left:86%\"></u></div><small>PO reminder on day 12</small><button class=\"vwo-btn vwo-btn--sm\"><i data-lucide=\"bell-ring\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i>Send PO reminder now</button></div>",
};
