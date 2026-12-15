// Quote card: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => "<article class=\"vwo-quote\"><div class=\"vwo-quote__media\"><button type=\"button\" class=\"vwo-qthumb is-lg\" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button></div><div class=\"vwo-quote__body\"><div class=\"vwo-quote__top\"><small>Q-2051 \u00b7 v1</small><span class=\"vwo-qstate vwo-qstate--pending\">Pending approval</span></div><h3>Replace two rooftop package AC units</h3><p>Al Ghurair Properties \u00b7 Reef Mall</p><div class=\"vwo-quote__amt\"><b>\u20c3\u202f24,600</b><small>before VAT</small><span class=\"vwo-margin vwo-margin--good\">28.4% margin</span></div><p><i data-lucide=\"clock\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i>Valid until 30 Dec 2026</p><button class=\"vwo-btn\">Remind approver</button></div></article>";

const defaults = {};

export default {
  title: "Stories/Components/Custom/Quote card",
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "The quotation with its page thumbnail, value, validity and next action." } },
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

export const VWaitingForApproval = {
  name: "Waiting for approval",
  parameters: { controls: { disable: true } },
  render: () => "<article class=\"vwo-quote\"><div class=\"vwo-quote__media\"><button type=\"button\" class=\"vwo-qthumb is-lg\" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button></div><div class=\"vwo-quote__body\"><div class=\"vwo-quote__top\"><small>Q-2051 \u00b7 v1</small><span class=\"vwo-qstate vwo-qstate--pending\">Pending approval</span></div><h3>Replace two rooftop package AC units</h3><p>Al Ghurair Properties \u00b7 Reef Mall</p><div class=\"vwo-quote__amt\"><b>\u20c3\u202f24,600</b><small>before VAT</small><span class=\"vwo-margin vwo-margin--good\">28.4% margin</span></div><p><i data-lucide=\"clock\" class=\"vwo-icon\" style=\"width:14px;height:14px\" aria-hidden=\"true\"></i>Valid until 30 Dec 2026</p><button class=\"vwo-btn\">Remind approver</button></div></article>",
};

export const VApprovedAndSent = {
  name: "Approved and sent",
  parameters: { controls: { disable: true } },
  render: () => "<article class=\"vwo-quote is-ok\"><div class=\"vwo-quote__media\"><button type=\"button\" class=\"vwo-qthumb is-lg\" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button></div><div class=\"vwo-quote__body\"><div class=\"vwo-quote__top\"><small>Q-2047 \u00b7 v1</small><span class=\"vwo-qstate vwo-qstate--ok\">Sent to client</span></div><h3>Loading bay lighting</h3><p>Masafi Foods \u00b7 Jebel Ali</p><div class=\"vwo-quote__amt\"><b>\u20c3\u202f3,900</b><small>before VAT</small></div><div class=\"vwo-quote__banner\"><i data-lucide=\"circle-check\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>Approved and sent to the client</div></div></article>",
};

export const VExpired = {
  name: "Expired",
  parameters: { controls: { disable: true } },
  render: () => "<article class=\"vwo-quote is-bad\"><div class=\"vwo-quote__media\"><button type=\"button\" class=\"vwo-qthumb is-lg\" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button></div><div class=\"vwo-quote__body\"><div class=\"vwo-quote__top\"><small>Q-2039 \u00b7 v1</small><span class=\"vwo-qstate vwo-qstate--bad\">Expired</span></div><h3>Corroded chilled water pipes</h3><p>BurJuman</p><div class=\"vwo-quote__amt\"><b>\u20c3\u202f41,750</b><small>before VAT</small></div><div class=\"vwo-quote__banner\"><i data-lucide=\"triangle-alert\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>No PO before the quote expired</div></div></article>",
};

export const VSummaryOnThePoStep = {
  name: "Summary on the PO step",
  parameters: { controls: { disable: true } },
  render: () => "<aside class=\"vwo-quoteside\"><div><small>Q-2051</small><span class=\"vwo-tag vwo-tag--good\">Sent</span></div><b>Replace two rooftop package AC units</b><dl><dt>Before VAT</dt><dd>\u20c3\u202f24,600</dd><dt>VAT 5%</dt><dd>\u20c3\u202f1,230</dd><dt>Total</dt><dd>\u20c3\u202f25,830</dd><dt>Valid until</dt><dd>30 Dec 2026</dd></dl><button class=\"vwo-btn vwo-btn--outline vwo-btn--sm\"><i data-lucide=\"file-text\" class=\"vwo-icon\" style=\"width:16px;height:16px\" aria-hidden=\"true\"></i>View PDF</button></aside>",
};

export const VPageThumbnailSizes = {
  name: "Page thumbnail sizes",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-row\" style=\"gap:20px;align-items:flex-end\"><button type=\"button\" class=\"vwo-qthumb is-sm\" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button><button type=\"button\" class=\"vwo-qthumb \" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button><button type=\"button\" class=\"vwo-qthumb is-lg\" aria-label=\"Preview quote Q-2051\"><u></u><span><i style=\"width:70%\"></i><i style=\"width:90%\"></i><i style=\"width:60%\"></i><i style=\"width:85%\"></i><i style=\"width:75%\"></i><i style=\"width:50%\"></i></span><s></s><em>PDF</em></button></div>",
};
