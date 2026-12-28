function isVercelEnvironment(e = globalThis.process?.env ?? {}) {
	return e.VERCEL?.trim() === `1`;
}
export { isVercelEnvironment };
