import { isObject } from "./eve19.mjs";
import { followRefs } from "./eve51.mjs";
import { parseJsonObject } from "./eve25.mjs";
import { toInputSchema } from "./eve52.mjs";
function connectionToolName(e, t) {
	return `${e}__${t}`;
}
function assertNotConnectionOwned(e) {
	let t = function(e, t) {
		for (let n of t) if (e === n || e.startsWith(connectionToolName(n, ``))) return n;
	}(e.name, e.connectionNames);
	if (t === void 0) return;
	let n = e.name === t ? `has the same name as connection "${t}"` : `starts with "${t}__", which belongs to connection "${t}"`;
	throw Error(`${e.subject} "${e.name}" ${n}. ${e.remedy}`);
}
function rankCandidates(e, t) {
	let n = tokenize(e);
	let r = function(e) {
		let t = e.filter((e) => e.length > 1 && !FILLER_WORDS.has(e));
		return t.length > 0 ? t : e;
	}(n);
	return t.map((e) => ({
		candidate: e,
		...function(e, t, n) {
			let r = n.connection === void 0 ? n.name : connectionToolName(n.connection.name, n.name);
			let i = tokenize(r);
			let a = r.lastIndexOf(`__`);
			let o = tokenize(a < 0 ? r : r.slice(a + 2));
			let s = sameWords(i, e) ? Tier.exact : sameWords(o, e) ? Tier.exactWithoutNamespace : n.connection !== void 0 && startsWithWholeWords(tokenize(n.connection.name), e) ? Tier.connection : startsWithWords(i, e) || startsWithWords(o, e) ? Tier.namePrefix : Tier.keyword;
			return {
				score: function(e, t) {
					let n = 0;
					for (let r of e) for (let [e, i] of t) e.some((e) => matchesWord(e, r)) && (n += i);
					return n;
				}(t, function(e) {
					let t = isObject(e.inputSchema?.properties) ? Object.entries(e.inputSchema.properties) : [];
					let n = e.inputSchema ?? {};
					let r = t.flatMap(([, e]) => {
						for (let t of followRefs(n, e)) if (typeof t.description == `string`) return [t.description];
						return [];
					});
					return [
						[tokenize(e.name), 6],
						[tokenize(e.connection?.name ?? ``), 4],
						[t.flatMap(([e]) => tokenize(e)), 3],
						[proseWords(e.description), 2],
						[r.flatMap(proseWords), 1],
						[proseWords(e.connection?.description ?? ``), 1]
					];
				}(n)),
				tier: s
			};
		}(n, r, e)
	})).filter((e) => e.score > 0).sort((e, t) => e.tier - t.tier || t.score - e.score || compareCodeUnits(e.candidate.connection?.name ?? ``, t.candidate.connection?.name ?? ``) || compareCodeUnits(e.candidate.name, t.candidate.name)).map((e) => e.candidate);
}
function isEmptyQuery(e) {
	return tokenize(e).length === 0;
}
function closestNames(e, t) {
	return isEmptyQuery(e) ? [] : rankCandidates(e, t).slice(0, 5).map((e) => e.name);
}
const Tier = {
	exact: 0,
	exactWithoutNamespace: 1,
	connection: 2,
	namePrefix: 3,
	keyword: 4
};
const FILLER_WORDS = /* @__PURE__ */ new Set([
	`a`,
	`an`,
	`and`,
	`for`,
	`in`,
	`is`,
	`me`,
	`my`,
	`of`,
	`or`,
	`please`,
	`the`,
	`to`,
	`with`
]);
function sameWords(e, t) {
	return e.length === t.length && startsWithWholeWords(e, t);
}
function startsWithWholeWords(e, t) {
	return t.length <= e.length && t.every((t, n) => e[n] === t);
}
function startsWithWords(e, t) {
	return t.length <= e.length && t.every((n, r) => r === t.length - 1 ? e[r].startsWith(n) : e[r] === n);
}
function matchesWord(e, t) {
	return e.startsWith(t) || e.length >= 3 && t.startsWith(e);
}
function tokenize(e) {
	return e.replaceAll(/([A-Z]+)([A-Z][a-z])/gu, `$1 $2`).replaceAll(/([a-z0-9])([A-Z])/gu, `$1 $2`).toLowerCase().match(WORD) ?? [];
}
const WORD = /[a-z0-9]+|(?:(?![a-z0-9])[\p{L}\p{M}\p{N}])+/gu;
function proseWords(e) {
	return tokenize(e).filter((e) => e.length > 1);
}
function compareCodeUnits(e, t) {
	return e < t ? -1 : +(e > t);
}
async function readEventCatalog(e) {
	return typeof e == `function` ? await e() : e;
}
function closestEventsHint(e, t) {
	let n = closestNames(e, t);
	return n.length > 0 ? ` Closest events: ${n.join(`, `)}.` : ``;
}
async function checkEventInput(e, t) {
	let n = await toInputSchema(e.inputSchema)[`~standard`].validate(t);
	if (n.issues !== void 0) throw Error(`Subscription input does not match the schema of "${e.name}": ${n.issues.map(({ message: e }) => e).join(`; `)}`);
	return parseJsonObject(n.value);
}
export { assertNotConnectionOwned, checkEventInput, closestEventsHint, closestNames, compareCodeUnits, connectionToolName, isEmptyQuery, rankCandidates, readEventCatalog };
