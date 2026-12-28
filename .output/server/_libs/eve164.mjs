import { c as c$1, l$2 as l$1, p$1, rt, s as s$1, ue, y$1 } from "./eve163.mjs";
import { B } from "./eve162.mjs";
function a(e, t) {
	(0, Error.captureStackTrace)?.(e, t);
}
const o = Symbol.for(`nodejs.util.inspect.custom`);
function s(e) {
	return `code` in e ? `\`${e.code}\`` : `dim` in e ? e.dim : e.text;
}
function c(e) {
	return `code` in e ? c$1(e.code) : `dim` in e ? l$1(e.dim) : e.text;
}
function l(e) {
	return e.type === `docs` ? s$1(e.url) : e.segments.map(c).join(``);
}
function u(e) {
	let t = e.title.map(c).join(``);
	return p$1(t, e.details.map(l));
}
var d = class extends Error {
	fatal = !0;
	#e;
	constructor(e) {
		super(function(e) {
			let t = [e.title.map(s).join(``)];
			return e.details.forEach((n, r) => {
				let i = r === e.details.length - 1, a = i ? `╰▶ ` : `├▶ `, o = i ? `   ` : `│  `;
				(n.type === `docs` ? `docs: ${n.url}` : n.segments.map(s).join(``)).split(`
`).forEach((e, n) => {
					t.push(`${n === 0 ? a : o}${e}`);
				});
			}), t.join(`
`);
		}(e)), this.#e = e;
	}
	[o]() {
		let e = u(this.#e), t = this.message.split(`
`).length, n = (this.stack ?? ``).split(`
`).slice(t).join(`
`);
		return n ? `${this.name}: ${e}
${n}` : `${this.name}: ${e}`;
	}
	toString() {
		return `${this.name}: ${u(this.#e)}`;
	}
}, f = class extends d {
	name = `NotInWorkflowContextError`;
	constructor(e, t) {
		super({
			title: [{ code: e }, { text: ` can only be called inside a workflow function` }],
			details: [{
				type: `docs`,
				url: t
			}]
		});
	}
}, p = class extends d {
	name = `NotInStepContextError`;
	constructor(e, t) {
		super({
			title: [{ code: e }, { text: ` can only be called inside a step function` }],
			details: [{
				type: `docs`,
				url: t
			}]
		});
	}
}, m = class extends d {
	name = `NotInWorkflowOrStepContextError`;
	constructor(e, t) {
		super({
			title: [{ code: e }, { text: ` can only be called inside a workflow or step function` }],
			details: [{
				type: `docs`,
				url: t
			}]
		});
	}
};
const h = /* @__PURE__ */ Symbol.for(`WORKFLOW_CONTEXT`);
var g = class extends d {
	name = `UnavailableInWorkflowContextError`;
	constructor(e, t) {
		let n = globalThis[h]?.workflowName, r = (() => {
			if (!n) return null;
			let e = n.match(/^(workflow\/|step\/)(.*)$/);
			return e ? [{ dim: e[1] }, { text: e[2] }] : [{ text: n }];
		})(), i = r ? {
			type: `plain`,
			segments: [
				{ text: `this call was made from the ` },
				...r,
				{ text: ` workflow context.` }
			]
		} : {
			type: `plain`,
			segments: [{ text: `this call was made from a workflow context.` }]
		};
		super({
			title: [{ code: e }, { text: ` cannot be called from a workflow context.` }],
			details: [
				{
					type: `plain`,
					segments: [{ text: `calling this in a workflow context can cause determinism issues.` }]
				},
				i,
				{
					type: `docs`,
					url: t
				}
			]
		});
	}
};
function _(e, t, n) {
	let r = new f(e, t);
	throw a(r, n), r;
}
function v(e, t, n) {
	let r = new p(e, t);
	throw a(r, n), r;
}
function y(e, t, n) {
	let r = new m(e, t);
	throw a(r, n), r;
}
function b(i, a = {}, o) {
	if (typeof i != `object` || !i || Array.isArray(i)) throw new B(`setAttributes requires a plain object, got ${i === null ? `null` : Array.isArray(i) ? `array` : typeof i}`);
	let s = Object.entries(i).map(([e, t]) => ({
		key: e,
		value: t === void 0 ? null : t
	}));
	if (s.length === 0) return s;
	let c = a.allowReservedAttributes === !0;
	try {
		rt(s, { allowReservedAttributes: c }), o && ue({
			changes: s,
			writer: o,
			...c ? { allowReservedAttributes: !0 } : {}
		});
	} catch (e) {
		throw e instanceof y$1 ? new B(e.message) : e;
	}
	return s;
}
export { _, b, f, g, h, m, p, v, y };
