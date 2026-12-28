import { __exportAll } from "../_runtime.mjs";
import { _isoDate, _isoDateTime, _isoDuration, _isoTime } from "./zod.mjs";
import { ZodISODate, ZodISODateTime, ZodISODuration, ZodISOTime } from "./zod4.mjs";
var iso_exports = /* @__PURE__ */ __exportAll({
	ZodISODate: () => ZodISODate,
	ZodISODateTime: () => ZodISODateTime,
	ZodISODuration: () => ZodISODuration,
	ZodISOTime: () => ZodISOTime,
	date: () => date,
	datetime: () => datetime,
	duration: () => duration,
	time: () => time
});
function datetime(params) {
	return _isoDateTime(ZodISODateTime, params);
}
function date(params) {
	return _isoDate(ZodISODate, params);
}
function time(params) {
	return _isoTime(ZodISOTime, params);
}
function duration(params) {
	return _isoDuration(ZodISODuration, params);
}
export { datetime, iso_exports };
