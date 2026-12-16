// Outlook and SharePoint dialogs: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-m365\" role=\"dialog\" aria-label=\"Outlook inbox\"><h2><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i>Outlook \u00b7 Inbox</h2><h3>Re: Quotation QUO-26-00352</h3><article class=\"vwo-mail\"><header><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:32px;height:32px;font-size:14px\" aria-hidden=\"true\">K</span><span><b>Khalid Al Suwaidi</b> <small>&lt;khalid@example.com&gt;</small></span><small>16 Dec, 09:12</small></header><p>Thank you. Does the price include the crane?</p></article><article class=\"vwo-mail\"><header><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:32px;height:32px;font-size:14px\" aria-hidden=\"true\">S</span><span><b>Sarah Jenkins</b> <small>&lt;sarah@example.com&gt;</small></span><small>15 Dec, 16:40</small></header><p>Dear Khalid, please find our quote attached.</p></article><footer><button class=\"vwo-btn vwo-btn--outline\">Cancel</button><button class=\"vwo-btn\">Attach to lead</button></footer></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Outlook and SharePoint dialogs",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Pick an email thread or a file and link it to the record." } },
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

export const VOutlookThread = {
  name: "Outlook thread",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-m365\" role=\"dialog\" aria-label=\"Outlook inbox\"><h2><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i>Outlook \u00b7 Inbox</h2><h3>Re: Quotation QUO-26-00352</h3><article class=\"vwo-mail\"><header><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:32px;height:32px;font-size:14px\" aria-hidden=\"true\">K</span><span><b>Khalid Al Suwaidi</b> <small>&lt;khalid@example.com&gt;</small></span><small>16 Dec, 09:12</small></header><p>Thank you. Does the price include the crane?</p></article><article class=\"vwo-mail\"><header><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:32px;height:32px;font-size:14px\" aria-hidden=\"true\">S</span><span><b>Sarah Jenkins</b> <small>&lt;sarah@example.com&gt;</small></span><small>15 Dec, 16:40</small></header><p>Dear Khalid, please find our quote attached.</p></article><footer><button class=\"vwo-btn vwo-btn--outline\">Cancel</button><button class=\"vwo-btn\">Attach to lead</button></footer></section>",
};

export const VSharepointFiles = {
  name: "SharePoint files",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-m365\" role=\"dialog\" aria-label=\"SharePoint documents\"><h2 class=\"is-sp\"><i data-lucide=\"folder-open\" class=\"vwo-icon\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></i>SharePoint \u00b7 Documents</h2><nav aria-label=\"Folder path\">Shared Documents \u203a Variable WO \u203a <b>REQ-26-00431</b></nav><div class=\"vwo-m365__files\"><table><thead><tr><th scope=\"col\">Name</th><th scope=\"col\">Modified</th><th scope=\"col\">Size</th><th><span class=\"sr-only\">Actions</span></th></tr></thead><tbody><tr><td><span style=\"color:var(--info-600)\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></span>Survey report.docx</td><td>Yesterday</td><td>1.2 MB</td><td><button class=\"vwo-btn vwo-btn--ghost vwo-btn--sm\">Link to lead</button></td></tr><tr><td><span style=\"color:var(--warning-600)\"><i data-lucide=\"file-type\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></span>QUO-26-00352.pdf</td><td>2 days ago</td><td>340 KB</td><td><button class=\"vwo-btn vwo-btn--ghost vwo-btn--sm\">Link to lead</button></td></tr><tr><td><span style=\"color:var(--success-800)\"><i data-lucide=\"file-spreadsheet\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></span>Cost sheet.xlsx</td><td>3 days ago</td><td>88 KB</td><td><button class=\"vwo-btn vwo-btn--ghost vwo-btn--sm\">Link to lead</button></td></tr></tbody></table></div><footer><button class=\"vwo-btn\">Done</button></footer></section>",
};
