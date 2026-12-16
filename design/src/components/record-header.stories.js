// Record header: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section data-tile=\"appbar\" class=\"vwo-rechead\" aria-label=\"Request header\"><div class=\"vwo-rechead__main\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:40px;height:40px;font-size:17px\" aria-hidden=\"true\">A</span><div class=\"vwo-rechead__id\"><div><h1>Al Ghurair Properties LLC</h1><span class=\"vwo-rechead__ref\"><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Variable WO</span></div><p>Replace two rooftop package AC units</p></div><dl><div><dd>REQ-26-00431</dd><dt>Request ID</dt></div><div><dd>Al Ghurair Centre, Deira</dd><dt>Location</dt></div><div><span class=\"vwo-person\"><span class=\"vwo-online\"><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:36px;height:36px;font-size:15px\" aria-hidden=\"true\">F</span><i></i></span><span><dd>Faisal Al Marzooqi</dd><dt>Owner</dt></span></span></div></dl></div><div class=\"vwo-rechead__tabs\" role=\"tablist\" aria-label=\"Lead\"><button role=\"tab\" aria-selected=\"true\">Main</button><button role=\"tab\" aria-selected=\"false\">Log</button></div></section>";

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
  render: () => "<section data-tile=\"appbar\" class=\"vwo-rechead\" aria-label=\"Request header\"><div class=\"vwo-rechead__main\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:40px;height:40px;font-size:17px\" aria-hidden=\"true\">A</span><div class=\"vwo-rechead__id\"><div><h1>Al Ghurair Properties LLC</h1><span class=\"vwo-rechead__ref\"><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Variable WO</span></div><p>Replace two rooftop package AC units</p></div><dl><div><dd>REQ-26-00431</dd><dt>Request ID</dt></div><div><dd>Al Ghurair Centre, Deira</dd><dt>Location</dt></div><div><span class=\"vwo-person\"><span class=\"vwo-online\"><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:36px;height:36px;font-size:15px\" aria-hidden=\"true\">F</span><i></i></span><span><dd>Faisal Al Marzooqi</dd><dt>Owner</dt></span></span></div></dl></div><div class=\"vwo-rechead__tabs\" role=\"tablist\" aria-label=\"Lead\"><button role=\"tab\" aria-selected=\"true\">Main</button><button role=\"tab\" aria-selected=\"false\">Log</button></div></section>",
};

export const VUnsavedChanges = {
  name: "Unsaved changes",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-rechead\" aria-label=\"Request header\"><div class=\"vwo-rechead__main\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:40px;height:40px;font-size:17px\" aria-hidden=\"true\">A</span><div class=\"vwo-rechead__id\"><div><h1>Al Ghurair Properties LLC</h1><span class=\"vwo-rechead__ref\"><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Variable WO</span><span class=\"vwo-tag vwo-tag--warn\"><i></i>Unsaved changes</span></div><p>Replace two rooftop package AC units</p></div><dl><div><dd>REQ-26-00431</dd><dt>Request ID</dt></div><div><dd>Al Ghurair Centre, Deira</dd><dt>Location</dt></div><div><span class=\"vwo-person\"><span class=\"vwo-online\"><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:36px;height:36px;font-size:15px\" aria-hidden=\"true\">F</span><i></i></span><span><dd>Faisal Al Marzooqi</dd><dt>Owner</dt></span></span></div></dl></div><div class=\"vwo-rechead__tabs\" role=\"tablist\" aria-label=\"Lead\"><button role=\"tab\" aria-selected=\"true\">Main</button><button role=\"tab\" aria-selected=\"false\">Log</button></div></section>",
};

export const VScrolled = {
  name: "Scrolled",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-rechead is-stuck\" aria-label=\"Request header\"><div class=\"vwo-rechead__main\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:32px;height:32px;font-size:14px\" aria-hidden=\"true\">A</span><div class=\"vwo-rechead__id\"><div><h1>Al Ghurair Properties LLC</h1><span class=\"vwo-rechead__ref\"><i data-lucide=\"wrench\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Variable WO</span></div><p>Replace two rooftop package AC units</p></div><dl><div><dd>REQ-26-00431</dd><dt>Request ID</dt></div><div><dd>Al Ghurair Centre, Deira</dd><dt>Location</dt></div><div><span class=\"vwo-person\"><span class=\"vwo-online\"><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">F</span><i></i></span><span><dd>Faisal Al Marzooqi</dd><dt>Owner</dt></span></span></div></dl></div><div class=\"vwo-rechead__tabs\" role=\"tablist\" aria-label=\"Lead\"><button role=\"tab\" aria-selected=\"true\">Main</button><button role=\"tab\" aria-selected=\"false\">Log</button></div></section>",
};
