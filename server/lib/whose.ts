import { crewOf, namesIn, type Me } from "./crews";
import type { Store } from "./store";

/** The crew of whoever Claude is connected as, and no other. */
export async function whose(s: Store, me: Me) {
  const c = await crewOf(s, me.crew); if (!c) throw new Error("That crew is gone.");
  return { crew: me.crew, names: namesIn(c) };
}
