// Varia panel and button: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-row\"><button type=\"button\" class=\"vwo-aibtn\"><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Suggest items</button><button type=\"button\" class=\"vwo-aibtn\"><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Check margin</button><button type=\"button\" class=\"vwo-aibtn\" disabled><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Reading the survey\u2026</button></div>";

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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "How AI help looks: a soft purple to pink surface, the sparkles and a note that it is AI-generated." } },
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

export const VButton = {
  name: "Button",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\"><button type=\"button\" class=\"vwo-aibtn\"><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Suggest items</button><button type=\"button\" class=\"vwo-aibtn\"><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Check margin</button><button type=\"button\" class=\"vwo-aibtn\" disabled><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Reading the survey\u2026</button></div>",
};

export const VSuggestedItems = {
  name: "Suggested items",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-aipanel\" aria-label=\"2 items suggested from the survey\"><header><svg class=\"vwo-spark\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg><b>2 items suggested from the survey</b><small>AI-generated \u00b7 check quantities and prices</small><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><label class=\"vwo-ailine\"><input type=\"checkbox\" checked><span><b>Package AC unit, 5 ton</b><small>Two units past 15 years</small></span><span><b>\u20c3\u202f15,200</b><small>2 nos \u00d7 \u20c3\u202f7,600</small></span></label><label class=\"vwo-ailine\"><input type=\"checkbox\" checked><span><b>Mobile crane, half day</b><small>Lift to roof from the rear yard</small></span><span><b>\u20c3\u202f1,500</b><small>1 no \u00d7 \u20c3\u202f1,500</small></span></label><div class=\"vwo-row\"><button class=\"vwo-btn vwo-btn--sm\">Add 2 items to Draft 2</button><small>\u20c3\u202f16,700 before VAT</small></div></section>",
};

export const VMarginGuidance = {
  name: "Margin guidance",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-aipanel\" aria-label=\"Compared with similar past jobs\"><header><svg class=\"vwo-spark\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg><b>Compared with similar past jobs</b><small>AI-generated \u00b7 a guide, not a rule</small><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><div class=\"vwo-ailine\"><span><b>Within range.</b> This quote is close to four similar AC jobs.</span></div><div class=\"vwo-marginrange\" role=\"img\" aria-label=\"This quote 28.4%; similar jobs 22% to 31%; floor 15%\"><i style=\"left:44%;width:18%\"></i><u style=\"left:30%\"></u><s style=\"left:57%\"></s></div><small class=\"vwo-marginlegend\"><span class=\"q\">This quote 28.4%</span><span class=\"j\">Similar jobs 22% to 31%</span><span class=\"f\">Floor 15%</span></small></section>",
};

export const VCouldNotFinish = {
  name: "Could not finish",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-aipanel\" aria-label=\"Varia could not suggest items\"><header><svg class=\"vwo-spark\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg><b>Varia could not suggest items</b><small></small><button type=\"button\" class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></header><div class=\"vwo-aierror\"><i data-lucide=\"triangle-alert\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i><span>Varia did not answer in time. Nothing was changed.</span><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Try again</button></div></section>",
};
