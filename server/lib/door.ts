// The open line of an app that listens (events/stream). It's held here, in the door, and not in the object where everything else is:
// an answer that never ends would keep that one awake all day, and the free plan's day is about as long as that. So the door has a line of
// its own to the object, one that stays while the object sleeps, and passes on what it hears.
/** No address from outside leads to this one: the door only sends /api, /oauth, /mcp and /.well-known on. */
export const EVENTS_LINE = "/events-line";
const BIG = 8000;

export async function hold(r: Request, object: (to: Request) => Promise<Response>): Promise<Response> {
  const text = await r.text(), headers = new Headers({ upgrade: "websocket", ask: encodeURIComponent(text.length > BIG ? "" : text) });
  for (const h of ["authorization", "cf-connecting-ip", "mcp-name", "mcp-method", "mcp-protocol-version"]) { const v = r.headers.get(h); if (v) headers.set(h, v); }
  const a = await object(new Request(new URL(EVENTS_LINE, r.url), { headers })) as Response & { webSocket?: WebSocket & { accept(): void } | null }, line = a.webSocket;
  if (a.status !== 101 || !line) return a;
  const say = new TextEncoder(), id = JSON.parse(text).id, about = { _meta: { "io.modelcontextprotocol/subscriptionId": id } }; let cursor: string | null = null, beat: ReturnType<typeof setInterval> | undefined, shut = false;
  const over = () => { shut = true; clearInterval(beat); try { line.close(1000); } catch { /* it's closed */ } };
  return new Response(new ReadableStream<Uint8Array>({
    start(out) {
      const put = (m: string) => { if (!shut) try { out.enqueue(say.encode(`event: message\ndata: ${m}\n\n`)); } catch { over(); } };
      line.addEventListener("message", (e) => {
        const m = JSON.parse(String(e.data)); if (m.params?.cursor) cursor = m.params.cursor;
        if (m.method === "notifications/events/active") { clearInterval(beat); beat = setInterval(() => put(JSON.stringify({ jsonrpc: "2.0", method: "notifications/events/heartbeat", params: { cursor, ...about } })), m.params.heartbeatMs); }
        put(String(e.data));
      });
      // The object says 1000 when it's over for good. Anything else is a new version or a hiccup: the app asks again, from its cursor.
      line.addEventListener("close", (e) => { if (shut) return; if ((e as CloseEvent).code === 1000) put(JSON.stringify({ jsonrpc: "2.0", id, result: { resultType: "complete", ...about } })); over(); try { out.close(); } catch { /* the app went first */ } });
      line.accept();
    },
    cancel: over,
  }), { headers: { "content-type": "text/event-stream", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
