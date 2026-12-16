// Dirham symbol: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-dhs\"><b class=\"vwo-dhs__big\" role=\"img\" aria-label=\"UAE dirham symbol\">\u20c3</b><dl><dt>Unicode</dt><dd>U+20C3</dd><dt>HTML</dt><dd>&amp;#x20C3;</dd><dt>JavaScript</dt><dd>\\u20C3</dd><dt>Font</dt><dd>dirham-official.woff2</dd><dt>SVG</dt><dd>src/brand/dirham.svg</dd></dl></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Dirham symbol",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The official UAE dirham symbol, for every amount people see on screen." } },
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

export const VSymbol = {
  name: "Symbol",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dhs\"><b class=\"vwo-dhs__big\" role=\"img\" aria-label=\"UAE dirham symbol\">\u20c3</b><dl><dt>Unicode</dt><dd>U+20C3</dd><dt>HTML</dt><dd>&amp;#x20C3;</dd><dt>JavaScript</dt><dd>\\u20C3</dd><dt>Font</dt><dd>dirham-official.woff2</dd><dt>SVG</dt><dd>src/brand/dirham.svg</dd></dl></div>",
};

export const VSizes = {
  name: "Sizes",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dhlist\"><div><small>Draft total, 28</small><span class=\"vwo-dh is-xl\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>121,293</span> <small>before VAT</small></div><div><small>Dashboard tile, 20</small><span class=\"vwo-dh is-lg\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>163.4K</span></div><div><small>Table and text, 14</small><span class=\"vwo-dh\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>16,903</span></div><div><small>Small note, 12</small><span class=\"vwo-dh is-sm\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>3,990</span></div></div>",
};

export const VFormats = {
  name: "Formats",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dhlist\"><div><small>Whole amount</small><span class=\"vwo-dh\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>5,510</span></div><div><small>Short, for tiles</small><span class=\"vwo-dh\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>130.4K</span></div><div><small>Range</small><span class=\"vwo-dh\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>25k\u2013100k</span></div><div><small>Zero</small><span class=\"vwo-dh\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>0</span></div></div>",
};

export const VColours = {
  name: "Colours",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dhlist\"><div><small>Normal</small><span class=\"vwo-dh is-lg\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>33,000</span></div><div><small>PO received</small><span class=\"vwo-dh is-lg is-good\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>16,903</span></div><div><small>Muted</small><span class=\"vwo-dh is-lg is-muted\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>1,250</span></div></div>",
};

export const VInAField = {
  name: "In a field",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-field\" style=\"width:100%;max-width:320px\"><label class=\"vwo-label\" for=\"dhf\">PO value before VAT (AED)</label><div class=\"vwo-input-group\"><span class=\"vwo-addon\" aria-hidden=\"true\">\u20c3</span><input class=\"vwo-input\" id=\"dhf\" inputmode=\"decimal\" value=\"16,903\"></div></div>",
};

export const VOnScreenOrSentOut = {
  name: "On screen or sent out",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dhlist\"><div><small>On screen: the symbol</small><span class=\"vwo-dh\"><span aria-hidden=\"true\">\u20c3\u202f</span><span class=\"vwo-dh__sr\">AED </span>121,293</span></div><div><small>Email, WhatsApp, PDF, Excel: AED</small><span>AED 121,293</span></div></div>",
};
