// Empty states: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-empt is-lg is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:30px;height:30px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No leads yet</h3><p>Create a lead when a client asks for work outside the contract. Requests from the site app appear here too.</p></div><div class=\"vwo-empt__acts\"><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">New lead<i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></div></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Empty states",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Say what is missing, why, and what to do next. One look for every empty place in the app." } },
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

export const VLargeNoLeadsYet = {
  name: "Large: no leads yet",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-empt is-lg is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:30px;height:30px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No leads yet</h3><p>Create a lead when a client asks for work outside the contract. Requests from the site app appear here too.</p></div><div class=\"vwo-empt__acts\"><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">New lead<i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></div></div>",
};

export const VLargeNoSearchMatch = {
  name: "Large: no search match",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-empt is-lg is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"search-x\" class=\"vwo-icon\" style=\"width:30px;height:30px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No leads match \u201celevator\u201d</h3><p>Check the spelling, or try a client, site, lead ID or quote number.</p></div><div class=\"vwo-empt__acts\"><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Clear search</button></div></div>",
};

export const VLargeNothingAtThisStep = {
  name: "Large: nothing at this step",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-empt is-lg is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:30px;height:30px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No leads at Pricing &amp; approval</h3><p>Leads appear here when they reach this step.</p></div><div class=\"vwo-empt__acts\"><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Show all leads</button></div></div>",
};

export const VMediumNoDraftsYet = {
  name: "Medium: no drafts yet",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-md is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"file-plus-2\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No drafts yet</h3><p>Create a draft to start pricing. You can add more than one, for example repair and replace, then submit one for approval.</p></div><div class=\"vwo-empt__acts\"><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">New draft<i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></div></div>",
};

export const VMediumNoArchivedDrafts = {
  name: "Medium: no archived drafts",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-md is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"archive\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No archived drafts</h3><p>Archive a draft you no longer need from its card or the \u22ef menu in the list. You can restore it here any time.</p></div></div>",
};

export const VMediumNoActivityYet = {
  name: "Medium: no activity yet",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-md is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"history\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No activity yet</h3><p>Notes, calls, emails and step changes are listed here, newest first.</p></div></div>",
};

export const VMediumNoNotifications = {
  name: "Medium: no notifications",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-md is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"bell-off\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No notifications</h3><p>Approvals, client replies and overdue quotes appear here.</p></div></div>",
};

export const VGoodNewsAllCaughtUp = {
  name: "Good news: all caught up",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-md is-good is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"circle-check\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>You\u2019re all caught up</h3><p>Nothing is due today. Reminders appear here as leads move through the steps.</p></div></div>",
};

export const VVariaNoMessageYet = {
  name: "Varia: no message yet",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-md is-ai is-card\"><i class=\"vwo-empt__art\" aria-hidden=\"true\"><s><u></u><u></u></s><s><u></u><u></u></s><em><i data-lucide=\"message-square-text\" class=\"vwo-icon\" style=\"width:26px;height:26px\" aria-hidden=\"true\"></i></em></i><div class=\"vwo-empt__text\"><h3>No message yet</h3><p>Choose the channel and message, keep the facts you want, then press <strong>Generate</strong>. Nothing is sent: you copy the draft.</p></div></div>",
};

export const VSmallNoSearchResults = {
  name: "Small: no search results",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-sm is-card\"><i class=\"vwo-empt__tile\" aria-hidden=\"true\"><i data-lucide=\"search-x\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><div class=\"vwo-empt__text\"><b>No results for \u201celevator\u201d</b><p>Check the spelling, or try a client, site, lead ID or quote number.</p></div></div>",
};

export const VSmallNoPhotos = {
  name: "Small: no photos",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-sm is-card\"><i class=\"vwo-empt__tile\" aria-hidden=\"true\"><i data-lucide=\"image-off\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><div class=\"vwo-empt__text\"><b>No photos</b><p>None were added to this survey.</p></div></div>",
};

export const VSmallVariaHasNoSuggestions = {
  name: "Small: Varia has no suggestions",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-empt is-sm is-ai is-card\"><i class=\"vwo-empt__tile\" aria-hidden=\"true\"><i data-lucide=\"package-search\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><div class=\"vwo-empt__text\"><b>No items to suggest</b><p>Nothing in the findings matches the item master. Add sizes or quantities to the findings, or add the items yourself.</p></div></div>",
};
