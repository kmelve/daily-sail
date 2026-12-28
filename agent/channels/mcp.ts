import { extractBearerToken, oauthResource, type AuthFn } from "eve/channels/auth";
import { mcpChannel } from "eve/channels/mcp";
import { originOf } from "../lib/config";
import { ready } from "../lib/crew";
import { reader, SCOPE } from "../lib/oauth";
import { store } from "../lib/store";

// One endpoint for Claude: the read-only tools and nothing else. No model runs here.
const origin = process.env.APP_ORIGIN ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const crew: AuthFn<Request> = async (request) => {
  await ready(store());
  const who = reader(extractBearerToken(request.headers.get("authorization")), originOf(request));
  return who ? { authenticator: "crew-code", principalId: who, principalType: "user", issuer: origin, attributes: {} } : null;
};

export default mcpChannel({
  route: "/mcp",
  auth: oauthResource(crew, { issuer: origin, resource: `${origin}/mcp`, scopes: [SCOPE] }),
  agent: false,
  tools: { include: ["sailing_stats", "sailing_log", "sailing_wind"] },
  instructions: "Knut and Olga's private sailing practice log. Start with sailing_stats for streaks, races and lessons. Use sailing_log for single days. sailing_wind is the National Weather Service forecast off Richmond, California, and is not for navigation.",
});
