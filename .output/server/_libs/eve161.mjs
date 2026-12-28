const SCHEDULE_COLLECTION_DEFINITION_BRAND = Symbol.for(`eve:schedule-collection-definition`);
const SCHEDULE_COLLECTION_SOURCE = Symbol.for(`eve:schedule-collection-source`);
function stampScheduleCollectionSource(e, t) {
	let n = sourcesOf(e);
	n === void 0 && (n = /* @__PURE__ */ new Map(), Object.defineProperty(e, SCHEDULE_COLLECTION_SOURCE, {
		configurable: !1,
		enumerable: !1,
		value: n
	}));
	let r = n.get(t.application);
	if (r === void 0) n.set(t.application, Object.freeze({ ...t }));
	else if (r.collection !== t.collection || r.logicalPath !== t.logicalPath || r.sourceId !== t.sourceId) throw Error(`Schedule collection source identity does not match its compiled module.`);
}
function readScheduleCollectionSource(e, t) {
	let n = sourcesOf(e);
	if (n === void 0) return;
	let r = t === void 0 ? void 0 : n.get(t);
	return r === void 0 ? n.size === 1 ? n.values().next().value : void 0 : r;
}
function sourcesOf(e) {
	let t = Reflect.get(e, SCHEDULE_COLLECTION_SOURCE);
	return t instanceof Map ? t : void 0;
}
function isScheduleCollectionDefinition(e) {
	return typeof e == `object` && !!e && Reflect.get(e, SCHEDULE_COLLECTION_DEFINITION_BRAND) === !0;
}
const operations = {
	create: !0,
	get: !0,
	list: !0,
	update: !0,
	enable: !0,
	disable: !0,
	invoke: !0,
	delete: !0
};
function isScheduleCollectionTool(e, t) {
	let n = `${e}__`;
	return t.startsWith(n) && Object.hasOwn(operations, t.slice(n.length));
}
function scheduleCollectionToolPrefix(e) {
	return `schedule__${e.replaceAll(`/`, `-`)}`;
}
function scheduleCollectionToolSlot(e) {
	return scheduleCollectionToolPrefix(e.namedScope?.definition ?? e.name);
}
export { isScheduleCollectionDefinition, isScheduleCollectionTool, readScheduleCollectionSource, scheduleCollectionToolPrefix, scheduleCollectionToolSlot, stampScheduleCollectionSource };
