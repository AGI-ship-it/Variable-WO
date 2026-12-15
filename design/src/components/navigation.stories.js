// Navigation: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => { const it = csv(a.items), icn = csv(a.icons);
  return `<nav class="vwo-sidenav${a.collapsed ? ' vwo-sidenav--collapsed' : ''}" aria-label="Main">${it.map((x, i) => `<a href="#"${i === Number(a.active) ? ' aria-current="page"' : ''}${a.collapsed ? ` aria-label="${x}"` : ''}>${ic(icn[i] || 'circle')}<span>${x}</span>${a.counts && i === 1 ? '<b class="count">12</b>' : ''}</a>`).join('')}</nav>`; };

const defaults = {
  "items": "Dashboard, Recent, Pinned, Leads",
  "icons": "layout-dashboard, clock, pin, target",
  "active": 0,
  "collapsed": false,
  "counts": true
};

export default {
  title: "Stories/Components/Navigation/Navigation",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "items": {
    "description": "Item labels.",
    "table": {
      "type": {
        "summary": "string (comma separated)"
      },
      "defaultValue": {
        "summary": "\"Dashboard, Recent, Pinned, Leads\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "icons": {
    "description": "Lucide icon per item.",
    "table": {
      "type": {
        "summary": "string (comma separated)"
      },
      "defaultValue": {
        "summary": "\"layout-dashboard, clock, pin, target\""
      },
      "category": "Icon"
    },
    "control": "text"
  },
  "active": {
    "description": "Index of the current page.",
    "table": {
      "type": {
        "summary": "number"
      },
      "defaultValue": {
        "summary": "0"
      },
      "category": "State"
    },
    "control": "number"
  },
  "collapsed": {
    "description": "Icon-only rail.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "Appearance"
    },
    "control": "boolean"
  },
  "counts": {
    "description": "Shows a count on the second item.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "true"
      },
      "category": "Content"
    },
    "control": "boolean"
  },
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "App bar, side navigation, breadcrumbs, navbar, pagination and links." } },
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

export const States = {
  name: 'Interaction states',
  parameters: { controls: { disable: true } },
  render: () => `<div class="ds-states">${[["Expanded", {}], ["Collapsed", {"collapsed": true}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VAppBarDefault = {
  name: "App bar: Default",
  parameters: { controls: { disable: true } },
  render: () => "<header class=\"vwo-appbar\"><div class=\"vwo-appbar__title\"><i></i>Variable Work Orders</div><div class=\"vwo-appbar__search\"><label class=\"sr-only\" for=\"ab-s\">Search</label><input class=\"vwo-input\" id=\"ab-s\" type=\"search\" placeholder=\"Search\"></div><div class=\"vwo-appbar__actions\"><button class=\"vwo-btn vwo-btn--ghost vwo-btn--icon\" aria-label=\"Notifications\"><i data-lucide=\"bell\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button><span class=\"vwo-avatar vwo-avatar--sm\">AK</span></div></header>",
};

export const VSideNavigationExpanded = {
  name: "Side navigation: Expanded",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-sidenav\" aria-label=\"Main\"><a href=\"#\" aria-current=\"page\"><i data-lucide=\"layout-dashboard\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Dashboard</span></a><a href=\"#\"><i data-lucide=\"list\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Requests</span><b class=\"count\">12</b></a><h6>Admin</h6><a href=\"#\"><i data-lucide=\"settings\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Settings</span></a></nav>",
};

export const VSideNavigationCollapsed = {
  name: "Side navigation: Collapsed",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-sidenav vwo-sidenav--collapsed\" aria-label=\"Main\"><a href=\"#\" aria-current=\"page\" aria-label=\"Dashboard\"><i data-lucide=\"layout-dashboard\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Dashboard</span></a><a href=\"#\" aria-label=\"Requests\"><i data-lucide=\"list\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Requests</span></a><a href=\"#\" aria-label=\"Settings\"><i data-lucide=\"settings\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Settings</span></a></nav>",
};

export const VBreadcrumbsDefault = {
  name: "Breadcrumbs: Default",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-breadcrumbs\" aria-label=\"Breadcrumb\"><ol><li><a href=\"#\">Home</a></li><li><a href=\"#\">Services</a></li><li><span aria-current=\"page\">Renew licence</span></li></ol></nav>",
};

export const VNavbarDefault = {
  name: "Navbar: Default",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-navbar\" aria-label=\"Account\"><a href=\"#\" aria-current=\"page\">Overview</a><a href=\"#\">Applications</a><a href=\"#\">Payments</a><a href=\"#\">Settings</a></nav>",
};

export const VPaginationDefault = {
  name: "Pagination: Default",
  parameters: { controls: { disable: true } },
  render: () => "<nav class=\"vwo-pagination\" aria-label=\"Pagination\"><ul><li><a href=\"#\" aria-label=\"Previous page\"><i data-lucide=\"chevron-left\" class=\"vwo-icon vwo-flip\" aria-hidden=\"true\"></i></a></li><li><a href=\"#\">1</a></li><li><a href=\"#\" aria-current=\"page\">2</a></li><li><a href=\"#\">3</a></li><li><a href=\"#\">&hellip;</a></li><li><a href=\"#\">9</a></li><li><a href=\"#\" aria-label=\"Next page\"><i data-lucide=\"chevron-right\" class=\"vwo-icon vwo-flip\" aria-hidden=\"true\"></i></a></li></ul></nav>",
};

export const VLinkDefault = {
  name: "Link: Default",
  parameters: { controls: { disable: true } },
  render: () => "<p>Read the <a class=\"vwo-link\" href=\"#\">eligibility rules</a> before you apply. Or see <a class=\"vwo-link\" href=\"#\" target=\"_blank\" rel=\"noopener\">the full policy (opens in a new tab)</a>.</p>",
};
