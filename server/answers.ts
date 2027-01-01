// How the server answers, and how it reads what it's sent.
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });
export const slow = (seconds: number) => json({ error: "slow_down" }, 429, { "retry-after": String(seconds) });
/** The JSON in a request, or null when it's none or too much. */
export async function body(request: Request, most: number): Promise<any> {
  if (Number(request.headers.get("content-length") ?? 0) > most * 4) return null;
  const text = await request.text(); if (text.length > most) return null;
  try { return JSON.parse(text); } catch { return null; }
}
