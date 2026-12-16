// Site survey: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div data-tile=\"appbar\" class=\"vwo-survey\"><div class=\"vwo-survey__strip\"><div><span class=\"vwo-eyebrow\">Surveyed by</span><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">N</span><b>Noura Al Hammadi</b></span></div><div><span class=\"vwo-eyebrow\">Visit date</span><b>15 Dec 2026</b></div><div><span class=\"vwo-eyebrow\">Ready to record \u00b7 2 of 3</span><span class=\"vwo-row\"><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Photos<span class=sr-only> done</span></span><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Findings<span class=sr-only> done</span></span><span class=\"vwo-surveystep\"><i></i>Report</span></span></div></div><section class=\"vwo-survey__card\" aria-label=\"Site photos\"><header><span class=\"vwo-tile\"><i data-lucide=\"camera\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></span><span><b>Site photos</b><small>Overview, close-ups and access. They go with the quote to Pricing.</small></span></header><button type=\"button\" class=\"vwo-drop\"><i><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag photos here, or browse</b><small>JPG or PNG. Several at once. Resized automatically.</small></button></section><section class=\"vwo-survey__card\" aria-label=\"Findings and quantities\"><header><span class=\"vwo-tile\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></span><span><b>Findings and quantities<span class=\"req\" aria-hidden=\"true\">*</span></b><small>What Pricing needs to price the work: sizes, counts, access and anything unusual.</small></span></header><textarea class=\"vwo-textarea\" aria-label=\"Findings and quantities\" rows=\"3\">Measurements: 5 levels, about 640 m\u00b2 of wall\nAccess: service lift, out of hours only</textarea><div class=\"vwo-askbox\"><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"wand-sparkles\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Tidy into sections</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"list-checks\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>What does Pricing still need?</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Draft from the request</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"camera\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Draft from photos</button></div><div><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><input aria-label=\"Ask Varia about the survey\" placeholder=\"Ask Varia\"><button type=\"button\" class=\"vwo-askbox__mic\" aria-label=\"Record a voice note\"><i data-lucide=\"mic\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-askbox__send\" aria-label=\"Send to Varia\"><i data-lucide=\"arrow-up\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div></div></section><section class=\"vwo-survey__card\" aria-label=\"Survey report\"><header><span class=\"vwo-tile\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></span><span><b>Survey report<span class=\"req\" aria-hidden=\"true\">*</span></b><small>The signed survey sheet or drawing, saved to SharePoint.</small></span></header><div class=\"vwo-attachrow\"><i><i data-lucide=\"file-up\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Attach the survey report</b><small>Required. Attach or drop the signed sheet, or let Varia draft it from your findings.</small></span><button type=\"button\" class=\"vwo-aibtn\"><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span>Draft with Varia</button><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Attach survey report<i data-lucide=\"paperclip\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></div></section><div class=\"vwo-finish\"><span><b>Add the survey report to record the survey</b><small>Findings and the survey report are required. Photos are optional.</small><u role=\"progressbar\" aria-label=\"Ready to record\" aria-valuenow=\"2\" aria-valuemin=\"0\" aria-valuemax=\"3\"><s style=\"width:67%\"></s></u></span><button type=\"button\" class=\"vwo-btn\" disabled>Record site survey</button></div></div>";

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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The site visit on one page: who and when, photos, findings, report and the record button." } },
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

export const VFullPage = {
  name: "Full page",
  parameters: { controls: { disable: true } },
  render: () => "<div data-tile=\"appbar\" class=\"vwo-survey\"><div class=\"vwo-survey__strip\"><div><span class=\"vwo-eyebrow\">Surveyed by</span><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">N</span><b>Noura Al Hammadi</b></span></div><div><span class=\"vwo-eyebrow\">Visit date</span><b>15 Dec 2026</b></div><div><span class=\"vwo-eyebrow\">Ready to record \u00b7 2 of 3</span><span class=\"vwo-row\"><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Photos<span class=sr-only> done</span></span><span class=\"vwo-surveystep is-on\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:10px;height:10px\" aria-hidden=\"true\"></i></i>Findings<span class=sr-only> done</span></span><span class=\"vwo-surveystep\"><i></i>Report</span></span></div></div><section class=\"vwo-survey__card\" aria-label=\"Site photos\"><header><span class=\"vwo-tile\"><i data-lucide=\"camera\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></span><span><b>Site photos</b><small>Overview, close-ups and access. They go with the quote to Pricing.</small></span></header><button type=\"button\" class=\"vwo-drop\"><i><i data-lucide=\"image-plus\" class=\"vwo-icon\" style=\"width:22px;height:22px\" aria-hidden=\"true\"></i></i><b>Drag photos here, or browse</b><small>JPG or PNG. Several at once. Resized automatically.</small></button></section><section class=\"vwo-survey__card\" aria-label=\"Findings and quantities\"><header><span class=\"vwo-tile\"><i data-lucide=\"clipboard-list\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></span><span><b>Findings and quantities<span class=\"req\" aria-hidden=\"true\">*</span></b><small>What Pricing needs to price the work: sizes, counts, access and anything unusual.</small></span></header><textarea class=\"vwo-textarea\" aria-label=\"Findings and quantities\" rows=\"3\">Measurements: 5 levels, about 640 m\u00b2 of wall\nAccess: service lift, out of hours only</textarea><div class=\"vwo-askbox\"><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"wand-sparkles\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Tidy into sections</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"list-checks\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>What does Pricing still need?</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Draft from the request</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"camera\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Draft from photos</button></div><div><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><input aria-label=\"Ask Varia about the survey\" placeholder=\"Ask Varia\"><button type=\"button\" class=\"vwo-askbox__mic\" aria-label=\"Record a voice note\"><i data-lucide=\"mic\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-askbox__send\" aria-label=\"Send to Varia\"><i data-lucide=\"arrow-up\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div></div></section><section class=\"vwo-survey__card\" aria-label=\"Survey report\"><header><span class=\"vwo-tile\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:17px;height:17px\" aria-hidden=\"true\"></i></span><span><b>Survey report<span class=\"req\" aria-hidden=\"true\">*</span></b><small>The signed survey sheet or drawing, saved to SharePoint.</small></span></header><div class=\"vwo-attachrow\"><i><i data-lucide=\"file-up\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></i><span><b>Attach the survey report</b><small>Required. Attach or drop the signed sheet, or let Varia draft it from your findings.</small></span><button type=\"button\" class=\"vwo-aibtn\"><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span>Draft with Varia</button><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Attach survey report<i data-lucide=\"paperclip\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button></div></section><div class=\"vwo-finish\"><span><b>Add the survey report to record the survey</b><small>Findings and the survey report are required. Photos are optional.</small><u role=\"progressbar\" aria-label=\"Ready to record\" aria-valuenow=\"2\" aria-valuemin=\"0\" aria-valuemax=\"3\"><s style=\"width:67%\"></s></u></span><button type=\"button\" class=\"vwo-btn\" disabled>Record site survey</button></div></div>",
};

export const VAskVariaBox = {
  name: "Ask Varia box",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-askbox\"><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"wand-sparkles\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Tidy into sections</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"list-checks\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>What does Pricing still need?</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Draft from the request</button><button type=\"button\" class=\"vwo-prompt\"><i data-lucide=\"camera\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i>Draft from photos</button></div><div><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><input aria-label=\"Ask Varia about the survey\" placeholder=\"Ask Varia\"><button type=\"button\" class=\"vwo-askbox__mic\" aria-label=\"Record a voice note\"><i data-lucide=\"mic\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-askbox__send\" aria-label=\"Send to Varia\"><i data-lucide=\"arrow-up\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div></div>",
};

export const VRecordingAVoiceNote = {
  name: "Recording a voice note",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-askbox\"><div><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><input aria-label=\"Ask Varia about the survey\" placeholder=\"Recording\u2026 say what you see, then press stop\" disabled><button type=\"button\" class=\"vwo-askbox__mic is-on\" aria-label=\"Stop recording\"><i data-lucide=\"square\" class=\"vwo-icon\" style=\"width:15px;height:15px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-askbox__send\" aria-label=\"Send to Varia\" disabled><i data-lucide=\"arrow-up\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button></div></div>",
};

export const VVariaDraftToReview = {
  name: "Varia draft to review",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-draftreview\" aria-label=\"Varia draft of the survey report\"><header><span class=\"vwo-spark\" style=\"width:20px;height:20px\" aria-hidden=\"true\"></span><b>Varia draft \u00b7 needs your review</b><small>Drafted from your findings and photos \u00b7 check before you accept</small></header><p>Roof drains on Buildings A and B are blocked with leaves and sand. Access is by the service lift, outside working hours.</p><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-btn vwo-btn--sm\">Accept<i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-btn vwo-btn--outline vwo-btn--sm\">Edit<i data-lucide=\"pencil\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i></button><button type=\"button\" class=\"vwo-btn vwo-btn--ghost vwo-btn--sm\">Reject<i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:12px;height:12px\" aria-hidden=\"true\"></i></button></div></section>",
};

export const VFinishBar = {
  name: "Finish bar",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-finish\"><span><b>Add the survey report to record the survey</b><small>Findings and the survey report are required. Photos are optional.</small><u role=\"progressbar\" aria-label=\"Ready to record\" aria-valuenow=\"2\" aria-valuemin=\"0\" aria-valuemax=\"3\"><s style=\"width:67%\"></s></u></span><button type=\"button\" class=\"vwo-btn\" disabled>Record site survey</button></div>",
};

export const VRecorded = {
  name: "Recorded",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-recorded\"><i><i data-lucide=\"check\" class=\"vwo-icon\" style=\"width:13px;height:13px\" aria-hidden=\"true\"></i></i><b>Survey recorded on 15 Dec 2026</b><span>\u00b7 Noura Al Hammadi \u00b7 4 photos</span></div>",
};
