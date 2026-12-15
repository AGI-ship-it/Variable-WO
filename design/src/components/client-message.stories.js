// Client message: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-composer\"><div class=\"vwo-vpills\" role=\"group\" aria-label=\"Channel\"><button type=\"button\" aria-pressed=\"true\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i>Email</button><button type=\"button\" aria-pressed=\"false\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#1FAF54\" d=\"M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z\"/></svg>WhatsApp</button></div><div class=\"vwo-vpills is-sq\" role=\"group\" aria-label=\"Purpose\"><button type=\"button\" aria-pressed=\"true\">Quote follow-up</button><button type=\"button\" aria-pressed=\"false\">Survey booking</button><button type=\"button\" aria-pressed=\"false\">PO reminder</button></div><div class=\"vwo-row\"><span class=\"vwo-point\">Quote expires on 30 Dec<button type=\"button\" aria-label=\"Remove point: Quote expires on 30 Dec\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\">Crane included<button type=\"button\" aria-label=\"Remove point: Crane included\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></span></div><button class=\"vwo-btn\"><i data-lucide=\"sparkles\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Write message</button></section>";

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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Writes an email or WhatsApp message to the client, then lets people check, copy or rate it." } },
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
  render: () => "<section class=\"vwo-composer\"><div class=\"vwo-vpills\" role=\"group\" aria-label=\"Channel\"><button type=\"button\" aria-pressed=\"true\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i>Email</button><button type=\"button\" aria-pressed=\"false\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#1FAF54\" d=\"M12 2.2a9.8 9.8 0 0 0-8.43 14.8L2.2 21.8l4.93-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.13l-.3-.18-2.92.77.78-2.85-.19-.3A8 8 0 1 1 12 20z\"/></svg>WhatsApp</button></div><div class=\"vwo-vpills is-sq\" role=\"group\" aria-label=\"Purpose\"><button type=\"button\" aria-pressed=\"true\">Quote follow-up</button><button type=\"button\" aria-pressed=\"false\">Survey booking</button><button type=\"button\" aria-pressed=\"false\">PO reminder</button></div><div class=\"vwo-row\"><span class=\"vwo-point\">Quote expires on 30 Dec<button type=\"button\" aria-label=\"Remove point: Quote expires on 30 Dec\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></span><span class=\"vwo-point\">Crane included<button type=\"button\" aria-label=\"Remove point: Crane included\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></span></div><button class=\"vwo-btn\"><i data-lucide=\"sparkles\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Write message</button></section>",
};

export const VResult = {
  name: "Result",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-composer\"><header><b>Email draft</b><span><button class=\"vwo-iconbtn\" aria-label=\"Earlier version\"><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button>2 / 2<button class=\"vwo-iconbtn\" aria-label=\"Later version\" disabled><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></span></header><span class=\"vwo-eyebrow\">Subject</span><div class=\"vwo-composer__text\">Quote Q-2051 for the rooftop AC units</div><span class=\"vwo-eyebrow\">Message</span><div class=\"vwo-composer__text\">Dear Khalid,<br><br>Our quote for the two rooftop units is valid until 30 December. It includes the crane and new isolators. Please send your PO when you are ready.<br><br>Regards,<br>Sarah Jenkins</div><div class=\"vwo-row\"><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"copy\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Copy</button><button class=\"vwo-iconbtn\" aria-label=\"Good draft\"><i data-lucide=\"thumbs-up\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button class=\"vwo-iconbtn\" aria-label=\"Poor draft\"><i data-lucide=\"thumbs-down\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div></section>",
};
