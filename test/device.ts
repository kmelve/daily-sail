// A made-up phone that signs as a real one does, for the tests.
import { createHash, generateKeyPairSync, sign as signWith } from "node:crypto";
import type { Me } from "../server/lib/crews";

const O = "https://sail.example";
/** A phone with a passkey, as the standard has it. */
export function device(kind: "ec" | "rsa" = "ec") {
  const { privateKey, publicKey } = kind === "ec" ? generateKeyPairSync("ec", { namedCurve: "P-256" }) : generateKeyPairSync("rsa", { modulusLength: 2048 }), id = createHash("sha256").update(String(Math.random())).digest(), sha = (v: Buffer | string) => createHash("sha256").update(v).digest(), b = (v: Buffer | string) => Buffer.from(v).toString("base64url");
  const auth = (host: string, flags: number, n: number, more = Buffer.alloc(0)) => { const c = Buffer.alloc(4); c.writeUInt32BE(n); return Buffer.concat([sha(host), Buffer.from([flags]), c, more]); }, said = (type: string, challenge: string, origin: string) => Buffer.from(JSON.stringify({ type, challenge: b(challenge), origin, crossOrigin: false }));
  return {
    add(challenge: string, { origin = O, host = "sail.example", flags = 0x45 } = {}) { const long = Buffer.alloc(2); long.writeUInt16BE(id.length); return { id: b(id), key: b(publicKey.export({ format: "der", type: "spki" }) as Buffer), alg: kind === "ec" ? -7 : -257, auth: b(auth(host, flags, 0, Buffer.concat([Buffer.alloc(16), long, id, Buffer.from("cose")]))), client: b(said("webauthn.create", challenge, origin)) }; },
    use(challenge: string, me: Me, { origin = O, host = "sail.example", flags = 5, n = 0, type = "webauthn.get" } = {}) { const a = auth(host, flags, n), c = said(type, challenge, origin); return { id: b(id), user: b(`${me.crew}.${me.who}`), auth: b(a), client: b(c), sig: b(signWith("sha256", Buffer.concat([a, sha(c)]), privateKey)) }; },
  };
}
