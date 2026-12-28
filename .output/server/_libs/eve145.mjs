import { EveError } from "./eve45.mjs";
var SubscriptionRetryError = class extends EveError {
	static errorName = `SubscriptionRetryError`;
	retryAfter;
	constructor(e, t) {
		super(`subscription_retry`, e), this.retryAfter = t;
	}
};
const SCOPE_RESOLUTION = Symbol.for(`eve.channel.scope-resolution`);
export { SCOPE_RESOLUTION, SubscriptionRetryError };
