// People and clients: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-row\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">O</span><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">S</span><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">R</span><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">M</span><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">A</span></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/People and clients",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "One-initial avatars with a soft tint that stays the same for each name." } },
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

export const VTones = {
  name: "Tones",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">O</span><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">S</span><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">R</span><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">M</span><span class=\"vwo-person__dot vwo-tone-green\" style=\"width:28px;height:28px;font-size:12px\" aria-hidden=\"true\">A</span></div>",
};

export const VWithAName = {
  name: "With a name",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\" style=\"gap:20px\"><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-orange\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">O</span><span>Omar Al Falasi</span></span><span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-teal\" style=\"width:24px;height:24px;font-size:10px\" aria-hidden=\"true\">S</span><span>Sarah Jenkins</span></span></div>",
};

export const VOnlineAsInTheRecordHeader = {
  name: "Online, as in the record header",
  parameters: { controls: { disable: true } },
  render: () => "<span class=\"vwo-person\"><span class=\"vwo-online\"><span class=\"vwo-person__dot vwo-tone-pink\" style=\"width:36px;height:36px;font-size:15px\" aria-hidden=\"true\">F</span><i></i></span><span><b>Faisal Al Marzooqi</b><small>Owner</small></span></span>",
};

export const VClientRecordHeaderSize = {
  name: "Client, record header size",
  parameters: { controls: { disable: true } },
  render: () => "<span class=\"vwo-person\"><span class=\"vwo-person__dot vwo-tone-purple\" style=\"width:40px;height:40px;font-size:17px\" aria-hidden=\"true\">A</span><span><b>Al Ghurair Properties</b><small>Reef Mall, Deira</small></span></span>",
};
