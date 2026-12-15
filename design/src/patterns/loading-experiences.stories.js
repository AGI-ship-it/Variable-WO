// Loading experiences: pattern examples. Yours to edit: never overwritten.
import { init } from '../../.storybook/interactions.js';

export default {
  title: "Stories/Patterns/Loading experiences",
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'padded', docs: { toc: true } },
  decorators: [(story) => { const h = story(); requestAnimationFrame(() => init()); return h; }],
};

export const Skeleton = { name: "Skeleton", render: () => "<div role=\"status\" aria-label=\"Loading\" style=\"display:grid;gap:1rem;max-width:420px\"><div style=\"display:flex;gap:.75rem;align-items:center\"><span class=\"vwo-skeleton vwo-skeleton--animated vwo-skeleton--circle\" style=\"width:40px;height:40px\"></span><div style=\"flex:1;display:grid;gap:.4rem\"><span class=\"vwo-skeleton vwo-skeleton--animated\" style=\"width:70%\"></span><span class=\"vwo-skeleton vwo-skeleton--animated\" style=\"width:40%\"></span></div></div><div style=\"display:flex;gap:.75rem;align-items:center\"><span class=\"vwo-skeleton vwo-skeleton--animated vwo-skeleton--circle\" style=\"width:40px;height:40px\"></span><div style=\"flex:1;display:grid;gap:.4rem\"><span class=\"vwo-skeleton vwo-skeleton--animated\" style=\"width:70%\"></span><span class=\"vwo-skeleton vwo-skeleton--animated\" style=\"width:40%\"></span></div></div><div style=\"display:flex;gap:.75rem;align-items:center\"><span class=\"vwo-skeleton vwo-skeleton--animated vwo-skeleton--circle\" style=\"width:40px;height:40px\"></span><div style=\"flex:1;display:grid;gap:.4rem\"><span class=\"vwo-skeleton vwo-skeleton--animated\" style=\"width:70%\"></span><span class=\"vwo-skeleton vwo-skeleton--animated\" style=\"width:40%\"></span></div></div></div>" };

export const ButtonLoading = { name: "Button loading", render: () => "<button class=\"vwo-btn is-loading\" aria-busy=\"true\">Saving</button>" };

export const UploadProgress = { name: "Upload progress", render: () => "<div style=\"max-width:420px\"><div class=\"vwo-hint\" id=\"up1\">Uploading 3 files: 45%</div><div class=\"vwo-progress\" role=\"progressbar\" aria-labelledby=\"up1\" aria-valuenow=\"45\" aria-valuemin=\"0\" aria-valuemax=\"100\"><span style=\"width:45%\"></span></div></div>" };

export const Spinner = { name: "Spinner", render: () => "<div style=\"display:flex;gap:.75rem;align-items:center\"><div class=\"vwo-spinner\" role=\"status\" aria-label=\"Loading\"></div><span>Loading\u2026</span></div>" };
