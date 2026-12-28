import { c } from "./eve147.mjs";
var t = /* @__PURE__ */ c(((e, t) => {
	var n = 36e5, r = n * 24, i = r * 7, a = r * 365.25;
	t.exports = function(e, t) {
		t ||= {};
		var s = typeof e;
		if (s === `string` && e.length > 0) return function(e) {
			if (!((e = String(e)).length > 100)) {
				var t = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(e);
				if (t) {
					var o = parseFloat(t[1]);
					switch ((t[2] || `ms`).toLowerCase()) {
						case `years`:
						case `year`:
						case `yrs`:
						case `yr`:
						case `y`: return o * a;
						case `weeks`:
						case `week`:
						case `w`: return o * i;
						case `days`:
						case `day`:
						case `d`: return o * r;
						case `hours`:
						case `hour`:
						case `hrs`:
						case `hr`:
						case `h`: return o * n;
						case `minutes`:
						case `minute`:
						case `mins`:
						case `min`:
						case `m`: return o * 6e4;
						case `seconds`:
						case `second`:
						case `secs`:
						case `sec`:
						case `s`: return o * 1e3;
						case `milliseconds`:
						case `millisecond`:
						case `msecs`:
						case `msec`:
						case `ms`: return o;
					}
				}
			}
		}(e);
		if (s === `number` && isFinite(e)) return t.long ? function(e) {
			var t = Math.abs(e);
			return t >= r ? o(e, t, r, `day`) : t >= n ? o(e, t, n, `hour`) : t >= 6e4 ? o(e, t, 6e4, `minute`) : t >= 1e3 ? o(e, t, 1e3, `second`) : e + ` ms`;
		}(e) : function(e) {
			var t = Math.abs(e);
			return t >= r ? Math.round(e / r) + `d` : t >= n ? Math.round(e / n) + `h` : t >= 6e4 ? Math.round(e / 6e4) + `m` : t >= 1e3 ? Math.round(e / 1e3) + `s` : e + `ms`;
		}(e);
		throw Error(`val is not a non-empty string or a valid number. val=` + JSON.stringify(e));
	};
	function o(e, t, n, r) {
		var i = t >= n * 1.5;
		return Math.round(e / n) + ` ` + r + (i ? `s` : ``);
	}
}));
export { t };
