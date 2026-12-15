// Record sidebar: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<nav class=\"vwo-rail\" aria-label=\"Main navigation\"><div class=\"vwo-rail__brand\"><i>A</i><span><b>Al Ghurair FM</b><small>Variable work orders</small></span></div><button type=\"button\" class=\"vwo-rail__toggle\" aria-expanded=\"true\" aria-label=\"Collapse navigation\"><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><div class=\"vwo-rail__scroll\"><a href=\"#\" class=\"\"><i data-lucide=\"layout-dashboard\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Dashboard</span></a><p class=\"vwo-eyebrow\">Quick access</p><a href=\"#\" class=\"is-quiet\"><i data-lucide=\"clock\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Recent</span></a><a href=\"#\" class=\"is-quiet\"><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Pinned</span></a><a href=\"#\" class=\"vwo-rail__rec\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:20px;height:20px;font-size:9px\" aria-hidden=\"true\">A</span><span>VWO-2051 \u00b7 Al Ghurair Properties</span><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></a><a href=\"#\" class=\"vwo-rail__rec\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:20px;height:20px;font-size:9px\" aria-hidden=\"true\">R</span><span>VWO-2039 \u00b7 Reef Mall</span><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></a><p class=\"vwo-eyebrow\">Sales</p><a href=\"#\" aria-current=\"page\" class=\"\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Leads</span><em>18</em></a></div></nav>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Record sidebar",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Main navigation with recent and pinned leads. Collapses to icons." } },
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

export const VOpen = {
  name: "Open",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-rail\" aria-label=\"Main navigation\"><div class=\"vwo-rail__brand\"><i>A</i><span><b>Al Ghurair FM</b><small>Variable work orders</small></span></div><button type=\"button\" class=\"vwo-rail__toggle\" aria-expanded=\"true\" aria-label=\"Collapse navigation\"><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><div class=\"vwo-rail__scroll\"><a href=\"#\" class=\"\"><i data-lucide=\"layout-dashboard\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Dashboard</span></a><p class=\"vwo-eyebrow\">Quick access</p><a href=\"#\" class=\"is-quiet\"><i data-lucide=\"clock\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Recent</span></a><a href=\"#\" class=\"is-quiet\"><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Pinned</span></a><a href=\"#\" class=\"vwo-rail__rec\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:20px;height:20px;font-size:9px\" aria-hidden=\"true\">A</span><span>VWO-2051 \u00b7 Al Ghurair Properties</span><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></a><a href=\"#\" class=\"vwo-rail__rec\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:20px;height:20px;font-size:9px\" aria-hidden=\"true\">R</span><span>VWO-2039 \u00b7 Reef Mall</span><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></a><p class=\"vwo-eyebrow\">Sales</p><a href=\"#\" aria-current=\"page\" class=\"\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Leads</span><em>18</em></a></div></nav>",
};

export const VCollapsed = {
  name: "Collapsed",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-rail vwo-rail--closed\" aria-label=\"Main navigation\"><div class=\"vwo-rail__brand\"><i>A</i></div><button type=\"button\" class=\"vwo-rail__toggle\" aria-expanded=\"false\" aria-label=\"Expand navigation\"><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><div class=\"vwo-rail__scroll\"><a href=\"#\" aria-label=\"Dashboard\"><i data-lucide=\"layout-dashboard\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></a><hr><a href=\"#\" aria-current=\"page\" aria-label=\"Leads\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></a></div></nav>",
};
