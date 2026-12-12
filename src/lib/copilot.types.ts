/**
 * Shapes shared by the Copilot server functions and the screens that call them.
 * Client-safe: no model calls here.
 */
import { z } from 'zod';

const text = (max: number) => z.string().max(max);
const photo = z.string().max(700_000).regex(/^data:image\/(jpeg|png|webp);base64,/);

export const briefSchema = z.object({
  ref: text(40), title: text(300), description: text(4000), client: text(200), site: text(200),
  location: text(200).optional(), neededBy: text(40).optional(),
});
export type Brief = z.infer<typeof briefSchema>;

export const TOPICS = ['Measurements', 'Quantities', 'Access', 'Permits', 'Out-of-hours work', 'Safety'] as const;
export type Topic = (typeof TOPICS)[number];

export const surveyAskSchema = z.object({ brief: briefSchema, question: text(600), findings: text(8000), photos: z.array(photo).max(4) });
export interface SurveyAnswer {
  title: string;
  reply: string;
  /** Findings text to put in the box, when the question asked for a draft or a rewrite */
  findings: string | null;
  missing: { section: Topic; ask: string }[];
}

export const photoReadSchema = z.object({ brief: briefSchema, findings: text(8000), photos: z.array(photo).min(1).max(4) });
export interface PhotoFinding {
  section: Topic | 'Condition';
  text: string;
  /** 1-based numbers of the photos it is read from */
  photos: number[];
  confidence: 'high' | 'medium' | 'low';
  /** What to confirm on site, when the photos cannot settle it */
  ask: string | null;
}
export interface PhotoReading { summary: string; findings: PhotoFinding[] }

export const voiceSchema = z.object({ brief: briefSchema, findings: text(8000), audio: text(4_000_000), mime: text(80) });
export interface VoiceNote { transcript: string; findings: string }

const catalogItem = z.object({ code: text(20), cat: text(20), name: text(120), desc: text(200), unit: text(12), sell: z.number() });
export const priceLinesSchema = z.object({ brief: briefSchema, findings: text(8000), catalog: z.array(catalogItem).min(1).max(80), photos: z.array(photo).max(3) });
export interface PriceSuggestion {
  lines: { code: string; qty: number; reason: string }[];
  assumptions: string[];
  /** Work the item list has no code for */
  notCovered: string[];
}

export const poReadSchema = z.object({
  client: text(200), quoteNumber: text(40).optional(), quoteValue: z.number(),
  file: z.object({ name: text(200), mime: z.enum(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']), data: text(6_000_000) }).optional(),
  email: text(8000).optional(),
});
export interface PoReading {
  isPo: boolean;
  poNumber: string | null;
  /** Value before VAT, in AED */
  value: number | null;
  quoteRef: string | null;
  date: string | null;
  /** Things the user should check, e.g. a value that includes VAT or a different quote number */
  notes: string[];
}

export const poChanceSchema = z.object({
  brief: briefSchema, contact: text(120), quoteNumber: text(40), value: z.number(), validDays: z.number(), daysElapsed: z.number(),
  expired: z.boolean(), reminderSent: z.boolean(), requestType: text(40),
  history: z.array(z.object({ title: text(300), value: z.number(), outcome: text(40), daysToPo: z.number().nullable() })).max(25),
});
export interface PoChance {
  chance: number;
  level: 'likely' | 'uncertain' | 'at risk';
  headline: string;
  reasons: { effect: 'raises' | 'lowers'; text: string }[];
  nextStep: string;
  email: { subject: string; body: string };
}

const line = z.object({ code: text(20), name: text(120), cat: text(20), qty: z.number(), unit: text(12), cost: z.number(), sell: z.number() });
export const marginSchema = z.object({
  brief: briefSchema, floor: z.number(), value: z.number(), cost: z.number(), margin: z.number(), lines: z.array(line).min(1).max(60),
  similar: z.array(z.object({ title: text(300), client: text(200), value: z.number(), margin: z.number(), outcome: text(40) })).max(25),
});
export interface MarginAdvice {
  verdict: 'below similar jobs' | 'in line' | 'above similar jobs';
  headline: string;
  /** Margins on cost, as fractions (0.25 = 25%) */
  typicalLow: number;
  typicalHigh: number;
  points: string[];
  suggestion: string;
}

export const budgetSchema = z.object({
  contracts: z.array(z.object({
    code: text(40), name: text(200), end: text(20), exists: z.boolean(), budget: z.number(), used: z.number(),
    awaitingPo: z.array(z.object({ ref: text(40), title: text(300), value: z.number(), daysLeft: z.number() })).max(20),
    inPricing: z.array(z.object({ ref: text(40), title: text(300), value: z.number() })).max(20),
  })).min(1).max(20),
});
export interface BudgetWarning {
  summary: string;
  contracts: { code: string; risk: 'high' | 'medium' | 'low'; why: string; action: string }[];
}

export type AiResult<T> = { ok: true; data: T } | { ok: false; error: string };
