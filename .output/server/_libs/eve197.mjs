function e(e) {
	if (typeof e == `number`) return String(e);
	if (e === null) return `null`;
	if (e === void 0) return `undefined`;
	let t = typeof e;
	return /^[aeiou]/.test(t) ? `an ${t}` : `a ${t}`;
}
function t(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e.charCodeAt(t);
		if (!(n < 55296 || n > 57343)) {
			if (n <= 56319) {
				let n = e.charCodeAt(t + 1);
				if (n >= 56320 && n <= 57343) {
					t++;
					continue;
				}
			}
			return !0;
		}
	}
	return !1;
}
function n(e, t) {
	if (t !== !0 && typeof e == `string` && e.startsWith(`$`)) throw RangeError(`rate limit key ${JSON.stringify(e.slice(0, 64))} starts with the reserved prefix "$": that namespace is reserved for Workflow SDK libraries. Set { allowReservedKey: true } only if your caller is one.`);
}
const r = Math.log2(4);
function i(e, t = 0) {
	let n = Math.min(Math.max(5e3, e * .1), 6e4);
	return Math.min(n * 2 ** t, n * 4);
}
function a(e) {
	var t;
	let n = e.nowMs - e.acquireAt.getTime();
	return n <= i(e.periodMs, e.lateWakes) ? `acquire` : e.lateWakes < r || n > (t = e.periodMs, i(t, r) + t) ? `reserve_again` : e.nowMs > e.expiresAt.getTime() ? `fail` : `acquire_late`;
}
function s(n) {
	if (typeof n.key != `string` || n.key.length === 0) throw RangeError(`rate limit key must be a non-empty string`);
	if (t(n.key)) throw RangeError(`rate limit key must be well-formed UTF-16 (it contains a lone surrogate)`);
	let r = new TextEncoder().encode(n.key).byteLength;
	if (r > 512) throw RangeError(`rate limit key is ${r} bytes, more than the 512 allowed`);
	if (!Number.isSafeInteger(n.limit) || n.limit < 1) throw RangeError(`rate limit must be a positive integer, got ${e(n.limit)}`);
	if (!Number.isSafeInteger(n.periodMs) || n.periodMs < 1) throw RangeError(`rate limit period must be a positive whole number of milliseconds, got ${e(n.periodMs)}`);
	if (n.periodMs > 864e5) throw RangeError(`rate limit period of ${n.periodMs}ms is longer than the 24 hours allowed`);
	if (n.burst !== void 0 && (!Number.isSafeInteger(n.burst) || n.burst < 1)) throw RangeError(`rate limit burst must be a whole number of at least 1, got ${e(n.burst)}`);
	if (n.burst !== void 0 && (n.burst - 1) * n.periodMs > 864e5 * n.limit) throw RangeError(`rate limit burst of ${n.burst} saves up more than 24 hours of a limit of ${n.limit} per ${n.periodMs}ms`);
}
function c(e) {
	return Math.max(1, Math.ceil(e.periodMs * 1e3 / e.limit));
}
function l(e) {
	let t = e.burst ?? 1, n = Math.ceil((t - 1) * e.periodMs * 1e3 / e.limit);
	return Math.min((t - 1) * c(e), Math.max(e.periodMs * 1e3, n));
}
function u(e) {
	let { intervalUs: t, nowUs: n } = e, r = e.toleranceUs ?? 0, i = e.tatUs === void 0 ? n : Math.max(n, e.tatUs - r);
	return i > Math.min(e.deadlineUs, 2 ** 53 - 1 - t - r) ? {
		status: `deadline_exceeded`,
		wouldAcquireAtUs: i
	} : {
		status: `reserved`,
		acquireAtUs: i,
		tatUs: Math.max(e.tatUs ?? n, n) + t
	};
}
function f(n) {
	if (typeof n.key != `string` || n.key.length === 0) throw RangeError(`lock key must be a non-empty string`);
	if (t(n.key)) throw RangeError(`lock key must be well-formed UTF-16 (it contains a lone surrogate)`);
	let r = new TextEncoder().encode(n.key).length;
	if (r > 512) throw RangeError(`lock key is ${r} bytes, over the limit of 512`);
	if (n.allowReservedKey !== !0 && n.key.startsWith(`$`)) throw RangeError(`lock key ${JSON.stringify(n.key.slice(0, 64))} starts with the reserved prefix "$": that namespace is reserved for Workflow SDK libraries. Set { allowReservedKey: true } only if your caller is one.`);
	if (!Number.isSafeInteger(n.concurrency) || n.concurrency < 1) throw RangeError(`lock concurrency must be a whole number of at least 1, got ${e(n.concurrency)}`);
	if (!Number.isSafeInteger(n.leaseTtlMs) || n.leaseTtlMs < 6e4 || n.leaseTtlMs > 864e5) throw RangeError(`lock lease must be from 1 minute to 1 day, got ${typeof n.leaseTtlMs == `number` ? `${n.leaseTtlMs} ms` : e(n.leaseTtlMs)}`);
}
function p() {
	return {
		lastToken: 0,
		lastSeq: 0,
		entries: {}
	};
}
function m(e, t) {
	return `${e}#${t}`;
}
var h = class {
	nowMs;
	state;
	handoffs = [];
	closed = [];
	constructor(e, t) {
		this.nowMs = t, this.state = {
			lastToken: e.lastToken,
			lastSeq: e.lastSeq,
			entries: {}
		};
		for (let [t, n] of Object.entries(e.entries)) this.state.entries[t] = {
			...n,
			wake: { ...n.wake }
		};
	}
	closedOf(e) {
		return this.closed.find((t) => m(t.runId, t.correlationId) === e);
	}
	decision(e) {
		return {
			state: this.state,
			result: e,
			handoffs: this.handoffs,
			closed: this.closed
		};
	}
	get entries() {
		return Object.values(this.state.entries);
	}
	get used() {
		return this.entries.filter((e) => e.status === `held` || e.status === `granted`).length;
	}
	get queue() {
		return this.entries.filter((e) => e.status === `queued`).sort((e, t) => (e.seq ?? 0) - (t.seq ?? 0));
	}
	close(e, t) {
		delete this.state.entries[m(e.runId, e.correlationId)], this.closed.push(function(e, t, n) {
			return {
				runId: e.runId,
				correlationId: e.correlationId,
				reason: t,
				...e.fencingToken !== void 0 && { fencingToken: e.fencingToken },
				closedAtMs: n
			};
		}(e, t, this.nowMs));
	}
	grant(e) {
		this.state.lastToken += 1, e.status = `granted`, e.fencingToken = this.state.lastToken, e.grantedAtMs = this.nowMs, delete e.seq, this.handoffs.push({
			runId: e.runId,
			correlationId: e.correlationId,
			fencingToken: e.fencingToken,
			...e.wake
		});
	}
	hold(e) {
		e.status = `held`, e.heldAtMs = this.nowMs, e.leaseExpiresAtMs = this.nowMs + e.leaseTtlMs, delete e.grantedAtMs, delete e.retryAtMs;
		let t = this.handoffs.findIndex((t) => m(t.runId, t.correlationId) === m(e.runId, e.correlationId));
		t !== -1 && this.handoffs.splice(t, 1);
	}
	enqueue(e) {
		this.state.lastSeq += 1, e.status = `queued`, e.seq = this.state.lastSeq, delete e.fencingToken, delete e.grantedAtMs;
	}
};
function g(e, t) {
	let n = e.grantedAtMs ?? t;
	return n + 6e4 > t ? !1 : Math.min(e.retryAtMs ?? 1 / 0, n + 65e3) + 5e3 <= t;
}
function _(e, t) {
	for (let t of e.entries) t.status === `held` && (t.leaseExpiresAtMs ?? 1 / 0) <= e.nowMs && e.close(t, `expired`);
	if (e.queue.length > 0) for (let n of e.entries) n.status === `granted` && m(n.runId, n.correlationId) !== t && g(n, e.nowMs) && e.enqueue(n);
	for (let t of e.queue) {
		if (e.used >= t.concurrency) break;
		e.grant(t);
	}
}
function v(e, t) {
	let n = e.queue.findIndex((e) => e.correlationId === t.correlationId && e.runId === t.runId), r = e.nowMs + function(e, t) {
		return e < 2 * Math.max(1, t) ? 65e3 : Math.min(36e5, 3e5 * (1 + Math.floor(Math.max(0, e) / 1e3)));
	}(Math.max(0, n), t.concurrency);
	if (n >= 0 && n < t.concurrency) {
		let t = Math.min(...e.entries.filter((e) => e.status === `held`).map((e) => e.leaseExpiresAtMs ?? 1 / 0));
		if (Number.isFinite(t)) return Math.min(r, Math.max(e.nowMs, t) + 1e3);
	}
	return r;
}
function y(e, t) {
	switch (t.status) {
		case `held`: return {
			status: `held`,
			fencingToken: t.fencingToken,
			heldAtMs: t.heldAtMs,
			leaseExpiresAtMs: t.leaseExpiresAtMs
		};
		case `queued`: {
			let n = v(e, t);
			return t.retryAtMs = n, {
				status: `queued`,
				retryAtMs: n
			};
		}
		case `granted`: throw Error(`unreachable: a granted entry is claimed first`);
	}
}
function b(e, t, n, r = 1e5) {
	let i = new h(e, n), a = m(t.runId, t.correlationId), o = i.state.entries[a];
	o?.status === `held` && (o.leaseExpiresAtMs ?? 1 / 0) <= n && i.close(o, `expired`), _(i, a);
	let s = i.closedOf(a) ?? t.closed;
	if (i.state.entries[a]) {
		let e = i.state.entries[a];
		return e.status === `granted` && i.hold(e), i.decision(y(i, e));
	}
	if (s) return i.decision({
		status: `closed`,
		reason: s.reason
	});
	let c = {
		runId: t.runId,
		correlationId: t.correlationId,
		status: `queued`,
		concurrency: t.concurrency,
		leaseTtlMs: t.leaseTtlMs,
		wake: { ...t.wake }
	};
	return i.queue.length === 0 && i.used < c.concurrency ? (i.state.entries[a] = c, i.state.lastToken += 1, c.fencingToken = i.state.lastToken, i.hold(c), i.decision(y(i, c))) : i.queue.length >= r ? i.decision({ status: `waitlist_full` }) : (i.state.entries[a] = c, i.enqueue(c), i.decision(y(i, c)));
}
function x(e, t, n, r) {
	let i = new h(e, r), a = m(t.runId, t.correlationId), o = i.state.entries[a], s = i.closedOf(a) ?? t.closed, c;
	if (o) {
		if (o.status === `held` && o.fencingToken === n) {
			let e = (o.leaseExpiresAtMs ?? 1 / 0) <= r;
			i.close(o, e ? `expired` : `released`), c = {
				released: !e,
				leaseExpired: e
			};
		} else c = { notHeld: !0 };
	} else c = s?.fencingToken === n && (s.reason === `released` || s.reason === `expired`) ? {
		released: s.reason === `released`,
		leaseExpired: s.reason === `expired`
	} : { notHeld: !0 };
	return _(i), i.decision(c);
}
function S(e, t, n, r) {
	let i = new h(e, r), a = m(t.runId, t.correlationId), o = i.state.entries[a];
	return o ? i.close(o, n) : !i.closedOf(a) && !t.closed && i.closed.push({
		runId: t.runId,
		correlationId: t.correlationId,
		reason: n,
		closedAtMs: r
	}), _(i), i.decision(void 0);
}
function C(e, t) {
	switch (t.status) {
		case `held`: return {
			eventType: `lock_acquired`,
			eventData: {
				...e,
				fencingToken: t.fencingToken,
				heldAt: new Date(t.heldAtMs),
				leaseExpiresAt: new Date(t.leaseExpiresAtMs)
			}
		};
		case `queued`: return {
			eventType: `lock_created`,
			eventData: {
				...e,
				retryAt: new Date(t.retryAtMs)
			}
		};
		case `waitlist_full`: return {
			eventType: `lock_failed`,
			eventData: {
				...e,
				reason: `waitlist_full`
			}
		};
		case `closed`: return {
			eventType: `lock_failed`,
			eventData: {
				...e,
				reason: t.reason
			}
		};
	}
}
export { C, S, a, b, c, e, f, l, n, p, r, s, u, x };
