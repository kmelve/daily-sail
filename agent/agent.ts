import { defineAgent } from "eve";

// Only the read-only tools are published (channels/mcp.ts), so nothing here calls a model in production.
export default defineAgent({ model: "anthropic/claude-haiku-5.5" });
