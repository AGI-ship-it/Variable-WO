// Inputs: stories. Yours to edit: the generator never overwrites this file.
import { init } from '../../.storybook/interactions.js';

const ic = (n, x = '') => `<i data-lucide="${n}" class="vwo-icon${x ? ' ' + x : ''}" aria-hidden="true"></i>`;
const csv = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const strip = (code) => code.replace(/^<div class="ds-preview"[^>]*>/, '').replace(/<\/div>\s*$/, '').trim();

const template = (a) => {
  const id = 'f-' + Math.random().toString(36).slice(2, 7);
  const err = a.state === 'error';
  const desc = [a.hint && `${id}-h`, err && `${id}-e`].filter(Boolean).join(' ');
  const input = `<input class="vwo-input${a.state === 'hover' || a.state === 'focus' ? ' is-' + a.state : ''}" id="${id}" type="text" placeholder="${a.placeholder}" value="${a.value}"${a.required ? ' required' : ''}${a.disabled ? ' disabled' : ''}${err ? ' aria-invalid="true"' : ''}${desc ? ` aria-describedby="${desc}"` : ''}>`;
  const lead = a.leadingIcon !== 'none' ? ic(a.leadingIcon) : '';
  const field = a.prefix || lead ? `<div class="vwo-input-group${a.state === 'focus' ? ' is-focus' : ''}">${lead}${a.prefix ? `<span class="vwo-addon">${a.prefix}</span>` : ''}${input}</div>` : input;
  return `<div class="vwo-field"><label class="vwo-label" for="${id}">${a.label}${a.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>${a.hint ? `<span class="vwo-hint" id="${id}-h">${a.hint}</span>` : ''}${err ? `<span class="vwo-error-msg" id="${id}-e">${a.errorText}</span>` : ''}${field}</div>`;
};

const defaults = {
  "label": "Email address",
  "hint": "We will send the receipt here",
  "placeholder": "name@example.com",
  "value": "",
  "state": "default",
  "errorText": "Enter an email address like name@example.com",
  "disabled": false,
  "required": true,
  "leadingIcon": "mail",
  "prefix": ""
};

export default {
  title: "Stories/Components/Forms/Inputs",
  tags: ['!dev', '!autodocs', "stable"],
  args: { ...defaults, dir: 'auto', theme: 'auto' },
  argTypes: {
  "label": {
    "description": "Visible label.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Email address\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "hint": {
    "description": "Helper text under the label.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"We will send the receipt here\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "placeholder": {
    "description": "Example value. Never use it as the label.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"name@example.com\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "value": {
    "description": "Current value.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"\""
      },
      "category": "Content"
    },
    "control": "text"
  },
  "state": {
    "description": "Force a state for review.",
    "table": {
      "type": {
        "summary": "'default' | 'hover' | 'focus' | 'error'"
      },
      "defaultValue": {
        "summary": "\"default\""
      },
      "category": "State"
    },
    "control": "inline-radio",
    "options": [
      "default",
      "hover",
      "focus",
      "error"
    ]
  },
  "errorText": {
    "description": "Shown when state is error.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"Enter an email address like name@example.com\""
      },
      "category": "State"
    },
    "control": "text"
  },
  "disabled": {
    "description": "Disables the field.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "false"
      },
      "category": "State"
    },
    "control": "boolean"
  },
  "required": {
    "description": "Marks the field as required.",
    "table": {
      "type": {
        "summary": "boolean"
      },
      "defaultValue": {
        "summary": "true"
      },
      "category": "Content"
    },
    "control": "boolean"
  },
  "leadingIcon": {
    "description": "Lucide icon inside the field.",
    "table": {
      "type": {
        "summary": "'none' | 'mail' | 'search' | 'phone' | 'user'"
      },
      "defaultValue": {
        "summary": "\"mail\""
      },
      "category": "Icon"
    },
    "control": "select",
    "options": [
      "none",
      "mail",
      "search",
      "phone",
      "user"
    ]
  },
  "prefix": {
    "description": "Text add-on before the field, e.g. https://.",
    "table": {
      "type": {
        "summary": "string"
      },
      "defaultValue": {
        "summary": "\"\""
      },
      "category": "Appearance"
    },
    "control": "text"
  },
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
    docs: { toc: { disable: true }, source: { transform: strip }, description: { component: "Text fields let people enter and edit text: names, emails, numbers, search terms." } },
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

export const States = {
  name: 'Interaction states',
  parameters: { controls: { disable: true } },
  render: () => `<div class="ds-states">${[["Default", {}], ["Hover", {"state": "hover"}], ["Focus", {"state": "focus"}], ["Error", {"state": "error", "value": "name@"}], ["Disabled", {"disabled": true, "value": "Not editable"}]].map(([l, o]) => `<figure><div>${template({ ...defaults, ...o })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`,
};

export const VInputStates = {
  name: "Input: States",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:360px\"><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in1\">Full name</label><input class=\"vwo-input\" id=\"in1\" placeholder=\"Sara Mansour\"></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in2\">Email <span class=\"vwo-optional\">(optional)</span></label><input class=\"vwo-input is-focus\" id=\"in2\" value=\"sara@orbit.app\"></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in3\">Phone <span class=\"req\" aria-hidden=\"true\">*</span></label><input class=\"vwo-input\" id=\"in3\" value=\"05012\" aria-invalid=\"true\" aria-describedby=\"in3e\"><span class=\"vwo-error-msg\" id=\"in3e\">Enter a 10-digit mobile number</span></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in4\">Customer ID</label><input class=\"vwo-input\" id=\"in4\" value=\"CUS-20481\" readonly aria-describedby=\"in4h\"><span class=\"vwo-hint\" id=\"in4h\">Read only. Set by the system.</span></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in5\">Company</label><input class=\"vwo-input\" id=\"in5\" value=\"Orbit LLC\" disabled></div></div>",
};

export const VInputIconsPrefixAndSuffix = {
  name: "Input: Icons, prefix and suffix",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:360px\"><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in6\">Email</label><div class=\"vwo-input-group\"><i data-lucide=\"mail\" class=\"vwo-icon\" aria-hidden=\"true\"></i><input class=\"vwo-input\" id=\"in6\" type=\"email\" placeholder=\"name@company.com\"></div></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in7\">Website</label><div class=\"vwo-input-group\"><span class=\"vwo-addon\">https://</span><input class=\"vwo-input\" id=\"in7\" placeholder=\"orbit.app\"></div></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in8\">Budget</label><div class=\"vwo-input-group\"><input class=\"vwo-input\" id=\"in8\" inputmode=\"decimal\" value=\"12,500\" style=\"text-align:end\"><span class=\"vwo-addon vwo-addon--end\">AED</span></div><span class=\"vwo-hint\">Excluding VAT</span></div></div>",
};

export const VInputSearchPasswordClearAndCounter = {
  name: "Input: Search, password, clear and counter",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1.1rem;width:100%;max-width:360px\"><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in9\">Search</label><div class=\"vwo-input-group\"><i data-lucide=\"search\" class=\"vwo-icon\" aria-hidden=\"true\"></i><input class=\"vwo-input\" id=\"in9\" type=\"search\" placeholder=\"Search requests\"><kbd class=\"vwo-kbd\">\u2318K</kbd></div></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in10\">Password</label><div class=\"vwo-input-group\"><i data-lucide=\"lock\" class=\"vwo-icon\" aria-hidden=\"true\"></i><input class=\"vwo-input\" id=\"in10\" type=\"password\" value=\"orbit-2026\"><button type=\"button\" class=\"vwo-input-btn\" data-reveal aria-label=\"Show password\" aria-pressed=\"false\"><i data-lucide=\"eye\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></div><span class=\"vwo-hint\">At least 8 characters</span></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in11\">Tag</label><div class=\"vwo-input-group\"><input class=\"vwo-input\" id=\"in11\" value=\"Priority customer\"><button type=\"button\" class=\"vwo-input-btn\" data-clear aria-label=\"Clear\"><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></div></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"in12\">Notes</label><textarea class=\"vwo-textarea\" id=\"in12\" maxlength=\"200\" data-count placeholder=\"Add a short note\" aria-describedby=\"in12c\"></textarea><span class=\"vwo-count\" id=\"in12c\" aria-live=\"polite\">0 / 200</span></div></div>",
};

export const VFormFieldDefaultAndError = {
  name: "Form field: Default and error",
  parameters: { controls: { disable: true } },
  render: () => "<div style=\"display:grid;gap:1.5rem\"><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"ff1\">Full name <span class=\"req\">*</span></label><span class=\"vwo-hint\" id=\"ff1h\">As shown on your ID</span><input class=\"vwo-input\" id=\"ff1\" aria-describedby=\"ff1h\" required></div><div class=\"vwo-field\"><label class=\"vwo-label\" for=\"ff2\">Email address</label><span class=\"vwo-error-msg\" id=\"ff2e\">Enter an email address like name@example.com</span><input class=\"vwo-input\" id=\"ff2\" aria-invalid=\"true\" aria-describedby=\"ff2e\" value=\"name@\"></div></div>",
};

export const VTextareaDefault = {
  name: "Textarea: Default",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-field\"><label class=\"vwo-label\" for=\"ta1\">Describe the problem</label><span class=\"vwo-hint\" id=\"ta1h\">Up to 500 characters</span><textarea class=\"vwo-textarea\" id=\"ta1\" aria-describedby=\"ta1h\"></textarea></div>",
};

export const VOtp6Digits = {
  name: "OTP: 6 digits",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-field\"><span class=\"vwo-label\" id=\"otpl\">Enter the code we sent to your phone</span><div class=\"vwo-otp\" role=\"group\" aria-labelledby=\"otpl\" data-otp><input inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 1\" autocomplete=\"one-time-code\"><input inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 2\" autocomplete=\"one-time-code\"><input inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 3\" autocomplete=\"one-time-code\"><input inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 4\" autocomplete=\"one-time-code\"><input inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 5\" autocomplete=\"one-time-code\"><input inputmode=\"numeric\" maxlength=\"1\" aria-label=\"Digit 6\" autocomplete=\"one-time-code\"></div><a class=\"vwo-link\" href=\"#\">Send a new code</a></div>",
};

export const VRangeDefault = {
  name: "Range: Default",
  parameters: { controls: { disable: true } },
  render: () => "<div class=\"vwo-field\"><label class=\"vwo-label\" for=\"rg1\">Budget: <output id=\"rgo\">50</output>%</label><input class=\"vwo-range\" type=\"range\" id=\"rg1\" value=\"50\" oninput=\"rgo.value=this.value\"></div>",
};

export const VFileUploadDefault = {
  name: "File upload: Default",
  parameters: { controls: { disable: true } },
  render: () => "<label class=\"vwo-upload\"><input type=\"file\" multiple data-upload><i data-lucide=\"upload\" class=\"vwo-icon\" aria-hidden=\"true\"></i><strong>Choose files</strong> or drag them here<span class=\"vwo-hint\">PDF, JPG or PNG. Max 5 MB each.</span><span class=\"vwo-hint\" data-upload-list></span></label>",
};

export const VLabelDefault = {
  name: "Label: Default",
  parameters: { controls: { disable: true } },
  render: () => "<label class=\"vwo-label\" for=\"lb1\">Mobile number <span class=\"req\" aria-hidden=\"true\">*</span></label>",
};
