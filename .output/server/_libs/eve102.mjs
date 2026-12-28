import { isNonEmptyString, isObject } from "./eve19.mjs";
import { validateWebSearchSelection } from "./eve54.mjs";
const WEB_SEARCH_EXA_TYPES = [
	`auto`,
	`fast`,
	`instant`
];
const WEB_SEARCH_EXA_CATEGORIES = [
	`company`,
	`people`,
	`research paper`,
	`news`,
	`personal site`,
	`financial report`
];
const WEB_SEARCH_EXA_TEXT_SECTIONS = [
	`header`,
	`navigation`,
	`banner`,
	`body`,
	`sidebar`,
	`footer`,
	`metadata`
];
const WEB_SEARCH_EXA_TEXT_VERBOSITIES = [
	`compact`,
	`standard`,
	`full`
];
const EXA_OPTION_KEYS = /* @__PURE__ */ new Set([
	`category`,
	`contents`,
	`endPublishedDate`,
	`excludeDomains`,
	`includeDomains`,
	`numResults`,
	`startPublishedDate`,
	`type`,
	`userLocation`
]);
const EXA_CONTENTS_KEYS = /* @__PURE__ */ new Set([
	`extras`,
	`highlights`,
	`livecrawlTimeout`,
	`maxAgeHours`,
	`subpages`,
	`subpageTarget`,
	`text`
]);
const EXA_TEXT_KEYS = /* @__PURE__ */ new Set([
	`excludeSections`,
	`includeHtmlTags`,
	`includeSections`,
	`maxCharacters`,
	`verbosity`
]);
const EXA_HIGHLIGHTS_KEYS = /* @__PURE__ */ new Set([`maxCharacters`, `query`]);
const EXA_EXTRAS_KEYS = /* @__PURE__ */ new Set([`imageLinks`, `links`]);
function readOneOf(e, t, n, r) {
	if (typeof e != `string`) throw Error(`${r} Expected "${n}" to be a string, got ${typeof e}.`);
	if (!t.includes(e)) throw Error(`${r} Expected "${n}" to be one of: ${t.join(`, `)}.`);
	return e;
}
function assertAllowedKeys(e, t, n, r) {
	for (let i of Object.keys(e)) if (!t.has(i)) throw Error(`${r} Unknown key "${n}${i}".`);
}
function readInteger(e, t, n, r) {
	if (typeof e != `number` || !Number.isInteger(e)) throw Error(`${n} Expected "${t}" to be an integer.`);
	if (e < r.min || r.max !== void 0 && e > r.max) {
		let i = r.max === void 0 ? `at least ${r.min}` : `between ${r.min} and ${r.max}`;
		throw Error(`${n} Expected "${t}" to be ${i}, got ${e}.`);
	}
	return e;
}
function readNonEmptyStringField(e, t, n) {
	if (!isNonEmptyString(e)) throw Error(`${n} Expected "${t}" to be a non-empty string.`);
	return e;
}
function readStringArray(e, t, n, r) {
	if (!Array.isArray(e)) throw Error(`${n} Expected "${t}" to be an array of non-empty strings.`);
	if (r !== void 0 && e.length > r) throw Error(`${n} Expected "${t}" to have at most ${r} items.`);
	let i = [];
	for (let r of e) {
		if (!isNonEmptyString(r)) throw Error(`${n} Expected "${t}" entries to be non-empty strings.`);
		i.push(r);
	}
	return i;
}
function readSectionArray(e, t, n) {
	if (!Array.isArray(e)) throw Error(`${n} Expected "${t}" to be an array.`);
	return e.map((e) => readOneOf(e, WEB_SEARCH_EXA_TEXT_SECTIONS, t, n));
}
function validateWebSearchExaOptions(e, t) {
	if (!isObject(e)) throw Error(`${t} Expected "providerOptions.exa" to be an object.`);
	assertAllowedKeys(e, EXA_OPTION_KEYS, `providerOptions.exa.`, t);
	let n = {};
	if (e.type !== void 0 && (n.type = readOneOf(e.type, WEB_SEARCH_EXA_TYPES, `providerOptions.exa.type`, t)), e.numResults !== void 0 && (n.numResults = readInteger(e.numResults, `providerOptions.exa.numResults`, t, {
		max: 100,
		min: 1
	})), e.category !== void 0 && (n.category = readOneOf(e.category, WEB_SEARCH_EXA_CATEGORIES, `providerOptions.exa.category`, t)), e.userLocation !== void 0) {
		if (typeof e.userLocation != `string` || !/^[A-Za-z]{2}$/.test(e.userLocation)) throw Error(`${t} Expected "providerOptions.exa.userLocation" to be a 2-letter ISO country code (for example "US").`);
		n.userLocation = e.userLocation;
	}
	return e.includeDomains !== void 0 && (n.includeDomains = readStringArray(e.includeDomains, `providerOptions.exa.includeDomains`, t, 1200)), e.excludeDomains !== void 0 && (n.excludeDomains = readStringArray(e.excludeDomains, `providerOptions.exa.excludeDomains`, t, 1200)), e.startPublishedDate !== void 0 && (n.startPublishedDate = readNonEmptyStringField(e.startPublishedDate, `providerOptions.exa.startPublishedDate`, t)), e.endPublishedDate !== void 0 && (n.endPublishedDate = readNonEmptyStringField(e.endPublishedDate, `providerOptions.exa.endPublishedDate`, t)), e.contents !== void 0 && (n.contents = function(e, t) {
		if (!isObject(e)) throw Error(`${t} Expected "providerOptions.exa.contents" to be an object.`);
		assertAllowedKeys(e, EXA_CONTENTS_KEYS, `providerOptions.exa.contents.`, t);
		let n = {};
		if (e.text !== void 0 && (n.text = function(e, t) {
			if (typeof e == `boolean`) return e;
			if (!isObject(e)) throw Error(`${t} Expected "providerOptions.exa.contents.text" to be a boolean or an object.`);
			assertAllowedKeys(e, EXA_TEXT_KEYS, `providerOptions.exa.contents.text.`, t);
			let n = {};
			return e.maxCharacters !== void 0 && (n.maxCharacters = readInteger(e.maxCharacters, `providerOptions.exa.contents.text.maxCharacters`, t, { min: 1 })), e.includeHtmlTags !== void 0 && (n.includeHtmlTags = function(e, t, n) {
				if (typeof e != `boolean`) throw Error(`${n} Expected "${t}" to be a boolean.`);
				return e;
			}(e.includeHtmlTags, `providerOptions.exa.contents.text.includeHtmlTags`, t)), e.verbosity !== void 0 && (n.verbosity = readOneOf(e.verbosity, WEB_SEARCH_EXA_TEXT_VERBOSITIES, `providerOptions.exa.contents.text.verbosity`, t)), e.includeSections !== void 0 && (n.includeSections = readSectionArray(e.includeSections, `providerOptions.exa.contents.text.includeSections`, t)), e.excludeSections !== void 0 && (n.excludeSections = readSectionArray(e.excludeSections, `providerOptions.exa.contents.text.excludeSections`, t)), n;
		}(e.text, t)), e.highlights !== void 0 && (n.highlights = function(e, t) {
			if (typeof e == `boolean`) return e;
			if (!isObject(e)) throw Error(`${t} Expected "providerOptions.exa.contents.highlights" to be a boolean or an object.`);
			assertAllowedKeys(e, EXA_HIGHLIGHTS_KEYS, `providerOptions.exa.contents.highlights.`, t);
			let n = {};
			return e.query !== void 0 && (n.query = readNonEmptyStringField(e.query, `providerOptions.exa.contents.highlights.query`, t)), e.maxCharacters !== void 0 && (n.maxCharacters = readInteger(e.maxCharacters, `providerOptions.exa.contents.highlights.maxCharacters`, t, { min: 1 })), n;
		}(e.highlights, t)), e.maxAgeHours !== void 0 && (n.maxAgeHours = readInteger(e.maxAgeHours, `providerOptions.exa.contents.maxAgeHours`, t, { min: -1 })), e.livecrawlTimeout !== void 0 && (n.livecrawlTimeout = readInteger(e.livecrawlTimeout, `providerOptions.exa.contents.livecrawlTimeout`, t, { min: 0 })), e.subpages !== void 0 && (n.subpages = readInteger(e.subpages, `providerOptions.exa.contents.subpages`, t, { min: 0 })), e.subpageTarget !== void 0) {
			if (typeof e.subpageTarget == `string`) n.subpageTarget = readNonEmptyStringField(e.subpageTarget, `providerOptions.exa.contents.subpageTarget`, t);
			else if (Array.isArray(e.subpageTarget)) n.subpageTarget = readStringArray(e.subpageTarget, `providerOptions.exa.contents.subpageTarget`, t);
			else throw Error(`${t} Expected "providerOptions.exa.contents.subpageTarget" to be a non-empty string or an array of non-empty strings.`);
		}
		return e.extras !== void 0 && (n.extras = function(e, t) {
			if (!isObject(e)) throw Error(`${t} Expected "providerOptions.exa.contents.extras" to be an object.`);
			assertAllowedKeys(e, EXA_EXTRAS_KEYS, `providerOptions.exa.contents.extras.`, t);
			let n = {};
			return e.links !== void 0 && (n.links = readInteger(e.links, `providerOptions.exa.contents.extras.links`, t, { min: 0 })), e.imageLinks !== void 0 && (n.imageLinks = readInteger(e.imageLinks, `providerOptions.exa.contents.extras.imageLinks`, t, { min: 0 })), n;
		}(e.extras, t)), n;
	}(e.contents, t)), Object.keys(n).length === 0 ? void 0 : n;
}
function validateWebSearchProviderOptions(e, t, n) {
	if (!isObject(e)) throw Error(`${n} Expected "providerOptions" to be an object.`);
	for (let t of Object.keys(e)) if (t !== `exa`) throw Error(`${n} Unknown key "providerOptions.${t}".`);
	if (e.exa === void 0) return;
	if (t.provider !== `exa` && t.fallback !== `exa`) throw Error(`${n} "providerOptions.exa" applies only when "provider" or "fallback" is "exa".`);
	let r = validateWebSearchExaOptions(e.exa, n);
	return r === void 0 ? void 0 : { exa: r };
}
function validateWebSearchSelectionWithOptions(e, t) {
	let n = validateWebSearchSelection(e, t);
	if (n.providerOptions === void 0) return n;
	let r = validateWebSearchProviderOptions(n.providerOptions, n, t);
	return {
		...n.fallback !== void 0 && { fallback: n.fallback },
		provider: n.provider,
		...r !== void 0 && { providerOptions: r }
	};
}
export { validateWebSearchExaOptions, validateWebSearchSelectionWithOptions };
