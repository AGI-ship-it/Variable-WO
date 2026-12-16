// Quote preview: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-qpreview\" role=\"dialog\" aria-label=\"Quotation preview\"><header><b><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i>QUO-26-00352</b><span class=\"vwo-tag vwo-tag--good\"><i></i>Valid until 30 Dec 2026</span><small>Al Ghurair Properties LLC \u00b7 Al Ghurair Centre</small><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Download PDF<i data-lucide=\"download\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><div><div class=\"vwo-paper\" role=\"img\" aria-label=\"First page of the quotation\"><u></u><i style=\"width:45%\"></i><i style=\"width:70%\"></i><i style=\"width:60%\"></i><i style=\"width:0%\"></i><i style=\"width:100%\"></i><i style=\"width:92%\"></i><i style=\"width:96%\"></i><i style=\"width:84%\"></i><i style=\"width:0%\"></i><i style=\"width:100%\"></i><i style=\"width:88%\"></i><s></s></div></div></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Quote preview",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The quotation as the client receives it, in a large dialog with a download button." } },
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

export const VValidQuote = {
  name: "Valid quote",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-qpreview\" role=\"dialog\" aria-label=\"Quotation preview\"><header><b><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i>QUO-26-00352</b><span class=\"vwo-tag vwo-tag--good\"><i></i>Valid until 30 Dec 2026</span><small>Al Ghurair Properties LLC \u00b7 Al Ghurair Centre</small><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Download PDF<i data-lucide=\"download\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><div><div class=\"vwo-paper\" role=\"img\" aria-label=\"First page of the quotation\"><u></u><i style=\"width:45%\"></i><i style=\"width:70%\"></i><i style=\"width:60%\"></i><i style=\"width:0%\"></i><i style=\"width:100%\"></i><i style=\"width:92%\"></i><i style=\"width:96%\"></i><i style=\"width:84%\"></i><i style=\"width:0%\"></i><i style=\"width:100%\"></i><i style=\"width:88%\"></i><s></s></div></div></div>",
};

export const VExpiredQuote = {
  name: "Expired quote",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-qpreview\" role=\"dialog\" aria-label=\"Quotation preview, expired\"><header><b><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i>QUO-26-00318</b><span class=\"vwo-tag vwo-tag--bad\"><i></i>Expired 9 Dec 2026</span><small>BurJuman Centre Management LLC</small><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Download PDF<i data-lucide=\"download\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><div><div class=\"vwo-paper\" role=\"img\" aria-label=\"First page of the quotation\"><u></u><i style=\"width:45%\"></i><i style=\"width:70%\"></i><i style=\"width:60%\"></i><i style=\"width:0%\"></i><i style=\"width:100%\"></i><i style=\"width:92%\"></i><i style=\"width:96%\"></i><i style=\"width:84%\"></i><i style=\"width:0%\"></i><i style=\"width:100%\"></i><i style=\"width:88%\"></i><s></s></div></div></div>",
};
