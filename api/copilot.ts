/** Vercel function: POST /api/copilot with { fn, data }. Needs ANTHROPIC_API_KEY in the Vercel project's environment variables. */
import { handleCopilot } from '../server/copilot.js';

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Copilot got a request it could not read.' }, { status: 400 });
  }
  const { status, json } = await handleCopilot(body);
  return Response.json(json, { status });
}
