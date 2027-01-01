// The few things the server takes from Cloudflare, so the types need no package of their own.
declare module "cloudflare:workers" {
  export interface Sql { exec(query: string, ...values: unknown[]): { toArray(): Record<string, unknown>[] } }
  export interface State { id: { name?: string }; storage: { sql: Sql; getAlarm(): Promise<number | null>; setAlarm(at: number): Promise<void>; deleteAlarm(): Promise<void>; deleteAll(): Promise<void> }; setWebSocketAutoResponse(pair: WebSocketRequestResponsePair): void }
  export class DurableObject<E = unknown> { constructor(ctx: State, env: E); protected ctx: State; protected env: E }
}
declare class WebSocketRequestResponsePair { constructor(request: string, response: string) }
declare class WebSocketPair { 0: WebSocket; 1: WebSocket }
