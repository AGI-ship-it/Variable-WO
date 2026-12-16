// Survey photos: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-photos\"><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Water stain on the ceiling\"><img src=\"./brand/ceiling-water-stain.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Water stain on the ceiling\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Corroded pipes\"><img src=\"./brand/pipes-corroded.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Corroded pipes\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Rooftop cooling unit\"><img src=\"./brand/rooftop-cooling.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Rooftop cooling unit\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Open wall with a breaker box\"><img src=\"./brand/wall-electrical.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Open wall with a breaker box\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><button type=\"button\" class=\"vwo-photos__add\"><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i>Add photos<small>or drop them here</small></button></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Survey photos",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Photo grid for a site survey, with adding, removing and a full-size viewer." } },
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

export const VGrid = {
  name: "Grid",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-photos\"><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Water stain on the ceiling\"><img src=\"./brand/ceiling-water-stain.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Water stain on the ceiling\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Corroded pipes\"><img src=\"./brand/pipes-corroded.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Corroded pipes\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Rooftop cooling unit\"><img src=\"./brand/rooftop-cooling.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Rooftop cooling unit\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Open wall with a breaker box\"><img src=\"./brand/wall-electrical.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Open wall with a breaker box\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><button type=\"button\" class=\"vwo-photos__add\"><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i>Add photos<small>or drop them here</small></button></div>",
};

export const VReadOnly = {
  name: "Read only",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-photos is-readonly\"><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Water stain on the ceiling\"><img src=\"./brand/ceiling-water-stain.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Water stain on the ceiling\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Corroded pipes\"><img src=\"./brand/pipes-corroded.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Corroded pipes\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div></div>",
};

export const VViewer = {
  name: "Viewer",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-viewer\" role=\"dialog\" aria-label=\"Photo 2 of 4\"><header><b>Corroded pipes</b><small>2 of 4</small><button aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></header><div><button aria-label=\"Previous photo\"><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i></button><img src=\"./brand/pipes-corroded.jpg\" alt=\"Corroded pipes\"><button aria-label=\"Next photo\"><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i></button></div><nav aria-label=\"Photos\"><button aria-label=\"Water stain on the ceiling\"><img src=\"./brand/ceiling-water-stain.jpg\" alt=\"\"></button><button aria-label=\"Corroded pipes\" aria-current=true><img src=\"./brand/pipes-corroded.jpg\" alt=\"\"></button><button aria-label=\"Rooftop cooling unit\"><img src=\"./brand/rooftop-cooling.jpg\" alt=\"\"></button><button aria-label=\"Open wall with a breaker box\"><img src=\"./brand/wall-electrical.jpg\" alt=\"\"></button></nav></div>",
};
