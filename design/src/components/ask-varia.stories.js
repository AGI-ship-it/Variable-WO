// Ask Varia chat: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-askvaria\" aria-label=\"Ask Varia\"><header><img src=\"./brand/varia.png\" alt=\"\" width=\"36\" height=\"36\"><span><b>Ask Varia</b><small>VWO-2051 \u00b7 Al Ghurair Properties</small></span><button class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></header><div class=\"vwo-vpills\" role=\"tablist\" aria-label=\"Varia\"><button role=\"tab\" aria-selected=\"true\">Chat</button><button role=\"tab\" aria-selected=\"false\">Survey report</button><button role=\"tab\" aria-selected=\"false\">Message</button></div><div class=\"vwo-askvaria__log\"><div class=\"vwo-askvaria__me\"><span><img src=\"./brand/rooftop-cooling.jpg\" alt=\"Rooftop cooling unit\"><img src=\"./brand/pipes-corroded.jpg\" alt=\"Corroded pipes\"></span><p>What should we check before pricing this?</p></div><div class=\"vwo-askvaria__ai\"><svg class=\"vwo-spark\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg><div><p>Three points from the survey and photos:</p><ul><li>Confirm the crane can stand in the rear yard.</li><li>Include new isolators for both units.</li><li>Ask for a shutdown window from the mall.</li></ul></div></div><article class=\"vwo-askvaria__draft\"><em>DRAFT \u00b7 NOT SENT</em><b>Survey report</b><p>Two 5-ton package units, past 15 years. Replace both and their isolators.</p><button class=\"vwo-btn vwo-btn--sm\">Review report</button></article></div><footer><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-prompt\">Summarise this lead</button><button type=\"button\" class=\"vwo-prompt\">Draft a client update</button></div><div class=\"vwo-askvaria__box\"><textarea rows=\"1\" aria-label=\"Ask Varia\" placeholder=\"Ask about this lead\u2026\"></textarea><div><button class=\"vwo-askvaria__add\" aria-label=\"Add a photo or file\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button class=\"vwo-askvaria__send\" aria-label=\"Send\"><i data-lucide=\"arrow-up\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></div></div><small>Varia can make mistakes. Check important details.</small></footer></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Ask Varia chat",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The chat drawer for one lead: questions, summaries and drafts, with survey photos attached." } },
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

export const VDrawer = {
  name: "Drawer",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-askvaria\" aria-label=\"Ask Varia\"><header><img src=\"./brand/varia.png\" alt=\"\" width=\"36\" height=\"36\"><span><b>Ask Varia</b><small>VWO-2051 \u00b7 Al Ghurair Properties</small></span><button class=\"vwo-iconbtn\" aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></header><div class=\"vwo-vpills\" role=\"tablist\" aria-label=\"Varia\"><button role=\"tab\" aria-selected=\"true\">Chat</button><button role=\"tab\" aria-selected=\"false\">Survey report</button><button role=\"tab\" aria-selected=\"false\">Message</button></div><div class=\"vwo-askvaria__log\"><div class=\"vwo-askvaria__me\"><span><img src=\"./brand/rooftop-cooling.jpg\" alt=\"Rooftop cooling unit\"><img src=\"./brand/pipes-corroded.jpg\" alt=\"Corroded pipes\"></span><p>What should we check before pricing this?</p></div><div class=\"vwo-askvaria__ai\"><svg class=\"vwo-spark\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.5 5.5Q11.2 12.3 18 14Q11.2 15.7 9.5 22.5Q7.8 15.7 1 14Q7.8 12.3 9.5 5.5Z\"/><path d=\"M18.5 1Q19.4 4.6 23 5.5Q19.4 6.4 18.5 10Q17.6 6.4 14 5.5Q17.6 4.6 18.5 1Z\"/></svg><div><p>Three points from the survey and photos:</p><ul><li>Confirm the crane can stand in the rear yard.</li><li>Include new isolators for both units.</li><li>Ask for a shutdown window from the mall.</li></ul></div></div><article class=\"vwo-askvaria__draft\"><em>DRAFT \u00b7 NOT SENT</em><b>Survey report</b><p>Two 5-ton package units, past 15 years. Replace both and their isolators.</p><button class=\"vwo-btn vwo-btn--sm\">Review report</button></article></div><footer><div class=\"vwo-row\"><button type=\"button\" class=\"vwo-prompt\">Summarise this lead</button><button type=\"button\" class=\"vwo-prompt\">Draft a client update</button></div><div class=\"vwo-askvaria__box\"><textarea rows=\"1\" aria-label=\"Ask Varia\" placeholder=\"Ask about this lead\u2026\"></textarea><div><button class=\"vwo-askvaria__add\" aria-label=\"Add a photo or file\"><i data-lucide=\"plus\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i></button><button class=\"vwo-askvaria__send\" aria-label=\"Send\"><i data-lucide=\"arrow-up\" class=\"vwo-icon\" style=\"width:18px;height:18px\" aria-hidden=\"true\"></i></button></div></div><small>Varia can make mistakes. Check important details.</small></footer></section>",
};

export const VRoundButton = {
  name: "Round button",
  parameters: { controls: { disable: true } },
  render: () => "<button type=\"button\" class=\"vwo-fab\" aria-label=\"Ask Varia about this lead\"><img src=\"./brand/varia.png\" alt=\"\"></button>",
};
