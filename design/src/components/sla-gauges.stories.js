// SLA gauges: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<section class=\"vwo-kpis\"><h3>SLA performance</h3><div><div class=\"vwo-gaugecard vwo-gaugecard--green\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Survey &amp; Qualify\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Survey &amp; Qualify</span><div role=\"img\" aria-label=\"Survey &amp; Qualify: 92% against a target of 90%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:11.6;--len:144.5\"/></svg><b>92%</b></div><small>Target 90%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--teal\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Approval in 1 day\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Approval in 1 day</span><div role=\"img\" aria-label=\"Approval in 1 day: 88% against a target of 95%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:17.3;--len:144.5\"/></svg><b>88%</b></div><small>Target 95%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--orange\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Quote to client\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Quote to client</span><div role=\"img\" aria-label=\"Quote to client: 76% against a target of 90%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:34.7;--len:144.5\"/></svg><b>76%</b></div><small>Target 90%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--purple\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About PO in validity\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>PO in validity</span><div role=\"img\" aria-label=\"PO in validity: 81% against a target of 85%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:27.5;--len:144.5\"/></svg><b>81%</b></div><small>Target 85%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--orange\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Open leads over 7 days\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><b class=\"big\">4</b><span style=\"padding:0\">Open leads &gt; 7 days</span></div></div></section>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/SLA gauges",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Half-circle gauges for the share of cases that met each SLA target." } },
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

export const VSlaPerformance = {
  name: "SLA performance",
  parameters: { controls: { disable: true } },
  render: () => "<section class=\"vwo-kpis\"><h3>SLA performance</h3><div><div class=\"vwo-gaugecard vwo-gaugecard--green\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Survey &amp; Qualify\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Survey &amp; Qualify</span><div role=\"img\" aria-label=\"Survey &amp; Qualify: 92% against a target of 90%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:11.6;--len:144.5\"/></svg><b>92%</b></div><small>Target 90%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--teal\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Approval in 1 day\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Approval in 1 day</span><div role=\"img\" aria-label=\"Approval in 1 day: 88% against a target of 95%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:17.3;--len:144.5\"/></svg><b>88%</b></div><small>Target 95%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--orange\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Quote to client\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>Quote to client</span><div role=\"img\" aria-label=\"Quote to client: 76% against a target of 90%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:34.7;--len:144.5\"/></svg><b>76%</b></div><small>Target 90%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--purple\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About PO in validity\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><span>PO in validity</span><div role=\"img\" aria-label=\"PO in validity: 81% against a target of 85%\"><svg width=\"108\" height=\"60\" viewBox=\"0 0 108 60\" aria-hidden=\"true\"><path d=\"M 8 54 A 46 46 0 0 1 100 54\"/><path class=\"v\" d=\"M 8 54 A 46 46 0 0 1 100 54\" stroke-dasharray=\"144.5 144.5\" style=\"stroke-dashoffset:27.5;--len:144.5\"/></svg><b>81%</b></div><small>Target 85%</small></div><div class=\"vwo-gaugecard vwo-gaugecard--orange\"><button type=\"button\" class=\"vwo-info\" aria-label=\"About Open leads over 7 days\"><i data-lucide=\"info\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i></button><b class=\"big\">4</b><span style=\"padding:0\">Open leads &gt; 7 days</span></div></div></section>",
};
