import type { z } from "zod";
import type { Me } from "./crews";

/** Something Claude can ask for. `me` comes from the checked token, never from what Claude says. */
export interface Tool<I extends z.ZodObject = z.ZodObject> { name: string; title: string; description: string; input: I; world: boolean; run(asked: z.infer<I>, me: Me): Promise<unknown> }
export const tool = <I extends z.ZodObject>(t: Tool<I>) => t as unknown as Tool;
