// Attach file: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<button data-tile=\"appbar\" type=\"button\" class=\"vwo-drop\"><i><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag photos here, or browse</b><small>JPG or PNG. Several at once. Resized automatically.</small></button>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Attach file",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "One way to add photos and files, used in New lead, the site survey and the purchase order." } },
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

export const VPhotosNewLeadAndSiteSurvey = {
  name: "Photos: New lead and site survey",
  parameters: { controls: { disable: true } },
  render: () => "<button data-tile=\"appbar\" type=\"button\" class=\"vwo-drop\"><i><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag photos here, or browse</b><small>JPG or PNG. Several at once. Resized automatically.</small></button>",
};

export const VFileDraggedOver = {
  name: "File dragged over",
  parameters: { controls: { disable: true } },
  render: () => "<button type=\"button\" class=\"vwo-drop is-over\"><i><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag photos here, or browse</b><small>JPG or PNG. Several at once. Resized automatically.</small></button>",
};

export const VAdding = {
  name: "Adding",
  parameters: { controls: { disable: true } },
  render: () => "<button type=\"button\" class=\"vwo-drop\" disabled><i><span class=\"vwo-spinner\" style=\"width:18px;height:18px\" role=\"status\" aria-label=\"Adding\"></span></i><b>Adding photos\u2026</b><small>JPG or PNG. Several at once. Resized automatically.</small></button>",
};

export const VPhotosAdded = {
  name: "Photos added",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"width:100%\"><div class=\"vwo-photos\"><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Water stain on the ceiling\"><img src=\"./brand/ceiling-water-stain.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Water stain on the ceiling\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><div><button type=\"button\" class=\"vwo-photo\" aria-label=\"Open photo: Corroded pipes\"><img src=\"./brand/pipes-corroded.jpg\" alt=\"\"></button><button type=\"button\" class=\"vwo-photo__x\" aria-label=\"Remove photo: Corroded pipes\"><i data-lucide=\"trash-2\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></button></div><button type=\"button\" class=\"vwo-photos__add\"><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i>Add photos<small>or drop them here</small></button></div><small class=\"vwo-hint\" style=\"display:block;margin-top:8px\">2 photos \u00b7 click to view</small></div>",
};

export const VDocumentSurveyReport = {
  name: "Document: survey report",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-attachrow\"><i><i data-lucide=\"file-up\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Attach the survey report</b><small>Required. Attach or drop the signed sheet, or let Varia draft it from your findings.</small></span><button type=\"button\" class=\"vwo-aibtn\"><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span>Draft with Varia</button><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Attach survey report<i data-lucide=\"paperclip\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></div>",
};

export const VDocumentClientPo = {
  name: "Document: client PO",
  parameters: { controls: { disable: true } },
  render: () => "<button type=\"button\" class=\"vwo-drop\"><i><i data-lucide=\"file-up\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag the client's PO here, or browse</b><small>PDF or photo. Varia checks the number and value.</small></button>",
};

export const VDocumentAttached = {
  name: "Document attached",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-filerow\"><i aria-hidden=\"true\">PDF</i><span><b>Survey report signed.pdf</b><small class=\"\">SharePoint \u00b7 REQ-26-00405 / Survey</small></span><button class=\"vwo-iconbtn\" aria-label=\"Remove Survey report signed.pdf\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div>",
};
