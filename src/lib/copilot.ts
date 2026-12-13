/**
 * The screens' one door to Varia: a hook that runs a Varia function and keeps its
 * state, plus small browser helpers for what gets sent (photos, files, the request brief).
 *
 * Local copy: the Lovable version wraps the call in TanStack's useServerFn; here the
 * functions in copilot.functions.ts are plain async functions, so they are called directly.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { VariableRequest } from '../types/crm';
import type { AiResult, Brief } from './copilot.types';
import { ds } from '../design/colors';

export * from './copilot.functions';
export type * from './copilot.types';

// Answers are kept while the app is open, so leaving a step and coming back does not ask again.
const answers = new Map<string, unknown>();

export interface AiState<O> { busy: boolean; data?: O; error?: string }

/** Run a Varia function. `key` names what the answer is about, e.g. "chance:REQ-1". */
export function useAi<I, O>(fn: (opts: { data: I }) => Promise<AiResult<O>>, key: string) {
  const call = fn;
  const [state, setState] = useState<AiState<O>>(() => ({ busy: false, data: answers.get(key) as O | undefined }));
  const live = useRef(key);
  useEffect(() => {
    live.current = key;
    setState({ busy: false, data: answers.get(key) as O | undefined });
  }, [key]);

  const run = useCallback(async (input: I): Promise<AiResult<O>> => {
    const mine = key;
    setState((cur) => ({ busy: true, data: cur.data }));
    let res: AiResult<O>;
    try {
      res = await call({ data: input });
    } catch {
      res = { ok: false, error: 'Varia could not be reached. Check your connection, then try again.' };
    }
    if (res.ok) answers.set(mine, res.data);
    if (live.current === mine) setState(res.ok ? { busy: false, data: res.data } : { busy: false, error: res.error });
    return res;
  }, [call, key]);

  const clear = useCallback(() => { answers.delete(key); setState({ busy: false }); }, [key]);
  return { ...state, run, clear };
}

export const briefOf = (r: VariableRequest): Brief => ({
  ref: r.ref, title: r.title, description: r.description, client: r.client, site: r.site,
  ...(r.location ? { location: r.location } : {}), ...(r.neededBy ? { neededBy: r.neededBy.slice(0, 10) } : {}),
});

/** A photo as a JPEG data URL the model can read; drawn placeholders (SVG) are rendered first. */
export function photoForAi(url: string, max = 960): Promise<string> {
  if (/^data:image\/(jpeg|png|webp);base64,/.test(url) && url.length < 650_000) return Promise.resolve(url);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('The photo could not be read'));
    img.onload = () => {
      const w = img.naturalWidth || 640, h = img.naturalHeight || 480;
      const scale = Math.min(1, max / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = ds.white;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.src = url;
  });
}
export const photosForAi = (urls: string[], limit: number) => Promise.all(urls.slice(0, limit).map((u) => photoForAi(u)));

/** A file or recording as base64, without the data: prefix. */
export function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.readAsDataURL(blob);
  });
}
