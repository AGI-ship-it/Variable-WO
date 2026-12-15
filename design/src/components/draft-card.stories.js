// Quote drafts: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-drafts\"><article class=\"vwo-draft is-ok\"><div class=\"vwo-draft__media\"><button type=\"button\" class=\"vwo-qthumb \" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button><span class=\"vwo-margin vwo-margin--good\">28.4%</span></div><div class=\"vwo-draft__body\"><h3>Draft 1 <small>Submitted</small></h3><b class=\"vwo-draft__amt\">\u20c3\u202f24,600 <small>+ VAT</small></b><div class=\"vwo-draft__cats\"><span class=\"\"><i data-lucide=\"users\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>3</b>Labour</span><span class=\"\"><i data-lucide=\"package\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>4</b>Materials</span><span class=\"\"><i data-lucide=\"truck\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>1</b>Equipment</span></div><div class=\"vwo-draft__note\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i>Approved quote</div></div></article><article class=\"vwo-draft\"><div class=\"vwo-draft__media\"><button type=\"button\" class=\"vwo-qthumb \" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button><span class=\"vwo-margin vwo-margin--warn\">19.0%</span></div><div class=\"vwo-draft__body\"><h3>Draft 2</h3><b class=\"vwo-draft__amt\">\u20c3\u202f21,900 <small>+ VAT</small></b><div class=\"vwo-draft__cats\"><span class=\"\"><i data-lucide=\"users\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>3</b>Labour</span><span class=\"\"><i data-lucide=\"package\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>3</b>Materials</span><span class=\"is-zero\"><i data-lucide=\"truck\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>0</b>Equipment</span></div><button class=\"vwo-btn\">Submit for approval</button><div class=\"vwo-draft__acts\"><button class=\"vwo-btn vwo-btn--outline\" aria-label=\"Edit Draft 2\"><i data-lucide=\"pencil\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button class=\"vwo-btn vwo-btn--outline\" aria-label=\"Copy Draft 2\"><i data-lucide=\"copy\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button class=\"vwo-btn vwo-btn--outline\" aria-label=\"Delete Draft 2\"><i data-lucide=\"trash\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div></div></article></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Quote drafts",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Price options for one lead, shown as cards or as a list. One is submitted and becomes the quote." } },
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

export const VCards = {
  name: "Cards",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-drafts\"><article class=\"vwo-draft is-ok\"><div class=\"vwo-draft__media\"><button type=\"button\" class=\"vwo-qthumb \" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button><span class=\"vwo-margin vwo-margin--good\">28.4%</span></div><div class=\"vwo-draft__body\"><h3>Draft 1 <small>Submitted</small></h3><b class=\"vwo-draft__amt\">\u20c3\u202f24,600 <small>+ VAT</small></b><div class=\"vwo-draft__cats\"><span class=\"\"><i data-lucide=\"users\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>3</b>Labour</span><span class=\"\"><i data-lucide=\"package\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>4</b>Materials</span><span class=\"\"><i data-lucide=\"truck\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>1</b>Equipment</span></div><div class=\"vwo-draft__note\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i>Approved quote</div></div></article><article class=\"vwo-draft\"><div class=\"vwo-draft__media\"><button type=\"button\" class=\"vwo-qthumb \" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button><span class=\"vwo-margin vwo-margin--warn\">19.0%</span></div><div class=\"vwo-draft__body\"><h3>Draft 2</h3><b class=\"vwo-draft__amt\">\u20c3\u202f21,900 <small>+ VAT</small></b><div class=\"vwo-draft__cats\"><span class=\"\"><i data-lucide=\"users\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>3</b>Labour</span><span class=\"\"><i data-lucide=\"package\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>3</b>Materials</span><span class=\"is-zero\"><i data-lucide=\"truck\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><b>0</b>Equipment</span></div><button class=\"vwo-btn\">Submit for approval</button><div class=\"vwo-draft__acts\"><button class=\"vwo-btn vwo-btn--outline\" aria-label=\"Edit Draft 2\"><i data-lucide=\"pencil\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button class=\"vwo-btn vwo-btn--outline\" aria-label=\"Copy Draft 2\"><i data-lucide=\"copy\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button class=\"vwo-btn vwo-btn--outline\" aria-label=\"Delete Draft 2\"><i data-lucide=\"trash\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div></div></article></div>",
};

export const VList = {
  name: "List",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-draftlist\"><table><thead><tr><th scope=\"col\">Draft</th><th scope=\"col\">Price</th><th scope=\"col\">Margin</th><th scope=\"col\">Items</th><th scope=\"col\"><span class=\"sr-only\">Actions</span></th></tr></thead><tbody><tr><td><b>Draft 1</b> <span class=\"vwo-tag vwo-tag--neutral\">Submitted</span></td><td><b>\u20c3\u202f24,600</b></td><td><span class=\"vwo-margin vwo-margin--good\">28.4%</span></td><td>3 / 4 / 1</td><td><button class=\"vwo-iconbtn\" aria-label=\"Preview Draft 1\"><i data-lucide=\"eye\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></td></tr><tr><td><b>Draft 2</b></td><td><b>\u20c3\u202f21,900</b></td><td><span class=\"vwo-margin vwo-margin--warn\">19.0%</span></td><td>3 / 3 / 0</td><td><button class=\"vwo-btn vwo-btn--sm\">Submit</button></td></tr></tbody></table></div>",
};
