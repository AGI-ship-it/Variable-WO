// Varia panel and button: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-aibar\"><small>Varia</small><button type=\"button\" class=\"vwo-aibtn\"><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span>Suggested items</button><button type=\"button\" class=\"vwo-aibtn\"><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span>Check margin</button></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Varia panel and button",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "How AI help looks: a soft purple to pink surface, the two sparkles and a note that it is AI-generated." } },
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

export const VButtons = {
  name: "Buttons",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-aibar\"><small>Varia</small><button type=\"button\" class=\"vwo-aibtn\"><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span>Suggested items</button><button type=\"button\" class=\"vwo-aibtn\"><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span>Check margin</button></div>",
};

export const VSuggestedItems = {
  name: "Suggested items",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-aipanel\" aria-label=\"3 items suggested from the survey\"><header><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><b>3 items suggested from the survey</b><small>AI-generated \u00b7 check quantities and prices</small><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><label class=\"vwo-ailine\"><input type=\"checkbox\" checked><span><b>Rooftop package AC unit</b> <code>MAT-90015</code><small>Two units to replace.</small></span><span><b>\u20c3\u202f90,860</b><small>2 nr \u00d7 \u20c3\u202f45,430</small></span></label><label class=\"vwo-ailine\"><input type=\"checkbox\" checked><span><b>Mobile crane hire</b> <code>SUB-5001</code><small>A crane day to lift the old and new units on the roof.</small></span><span><b>\u20c3\u202f5,520</b><small>1 day \u00d7 \u20c3\u202f5,520</small></span></label><label class=\"vwo-ailine\"><input type=\"checkbox\" checked disabled><span><b>Removal and disposal</b> <code>SRV-2001</code> <em>In the draft</em><small>Remove and dispose of the old units.</small></span><span><b>\u20c3\u202f2,300</b><small>1 lot \u00d7 \u20c3\u202f2,300</small></span></label><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Add 2 items to Draft 1</button><small>\u20c3\u202f96,380 before VAT</small><button type=\"button\" class=\"vwo-btn vwo-btn--ghost vwo-btn--sm\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Suggest again</button></div></section>",
};

export const VMarginGuidance = {
  name: "Margin guidance",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-aipanel\" aria-label=\"Compared with similar past jobs\"><header><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><b>Compared with similar past jobs</b><small>AI-generated \u00b7 a guide, not a rule</small><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><div class=\"vwo-ailine\"><span><b>Within range.</b> This quote is close to four similar AC jobs.</span></div><div class=\"vwo-marginrange\" role=\"img\" aria-label=\"This quote 22.0%; similar jobs 19% to 31%; floor 15%\"><i style=\"left:49%;width:31%\"></i><u style=\"left:39%\"></u><s style=\"left:57%\"></s></div><small class=\"vwo-marginlegend\"><span class=\"q\">This quote 22.0%</span><span class=\"j\">Similar jobs 19% to 31%</span><span class=\"f\">Floor 15%</span></small><div class=\"vwo-ailine\"><span><b>Suggestion.</b> Keep the margin and confirm the crane rate.</span></div><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-btn vwo-btn--ghost vwo-btn--sm\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Check again</button></div></section>",
};

export const VWaiting = {
  name: "Waiting",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-aipanel\" aria-label=\"Suggested items\" aria-live=\"polite\"><header><span class=\"vwo-aispin\" aria-hidden=\"true\"></span><b>Varia is reading the survey and the item master\u2026</b></header></section>",
};

export const VCouldNotFinish = {
  name: "Could not finish",
  parameters: { controls: { disable: true } },
  render: () => "<section data-tile=\"appbar\" class=\"vwo-aipanel\" aria-label=\"Varia could not suggest items\"><header><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><b>Varia could not suggest items</b><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><div class=\"vwo-aierror\" role=\"alert\"><span>Varia did not answer in time. Nothing was changed.</span><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"rotate-cw\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Try again</button></div></section>",
};

export const VIcons = {
  name: "Icons",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\" style=\"gap:20px\"><img src=\"./brand/varia.png\" alt=\"Varia badge\" width=\"44\" height=\"44\"><span class=\"vwo-spark\" style=\"width:32px;height:32px\" aria-hidden=\"true\"></span><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><span class=\"vwo-spark\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></span></div>",
};
