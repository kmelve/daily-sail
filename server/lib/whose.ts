import { crewOf, namesIn, type Me } from "./crews";
import { store } from "./store";

/** The crew of whoever Claude is connected as, and no other. */
export async function whose(me: Me) {
  const s = store(), c = await crewOf(s, me.crew); if (!c) throw new Error("That crew is gone.");
  return { s, crew: me.crew, names: namesIn(c) };
}
