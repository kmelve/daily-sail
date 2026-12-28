import { isConnectionAuthorizationFailedError } from "./eve100.mjs";
import { u } from "./eve20.mjs";
function authorizationReasonCode(e) {
	return e !== void 0 && /^[A-Za-z][\w.-]{0,63}$/.test(e) ? e : void 0;
}
function connectionAuthorizationAttributes(e) {
	if (!isConnectionAuthorizationFailedError(e)) return;
	let { connectionName: t, reason: n } = e;
	return {
		"agent.connection.name": typeof t == `string` ? u(t, 256) : void 0,
		"agent.connection.authorization.reason": authorizationReasonCode(typeof n == `string` ? n : void 0)
	};
}
export { authorizationReasonCode, connectionAuthorizationAttributes };
