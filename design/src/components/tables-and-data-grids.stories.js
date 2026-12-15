// Data table: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  if (a.variant === 'simple') {
    const rows = [[0, 'Critical path', 'Plan A applies', 9], [1, 'Mission support', 'Plan B applies', 11], [2, 'Long lead', 'Plan B applies', 0], [3, 'Supplied by a partner', 'Not planned', 2], [4, 'Retired, no future need', 'Not planned', 2]];
    return `<div class="vwo-table-wrap"><table class="vwo-table vwo-table--lines${a.density === 'compact' ? ' vwo-table--compact' : ''}"><thead><tr><th scope="col">Priority</th><th scope="col">Description</th><th scope="col">Supply plan</th><th scope="col" class="num">Parts</th></tr></thead><tbody>${rows.map((r) => `<tr><td><span class="vwo-badge vwo-badge--neutral">${r[0]}</span></td><td>${r[1]}</td><td class="is-muted">${r[2]}</td><td class="num">${r[3]}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const [sid, sdir] = a.sort && a.sort !== 'none' ? a.sort.split('-') : [];
  const cfg = { preset: 'planning', density: a.density, pinnedUntil: a.pinnedUntil, toolbar: a.toolbar, search: a.search || '', pageSize: Number(a.pageSize) || 0, selectable: !!a.selectable };
  if (sid) cfg.sort = { id: sid, dir: sdir };
  if (a.missingOnly) cfg.activeFilters = ['missing'];
  if (a.state === 'loading') cfg.loading = true;
  if (a.state === 'empty') cfg.rows = 'none';
  return `<div class="vwo-dt-host sb-unstyled" data-datatable='${JSON.stringify(cfg).replace(/'/g, '&#39;')}'></div>`;
};

const defaults = {
  "variant": "dynamic",
  "density": "default",
  "pinnedUntil": "station",
  "sort": "none",
  "search": "",
  "pageSize": 10,
  "selectable": true,
  "missingOnly": false,
  "state": "data",
  "toolbar": true
};

export default {
  title: "Stories/Components/Data display/Data table",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "variant": {
    "description": "Dynamic data table or simple table.",
    "table": {
      "type": {
        "summary": "'dynamic' | 'simple'"
      },
      "defaultValue": {
        "summary": "\"dynamic\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "dynamic",
      "simple"
    ]
  },
  "density": {
    "description": "Row height and padding.",
    "table": {
      "type": {
        "summary": "'default' | 'compact'"
      },
      "defaultValue": {
        "summary": "\"default\""
      },
      "category": "Appearance"
    },
    "control": "inline-radio",
    "options": [
      "default",
      "compact"
    ]
  },
  "pinnedUntil": {
    "description": "Pins every column up to this one.",
    "table": {
      "type": {
        "summary": "'none' | 'priority' | 'programme' | 'station' | 'plan' | 'part'"
      },
      "defaultValue": {
        "summary": "\"station\""
      },
      "category": "Behaviour"
    },
    "control": "select",
    "options": [
      "none",
      "priority",
      "programme",
      "station",
      "plan",
      "part"
    ]
  },
  "sort": {
    "description": "Sorted column and direction.",
    "table": {
      "type": {
        "summary": "'none' | 'part-asc' | 'desc-asc' | 'value-desc' | 'stock-desc'"
      },
      "defaultValue": {
        "summary": "\"none\""
      },
      "category": "Behaviour"
    },
    "control": "select",
    "options": [
      "none",
      "part-asc",
      "desc-asc",
      "value-desc",
      "stock-desc"
    ]
  },
  "search": {
    "description": "Client-side search on part number, description and mission.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"\""
      },
      "category": "Behaviour"
    },
    "control": "text"
  },
  "pageSize": {
    "description": "Rows per page. 0 turns pagination off.",
    "table": {
      "type": {
        "summary": "'0' | '10' | '25'"
      },
      "defaultValue": {
        "summary": "10"
      },
      "category": "Behaviour"
    },
    "control": "select",
    "options": [
      0,
      10,
      25
    ]
  },
  "selectable": {
    "description": "Adds the checkbox column.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "true"
      },
      "category": "Behaviour"
    },
    "control": "boolean"
  },
  "missingOnly": {
    "description": "Turns on the Missing data filter chip.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "Behaviour"
    },
    "control": "boolean"
  },
  "state": {
    "description": "Data, skeleton rows or empty state.",
    "table": {
      "type": {
        "summary": "'data' | 'loading' | 'empty'"
      },
      "defaultValue": {
        "summary": "\"data\""
      },
      "category": "State"
    },
    "control": "inline-radio",
    "options": [
      "data",
      "loading",
      "empty"
    ]
  },
  "toolbar": {
    "description": "Shows the toolbar.",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "A simple table for short reference lists, and a dynamic data table for dense data grids: pinned columns, sort, search, filter chips, inline edits and pagination. Neutral colours, so it sits in any screen." } },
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

export const VSimpleTable = {
  name: "Simple table",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-table-wrap\"><table class=\"vwo-table vwo-table--lines\"><caption class=\"vwo-sr-only\">Priority legend</caption><thead><tr><th scope=\"col\">Priority</th><th scope=\"col\">Description</th><th scope=\"col\">Supply plan</th><th scope=\"col\" class=\"num\">Parts</th></tr></thead><tbody><tr><td><span class=\"vwo-badge vwo-badge--neutral\">0</span></td><td>Critical path</td><td class=\"is-muted\">Plan A applies</td><td class=\"num\">9</td></tr><tr><td><span class=\"vwo-badge vwo-badge--neutral\">1</span></td><td>Mission support</td><td class=\"is-muted\">Plan B applies</td><td class=\"num\">11</td></tr><tr><td><span class=\"vwo-badge vwo-badge--neutral\">2</span></td><td>Long lead</td><td class=\"is-muted\">Plan B applies</td><td class=\"num\">0</td></tr><tr><td><span class=\"vwo-badge vwo-badge--neutral\">3</span></td><td>Supplied by a partner</td><td class=\"is-muted\">Not planned</td><td class=\"num\">2</td></tr><tr><td><span class=\"vwo-badge vwo-badge--neutral\">4</span></td><td>Retired, no future need</td><td class=\"is-muted\">Not planned</td><td class=\"num\">2</td></tr></tbody></table></div>",
};

export const VSimpleTableWithSortingAndSelection = {
  name: "Simple table with sorting and selection",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-table-wrap\"><table class=\"vwo-table\"><thead><tr><th scope=\"col\" class=\"is-sel\"><label class=\"vwo-check\"><input type=\"checkbox\" aria-label=\"Select all launches\"></label></th><th scope=\"col\" aria-sort=\"ascending\"><button>Launch</button></th><th scope=\"col\"><button>Vehicle</button></th><th scope=\"col\">Status</th><th scope=\"col\" class=\"num\"><button>Payload (kg)</button></th></tr></thead><tbody><tr aria-selected=\"true\"><td class=\"is-sel\"><label class=\"vwo-check\"><input type=\"checkbox\" checked aria-label=\"Select LCH-0418\"></label></td><td>LCH-0418</td><td>Orbit Lifter II</td><td><span class=\"vwo-badge vwo-badge--neutral\">Scheduled</span></td><td class=\"num\">4,250</td></tr><tr><td class=\"is-sel\"><label class=\"vwo-check\"><input type=\"checkbox\" aria-label=\"Select LCH-0419\"></label></td><td>LCH-0419</td><td>Lunar Shuttle</td><td><span class=\"vwo-badge vwo-badge--neutral\">On hold</span></td><td class=\"num\">1,980</td></tr><tr><td class=\"is-sel\"><label class=\"vwo-check\"><input type=\"checkbox\" aria-label=\"Select LCH-0420\"></label></td><td>LCH-0420</td><td>Deep Probe Booster</td><td><span class=\"vwo-badge vwo-badge--neutral\">Scrubbed</span></td><td class=\"num\">640</td></tr></tbody></table><div class=\"vwo-table-foot\"><span>1 of 3 selected</span><nav class=\"vwo-pagination vwo-table-pager\" aria-label=\"Pages of launches\"><ul><li><a href=\"#\" aria-label=\"Previous page\"><svg class=\"vwo-flip\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 18-6-6 6-6\"/></svg></a></li><li><a href=\"#\" aria-current=\"page\">1</a></li><li><a href=\"#\">2</a></li><li><a href=\"#\">3</a></li><li><a href=\"#\" aria-label=\"Next page\"><svg class=\"vwo-flip\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 18 6-6-6-6\"/></svg></a></li></ul></nav></div></div>",
};

export const VDefault = {
  name: "Default",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"selected\":[\"AVN-STR-TRK-002\"]}' aria-label=\"Mission parameters\"></div>",
};

export const VPinnedColumns = {
  name: "Pinned columns",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"pinnedUntil\":\"part\",\"scrollX\":320}'></div>",
};

export const VSorted = {
  name: "Sorted",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"sort\":{\"id\":\"value\",\"dir\":\"desc\"}}'></div>",
};

export const VWithSearch = {
  name: "With search",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"search\":\"thruster\"}'></div>",
};

export const VMissingDataFilter = {
  name: "Missing-data filter",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"activeFilters\":[\"missing\"]}'></div>",
};

export const VNotPlannedRows = {
  name: "Not-planned rows",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"sort\":{\"id\":\"priority\",\"dir\":\"desc\"}}'></div>",
};

export const VEditingCell = {
  name: "Editing cell",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"editing\":\"first\",\"remark\":\"Confirm thruster test slot\",\"pinnedUntil\":\"part\",\"scrollToEnd\":true}'></div>",
};

export const VCompactDensity = {
  name: "Compact density",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"density\":\"compact\"}'></div>",
};

export const VLoading = {
  name: "Loading",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"loading\":true}'></div>",
};

export const VEmpty = {
  name: "Empty",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"rows\":\"none\",\"height\":300}'></div>",
};

export const VNoResults = {
  name: "No results",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"search\":\"xyz-123\"}'></div>",
};

export const VDarkTheme = {
  name: "Dark theme",
  parameters: { controls: { disable: true } },
  render: () => "<div data-theme=\"dark\" class=\"vwo-dt-dark\"><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"planning\",\"selected\":[\"AVN-STR-TRK-002\"]}'></div></div>",
};

export const VCellTypes = {
  name: "Cell types",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-dt-cells\"><figure><figcaption><code>text</code><span>Wraps to 2 lines max</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":0}'></div></figure><figure><figcaption><code>code</code><span>Tabular figures, no wrap</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":1}'></div></figure><figure><figcaption><code>number</code><span>End-aligned, separators, set decimals</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":2}'></div></figure><figure><figcaption><code>currency</code><span>2 decimals, optional currency</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":3}'></div></figure><figure><figcaption><code>empty</code><span>Muted em dash</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":4}'></div></figure><figure><figcaption><code>select-compact</code><span>Short codes (priority 0\u20134)</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":5}'></div></figure><figure><figcaption><code>select-pill</code><span>Longer choices (supply plan)</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":6}'></div></figure><figure><figcaption><code>status-pill</code><span>Read-only state</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":7}'></div></figure><figure><figcaption><code>two-line</code><span>Code, then name</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":8}'></div></figure><figure><figcaption><code>input</code><span>Inline edit: Enter, Esc</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":9}'></div></figure><figure><figcaption><code>action</code><span>Icon buttons</span></figcaption><div class=\"vwo-dt-host sb-unstyled\" data-datatable='{\"preset\":\"cell\",\"index\":10}'></div></figure></div>",
};
