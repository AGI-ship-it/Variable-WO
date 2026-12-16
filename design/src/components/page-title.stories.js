// Page title and pager: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-pagetitle\"><h1>Active Leads</h1><span>21 leads</span></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Page title and pager",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The page name with its count, the folder path and the pager under a list." } },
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

export const VTitleWithCount = {
  name: "Title with count",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pagetitle\"><h1>Active Leads</h1><span>21 leads</span></div>",
};

export const VTitleWithANote = {
  name: "Title with a note",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pagetitle\"><h1>Activities</h1><span>Outlook, Teams and SharePoint activity</span></div>",
};

export const VFolderPath = {
  name: "Folder path",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-folderpath\" aria-label=\"SharePoint folder path\"><a href=\"#\">Contoso Sales</a><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i><a href=\"#\">Shared Documents</a><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i><span aria-current=\"page\">Variable WO</span></nav>",
};

export const VPager = {
  name: "Pager",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-pager\"><span>1\u201325 of 42 \u00b7 0 selected</span><button type=\"button\" aria-label=\"Previous page\" disabled><i data-lucide=\"chevron-left\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><span>Page 1 of 2</span><button type=\"button\" aria-label=\"Next page\"><i data-lucide=\"chevron-right\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div>",
};
