// Command bar: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-cmdbar\" role=\"toolbar\" aria-label=\"Commands\"><button type=\"button\" aria-label=\"Back\"><i data-lucide=\"arrow-left\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><hr><button type=\"button\"><i data-lucide=\"save\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Save</button><button type=\"button\"><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Pin</button><button type=\"button\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Simulate</button><button type=\"button\"><i data-lucide=\"refresh-cw\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Refresh</button><button type=\"button\" aria-label=\"More commands\"><i data-lucide=\"ellipsis\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Command bar",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "A slim row under the top bar with back, page actions, refresh and a More menu." } },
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

export const VRecordPage = {
  name: "Record page",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-cmdbar\" role=\"toolbar\" aria-label=\"Commands\"><button type=\"button\" aria-label=\"Back\"><i data-lucide=\"arrow-left\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><hr><button type=\"button\"><i data-lucide=\"save\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Save</button><button type=\"button\"><i data-lucide=\"pin\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Pin</button><button type=\"button\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Simulate</button><button type=\"button\"><i data-lucide=\"refresh-cw\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Refresh</button><button type=\"button\" aria-label=\"More commands\"><i data-lucide=\"ellipsis\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div>",
};

export const VMoreMenu = {
  name: "More menu",
  parameters: { controls: { disable: true } },
  render: () => "<ul class=\"vwo-cmdmenu\" role=\"menu\"><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"share-2\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Share in Teams</button></li><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"mail\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Email a link</button></li><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"link-2\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Copy link</button></li></ul>",
};

export const VSimulateMenuDemoOnly = {
  name: "Simulate menu (demo only)",
  parameters: { controls: { disable: true } },
  render: () => "<ul class=\"vwo-cmdmenu\" role=\"menu\"><li class=\"vwo-eyebrow\" role=\"presentation\">Approvers</li><li role=\"none\"><button type=\"button\" role=\"menuitem\">Site manager approves</button></li><li role=\"none\"><button type=\"button\" role=\"menuitem\">Site manager asks a question</button></li><li class=\"vwo-eyebrow\" role=\"presentation\">Time</li><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"clock\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Move the clock forward 1 day</button></li><li role=\"none\"><button type=\"button\" role=\"menuitem\"><i data-lucide=\"clock\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Move the clock forward 7 days</button></li></ul>",
};
