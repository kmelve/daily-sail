var ScopedAuthorizationRequiredError = class extends Error {
	scoped;
	justAuthorized;
	constructor(e, t, n) {
		super(`Authorization required.`, { cause: n }), this.name = `ScopedAuthorizationRequiredError`, this.scoped = e, this.justAuthorized = t;
	}
};
function isScopedAuthorizationRequiredError(e) {
	return e instanceof Error && e.name === `ScopedAuthorizationRequiredError`;
}
function isConnectionAuthorizationFailedError(e) {
	return e instanceof Error && e.name === `ConnectionAuthorizationFailedError`;
}
export { ScopedAuthorizationRequiredError, isConnectionAuthorizationFailedError, isScopedAuthorizationRequiredError };
