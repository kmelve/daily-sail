// The few things the server takes from Cloudflare, so the types need no package of their own.
declare module "cloudflare:workers" {
  export interface Sql { exec(query: string, ...values: unknown[]): { toArray(): Record<string, unknown>[] } }
  export class DurableObject<E = unknown> { constructor(ctx: { storage: { sql: Sql } }, env: E); protected ctx: { storage: { sql: Sql } }; protected env: E }
}
