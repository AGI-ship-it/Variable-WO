// Top bar menus: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Microsoft 365 apps\" style=\"width:340px\"><b>Microsoft 365 apps</b><div class=\"vwo-apps\"><button type=\"button\"><i class=\"is-teal\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Outlook</button><button type=\"button\"><i class=\"is-purple\"><i data-lucide=\"messages-square\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Teams</button><button type=\"button\"><i class=\"is-teal\"><i data-lucide=\"folder-open\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>SharePoint</button><button type=\"button\"><i class=\"is-green\"><i data-lucide=\"file-spreadsheet\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Excel</button><button type=\"button\"><i class=\"is-ink\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Sales CRM</button><button type=\"button\"><i class=\"is-pink\"><i data-lucide=\"users\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>People</button></div></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Top bar menus",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "What opens from the top bar: apps, notifications, settings and your account." } },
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

export const VAppLauncher = {
  name: "App launcher",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Microsoft 365 apps\" style=\"width:340px\"><b>Microsoft 365 apps</b><div class=\"vwo-apps\"><button type=\"button\"><i class=\"is-teal\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Outlook</button><button type=\"button\"><i class=\"is-purple\"><i data-lucide=\"messages-square\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Teams</button><button type=\"button\"><i class=\"is-teal\"><i data-lucide=\"folder-open\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>SharePoint</button><button type=\"button\"><i class=\"is-green\"><i data-lucide=\"file-spreadsheet\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Excel</button><button type=\"button\"><i class=\"is-ink\"><i data-lucide=\"target\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>Sales CRM</button><button type=\"button\"><i class=\"is-pink\"><i data-lucide=\"users\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></i>People</button></div></div>",
};

export const VNotifications = {
  name: "Notifications",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Notifications\" style=\"width:390px\"><b>Notifications</b><ul class=\"vwo-notes\"><li><button type=\"button\"><i class=\"is-ink\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></i><span>Lead LEAD-26-00421 created in D365.<small>Power Automate \u00b7 1d ago</small></span></button></li><li><button type=\"button\"><i class=\"is-purple\"><i data-lucide=\"messages-square\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></i><span>Omar Al Falasi approved QUO-26-00352. Sent to Mariam Al Shamsi to approve.<small>Omar Al Falasi \u00b7 2d ago</small></span></button></li><li><button type=\"button\"><i class=\"is-teal\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></i><span>Follow-up 2 sent to the client: work completed, PO still missing.<small>Power Automate \u00b7 2d ago</small></span></button></li></ul></div>",
};

export const VSettings = {
  name: "Settings",
  parameters: { controls: { disable: true } },
  render: () => "<ul class=\"vwo-cmdmenu\" role=\"menu\"><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"moon\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Switch to Teams dark theme</button></li><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"eye-off\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Hide Varia survey report drafts</button></li><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"rotate-ccw\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Reset Demo Data</button></li></ul>",
};

export const VAccount = {
  name: "Account",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-pop\" role=\"dialog\" aria-label=\"Account\" style=\"width:280px\"><span class=\"vwo-person\"><span class=\"vwo-online\"><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:48px;height:48px;font-size:21px\" aria-hidden=\"true\">S</span><i></i></span><span><b>Sarah Jenkins</b>Senior Account Executive<small>sarah.jenkins@example.com</small></span></span></div>",
};
