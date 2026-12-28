import { __exportAll } from "../_runtime.mjs";
import { _coercedBigint, _coercedBoolean, _coercedDate, _coercedNumber, _coercedString } from "./zod.mjs";
import { ZodBigInt, ZodBoolean, ZodDate, ZodNumber, ZodString } from "./zod4.mjs";
var coerce_exports = /* @__PURE__ */ __exportAll({
	bigint: () => bigint,
	boolean: () => boolean,
	date: () => date,
	number: () => number,
	string: () => string
});
function string(params) {
	return _coercedString(ZodString, params);
}
function number(params) {
	return _coercedNumber(ZodNumber, params);
}
function boolean(params) {
	return _coercedBoolean(ZodBoolean, params);
}
function bigint(params) {
	return _coercedBigint(ZodBigInt, params);
}
function date(params) {
	return _coercedDate(ZodDate, params);
}
export { coerce_exports, date, number };
