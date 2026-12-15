// Pricing table: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-totals\"><div><span>Cost</span><b>\u20c3\u202f19,160</b><small>8 items</small></div><div><span>Selling price</span><b>\u20c3\u202f24,600</b><small>Before VAT</small></div><div><span>Margin</span><b>28.4%</b><small>Floor 15%</small></div></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Pricing table",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Cost and selling price for each item, by category, with the margin worked out live." } },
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

export const VTotals = {
  name: "Totals",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-totals\"><div><span>Cost</span><b>\u20c3\u202f19,160</b><small>8 items</small></div><div><span>Selling price</span><b>\u20c3\u202f24,600</b><small>Before VAT</small></div><div><span>Margin</span><b>28.4%</b><small>Floor 15%</small></div></div>",
};

export const VBelowTheMarginFloor = {
  name: "Below the margin floor",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-totals\"><div><span>Cost</span><b>\u20c3\u202f19,160</b><small>8 items</small></div><div><span>Selling price</span><b>\u20c3\u202f21,300</b><small>Before VAT</small></div><div class=\"is-bad\"><span>Margin</span><b>11.2%</b><small>Below the 15% floor</small></div></div>",
};

export const VCategorySwitcher = {
  name: "Category switcher",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-cats\" role=\"tablist\" aria-label=\"Price categories\"><button role=\"tab\" aria-selected=\"true\"><span><i data-lucide=\"layers\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i><b>All</b><em>8</em></span><small>\u20c3\u202f24,600</small></button><button role=\"tab\" aria-selected=\"false\"><span><i data-lucide=\"users\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i><b>Labour</b><em>3</em></span><small>\u20c3\u202f6,400</small></button><button role=\"tab\" aria-selected=\"false\"><span><i data-lucide=\"package\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i><b>Materials</b><em>4</em></span><small>\u20c3\u202f16,700</small></button><button role=\"tab\" aria-selected=\"false\"><span><i data-lucide=\"truck\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i><b>Equipment</b><em>1</em></span><small>\u20c3\u202f1,500</small></button></div>",
};

export const VEditableTable = {
  name: "Editable table",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-prices\"><table><thead><tr><th scope=\"col\">Item</th><th scope=\"col\">Units</th><th scope=\"col\">Cost price</th><th scope=\"col\">Selling price</th><th scope=\"col\">Total cost</th><th scope=\"col\">Total price</th><th scope=\"col\">Margin</th><th><span class=\"sr-only\">Actions</span></th></tr></thead><tbody><tr><td><b>AC technician</b><small>LAB-002</small></td><td><label class=\"vwo-cell\"><input aria-label=\"Units: AC technician\" value=\"16\"><span>hrs</span></label></td><td><label class=\"vwo-cell\"><input aria-label=\"Cost price: AC technician\" value=\"65.00\"></label></td><td><label class=\"vwo-cell\"><input aria-label=\"Selling price: AC technician\" value=\"90.00\"></label></td><td>1,040.00</td><td>1,440.00</td><td>400.00<small class=\"is-good\">38.5%</small></td><td><button class=\"vwo-iconbtn\" aria-label=\"Remove AC technician\"><i data-lucide=\"trash\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></button></td></tr><tr><td><b>Package AC unit, 5 ton</b><small>MAT-114</small></td><td><label class=\"vwo-cell\"><input aria-label=\"Units: Package AC unit, 5 ton\" value=\"2\"><span>nos</span></label></td><td><label class=\"vwo-cell\"><input aria-label=\"Cost price: Package AC unit, 5 ton\" value=\"6,900.00\"></label></td><td><label class=\"vwo-cell\"><input aria-label=\"Selling price: Package AC unit, 5 ton\" value=\"7,600.00\"></label></td><td>13,800.00</td><td>15,200.00</td><td>1,400.00<small class=\"is-bad\">10.1%</small></td><td><button class=\"vwo-iconbtn\" aria-label=\"Remove Package AC unit, 5 ton\"><i data-lucide=\"trash\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></button></td></tr></tbody></table><div class=\"vwo-pending\" role=\"status\"><i></i><span><b>Refrigerant R410A</b> \u00d7 4 kg is not in Draft 2 yet. Add it, or press Enter.</span><button class=\"vwo-btn vwo-btn--ghost vwo-btn--sm\">Clear</button><button class=\"vwo-btn vwo-btn--sm\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i>Add</button></div></div>",
};
