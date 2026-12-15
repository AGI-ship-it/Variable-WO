// Site survey: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-survey\" aria-label=\"Site survey\"><div class=\"vwo-survey__strip\"><div><span class=\"vwo-eyebrow\">Surveyor</span><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">O</span><b>Omar Al Falasi</b></span></div><div><span class=\"vwo-eyebrow\">Visit date</span><b>15 Dec 2026</b></div><div><span class=\"vwo-eyebrow\">Progress</span><span class=\"vwo-row\"><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Assigned</span><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Findings</span><span class=\"vwo-surveystep\"><i></i>Report</span></span></div></div><div class=\"vwo-survey__card\"><header><span class=\"vwo-tile\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></span><span><b>Findings</b><small>What you saw, measured and agreed on site</small></span><button type=\"button\" class=\"vwo-aibtn\"><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Write report</button></header><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Measurements</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Access</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Condition</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Safety</button></div><textarea class=\"vwo-textarea\" aria-label=\"Findings\" rows=\"4\">Two 5-ton package units on the roof, both past 15 years. Crane access from the rear yard. Isolators need replacing.</textarea></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Site survey",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Surveyor, visit date, findings and progress for the site visit." } },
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
  render: () => "<section class=\"vwo-survey\" aria-label=\"Site survey\"><div class=\"vwo-survey__strip\"><div><span class=\"vwo-eyebrow\">Surveyor</span><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">O</span><b>Omar Al Falasi</b></span></div><div><span class=\"vwo-eyebrow\">Visit date</span><b>15 Dec 2026</b></div><div><span class=\"vwo-eyebrow\">Progress</span><span class=\"vwo-row\"><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Assigned</span><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Findings</span><span class=\"vwo-surveystep\"><i></i>Report</span></span></div></div><div class=\"vwo-survey__card\"><header><span class=\"vwo-tile\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></span><span><b>Findings</b><small>What you saw, measured and agreed on site</small></span><button type=\"button\" class=\"vwo-aibtn\"><svg class=\"vwo-spark\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg>Write report</button></header><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Measurements</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Access</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Condition</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i>Safety</button></div><textarea class=\"vwo-textarea\" aria-label=\"Findings\" rows=\"4\">Two 5-ton package units on the roof, both past 15 years. Crane access from the rear yard. Isolators need replacing.</textarea></div></section>",
};
