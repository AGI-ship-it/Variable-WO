// View pills and switches: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-vpills\" role=\"tablist\" aria-label=\"Leads\"><button role=\"tab\" aria-selected=\"true\">All <span>18</span></button><button role=\"tab\" aria-selected=\"false\">New <span>6</span></button><button role=\"tab\" aria-selected=\"false\">Pricing &amp; approval <span>7</span></button><button role=\"tab\" aria-selected=\"false\">PO &amp; Job Code <span>5</span></button></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/View pills and switches",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Compact controls that change what a list or panel shows." } },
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

export const VListFilter = {
  name: "List filter",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-vpills\" role=\"tablist\" aria-label=\"Leads\"><button role=\"tab\" aria-selected=\"true\">All <span>18</span></button><button role=\"tab\" aria-selected=\"false\">New <span>6</span></button><button role=\"tab\" aria-selected=\"false\">Pricing &amp; approval <span>7</span></button><button role=\"tab\" aria-selected=\"false\">PO &amp; Job Code <span>5</span></button></div>",
};

export const VSegmented = {
  name: "Segmented",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-segs\" role=\"tablist\" aria-label=\"Task type\"><button role=\"tab\" aria-selected=\"true\">All <span>9</span></button><button role=\"tab\" aria-selected=\"false\">Quotes <span>4</span></button><button role=\"tab\" aria-selected=\"false\">Approvals and checks <span>5</span></button></div>",
};

export const VCardsOrList = {
  name: "Cards or list",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-viewsw\" role=\"radiogroup\" aria-label=\"Show drafts as\"><button role=\"radio\" aria-checked=\"true\" aria-label=\"Cards\"><i data-lucide=\"layout-grid\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button role=\"radio\" aria-checked=\"false\" aria-label=\"List\"><i data-lucide=\"list\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div>",
};

export const VFormChoice = {
  name: "Form choice",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-choice\" role=\"radiogroup\" aria-label=\"Request type\"><button role=\"radio\" aria-checked=\"true\">Additional service</button><button role=\"radio\" aria-checked=\"false\">Full project (AC, MEP)</button></div>",
};
