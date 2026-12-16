// New lead and activity drawers: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-side\" role=\"dialog\" aria-label=\"New lead\" style=\"max-width:560px\"><header><span><h2>New lead</h2><small>Takes about a minute. You can add details later.</small></span><button class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></header><div><p class=\"vwo-eyebrow\">Request type</p><div class=\"vwo-choice\" role=\"radiogroup\" aria-label=\"Request type\"><button role=\"radio\" aria-checked=\"true\">Additional service</button><button role=\"radio\" aria-checked=\"false\">Full project (AC, MEP)</button></div><p class=\"vwo-eyebrow\">Client</p><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Client<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Client\" value=\"Al Ghurair Properties\" placeholder=\"\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">What is needed<span class=req aria-hidden=true>*</span></span><textarea class=\"vwo-textarea\" aria-label=\"What is needed\" rows=\"3\" placeholder=\"e.g. Replace two rooftop AC units\"></textarea></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Attachments</span><button type=\"button\" class=\"vwo-drop\"><i><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag photos here, or browse</b><small>JPG or PNG. Several at once. Resized automatically.</small></button></div></div><footer><button class=\"vwo-btn vwo-btn--outline\">Cancel</button><button class=\"vwo-btn\">Create lead</button></footer></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/New lead and activity drawers",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Side drawers for short forms that keep the page behind in view." } },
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

export const VNewLead = {
  name: "New lead",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-side\" role=\"dialog\" aria-label=\"New lead\" style=\"max-width:560px\"><header><span><h2>New lead</h2><small>Takes about a minute. You can add details later.</small></span><button class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></header><div><p class=\"vwo-eyebrow\">Request type</p><div class=\"vwo-choice\" role=\"radiogroup\" aria-label=\"Request type\"><button role=\"radio\" aria-checked=\"true\">Additional service</button><button role=\"radio\" aria-checked=\"false\">Full project (AC, MEP)</button></div><p class=\"vwo-eyebrow\">Client</p><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Client<span class=req aria-hidden=true>*</span></span><input class=\"vwo-input\" aria-label=\"Client\" value=\"Al Ghurair Properties\" placeholder=\"\"></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">What is needed<span class=req aria-hidden=true>*</span></span><textarea class=\"vwo-textarea\" aria-label=\"What is needed\" rows=\"3\" placeholder=\"e.g. Replace two rooftop AC units\"></textarea></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Attachments</span><button type=\"button\" class=\"vwo-drop\"><i><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag photos here, or browse</b><small>JPG or PNG. Several at once. Resized automatically.</small></button></div></div><footer><button class=\"vwo-btn vwo-btn--outline\">Cancel</button><button class=\"vwo-btn\">Create lead</button></footer></section>",
};

export const VLogActivity = {
  name: "Log activity",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-side\" role=\"dialog\" aria-label=\"Log activity\" style=\"max-width:520px\"><header><span><h2>Log activity</h2><small>Adds an entry to this lead's log.</small></span><button class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></header><div><p class=\"vwo-eyebrow\">What happened</p><div class=\"vwo-logtypes\" role=\"radiogroup\" aria-label=\"Activity type\"><button role=\"radio\" aria-checked=\"true\">Call</button><button role=\"radio\" aria-checked=\"false\">Email</button><button role=\"radio\" aria-checked=\"false\">Site visit</button><button role=\"radio\" aria-checked=\"false\">Note</button></div><div class=\"vwo-field\" style=\"max-width:none\"><span class=\"vwo-label\">Summary<span class=req aria-hidden=true>*</span></span><textarea class=\"vwo-textarea\" aria-label=\"Summary\" rows=\"3\">Client confirmed roof access from 07:00.</textarea></div></div><footer><button class=\"vwo-btn vwo-btn--outline\">Cancel</button><button class=\"vwo-btn vwo-btn--ink\">Save</button></footer></section>",
};
