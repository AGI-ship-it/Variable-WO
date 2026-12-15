// SLA card: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-panelcard vwo-slacard\" aria-label=\"SLA\"><div class=\"vwo-slacard__h\"><h3>SLA</h3><small>Last update: 16 Dec, 09:40</small></div><div class=\"vwo-slacard__boxes\"><div><span class=\"vwo-eyebrow\">Created</span><b>12 Dec, 08:15</b></div><div><span class=\"vwo-eyebrow\">Assigned</span><b>12 Dec, 09:02 \u00b7 Omar F.</b></div></div><p>SLA timers</p><div class=\"vwo-slacard__timers\"><div class=\"vwo-timer is-warn\"><svg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><circle cx=\"20\" cy=\"20\" r=\"16\"/><circle class=\"v\" cx=\"20\" cy=\"20\" r=\"16\" stroke-dasharray=\"62.3 100.5\" transform=\"rotate(-90 20 20)\"/></svg><span><b>Quote due by</b><small>01d:14h</small></span></div><div class=\"vwo-timer is-bad\"><svg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><circle cx=\"20\" cy=\"20\" r=\"16\"/><circle class=\"v\" cx=\"20\" cy=\"20\" r=\"16\" stroke-dasharray=\"100.5 100.5\" transform=\"rotate(-90 20 20)\"/></svg><span><b>Site manager approval by</b><small>Overdue 03h:20m</small></span></div></div><span class=\"vwo-eyebrow\">List of SLA</span><ol><li>Price the work and keep margin at or above 15% <em>Before the quote is generated</em></li><li>Site manager approval <em>Within 1 working day of submission</em></li></ol></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/SLA card",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Dates, running timers and the SLA rules for the current stage." } },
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

export const VRunning = {
  name: "Running",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-panelcard vwo-slacard\" aria-label=\"SLA\"><div class=\"vwo-slacard__h\"><h3>SLA</h3><small>Last update: 16 Dec, 09:40</small></div><div class=\"vwo-slacard__boxes\"><div><span class=\"vwo-eyebrow\">Created</span><b>12 Dec, 08:15</b></div><div><span class=\"vwo-eyebrow\">Assigned</span><b>12 Dec, 09:02 \u00b7 Omar F.</b></div></div><p>SLA timers</p><div class=\"vwo-slacard__timers\"><div class=\"vwo-timer is-warn\"><svg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><circle cx=\"20\" cy=\"20\" r=\"16\"/><circle class=\"v\" cx=\"20\" cy=\"20\" r=\"16\" stroke-dasharray=\"62.3 100.5\" transform=\"rotate(-90 20 20)\"/></svg><span><b>Quote due by</b><small>01d:14h</small></span></div><div class=\"vwo-timer is-bad\"><svg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><circle cx=\"20\" cy=\"20\" r=\"16\"/><circle class=\"v\" cx=\"20\" cy=\"20\" r=\"16\" stroke-dasharray=\"100.5 100.5\" transform=\"rotate(-90 20 20)\"/></svg><span><b>Site manager approval by</b><small>Overdue 03h:20m</small></span></div></div><span class=\"vwo-eyebrow\">List of SLA</span><ol><li>Price the work and keep margin at or above 15% <em>Before the quote is generated</em></li><li>Site manager approval <em>Within 1 working day of submission</em></li></ol></section>",
};
