/**
 * The Varia functions the screens call. Each one posts to /api/copilot, which runs on
 * Claude: a Vercel function in production (api/copilot.ts), the Vite dev server locally
 * (vite.config.ts). When no Claude API key is set up, or the API cannot be reached, the
 * answer comes from simple rules instead (copilotRules.ts), with the same shapes.
 */
import type { z } from 'zod';
import type {
  AiResult, CommsDraft, TaskHelp, MarginAdvice, PhotoReading, PoChance, PoReading, PriceSuggestion, SurveyAnswer, VoiceNote,
  commsSchema, taskHelpSchema, leadChatSchema, marginSchema, photoReadSchema, poChanceSchema, poReadSchema, priceLinesSchema, surveyAskSchema, voiceSchema,
} from './copilot.types';
import * as rules from './copilotRules';

/** Whether the last Varia answer came from Claude or from the rules; the panel note says which. */
let mode: 'ai' | 'rules' = 'ai';
export const copilotMode = () => mode;

/** How long the rule-based Varia "thinks" before answering, so the loading state is visible. */
const RULES_DELAY_MS = 1400;

function remote<S extends z.ZodTypeAny, O>(fn: string, fallback: (d: z.infer<S>) => AiResult<O>) {
  return async ({ data }: { data: z.infer<S> }): Promise<AiResult<O>> => {
    let json: (AiResult<O> & { offline?: boolean }) | null = null;
    try {
      const res = await fetch('/api/copilot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fn, data }) });
      json = await res.json().catch(() => null);
    } catch { /* no server: use the rules */ }
    if (!json || typeof json.ok !== 'boolean' || json.offline) {
      mode = 'rules';
      // The rules answer at once; a short pause lets the loader show, as it does with Claude.
      await new Promise((done) => setTimeout(done, RULES_DELAY_MS + Math.random() * 600));
      return fallback(data);
    }
    mode = 'ai';
    return json;
  };
}

export const askSurveyCopilot = remote<typeof surveyAskSchema, SurveyAnswer>('askSurveyCopilot', rules.surveyAsk);
export const readSurveyPhotos = remote<typeof photoReadSchema, PhotoReading>('readSurveyPhotos', rules.readPhotos);
export const writeUpVoiceNote = remote<typeof voiceSchema, VoiceNote>('writeUpVoiceNote', rules.voiceNote);
export const suggestPriceLines = remote<typeof priceLinesSchema, PriceSuggestion>('suggestPriceLines', rules.priceLines);
export const readClientPo = remote<typeof poReadSchema, PoReading>('readClientPo', rules.readPo);
export const estimatePoChance = remote<typeof poChanceSchema, PoChance>('estimatePoChance', rules.poChance);
export const adviseOnMargin = remote<typeof marginSchema, MarginAdvice>('adviseOnMargin', rules.marginAdvice);
export const askLeadCopilot = remote<typeof leadChatSchema, string>('askLeadCopilot', rules.leadChat);
export const draftLeadMessage = remote<typeof commsSchema, CommsDraft>('draftLeadMessage', rules.draftMessage);
export const helpWithTask = remote<typeof taskHelpSchema, TaskHelp>('helpWithTask', rules.taskHelp);
