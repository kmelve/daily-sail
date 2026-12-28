const HEARTBEAT_RECORD = { $eve: `heartbeat` };
const LEASE_ENDED_RECORD = { $eve: `stream.lease-ended` };
const STREAM_ENDED_RECORD = { $eve: `stream.ended` };
function classifyRecord(e) {
	if (typeof e != `object` || !e || Array.isArray(e)) return {
		kind: `invalid`,
		value: e
	};
	if (typeof e.$eve == `string`) switch (e.$eve) {
		case `progress`: return e.progress !== null && typeof e.progress == `object` ? {
			kind: `transport`,
			record: {
				$eve: `progress`,
				progress: e.progress
			}
		} : {
			kind: `unknown-transport`,
			name: e.$eve
		};
		case `position`: return typeof e.next == `number` && Number.isSafeInteger(e.next) ? {
			kind: `transport`,
			record: {
				$eve: `position`,
				next: e.next
			}
		} : {
			kind: `unknown-transport`,
			name: e.$eve
		};
		case `heartbeat`:
		case `stream.lease-ended`:
		case `stream.ended`: return {
			kind: `transport`,
			record: { $eve: e.$eve }
		};
		default: return {
			kind: `unknown-transport`,
			name: e.$eve
		};
	}
	return Array.isArray(e.facts) && typeof e.at == `string` ? {
		kind: `commit`,
		line: e
	} : e.progress !== null && typeof e.progress == `object` ? {
		kind: `progress`,
		line: e
	} : {
		kind: `invalid`,
		value: e
	};
}
function isLiveProgress(e) {
	return `$eve` in e && e.$eve === `progress`;
}
function isStoredLine(e) {
	let { kind: t } = classifyRecord(e);
	return t === `commit` || t === `progress`;
}
function encodeLine(e) {
	return `${JSON.stringify(e)}
`;
}
var SessionLineTooLargeError = class extends Error {
	bytes;
	constructor(e, t = 8388608) {
		super(`Session commit is ${e} bytes; the limit is ${t}. A commit cannot be split. Reduce inline content or use a supported value reference.`), this.name = `SessionLineTooLargeError`, this.bytes = e;
	}
};
const lineEncoder = new TextEncoder();
function encodeLineBytes(e) {
	let t = lineEncoder.encode(encodeLine(e));
	if (t.byteLength > 8388608) throw new SessionLineTooLargeError(t.byteLength);
	return t;
}
const REFERENCEABLE_FIELDS = {
	"call.settled": [`output`, `outputRef`],
	"content.completed": [`value`, `valueRef`]
};
function fitLineBytes(e, t = 8388608) {
	let n = lineEncoder.encode(encodeLine(e));
	if (n.byteLength <= t) return {
		line: e,
		bytes: n
	};
	if (!(`facts` in e)) return;
	let r = [];
	e.facts.forEach((e, t) => {
		let { data: n, type: i } = e;
		let a = typeof i == `string` ? REFERENCEABLE_FIELDS[i] : void 0;
		if (a === void 0 || n === void 0) return;
		let [o, s] = a;
		let c = n[o];
		if (c === void 0 || n[s] !== void 0) return;
		let l = JSON.stringify(c) ?? ``;
		r.push({
			factIndex: t,
			inlineField: o,
			refField: s,
			json: l,
			size: lineEncoder.encode(l).byteLength
		});
	}), r.sort((e, t) => t.size - e.size);
	let i = [...e.facts];
	let a = e;
	for (let o of r) {
		let r = {
			mediaType: `application/json`,
			preview: o.json.length <= 256 ? o.json : `${o.json.slice(0, 256)}…`,
			size: o.size,
			withheld: !0
		};
		let { data: s, ...c } = i[o.factIndex];
		let { [o.inlineField]: l, ...u } = s;
		if (i[o.factIndex] = {
			...c,
			data: {
				...u,
				[o.refField]: r
			}
		}, a = {
			...e,
			facts: i
		}, (n = lineEncoder.encode(encodeLine(a))).byteLength <= t) return {
			line: a,
			bytes: n
		};
	}
	throw new SessionLineTooLargeError(n.byteLength, t);
}
export { HEARTBEAT_RECORD, LEASE_ENDED_RECORD, STREAM_ENDED_RECORD, SessionLineTooLargeError, encodeLineBytes, fitLineBytes, isLiveProgress, isStoredLine };
