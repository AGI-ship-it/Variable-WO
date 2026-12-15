// Record header: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-rechead\"><div class=\"vwo-rechead__main\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:40px;height:40px;font-size:17px\" aria-hidden=\"true\">A</span><div class=\"vwo-rechead__id\"><div><h1>Replace two rooftop package AC units</h1><span class=\"vwo-rechead__ref\">VWO-2051</span></div><p>Al Ghurair Properties \u00b7 Reef Mall, Deira \u00b7 AGP-FM-2291</p></div><dl><div><dd>\u20c3\u202f24,600</dd><dt>Value before VAT</dt></div><div><dd><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due in 2 days</span></dd><dt>Quote due</dt></div><div><dd><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:20px;height:20px;font-size:9px\" aria-hidden=\"true\">O</span>Omar Al Falasi</span></dd><dt>Owner</dt></div></dl></div><div class=\"vwo-rechead__tabs\" role=\"tablist\" aria-label=\"Lead\"><button role=\"tab\" aria-selected=\"true\">Request</button><button role=\"tab\" aria-selected=\"false\">Log</button></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Record header",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Who the lead is for, where it stands and who owns it." } },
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

export const VDefault = {
  name: "Default",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-rechead\"><div class=\"vwo-rechead__main\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:40px;height:40px;font-size:17px\" aria-hidden=\"true\">A</span><div class=\"vwo-rechead__id\"><div><h1>Replace two rooftop package AC units</h1><span class=\"vwo-rechead__ref\">VWO-2051</span></div><p>Al Ghurair Properties \u00b7 Reef Mall, Deira \u00b7 AGP-FM-2291</p></div><dl><div><dd>\u20c3\u202f24,600</dd><dt>Value before VAT</dt></div><div><dd><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due in 2 days</span></dd><dt>Quote due</dt></div><div><dd><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:20px;height:20px;font-size:9px\" aria-hidden=\"true\">O</span>Omar Al Falasi</span></dd><dt>Owner</dt></div></dl></div><div class=\"vwo-rechead__tabs\" role=\"tablist\" aria-label=\"Lead\"><button role=\"tab\" aria-selected=\"true\">Request</button><button role=\"tab\" aria-selected=\"false\">Log</button></div></section>",
};

export const VScrolled = {
  name: "Scrolled",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-rechead is-stuck\"><div class=\"vwo-rechead__main\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:32px;height:32px;font-size:14px\" aria-hidden=\"true\">A</span><div class=\"vwo-rechead__id\"><div><h1>Replace two rooftop package AC units</h1><span class=\"vwo-rechead__ref\">VWO-2051</span></div></div><dl><div><dd><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due in 2 days</span></dd></div></dl></div></section>",
};
