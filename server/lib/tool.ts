import type { z } from "zod";
import type { Me } from "./crews";
import type { Here } from "./here";

/** Something Claude can ask for. `me` comes from the checked token, never from what Claude says, and `here` is that person's crew. */
export interface Tool<I extends z.ZodObject = z.ZodObject> { name: string; title: string; description: string; input: I; world: boolean; run(asked: z.infer<I>, me: Me, here: Here): Promise<unknown> }
export const tool = <I extends z.ZodObject>(t: Tool<I>) => t as unknown as Tool;
