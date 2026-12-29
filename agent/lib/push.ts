// Sends one message to one phone, the way every browser understands it: sealed so that only that phone can read it
// (RFC 8291), and signed so that the phone's push service knows it comes from this app (RFC 8292). Node has all it takes.
import { createCipheriv, createECDH, createPrivateKey, generateKeyPairSync, hkdfSync, randomBytes, sign, type JsonWebKey } from "node:crypto";

export interface Subscription { endpoint: string; p256dh: string; auth: string }
/** The app's own pair. The private half never leaves the private store and the server. */
export interface PushKey { pub: string; jwk: JsonWebKey }
const b64 = (v: string | Buffer) => Buffer.from(v).toString("base64url"), bytes = (v: string) => Buffer.from(v, "base64url");

export function newPushKey(): PushKey {
  const jwk = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey.export({ format: "jwk" });
  return { pub: b64(Buffer.concat([Buffer.of(4), bytes(jwk.x!), bytes(jwk.y!)])), jwk };
}
const derive = (salt: Buffer, secret: Buffer, info: Buffer | string, n: number) => Buffer.from(hkdfSync("sha256", secret, salt, info, n));
/** The last two are only given in the test, to get the example in RFC 8291 out byte for byte. */
export function seal(text: string, to: Pick<Subscription, "p256dh" | "auth">, salt = randomBytes(16), mine?: Buffer) {
  const pair = createECDH("prime256v1"), theirs = bytes(to.p256dh); if (mine) pair.setPrivateKey(mine); else pair.generateKeys();
  const ours = pair.getPublicKey(), secret = derive(bytes(to.auth), pair.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), theirs, ours]), 32);
  const c = createCipheriv("aes-128-gcm", derive(salt, secret, "Content-Encoding: aes128gcm\0", 16), derive(salt, secret, "Content-Encoding: nonce\0", 12));
  const size = Buffer.alloc(4); size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.of(ours.length), ours, c.update(text), c.update(Buffer.of(2)), c.final(), c.getAuthTag()]);
}
export function pass(key: PushKey, endpoint: string, origin: string, now = Date.now()) {
  const text = `${b64(JSON.stringify({ typ: "JWT", alg: "ES256" }))}.${b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: origin }))}`;
  return `vapid t=${text}.${b64(sign("sha256", Buffer.from(text), { key: createPrivateKey({ key: key.jwk, format: "jwk" }), dsaEncoding: "ieee-p1363" }))}, k=${key.pub}`;
}

/** The push services of Apple, Google, Mozilla and Microsoft. The server calls no other address, whatever a phone sends in. */
const SERVICES = /^([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
export function subscription(v: any): Subscription | null {
  const { endpoint, keys } = v ?? {}, text = (s: unknown): s is string => typeof s === "string" && /^[\w-]{1,120}$/.test(s);
  if (typeof endpoint !== "string" || endpoint.length > 1000 || !URL.canParse(endpoint) || !text(keys?.p256dh) || !text(keys?.auth)) return null;
  const u = new URL(endpoint), p = bytes(keys.p256dh);
  if (u.protocol !== "https:" || u.port || u.username || !SERVICES.test(u.hostname) || p.length !== 65 || p[0] !== 4 || bytes(keys.auth).length !== 16) return null;
  return { endpoint: u.href, p256dh: keys.p256dh, auth: keys.auth };
}

export type Sent = "sent" | "gone" | "later" | "refused";
/** "gone": this phone doesn't take messages any more. "later": worth another try. */
export async function push(key: PushKey, to: Subscription, message: unknown, { origin, topic, minutes, get = fetch }: { origin: string; topic: string; minutes: number; get?: typeof fetch }): Promise<Sent> {
  try {
    const r = await get(to.endpoint, {
      method: "POST", redirect: "manual", signal: AbortSignal.timeout(10_000), body: new Uint8Array(seal(JSON.stringify(message), to)),
      headers: { authorization: pass(key, to.endpoint, origin), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: String(minutes * 60), urgency: "normal", topic },
    });
    if (r.ok) return "sent";
    // A push service never sends us on to another address. If one does, we stop there: a redirect is "refused".
    // The address of a phone stays out of the server's own notes.
    console.warn("Push", new URL(to.endpoint).hostname, r.status, (await r.text().catch(() => "")).slice(0, 120));
    return r.status === 404 || r.status === 410 ? "gone" : r.status === 429 || r.status >= 500 ? "later" : "refused";
  } catch (e) { console.warn("Push", new URL(to.endpoint).hostname, (e as Error).name); return "later"; }
}
