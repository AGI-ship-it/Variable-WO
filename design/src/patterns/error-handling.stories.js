// Error handling: pattern examples. Yours to edit: never overwritten.
import { init } from '../../.storybook/interactions.js';

export default {
  title: "Stories/Patterns/Error handling",
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'padded', docs: { toc: true } },
  decorators: [(story) => { const h = story(); requestAnimationFrame(() => init()); return h; }],
};

export const ErrorSummary = { name: "Error summary", render: () => "<div class=\"vwo-callout vwo-callout--error\" role=\"alert\" tabindex=\"-1\"><i data-lucide=\"circle-x\" class=\"vwo-icon\" aria-hidden=\"true\"></i><div><strong>There are 2 problems</strong><ul style=\"margin:.25rem 0 0;padding-inline-start:1.2rem\"><li><a class=\"vwo-link\" href=\"#\">Enter your full name</a></li><li><a class=\"vwo-link\" href=\"#\">Enter an email address like name@example.com</a></li></ul></div></div>" };

export const FieldError = { name: "Field error", render: () => "<div class=\"vwo-field\"><label class=\"vwo-label\" for=\"e1\">Email address</label><span class=\"vwo-error-msg\" id=\"e1e\">Enter an email address like name@example.com</span><input class=\"vwo-input\" id=\"e1\" aria-invalid=\"true\" aria-describedby=\"e1e\" value=\"name@\"></div>" };

export const PageError = { name: "Page error", render: () => "<div class=\"vwo-empty\"><div class=\"vwo-empty__icon\"><i data-lucide=\"triangle-alert\" class=\"vwo-icon\" aria-hidden=\"true\"></i></div><h3>We could not load your requests</h3><p>Check your connection and try again. Your data is safe.</p><button class=\"vwo-btn\"><i data-lucide=\"refresh-cw\" class=\"vwo-icon\" aria-hidden=\"true\"></i>Try again</button></div>" };

export const ToastError = { name: "Toast error", render: () => "<div class=\"vwo-toast vwo-toast--inline vwo-toast--error\" role=\"alert\"><i data-lucide=\"circle-x\" class=\"vwo-icon\" aria-hidden=\"true\"></i><span>Could not save changes</span><button class=\"vwo-toast__action\">Retry</button></div>" };

export const DestructiveConfirmation = { name: "Destructive confirmation", render: () => "<button class=\"vwo-btn vwo-btn--danger\" data-open=\"blk-modal\">Delete request</button><dialog id=\"blk-modal\" class=\"vwo-modal\" aria-labelledby=\"bm-t\"><div class=\"vwo-modal__head\"><h2 id=\"bm-t\">Delete request?</h2><button class=\"vwo-close\" data-close aria-label=\"Close\"><i data-lucide=\"x\" class=\"vwo-icon\" aria-hidden=\"true\"></i></button></div><div class=\"vwo-modal__body\">REQ-1024 will be deleted. This cannot be undone.</div><div class=\"vwo-modal__foot\"><button class=\"vwo-btn vwo-btn--outline\" data-close>Cancel</button><button class=\"vwo-btn vwo-btn--danger\" data-close>Delete</button></div></dialog>" };
