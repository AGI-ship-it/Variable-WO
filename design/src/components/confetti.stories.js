// Confetti: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div><div class=\"vwo-confetti\"><span aria-hidden=\"true\"><i style=\"left:6%;top:20%;background:#9B00FF;transform:rotate(20deg)\"></i><i style=\"left:14%;top:74%;background:#00829B;transform:rotate(60deg)\"></i><i style=\"left:22%;top:8%;background:#DE0090;transform:rotate(110deg)\"></i><i style=\"left:32%;top:88%;background:#FF9411;transform:rotate(30deg)\"></i><i style=\"left:43%;top:6%;background:#3D6309;transform:rotate(75deg)\"></i><i style=\"left:56%;top:92%;background:#9B00FF;transform:rotate(140deg)\"></i><i style=\"left:66%;top:8%;background:#FF9411;transform:rotate(15deg)\"></i><i style=\"left:77%;top:86%;background:#DE0090;transform:rotate(95deg)\"></i><i style=\"left:86%;top:14%;background:#00829B;transform:rotate(45deg)\"></i><i style=\"left:94%;top:66%;background:#3D6309;transform:rotate(120deg)\"></i></span><button type=\"button\" class=\"vwo-btn\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Job code created</button></div></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Confetti",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "A one-second burst around the button when a PO is recorded and the job code opens." } },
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

export const VAroundTheButton = {
  name: "Around the button",
  parameters: { controls: { disable: true } },
  render: () => "<div><div class=\"vwo-confetti\"><span aria-hidden=\"true\"><i style=\"left:6%;top:20%;background:#9B00FF;transform:rotate(20deg)\"></i><i style=\"left:14%;top:74%;background:#00829B;transform:rotate(60deg)\"></i><i style=\"left:22%;top:8%;background:#DE0090;transform:rotate(110deg)\"></i><i style=\"left:32%;top:88%;background:#FF9411;transform:rotate(30deg)\"></i><i style=\"left:43%;top:6%;background:#3D6309;transform:rotate(75deg)\"></i><i style=\"left:56%;top:92%;background:#9B00FF;transform:rotate(140deg)\"></i><i style=\"left:66%;top:8%;background:#FF9411;transform:rotate(15deg)\"></i><i style=\"left:77%;top:86%;background:#DE0090;transform:rotate(95deg)\"></i><i style=\"left:86%;top:14%;background:#00829B;transform:rotate(45deg)\"></i><i style=\"left:94%;top:66%;background:#3D6309;transform:rotate(120deg)\"></i></span><button type=\"button\" class=\"vwo-btn\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Job code created</button></div></div>",
};
