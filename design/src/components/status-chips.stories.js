// Status chips: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<div class=\"vwo-row\"><span class=\"vwo-tag vwo-tag--neutral\">Neutral</span><span class=\"vwo-tag vwo-tag--good\"><i></i>On track</span><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due today</span><span class=\"vwo-tag vwo-tag--bad\"><i></i>Overdue</span><span class=\"vwo-tag vwo-tag--info\"><i></i>In approval</span></div>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Status chips",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Short labels for SLA, stage and quote state." } },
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

export const VSlaAndStatus = {
  name: "SLA and status",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\"><span class=\"vwo-tag vwo-tag--neutral\">Neutral</span><span class=\"vwo-tag vwo-tag--good\"><i></i>On track</span><span class=\"vwo-tag vwo-tag--warn\"><i></i>Due today</span><span class=\"vwo-tag vwo-tag--bad\"><i></i>Overdue</span><span class=\"vwo-tag vwo-tag--info\"><i></i>In approval</span></div>",
};

export const VLeadStage = {
  name: "Lead stage",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\"><span class=\"vwo-stage vwo-stage--new\">New</span><span class=\"vwo-stage vwo-stage--survey\">Survey &amp; Qualify</span><span class=\"vwo-stage vwo-stage--pricing\">Pricing &amp; Quotation</span><span class=\"vwo-stage vwo-stage--po\">PO &amp; Job Code</span></div>",
};

export const VQuoteState = {
  name: "Quote state",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\"><span class=\"vwo-qstate\">Draft</span><span class=\"vwo-qstate vwo-qstate--pending\">Pending approval</span><span class=\"vwo-qstate vwo-qstate--ok\">Approved quote</span><span class=\"vwo-qstate vwo-qstate--ok\">Sent to client</span><span class=\"vwo-qstate vwo-qstate--bad\">Expired</span></div>",
};

export const VMargin = {
  name: "Margin",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\"><span class=\"vwo-margin vwo-margin--good\">28.4% margin</span><span class=\"vwo-margin vwo-margin--warn\">19.0% margin</span><span class=\"vwo-margin vwo-margin--bad\">11.2% margin</span></div>",
};
