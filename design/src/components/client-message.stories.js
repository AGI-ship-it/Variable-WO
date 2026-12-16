// Client message: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-composer\" aria-label=\"Client message\"><div class=\"vwo-vtabs\" role=\"group\" aria-label=\"Channel\"><button type=\"button\" aria-pressed=\"false\"><svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#1FAF54\" d=\"M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z\"/></svg>WhatsApp</button><button type=\"button\" aria-pressed=\"true\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Email</button></div><div class=\"vwo-vtabs is-sq\" role=\"group\" aria-label=\"Message\"><button type=\"button\" aria-pressed=\"false\">Client update</button><button type=\"button\" aria-pressed=\"true\">PO request</button><button type=\"button\" aria-pressed=\"false\">Finance handover</button></div><div class=\"vwo-row\"><span class=\"vwo-point\"><span>Contact: Khalid Al Suwaidi</span><button type=\"button\" aria-label=\"Remove Contact\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Site: Al Ghurair Centre, Deira, roof, Block B</span><button type=\"button\" aria-label=\"Remove Site\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Stage: Pricing &amp; Quotation</span><button type=\"button\" aria-label=\"Remove Stage\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Quote: QUO-26-00352 \u00b7 AED 121,293</span><button type=\"button\" aria-label=\"Remove Quote\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-composer__add\"><input aria-label=\"Add context\" placeholder=\"Add context\u2026\"><button type=\"button\" class=\"vwo-composer__plus\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Add</button><button type=\"button\" class=\"vwo-composer__go\"><i data-lucide=\"sparkles\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Generate</button></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Client message",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Drafts an email or WhatsApp message from the lead's facts. Nothing is sent: people copy the draft." } },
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

export const VWrite = {
  name: "Write",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-composer\" aria-label=\"Client message\"><div class=\"vwo-vtabs\" role=\"group\" aria-label=\"Channel\"><button type=\"button\" aria-pressed=\"false\"><svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#1FAF54\" d=\"M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z\"/></svg>WhatsApp</button><button type=\"button\" aria-pressed=\"true\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Email</button></div><div class=\"vwo-vtabs is-sq\" role=\"group\" aria-label=\"Message\"><button type=\"button\" aria-pressed=\"false\">Client update</button><button type=\"button\" aria-pressed=\"true\">PO request</button><button type=\"button\" aria-pressed=\"false\">Finance handover</button></div><div class=\"vwo-row\"><span class=\"vwo-point\"><span>Contact: Khalid Al Suwaidi</span><button type=\"button\" aria-label=\"Remove Contact\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Site: Al Ghurair Centre, Deira, roof, Block B</span><button type=\"button\" aria-label=\"Remove Site\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Stage: Pricing &amp; Quotation</span><button type=\"button\" aria-label=\"Remove Stage\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Quote: QUO-26-00352 \u00b7 AED 121,293</span><button type=\"button\" aria-label=\"Remove Quote\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-composer__add\"><input aria-label=\"Add context\" placeholder=\"Add context\u2026\"><button type=\"button\" class=\"vwo-composer__plus\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Add</button><button type=\"button\" class=\"vwo-composer__go\"><i data-lucide=\"sparkles\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Generate</button></div></section>",
};

export const VEmailDraft = {
  name: "Email draft",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-composer is-result\" aria-label=\"Draft message\"><header><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i><b>Email \u00b7 PO request</b><span><button type=\"button\" aria-label=\"Previous version\"><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button>v2/2<button type=\"button\" aria-label=\"Next version\" disabled><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span></header><span class=\"vwo-composer__key\">Subject</span><div class=\"vwo-composer__text is-subject\">Purchase order for QUO-26-00352: replace two rooftop package AC units</div><div class=\"vwo-composer__text\">Dear Khalid Al Suwaidi,<br><br>We sent quotation QUO-26-00352 for the two rooftop package AC units at Al Ghurair Centre, at AED 121,293 before VAT. Could you let us know when we can expect the purchase order, so we can book the team?<br><br>Kind regards,<br>Faisal Al Marzooqi, AGFS</div><div class=\"vwo-composer__act\"><button type=\"button\" class=\"vwo-btn vwo-btn--outline\"><i data-lucide=\"copy\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Copy</button><button type=\"button\" class=\"vwo-composer__vote\" aria-label=\"Good draft\" aria-pressed=\"true\"><i data-lucide=\"thumbs-up\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-composer__vote\" aria-label=\"Poor draft\" aria-pressed=\"false\"><i data-lucide=\"thumbs-down\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></button></div><footer><span>255 characters \u00b7 44 words</span><span>AI-generated \u00b7 nothing is sent</span></footer></section>",
};

export const VWhatsappDraft = {
  name: "WhatsApp draft",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-composer is-result\" aria-label=\"Draft message\"><header><svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#1FAF54\" d=\"M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z\"/></svg><b>WhatsApp \u00b7 PO request</b><span><button type=\"button\" aria-label=\"Previous version\"><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button>v2/2<button type=\"button\" aria-label=\"Next version\" disabled><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span></header><div class=\"vwo-composer__text\">Hello Khalid, we sent quotation QUO-26-00352 for the two rooftop AC units, AED 121,293 before VAT. When can we expect the purchase order? Thank you, Faisal, AGFS</div><div class=\"vwo-composer__act\"><button type=\"button\" class=\"vwo-btn vwo-btn--outline\"><i data-lucide=\"copy\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Copy</button><button type=\"button\" class=\"vwo-composer__vote\" aria-label=\"Good draft\" aria-pressed=\"true\"><i data-lucide=\"thumbs-up\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-composer__vote\" aria-label=\"Poor draft\" aria-pressed=\"false\"><i data-lucide=\"thumbs-down\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></button></div><footer><span>152 characters \u00b7 26 words</span><span>AI-generated \u00b7 nothing is sent</span></footer></section>",
};

export const VWriting = {
  name: "Writing",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\"><section class=\"vwo-composer\" aria-label=\"Client message\"><div class=\"vwo-vtabs\" role=\"group\" aria-label=\"Channel\"><button type=\"button\" aria-pressed=\"false\"><svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#1FAF54\" d=\"M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z\"/></svg>WhatsApp</button><button type=\"button\" aria-pressed=\"true\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Email</button></div><div class=\"vwo-vtabs is-sq\" role=\"group\" aria-label=\"Message\"><button type=\"button\" aria-pressed=\"false\">Client update</button><button type=\"button\" aria-pressed=\"true\">PO request</button><button type=\"button\" aria-pressed=\"false\">Finance handover</button></div><div class=\"vwo-row\"><span class=\"vwo-point\"><span>Contact: Khalid Al Suwaidi</span><button type=\"button\" aria-label=\"Remove Contact\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Site: Al Ghurair Centre, Deira, roof, Block B</span><button type=\"button\" aria-label=\"Remove Site\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Stage: Pricing &amp; Quotation</span><button type=\"button\" aria-label=\"Remove Stage\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\"><span>Quote: QUO-26-00352 \u00b7 AED 121,293</span><button type=\"button\" aria-label=\"Remove Quote\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span></div><div class=\"vwo-composer__add\"><input aria-label=\"Add context\" placeholder=\"Add context\u2026\"><button type=\"button\" class=\"vwo-composer__plus\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Add</button><button type=\"button\" class=\"vwo-composer__go\" disabled><span class=\"vwo-aispin\" aria-hidden=\"true\"></span>Writing\u2026</button></div></section><section class=\"vwo-composer is-result\" aria-live=\"polite\"><div class=\"vwo-composer__busy\"><span class=\"vwo-aispin\" aria-hidden=\"true\"></span>Varia is writing your email\u2026</div></section></div>",
};
