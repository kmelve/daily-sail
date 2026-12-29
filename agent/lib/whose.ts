import type { SessionContext } from "eve/context";
import { crewOf, isCrew, namesIn } from "./crews";
import { ready } from "./crew";
import { store } from "./store";

/** The crew of whoever Claude is connected as. It comes from the checked token and from nowhere else, never from what Claude asks for. */
export async function whose(ctx: Pick<SessionContext, "session">) {
  const caller = ctx.session.auth.current, id = caller?.attributes.crew;
  if (caller?.authenticator !== "crew-code" || !isCrew(id)) throw new Error("Connect Daily sail in Claude first.");
  const s = store(); await ready(s); const c = await crewOf(s, id); if (!c) throw new Error("That crew is gone.");
  return { s, crew: id, names: namesIn(c) };
}
