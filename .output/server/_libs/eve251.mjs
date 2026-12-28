import { c as c$2 } from "./eve147.mjs";
import { createRequire } from "node:module";
import { l as l$2 } from "./eve148.mjs";
function n() {
	let e = createRequire(import.meta.url);
	return n = () => e, e;
}
var r = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = a, a.sync = function(e, t) {
		return i(r.statSync(e), e, t);
	};
	var r = (/* @__PURE__ */ n())(`fs`);
	function i(e, t, n) {
		return !e.isSymbolicLink() && !e.isFile() ? !1 : function(e, t) {
			var n = t.pathExt === void 0 ? process.env.PATHEXT : t.pathExt;
			if (!n || (n = n.split(`;`)).indexOf(``) !== -1) return !0;
			for (var r = 0; r < n.length; r++) {
				var i = n[r].toLowerCase();
				if (i && e.substr(-i.length).toLowerCase() === i) return !0;
			}
			return !1;
		}(t, n);
	}
	function a(e, t, n) {
		r.stat(e, function(r, a) {
			n(r, !r && i(a, e, t));
		});
	}
})), i$1 = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = i, i.sync = function(e, t) {
		return a(r.statSync(e), t);
	};
	var r = (/* @__PURE__ */ n())(`fs`);
	function i(e, t, n) {
		r.stat(e, function(e, r) {
			n(e, !e && a(r, t));
		});
	}
	function a(e, t) {
		return e.isFile() && function(e, t) {
			var n = e.mode, r = e.uid, i = e.gid, a = t.uid === void 0 ? process.getuid && process.getuid() : t.uid, o = t.gid === void 0 ? process.getgid && process.getgid() : t.gid;
			return n & 1 || n & 8 && i === o || n & 64 && r === a || n & 72 && a === 0;
		}(e, t);
	}
})), a$1 = /* @__PURE__ */ c$2(((e, t) => {
	(/* @__PURE__ */ n())(`fs`);
	var a = process.platform === `win32` || global.TESTING_WINDOWS ? r() : i$1();
	t.exports = o, o.sync = function(e, t) {
		try {
			return a.sync(e, t || {});
		} catch (e) {
			if (t && t.ignoreErrors || e.code === `EACCES`) return !1;
			throw e;
		}
	};
	function o(e, t, n) {
		if (typeof t == `function` && (n = t, t = {}), !n) {
			if (typeof Promise != `function`) throw TypeError(`callback not provided`);
			return new Promise(function(n, r) {
				o(e, t || {}, function(e, t) {
					e ? r(e) : n(t);
				});
			});
		}
		a(e, t || {}, function(e, r) {
			e && (e.code === `EACCES` || t && t.ignoreErrors) && (e = null, r = !1), n(e, r);
		});
	}
})), o$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = process.platform === `win32` || process.env.OSTYPE === `cygwin` || process.env.OSTYPE === `msys`, i = (/* @__PURE__ */ n())(`path`), o = r ? `;` : `:`, s = a$1(), c = (e) => Object.assign(/* @__PURE__ */ Error(`not found: ${e}`), { code: `ENOENT` }), l = (e, t) => {
		let n = t.colon || o, i = e.match(/\//) || r && e.match(/\\/) ? [``] : [...r ? [process.cwd()] : [], ...(t.path || process.env.PATH || 
		/* istanbul ignore next: very unusual */ ``).split(n)], a = r ? t.pathExt || process.env.PATHEXT || `.EXE;.CMD;.BAT;.COM` : ``, s = r ? a.split(n) : [``];
		return r && e.indexOf(`.`) !== -1 && s[0] !== `` && s.unshift(``), {
			pathEnv: i,
			pathExt: s,
			pathExtExe: a
		};
	}, u = (e, t, n) => {
		typeof t == `function` && (n = t, t = {}), t ||= {};
		let { pathEnv: r, pathExt: a, pathExtExe: o } = l(e, t), u = [], d = (n) => new Promise((a, o) => {
			if (n === r.length) return t.all && u.length ? a(u) : o(c(e));
			let s = r[n], l = /^".*"$/.test(s) ? s.slice(1, -1) : s, d = i.join(l, e), p = !l && /^\.[\\\/]/.test(e) ? e.slice(0, 2) + d : d;
			a(f(p, n, 0));
		}), f = (e, n, r) => new Promise((i, c) => {
			if (r === a.length) return i(d(n + 1));
			let l = a[r];
			s(e + l, { pathExt: o }, (a, o) => {
				if (!a && o) {
					if (t.all) u.push(e + l);
					else return i(e + l);
				}
				return i(f(e, n, r + 1));
			});
		});
		return n ? d(0).then((e) => n(null, e), n) : d(0);
	};
	t.exports = u, u.sync = (e, t) => {
		t ||= {};
		let { pathEnv: n, pathExt: r, pathExtExe: a } = l(e, t), o = [];
		for (let c = 0; c < n.length; c++) {
			let l = n[c], u = /^".*"$/.test(l) ? l.slice(1, -1) : l, d = i.join(u, e), f = !u && /^\.[\\\/]/.test(e) ? e.slice(0, 2) + d : d;
			for (let e = 0; e < r.length; e++) {
				let n = f + r[e];
				try {
					if (s.sync(n, { pathExt: a })) {
						if (t.all) o.push(n);
						else return n;
					}
				} catch {}
			}
		}
		if (t.all && o.length) return o;
		if (t.nothrow) return null;
		throw c(e);
	};
})), s$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = (e = {}) => {
		let t = e.env || process.env;
		return (e.platform || process.platform) === `win32` ? Object.keys(t).reverse().find((e) => e.toUpperCase() === `PATH`) || `Path` : `PATH`;
	};
	t.exports = n, t.exports.default = n;
})), c$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`path`), i = o$1(), a = s$1();
	function c(e) {
		let t = Object.keys(e).find((e) => e.toUpperCase() === `PATHEXT`);
		return t ? e[t] : void 0;
	}
	function l(e, t) {
		let n = e.options.env || process.env, o = process.cwd(), s = e.options.cwd != null, l = s && process.chdir !== void 0 && !process.chdir.disabled, u;
		if (l) try {
			process.chdir(e.options.cwd);
		} catch {}
		try {
			u = i.sync(e.command, {
				path: n[a({ env: n })],
				pathExt: t ? r.delimiter : c(n)
			});
		} catch {} finally {
			l && process.chdir(o);
		}
		return u &&= r.resolve(s ? e.options.cwd : ``, u);
	}
	t.exports = function(e) {
		return l(e) || l(e, !0);
	};
})), l$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = /([()\][!^"`<>&|;, *?])/g, r = /[\r\n]/;
	function i(e) {
		if (r.test(e)) throw TypeError(`The command and its arguments cannot contain line breaks when executed through cmd.exe`);
	}
	function a(e) {
		return e.replace(/%/g, `%%cd:~,%`);
	}
	function o(e, t) {
		let n = `"`, r = 0;
		for (let i of e) i === `\\` ? r += 1 : (n += i === `"` ? `\\`.repeat(r * 2) + t : `\\`.repeat(r) + i, r = 0);
		return `${n}${`\\`.repeat(r * 2)}"`;
	}
	t.exports.command = function(e) {
		return i(e), `"${a(e)}"`;
	}, t.exports.argument = function(e) {
		return e = `${e}`, i(e), e = o(e, `\\"`), e = a(e.replace(n, `^$1`));
	}, t.exports.batchCommand = function(e) {
		return i(e), `"${a(e)}"`;
	}, t.exports.batchArgument = function(e) {
		return e = `${e}`, i(e), a(o(e, `""`));
	};
})), u$1 = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = /^#!(.*)/;
})), d$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = u$1();
	t.exports = (e = ``) => {
		let t = e.match(n);
		if (!t) return null;
		let [r, i] = t[0].replace(/#! ?/, ``).split(` `), a = r.split(`/`).pop();
		return a === `env` ? i : i ? `${a} ${i}` : a;
	};
})), f$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`fs`), i = d$1();
	t.exports = function(e) {
		let t = Buffer.alloc(150), n;
		try {
			n = r.openSync(e, `r`), r.readSync(n, t, 0, 150, 0);
		} catch {} finally {
			if (n !== void 0) try {
				r.closeSync(n);
			} catch {}
		}
		return i(t.toString());
	};
})), p$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`path`), i = c$1(), a = l$1(), o = f$1(), s = process.platform === `win32`, u = /\.(?:com|exe)$/i, d = /\.(?:bat|cmd)$/i, p = /[.\s]+$/;
	t.exports = function(e, t, n) {
		t && !Array.isArray(t) && (n = t, t = null), t = t ? t.slice(0) : [], n = Object.assign({}, n);
		let c = {
			command: e,
			args: t,
			options: n,
			file: void 0,
			original: {
				command: e,
				args: t
			}
		};
		return n.shell ? c : function(e) {
			if (!s) return e;
			e.command = e.command.replace(/"/g, ``);
			let t = function(e) {
				e.file = i(e);
				let t = e.file && o(e.file);
				return t ? (e.args.unshift(e.file), e.command = t, i(e)) : e.file;
			}(e), n = !u.test(t);
			return (e.options.forceShell || n) && (e.command = r.normalize(e.command), function(e, t) {
				if (t) return d.test(t.replace(p, ``));
				let n = e.command.replace(p, ``), r = n === e.command ? null : i(Object.assign({}, e, { command: n }));
				return d.test(r || n);
			}(e, t) ? (e.command = a.batchCommand(t ? r.normalize(t) : e.command), e.args = e.args.map((e) => a.batchArgument(e))) : (e.command = a.command(e.command), e.args = e.args.map((e) => a.argument(e))), e.args = [
				`/d`,
				`/e:on`,
				`/v:off`,
				`/s`,
				`/c`,
				`"${[e.command].concat(e.args).join(` `)}"`
			], e.command = process.env.comspec || `cmd.exe`, e.options.windowsVerbatimArguments = !0), e;
		}(c);
	};
})), m$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = process.platform === `win32`;
	function r(e, t) {
		return Object.assign(/* @__PURE__ */ Error(`${t} ${e.command} ENOENT`), {
			code: `ENOENT`,
			errno: `ENOENT`,
			syscall: `${t} ${e.command}`,
			path: e.command,
			spawnargs: e.args
		});
	}
	function i(e, t) {
		return n && e === 1 && !t.file ? r(t.original, `spawn`) : null;
	}
	t.exports = {
		hookChildProcess: function(e, t) {
			if (!n) return;
			let r = e.emit;
			e.emit = function(n, a) {
				if (n === `exit`) {
					let n = i(a, t);
					if (n) return r.call(e, `error`, n);
				}
				return r.apply(e, arguments);
			};
		},
		verifyENOENT: i,
		verifyENOENTSync: function(e, t) {
			return n && e === 1 && !t.file ? r(t.original, `spawnSync`) : null;
		},
		notFoundError: r
	};
})), h$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`child_process`), i = p$1(), a = m$1();
	function o(e, t, n) {
		let o = i(e, t, n), s = r.spawn(o.command, o.args, o.options);
		return a.hookChildProcess(s, o), s;
	}
	t.exports = o, t.exports.spawn = o, t.exports.sync = function(e, t, n) {
		let o = i(e, t, n), s = r.spawnSync(o.command, o.args, o.options);
		return s.error = s.error || a.verifyENOENTSync(s.status, o), s;
	}, t.exports._parse = i, t.exports._enoent = a;
})), g$1 = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = (e) => {
		let t = typeof e == `string` ? `
` : 10, n = typeof e == `string` ? `\r` : 13;
		return e[e.length - 1] === t && (e = e.slice(0, e.length - 1)), e[e.length - 1] === n && (e = e.slice(0, e.length - 1)), e;
	};
})), _$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`path`), i = s$1(), a = (e) => {
		e = {
			cwd: process.cwd(),
			path: process.env[i()],
			execPath: process.execPath,
			...e
		};
		let t, n = r.resolve(e.cwd), a = [];
		for (; t !== n;) a.push(r.join(n, `node_modules/.bin`)), t = n, n = r.resolve(n, `..`);
		let o = r.resolve(e.cwd, e.execPath, `..`);
		return a.push(o), a.concat(e.path).join(r.delimiter);
	};
	t.exports = a, t.exports.default = a, t.exports.env = (e) => {
		e = {
			env: process.env,
			...e
		};
		let n = { ...e.env }, r = i({ env: n });
		return e.path = n[r], n[r] = t.exports(e), n;
	};
})), v$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = (e, t) => {
		for (let n of Reflect.ownKeys(t)) Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(t, n));
		return e;
	};
	t.exports = n, t.exports.default = n;
})), y$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = v$1(), r = /* @__PURE__ */ new WeakMap(), i = (e, t = {}) => {
		if (typeof e != `function`) throw TypeError(`Expected a function`);
		let i, a = 0, o = e.displayName || e.name || `<anonymous>`, s = function(...n) {
			if (r.set(s, ++a), a === 1) i = e.apply(this, n), e = null;
			else if (t.throw === !0) throw Error(`Function \`${o}\` can only be called once`);
			return i;
		};
		return n(s, e), r.set(s, a), s;
	};
	t.exports = i, t.exports.default = i, t.exports.callCount = (e) => {
		if (!r.has(e)) throw Error(`The given function \`${e.name}\` is not wrapped by the \`onetime\` package`);
		return r.get(e);
	};
})), b$1 = /* @__PURE__ */ c$2(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.SIGNALS = void 0, e.SIGNALS = [
		{
			name: `SIGHUP`,
			number: 1,
			action: `terminate`,
			description: `Terminal closed`,
			standard: `posix`
		},
		{
			name: `SIGINT`,
			number: 2,
			action: `terminate`,
			description: `User interruption with CTRL-C`,
			standard: `ansi`
		},
		{
			name: `SIGQUIT`,
			number: 3,
			action: `core`,
			description: `User interruption with CTRL-\\`,
			standard: `posix`
		},
		{
			name: `SIGILL`,
			number: 4,
			action: `core`,
			description: `Invalid machine instruction`,
			standard: `ansi`
		},
		{
			name: `SIGTRAP`,
			number: 5,
			action: `core`,
			description: `Debugger breakpoint`,
			standard: `posix`
		},
		{
			name: `SIGABRT`,
			number: 6,
			action: `core`,
			description: `Aborted`,
			standard: `ansi`
		},
		{
			name: `SIGIOT`,
			number: 6,
			action: `core`,
			description: `Aborted`,
			standard: `bsd`
		},
		{
			name: `SIGBUS`,
			number: 7,
			action: `core`,
			description: `Bus error due to misaligned, non-existing address or paging error`,
			standard: `bsd`
		},
		{
			name: `SIGEMT`,
			number: 7,
			action: `terminate`,
			description: `Command should be emulated but is not implemented`,
			standard: `other`
		},
		{
			name: `SIGFPE`,
			number: 8,
			action: `core`,
			description: `Floating point arithmetic error`,
			standard: `ansi`
		},
		{
			name: `SIGKILL`,
			number: 9,
			action: `terminate`,
			description: `Forced termination`,
			standard: `posix`,
			forced: !0
		},
		{
			name: `SIGUSR1`,
			number: 10,
			action: `terminate`,
			description: `Application-specific signal`,
			standard: `posix`
		},
		{
			name: `SIGSEGV`,
			number: 11,
			action: `core`,
			description: `Segmentation fault`,
			standard: `ansi`
		},
		{
			name: `SIGUSR2`,
			number: 12,
			action: `terminate`,
			description: `Application-specific signal`,
			standard: `posix`
		},
		{
			name: `SIGPIPE`,
			number: 13,
			action: `terminate`,
			description: `Broken pipe or socket`,
			standard: `posix`
		},
		{
			name: `SIGALRM`,
			number: 14,
			action: `terminate`,
			description: `Timeout or timer`,
			standard: `posix`
		},
		{
			name: `SIGTERM`,
			number: 15,
			action: `terminate`,
			description: `Termination`,
			standard: `ansi`
		},
		{
			name: `SIGSTKFLT`,
			number: 16,
			action: `terminate`,
			description: `Stack is empty or overflowed`,
			standard: `other`
		},
		{
			name: `SIGCHLD`,
			number: 17,
			action: `ignore`,
			description: `Child process terminated, paused or unpaused`,
			standard: `posix`
		},
		{
			name: `SIGCLD`,
			number: 17,
			action: `ignore`,
			description: `Child process terminated, paused or unpaused`,
			standard: `other`
		},
		{
			name: `SIGCONT`,
			number: 18,
			action: `unpause`,
			description: `Unpaused`,
			standard: `posix`,
			forced: !0
		},
		{
			name: `SIGSTOP`,
			number: 19,
			action: `pause`,
			description: `Paused`,
			standard: `posix`,
			forced: !0
		},
		{
			name: `SIGTSTP`,
			number: 20,
			action: `pause`,
			description: `Paused using CTRL-Z or "suspend"`,
			standard: `posix`
		},
		{
			name: `SIGTTIN`,
			number: 21,
			action: `pause`,
			description: `Background process cannot read terminal input`,
			standard: `posix`
		},
		{
			name: `SIGBREAK`,
			number: 21,
			action: `terminate`,
			description: `User interruption with CTRL-BREAK`,
			standard: `other`
		},
		{
			name: `SIGTTOU`,
			number: 22,
			action: `pause`,
			description: `Background process cannot write to terminal output`,
			standard: `posix`
		},
		{
			name: `SIGURG`,
			number: 23,
			action: `ignore`,
			description: `Socket received out-of-band data`,
			standard: `bsd`
		},
		{
			name: `SIGXCPU`,
			number: 24,
			action: `core`,
			description: `Process timed out`,
			standard: `bsd`
		},
		{
			name: `SIGXFSZ`,
			number: 25,
			action: `core`,
			description: `File too big`,
			standard: `bsd`
		},
		{
			name: `SIGVTALRM`,
			number: 26,
			action: `terminate`,
			description: `Timeout or timer`,
			standard: `bsd`
		},
		{
			name: `SIGPROF`,
			number: 27,
			action: `terminate`,
			description: `Timeout or timer`,
			standard: `bsd`
		},
		{
			name: `SIGWINCH`,
			number: 28,
			action: `ignore`,
			description: `Terminal window size changed`,
			standard: `bsd`
		},
		{
			name: `SIGIO`,
			number: 29,
			action: `terminate`,
			description: `I/O is available`,
			standard: `other`
		},
		{
			name: `SIGPOLL`,
			number: 29,
			action: `terminate`,
			description: `Watched event`,
			standard: `other`
		},
		{
			name: `SIGINFO`,
			number: 29,
			action: `ignore`,
			description: `Request for process information`,
			standard: `other`
		},
		{
			name: `SIGPWR`,
			number: 30,
			action: `terminate`,
			description: `Device running out of power`,
			standard: `systemv`
		},
		{
			name: `SIGSYS`,
			number: 31,
			action: `core`,
			description: `Invalid system call`,
			standard: `other`
		},
		{
			name: `SIGUNUSED`,
			number: 31,
			action: `terminate`,
			description: `Invalid system call`,
			standard: `other`
		}
	];
})), x$1 = /* @__PURE__ */ c$2(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.SIGRTMAX = e.getRealtimeSignals = void 0, e.getRealtimeSignals = function() {
		let e = r - n + 1;
		return Array.from({ length: e }, t);
	};
	let t = function(e, t) {
		return {
			name: `SIGRT${t + 1}`,
			number: n + t,
			action: `terminate`,
			description: `Application-specific signal (realtime)`,
			standard: `posix`
		};
	}, n = 34, r = 64;
	e.SIGRTMAX = 64;
})), S = /* @__PURE__ */ c$2(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getSignals = void 0;
	var t = (/* @__PURE__ */ n())(`os`), r = b$1(), i = x$1();
	e.getSignals = function() {
		let e = (0, i.getRealtimeSignals)();
		return [...r.SIGNALS, ...e].map(a);
	};
	let a = function({ name: e, number: n, description: r, action: i, forced: a = !1, standard: o }) {
		let { signals: { [e]: s } } = t.constants, c = s !== void 0;
		return {
			name: e,
			number: c ? s : n,
			description: r,
			supported: c,
			action: i,
			forced: a,
			standard: o
		};
	};
})), C = /* @__PURE__ */ c$2(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.signalsByNumber = e.signalsByName = void 0;
	var t = (/* @__PURE__ */ n())(`os`), r = S(), i = x$1();
	let a = function() {
		return (0, r.getSignals)().reduce(o, {});
	}, o = function(e, { name: t, number: n, description: r, supported: i, action: a, forced: o, standard: s }) {
		return {
			...e,
			[t]: {
				name: t,
				number: n,
				description: r,
				supported: i,
				action: a,
				forced: o,
				standard: s
			}
		};
	};
	e.signalsByName = a();
	let s = function() {
		let e = (0, r.getSignals)(), t = i.SIGRTMAX + 1, n = Array.from({ length: t }, (t, n) => c(n, e));
		return Object.assign({}, ...n);
	}, c = function(e, t) {
		let n = l(e, t);
		if (n === void 0) return {};
		let { name: r, description: i, supported: a, action: o, forced: s, standard: c } = n;
		return { [e]: {
			name: r,
			number: e,
			description: i,
			supported: a,
			action: o,
			forced: s,
			standard: c
		} };
	}, l = function(e, n) {
		let r = n.find(({ name: n }) => t.constants.signals[n] === e);
		return r === void 0 ? n.find((t) => t.number === e) : r;
	};
	e.signalsByNumber = s();
})), w = /* @__PURE__ */ c$2(((e, t) => {
	let { signalsByName: n } = C(), r = ({ timedOut: e, timeout: t, errorCode: n, signal: r, signalDescription: i, exitCode: a, isCanceled: o }) => e ? `timed out after ${t} milliseconds` : o ? `was canceled` : n === void 0 ? r === void 0 ? a === void 0 ? `failed` : `failed with exit code ${a}` : `was killed with ${r} (${i})` : `failed with ${n}`;
	t.exports = ({ stdout: e, stderr: t, all: i, error: a, signal: o, exitCode: s, command: c, escapedCommand: l, timedOut: u, isCanceled: d, killed: f, parsed: { options: { timeout: p } } }) => {
		s = s === null ? void 0 : s, o = o === null ? void 0 : o;
		let m = o === void 0 ? void 0 : n[o].description, h = a && a.code, g = `Command ${r({
			timedOut: u,
			timeout: p,
			errorCode: h,
			signal: o,
			signalDescription: m,
			exitCode: s,
			isCanceled: d
		})}: ${c}`, _ = Object.prototype.toString.call(a) === `[object Error]`, v = _ ? `${g}
${a.message}` : g, y = [
			v,
			t,
			e
		].filter(Boolean).join(`
`);
		return _ ? (a.originalMessage = a.message, a.message = y) : a = Error(y), a.shortMessage = v, a.command = c, a.escapedCommand = l, a.exitCode = s, a.signal = o, a.signalDescription = m, a.stdout = e, a.stderr = t, i !== void 0 && (a.all = i), `bufferedData` in a && delete a.bufferedData, a.failed = !0, a.timedOut = !!u, a.isCanceled = d, a.killed = f && !u, a;
	};
})), T = /* @__PURE__ */ c$2(((e, t) => {
	let n = [
		`stdin`,
		`stdout`,
		`stderr`
	], r = (e) => {
		if (!e) return;
		let { stdio: t } = e;
		if (t === void 0) return n.map((t) => e[t]);
		if (((e) => n.some((t) => e[t] !== void 0))(e)) throw Error(`It's not possible to provide \`stdio\` in combination with one of ${n.map((e) => `\`${e}\``).join(`, `)}`);
		if (typeof t == `string`) return t;
		if (!Array.isArray(t)) throw TypeError(`Expected \`stdio\` to be of type \`string\` or \`Array\`, got \`${typeof t}\``);
		let r = Math.max(t.length, n.length);
		return Array.from({ length: r }, (e, n) => t[n]);
	};
	t.exports = r, t.exports.node = (e) => {
		let t = r(e);
		return t === `ipc` ? `ipc` : t === void 0 || typeof t == `string` ? [
			t,
			t,
			t,
			`ipc`
		] : t.includes(`ipc`) ? t : [...t, `ipc`];
	};
})), E = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = [
		`SIGABRT`,
		`SIGALRM`,
		`SIGHUP`,
		`SIGINT`,
		`SIGTERM`
	], process.platform !== `win32` && t.exports.push(`SIGVTALRM`, `SIGXCPU`, `SIGXFSZ`, `SIGUSR2`, `SIGTRAP`, `SIGSYS`, `SIGQUIT`, `SIGIOT`), process.platform === `linux` && t.exports.push(`SIGIO`, `SIGPOLL`, `SIGPWR`, `SIGSTKFLT`, `SIGUNUSED`);
})), D = /* @__PURE__ */ c$2(((e, t) => {
	var r = global.process;
	let i = function(e) {
		return e && typeof e == `object` && typeof e.removeListener == `function` && typeof e.emit == `function` && typeof e.reallyExit == `function` && typeof e.listeners == `function` && typeof e.kill == `function` && typeof e.pid == `number` && typeof e.on == `function`;
	};
	/* istanbul ignore if */
	if (!i(r)) t.exports = function() {
		return function() {};
	};
	else {
		var a = (/* @__PURE__ */ n())(`assert`), o = E(), s = /^win/i.test(r.platform), c = (/* @__PURE__ */ n())(`events`);
		/* istanbul ignore if */
		typeof c != `function` && (c = c.EventEmitter);
		var l;
		r.__signal_exit_emitter__ ? l = r.__signal_exit_emitter__ : (l = r.__signal_exit_emitter__ = new c(), l.count = 0, l.emitted = {}), l.infinite || (l.setMaxListeners(1 / 0), l.infinite = !0), t.exports = function(e, t) {
			/* istanbul ignore if */
			if (!i(global.process)) return function() {};
			a.equal(typeof e, `function`, `a callback must be provided for exit handler`), p === !1 && m();
			var n = `exit`;
			return t && t.alwaysLast && (n = `afterexit`), l.on(n, e), function() {
				l.removeListener(n, e), l.listeners(`exit`).length === 0 && l.listeners(`afterexit`).length === 0 && u();
			};
		};
		var u = function() {
			p && i(global.process) && (p = !1, o.forEach(function(e) {
				try {
					r.removeListener(e, f[e]);
				} catch {}
			}), r.emit = _, r.reallyExit = h, --l.count);
		};
		t.exports.unload = u;
		var d = function(e, t, n) {
			/* istanbul ignore if */
			l.emitted[e] || (l.emitted[e] = !0, l.emit(e, t, n));
		}, f = {};
		o.forEach(function(e) {
			f[e] = function() {
				/* istanbul ignore if */
				i(global.process) && r.listeners(e).length === l.count && (u(), d(`exit`, null, e), d(`afterexit`, null, e), s && e === `SIGHUP` && (e = `SIGINT`), r.kill(r.pid, e));
			};
		}), t.exports.signals = function() {
			return o;
		};
		var p = !1, m = function() {
			!p && i(global.process) && (p = !0, l.count += 1, o = o.filter(function(e) {
				try {
					return r.on(e, f[e]), !0;
				} catch {
					return !1;
				}
			}), r.emit = v, r.reallyExit = g);
		};
		t.exports.load = m;
		var h = r.reallyExit, g = function(e) {
			/* istanbul ignore if */
			i(global.process) && (r.exitCode = e || /* istanbul ignore next */ 0, d(`exit`, r.exitCode, null), d(`afterexit`, r.exitCode, null), h.call(r, r.exitCode));
		}, _ = r.emit, v = function(e, t) {
			if (e === `exit` && i(global.process)) {
				/* istanbul ignore else */
				t !== void 0 && (r.exitCode = t);
				var n = _.apply(this, arguments);
				/* istanbul ignore next */
				return d(`exit`, r.exitCode, null), d(`afterexit`, r.exitCode, null), n;
			}
			return _.apply(this, arguments);
		};
	}
})), O = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`os`), i = D(), a = (e, t = `SIGTERM`, n = {}) => {
		let r = e(t);
		return o(e, t, n, r), r;
	}, o = (e, t, n, r) => {
		if (!s(t, n, r)) return;
		let i = l(n), a = setTimeout(() => {
			e(`SIGKILL`);
		}, i);
		// istanbul ignore else
		a.unref && a.unref();
	}, s = (e, { forceKillAfterTimeout: t }, n) => c(e) && t !== !1 && n, c = (e) => e === r.constants.signals.SIGTERM || typeof e == `string` && e.toUpperCase() === `SIGTERM`, l = ({ forceKillAfterTimeout: e = !0 }) => {
		if (e === !0) return 5e3;
		if (!Number.isFinite(e) || e < 0) throw TypeError(`Expected the \`forceKillAfterTimeout\` option to be a non-negative integer, got \`${e}\` (${typeof e})`);
		return e;
	}, u = (e, t) => {
		e.kill() && (t.isCanceled = !0);
	}, d = (e, t, n) => {
		e.kill(t), n(Object.assign(/* @__PURE__ */ Error(`Timed out`), {
			timedOut: !0,
			signal: t
		}));
	};
	t.exports = {
		spawnedKill: a,
		spawnedCancel: u,
		setupTimeout: (e, { timeout: t, killSignal: n = `SIGTERM` }, r) => {
			if (t === 0 || t === void 0) return r;
			let i, a = new Promise((r, a) => {
				i = setTimeout(() => {
					d(e, n, a);
				}, t);
			}), o = r.finally(() => {
				clearTimeout(i);
			});
			return Promise.race([a, o]);
		},
		validateTimeout: ({ timeout: e }) => {
			if (e !== void 0 && (!Number.isFinite(e) || e < 0)) throw TypeError(`Expected the \`timeout\` option to be a non-negative integer, got \`${e}\` (${typeof e})`);
		},
		setExitHandler: async (e, { cleanup: t, detached: n }, r) => {
			if (!t || n) return r;
			let a = i(() => {
				e.kill();
			});
			return r.finally(() => {
				a();
			});
		}
	};
})), k = /* @__PURE__ */ c$2(((e, t) => {
	let n = (e) => typeof e == `object` && !!e && typeof e.pipe == `function`;
	n.writable = (e) => n(e) && e.writable !== !1 && typeof e._write == `function` && typeof e._writableState == `object`, n.readable = (e) => n(e) && e.readable !== !1 && typeof e._read == `function` && typeof e._readableState == `object`, n.duplex = (e) => n.writable(e) && n.readable(e), n.transform = (e) => n.duplex(e) && typeof e._transform == `function`, t.exports = n;
})), A = /* @__PURE__ */ c$2(((e, t) => {
	let { PassThrough: r } = (/* @__PURE__ */ n())(`stream`);
	t.exports = (e) => {
		e = { ...e };
		let { array: t } = e, { encoding: n } = e, i = n === `buffer`, a = !1;
		t ? a = !(n || i) : n ||= `utf8`, i && (n = null);
		let o = new r({ objectMode: a });
		n && o.setEncoding(n);
		let s = 0, c = [];
		return o.on(`data`, (e) => {
			c.push(e), a ? s = c.length : s += e.length;
		}), o.getBufferedValue = () => t ? c : i ? Buffer.concat(c, s) : c.join(``), o.getBufferedLength = () => s, o;
	};
})), j = /* @__PURE__ */ c$2(((e, t) => {
	let { constants: r } = (/* @__PURE__ */ n())(`buffer`), i = (/* @__PURE__ */ n())(`stream`), { promisify: a } = (/* @__PURE__ */ n())(`util`), o = A(), s = a(i.pipeline);
	var c = class extends Error {
		constructor() {
			super(`maxBuffer exceeded`), this.name = `MaxBufferError`;
		}
	};
	async function l(e, t) {
		if (!e) throw Error(`Expected a stream`);
		t = {
			maxBuffer: 1 / 0,
			...t
		};
		let { maxBuffer: n } = t, i = o(t);
		return await new Promise((t, a) => {
			let o = (e) => {
				e && i.getBufferedLength() <= r.MAX_LENGTH && (e.bufferedData = i.getBufferedValue()), a(e);
			};
			(async () => {
				try {
					await s(e, i), t();
				} catch (e) {
					o(e);
				}
			})(), i.on(`data`, () => {
				i.getBufferedLength() > n && o(new c());
			});
		}), i.getBufferedValue();
	}
	t.exports = l, t.exports.buffer = (e, t) => l(e, {
		...t,
		encoding: `buffer`
	}), t.exports.array = (e, t) => l(e, {
		...t,
		array: !0
	}), t.exports.MaxBufferError = c;
})), M = /* @__PURE__ */ c$2(((e, t) => {
	let { PassThrough: r } = (/* @__PURE__ */ n())(`stream`);
	t.exports = function() {
		var e = [], t = new r({ objectMode: !0 });
		return t.setMaxListeners(0), t.add = n, t.isEmpty = function() {
			return e.length == 0;
		}, t.on(`unpipe`, i), Array.prototype.slice.call(arguments).forEach(n), t;
		function n(r) {
			return Array.isArray(r) ? r.forEach(n) : (e.push(r), r.once(`end`, i.bind(null, r)), r.once(`error`, t.emit.bind(t, `error`)), r.pipe(t, { end: !1 })), this;
		}
		function i(n) {
			!(e = e.filter(function(e) {
				return e !== n;
			})).length && t.readable && t.end();
		}
	};
})), N = /* @__PURE__ */ c$2(((e, t) => {
	let n = k(), r = j(), i = M(), a = (e, t) => {
		t !== void 0 && e.stdin !== void 0 && (n(t) ? t.pipe(e.stdin) : e.stdin.end(t));
	}, o = (e, { all: t }) => {
		if (!t || !e.stdout && !e.stderr) return;
		let n = i();
		return e.stdout && n.add(e.stdout), e.stderr && n.add(e.stderr), n;
	}, s = async (e, t) => {
		if (e) {
			e.destroy();
			try {
				return await t;
			} catch (e) {
				return e.bufferedData;
			}
		}
	}, c = (e, { encoding: t, buffer: n, maxBuffer: i }) => {
		if (e && n) return t ? r(e, {
			encoding: t,
			maxBuffer: i
		}) : r.buffer(e, { maxBuffer: i });
	};
	t.exports = {
		handleInput: a,
		makeAllStream: o,
		getSpawnedResult: async ({ stdout: e, stderr: t, all: n }, { encoding: r, buffer: i, maxBuffer: a }, o) => {
			let l = c(e, {
				encoding: r,
				buffer: i,
				maxBuffer: a
			}), u = c(t, {
				encoding: r,
				buffer: i,
				maxBuffer: a
			}), d = c(n, {
				encoding: r,
				buffer: i,
				maxBuffer: a * 2
			});
			try {
				return await Promise.all([
					o,
					l,
					u,
					d
				]);
			} catch (r) {
				return Promise.all([
					{
						error: r,
						signal: r.signal,
						timedOut: r.timedOut
					},
					s(e, l),
					s(t, u),
					s(n, d)
				]);
			}
		},
		validateInputSync: ({ input: e }) => {
			if (n(e)) throw TypeError("The `input` option cannot be a stream in sync mode");
		}
	};
})), P = /* @__PURE__ */ c$2(((e, t) => {
	let n = (async () => {})().constructor.prototype, r = [
		`then`,
		`catch`,
		`finally`
	].map((e) => [e, Reflect.getOwnPropertyDescriptor(n, e)]);
	t.exports = {
		mergePromise: (e, t) => {
			for (let [n, i] of r) {
				let r = typeof t == `function` ? (...e) => Reflect.apply(i.value, t(), e) : i.value.bind(t);
				Reflect.defineProperty(e, n, {
					...i,
					value: r
				});
			}
			return e;
		},
		getSpawnedPromise: (e) => new Promise((t, n) => {
			e.on(`exit`, (e, n) => {
				t({
					exitCode: e,
					signal: n
				});
			}), e.on(`error`, (e) => {
				n(e);
			}), e.stdin && e.stdin.on(`error`, (e) => {
				n(e);
			});
		})
	};
})), F = /* @__PURE__ */ c$2(((e, t) => {
	let n = (e, t = []) => Array.isArray(t) ? [e, ...t] : [e], r = /^[\w.-]+$/, i = /"/g, a = (e, t) => n(e, t).join(` `), o = (e, t) => n(e, t).map((e) => typeof e != `string` || r.test(e) ? e : `"${e.replace(i, `\\"`)}"`).join(` `), s = / +/g;
	t.exports = {
		joinCommand: a,
		getEscapedCommand: o,
		parseCommand: (e) => {
			let t = [];
			for (let n of e.trim().split(s)) {
				let e = t[t.length - 1];
				e && e.endsWith(`\\`) ? t[t.length - 1] = `${e.slice(0, -1)} ${n}` : t.push(n);
			}
			return t;
		}
	};
})), I = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`path`), i = (/* @__PURE__ */ n())(`child_process`), a = h$1(), o = g$1(), s = _$1(), c = y$1(), l = w(), u = T(), { spawnedKill: d, spawnedCancel: f, setupTimeout: p, validateTimeout: m, setExitHandler: v } = O(), { handleInput: b, getSpawnedResult: x, makeAllStream: S, validateInputSync: C } = N(), { mergePromise: E, getSpawnedPromise: D } = P(), { joinCommand: k, parseCommand: A, getEscapedCommand: j } = F(), M = ({ env: e, extendEnv: t, preferLocal: n, localDir: r, execPath: i }) => {
		let a = t ? {
			...process.env,
			...e
		} : e;
		return n ? s.env({
			env: a,
			cwd: r,
			execPath: i
		}) : a;
	}, I = (e, t, n = {}) => {
		let i = a._parse(e, t, n);
		return e = i.command, t = i.args, n = i.options, n = {
			maxBuffer: 1e8,
			buffer: !0,
			stripFinalNewline: !0,
			extendEnv: !0,
			preferLocal: !1,
			localDir: n.cwd || process.cwd(),
			execPath: process.execPath,
			encoding: `utf8`,
			reject: !0,
			cleanup: !0,
			all: !1,
			windowsHide: !0,
			...n
		}, n.env = M(n), n.stdio = u(n), process.platform === `win32` && r.basename(e, `.exe`) === `cmd` && t.unshift(`/q`), {
			file: e,
			args: t,
			options: n,
			parsed: i
		};
	}, L = (e, t, n) => typeof t != `string` && !Buffer.isBuffer(t) ? n === void 0 ? void 0 : `` : e.stripFinalNewline ? o(t) : t, R = (e, t, n) => {
		let r = I(e, t, n), a = k(e, t), o = j(e, t);
		m(r.options);
		let s;
		try {
			s = i.spawn(r.file, r.args, r.options);
		} catch (e) {
			let t = new i.ChildProcess(), n = Promise.reject(l({
				error: e,
				stdout: ``,
				stderr: ``,
				all: ``,
				command: a,
				escapedCommand: o,
				parsed: r,
				timedOut: !1,
				isCanceled: !1,
				killed: !1
			}));
			return E(t, n);
		}
		let u = D(s), h = p(s, r.options, u), g = v(s, r.options, h), _ = { isCanceled: !1 };
		s.kill = d.bind(null, s.kill.bind(s)), s.cancel = f.bind(null, s, _);
		let y = c(async () => {
			let [{ error: e, exitCode: t, signal: n, timedOut: i }, c, u, d] = await x(s, r.options, g), f = L(r.options, c), p = L(r.options, u), m = L(r.options, d);
			if (e || t !== 0 || n !== null) {
				let c = l({
					error: e,
					exitCode: t,
					signal: n,
					stdout: f,
					stderr: p,
					all: m,
					command: a,
					escapedCommand: o,
					parsed: r,
					timedOut: i,
					isCanceled: _.isCanceled,
					killed: s.killed
				});
				if (!r.options.reject) return c;
				throw c;
			}
			return {
				command: a,
				escapedCommand: o,
				exitCode: 0,
				stdout: f,
				stderr: p,
				all: m,
				failed: !1,
				timedOut: !1,
				isCanceled: !1,
				killed: !1
			};
		});
		return b(s, r.options.input), s.all = S(s, r.options), E(s, y);
	};
	t.exports = R, t.exports.sync = (e, t, n) => {
		let r = I(e, t, n), a = k(e, t), o = j(e, t), s;
		C(r.options);
		try {
			s = i.spawnSync(r.file, r.args, r.options);
		} catch (e) {
			throw l({
				error: e,
				stdout: ``,
				stderr: ``,
				all: ``,
				command: a,
				escapedCommand: o,
				parsed: r,
				timedOut: !1,
				isCanceled: !1,
				killed: !1
			});
		}
		let c = L(r.options, s.stdout, s.error), u = L(r.options, s.stderr, s.error);
		if (s.error || s.status !== 0 || s.signal !== null) {
			let e = l({
				stdout: c,
				stderr: u,
				error: s.error,
				signal: s.signal,
				exitCode: s.status,
				command: a,
				escapedCommand: o,
				parsed: r,
				timedOut: s.error && s.error.code === `ETIMEDOUT`,
				isCanceled: !1,
				killed: s.signal !== null
			});
			if (!r.options.reject) return e;
			throw e;
		}
		return {
			command: a,
			escapedCommand: o,
			exitCode: 0,
			stdout: c,
			stderr: u,
			failed: !1,
			timedOut: !1,
			isCanceled: !1,
			killed: !1
		};
	}, t.exports.command = (e, t) => {
		let [n, ...r] = A(e);
		return R(n, r, t);
	}, t.exports.commandSync = (e, t) => {
		let [n, ...r] = A(e);
		return R.sync(n, r, t);
	}, t.exports.node = (e, t, n = {}) => {
		t && !Array.isArray(t) && typeof t == `object` && (n = t, t = []);
		let r = u.node(n), i = process.execArgv.filter((e) => !e.startsWith(`--inspect`)), { nodePath: a = process.execPath, nodeOptions: o = i } = n;
		return R(a, [
			...o,
			e,
			...Array.isArray(t) ? t : []
		], {
			...n,
			stdin: void 0,
			stdout: void 0,
			stderr: void 0,
			stdio: r,
			shell: !1
		});
	};
}));
function i() {
	let e = createRequire(import.meta.url);
	return i = () => e, e;
}
var a = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, o = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, s = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, c = {};
	o(c, {
		AccessTokenMissingError: () => l,
		RefreshAccessTokenFailedError: () => u,
		VercelAppTokenError: () => d
	}), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	var l = class extends Error {
		constructor() {
			super(`No authentication found. Please log in with the Vercel CLI (vercel login).`), this.name = `AccessTokenMissingError`;
		}
	}, u = class extends Error {
		constructor(e) {
			super(`Failed to refresh authentication token.`), this.name = `RefreshAccessTokenFailedError`, e !== void 0 && (this.cause = e);
		}
	}, d = class extends Error {
		constructor(e, t = {}) {
			super(e), this.name = `VercelAppTokenError`, this.code = t.code, this.status = t.status, this.retryAfterMs = t.retryAfterMs;
		}
	};
})), o = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, {
		VercelCliError: () => d,
		assertValidCwd: () => p,
		getCliNotFoundMessage: () => f,
		toVercelCliError: () => m
	}), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = (/* @__PURE__ */ i())(`node:fs/promises`), d = class extends Error {
		constructor(e) {
			super(e.message), this.name = `VercelCliError`, this.code = e.code, this.invocation = e.invocation, this.stdout = e.stdout, this.stderr = e.stderr, this.exitCode = e.exitCode, e.cause !== void 0 && (this.cause = e.cause);
		}
	};
	function f(e) {
		let t = [], { localBinSearch: n } = e;
		n.stopReason === `project-root-marker` ? t.push(`Local bin lookup stopped at ${JSON.stringify(n.stoppedAt)} (${JSON.stringify(n.markerPath)}).`) : n.stopReason === `filesystem-root` && t.push(`No project root marker was found from ${JSON.stringify(n.searchRoot)}; local bin lookup reached the filesystem root.`);
		for (let e of n.skippedNodeModules) t.push(`Skipped ${JSON.stringify(e.directory)}: ${e.reason}.`);
		for (let n of e.skippedLocalBins) t.push(`Skipped ${JSON.stringify(n.candidate)}: ${n.reason}.`);
		return t.length === 0 ? `Unable to find a usable Vercel CLI installation.` : [`Unable to find a usable Vercel CLI installation.`, ...t].join(`
`);
	}
	async function p(e) {
		try {
			if (!(await (0, u.stat)(e)).isDirectory()) throw Error(`not a directory`);
		} catch {
			throw new d({
				code: `VERCEL_CLI_INVALID_CWD`,
				message: `Working directory ${JSON.stringify(e)} does not exist or is not a directory.`
			});
		}
	}
	function m(e, t) {
		if (typeof t == `object` && t) {
			if (t.code === `ENOENT`) return new d({
				code: `VERCEL_CLI_NOT_FOUND`,
				message: `Unable to find Vercel CLI command ${JSON.stringify(e.command)}.`,
				invocation: e,
				cause: t
			});
			if (t.code === `EACCES` || t.code === `EPERM`) return new d({
				code: `VERCEL_CLI_PERMISSION_DENIED`,
				message: `Permission denied while executing Vercel CLI command ${JSON.stringify(e.command)}.`,
				invocation: e,
				cause: t
			});
			if (t.timedOut) return new d({
				code: `VERCEL_CLI_TIMED_OUT`,
				message: `Timed out while executing Vercel CLI command ${JSON.stringify(e.command)}.`,
				invocation: e,
				stdout: t.stdout,
				stderr: t.stderr,
				cause: t
			});
			if (t.isCanceled) return new d({
				code: `VERCEL_CLI_CANCELED`,
				message: `Canceled while executing Vercel CLI command ${JSON.stringify(e.command)}.`,
				invocation: e,
				stdout: t.stdout,
				stderr: t.stderr,
				cause: t
			});
			if (t.signal) return new d({
				code: `VERCEL_CLI_SIGNALED`,
				message: `Vercel CLI command ${JSON.stringify(e.command)} exited due to signal ${t.signal}.`,
				invocation: e,
				stdout: t.stdout,
				stderr: t.stderr,
				cause: t
			});
			if (typeof t.exitCode == `number`) return new d({
				code: `VERCEL_CLI_ERRORED`,
				message: t.shortMessage ?? t.message ?? `Vercel CLI command ${JSON.stringify(e.command)} exited with code ${t.exitCode}.`,
				invocation: e,
				stdout: t.stdout,
				stderr: t.stderr,
				exitCode: t.exitCode,
				cause: t
			});
		}
		return new d({
			code: `VERCEL_CLI_EXEC_FAILED`,
			message: `Could not execute Vercel CLI command ${JSON.stringify(e.command)}.`,
			invocation: e,
			cause: t
		});
	}
})), s = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.create, r = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, s = Object.getPrototypeOf, c = Object.prototype.hasOwnProperty, l = (e, t) => {
		for (var n in t) r(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, u = (e, t, n, i) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let s of o(t)) !c.call(e, s) && s !== n && r(e, s, {
			get: () => t[s],
			enumerable: !(i = a(t, s)) || i.enumerable
		});
		return e;
	}, d = {};
	l(d, {
		getEnvPath: () => h,
		prependPathEntries: () => p,
		setEnvPath: () => g,
		splitPath: () => m
	}), t.exports = ((e) => u(r({}, `__esModule`, { value: !0 }), e))(d);
	var f = ((e, t, i) => (i = e == null ? {} : n(s(e)), u(!e || !e.__esModule ? r(i, `default`, {
		value: e,
		enumerable: !0
	}) : i, e)))((/* @__PURE__ */ i())(`node:path`));
	function p(e, t) {
		let n = e.split(f.default.delimiter).filter(Boolean), r = [];
		for (let e of t) !n.includes(e) && !r.includes(e) && r.push(e);
		return r.length === 0 ? e : e === `` || e === f.default.delimiter ? `${r.join(f.default.delimiter)}${e}` : [...r, e].join(f.default.delimiter);
	}
	function m(e) {
		return e.split(f.default.delimiter).filter(Boolean);
	}
	function h(e = process.env) {
		if (process.platform !== `win32`) return e.PATH ?? ``;
		let t = Object.keys(e).filter((e) => e.toLowerCase() === `path`);
		for (let n = t.length - 1; n >= 0; n--) {
			let r = e[t[n]];
			if (r !== void 0) return r;
		}
		return ``;
	}
	function g(e = process.env, t) {
		if (process.platform !== `win32`) return {
			...e,
			PATH: t
		};
		let n = { ...e };
		for (let e of Object.keys(n)) e !== `PATH` && e.toLowerCase() === `path` && delete n[e];
		return n.PATH = t, n;
	}
})), c = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, o = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, s = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, c = {};
	function l(e) {
		return e instanceof Error ? e.message : String(e);
	}
	function u(e) {
		return typeof e == `object` && !!e && `code` in e && (e.code === `ENOENT` || e.code === `ENOTDIR`);
	}
	o(c, {
		getErrorMessage: () => l,
		isMissingPathError: () => u
	}), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
})), l = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.create, r = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, s = Object.getPrototypeOf, l = Object.prototype.hasOwnProperty, u = (e, t) => {
		for (var n in t) r(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, d = (e, t, n, i) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let s of o(t)) !l.call(e, s) && s !== n && r(e, s, {
			get: () => t[s],
			enumerable: !(i = a(t, s)) || i.enumerable
		});
		return e;
	}, f = {};
	u(f, {
		getCanonicalPath: () => g,
		getCommandBase: () => x,
		getDirectoriesBetween: () => _,
		isNodeScript: () => y,
		isSubpath: () => b,
		statIfExists: () => v
	}), t.exports = ((e) => d(r({}, `__esModule`, { value: !0 }), e))(f);
	var p = (/* @__PURE__ */ i())(`node:fs/promises`), m = ((e, t, i) => (i = e == null ? {} : n(s(e)), d(!e || !e.__esModule ? r(i, `default`, {
		value: e,
		enumerable: !0
	}) : i, e)))((/* @__PURE__ */ i())(`node:path`)), h = c();
	async function g(e) {
		try {
			return await (0, p.realpath)(e);
		} catch {
			return e;
		}
	}
	function _(e, t) {
		let n = [], r = m.default.resolve(t), i = m.default.resolve(e);
		for (;;) {
			if (n.push(r), r === i) return n.reverse();
			let e = m.default.dirname(r);
			if (e === r) return [];
			r = e;
		}
	}
	async function v(e) {
		try {
			return { stats: await (0, p.stat)(e) };
		} catch (e) {
			return (0, h.isMissingPathError)(e) ? { missing: !0 } : { reason: `could not inspect: ${(0, h.getErrorMessage)(e)}` };
		}
	}
	function y(e) {
		return [
			`.js`,
			`.cjs`,
			`.mjs`
		].includes(m.default.extname(e));
	}
	function b(e, t) {
		let n = m.default.relative(e, t);
		return n === `` || n !== `` && !n.startsWith(`..`) && !m.default.isAbsolute(n);
	}
	function x(e) {
		let t = m.default.extname(e).toLowerCase();
		return process.platform === `win32` && [`.cmd`, `.exe`].includes(t) ? m.default.basename(e, t) : m.default.basename(e);
	}
})), u = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.create, r = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, s = Object.getPrototypeOf, u = Object.prototype.hasOwnProperty, d = (e, t) => {
		for (var n in t) r(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, f = (e, t, n, i) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let s of o(t)) !u.call(e, s) && s !== n && r(e, s, {
			get: () => t[s],
			enumerable: !(i = a(t, s)) || i.enumerable
		});
		return e;
	}, p = {};
	d(p, {
		getSkippedNodeModulesReason: () => v,
		getUnsafeDirectoryReason: () => C,
		getUnsafePackageBinReason: () => b,
		getUnsafePackageDirectoryReason: () => x,
		getUnsafePackageFileReason: () => S,
		getUnsafeStatsReason: () => T
	}), t.exports = ((e) => f(r({}, `__esModule`, { value: !0 }), e))(p);
	var m = (/* @__PURE__ */ i())(`node:fs/promises`), h = ((e, t, i) => (i = e == null ? {} : n(s(e)), f(!e || !e.__esModule ? r(i, `default`, {
		value: e,
		enumerable: !0
	}) : i, e)))((/* @__PURE__ */ i())(`node:path`)), g = c(), _ = l();
	async function v(e, t) {
		let n = h.default.dirname(e);
		t ??= [n];
		for (let e of t) {
			let t;
			try {
				t = await C(e);
			} catch (e) {
				t = `could not inspect: ${(0, g.getErrorMessage)(e)}`;
			}
			if (t) return `${e} is ${t}`;
		}
		let r = await (0, _.statIfExists)(e);
		return `missing` in r ? null : `reason` in r ? r.reason : r.stats.isDirectory() ? T(r.stats) || await y(h.default.join(e, `.bin`)) : `not a directory`;
	}
	async function y(e) {
		let t = await (0, _.statIfExists)(e);
		if (`missing` in t) return null;
		if (`reason` in t) return `${e} ${t.reason}`;
		if (!t.stats.isDirectory()) return `${e} is not a directory`;
		let n = T(t.stats);
		return n ? `${e} is ${n}` : null;
	}
	async function b(e, t, n) {
		return await x(e, t) || await S(t, n);
	}
	async function x(e, t) {
		let n = (0, _.getDirectoriesBetween)(e, t);
		if (n.length === 0) return `${t} resolves outside local node_modules`;
		for (let e of n) {
			let t = await C(e);
			if (t) return `${e} is ${t}`;
		}
		return null;
	}
	async function S(e, t) {
		let n = (0, _.getDirectoriesBetween)(e, h.default.dirname(t));
		if (n.length === 0) return `${t} resolves outside package`;
		for (let e of n) {
			let t = await C(e);
			if (t) return `${e} is ${t}`;
		}
		let r = await w(t);
		return r ? `${t} is ${r}` : null;
	}
	async function C(e) {
		let t = await (0, m.stat)(e);
		return t.isDirectory() ? T(t) : `not a directory`;
	}
	async function w(e) {
		let t = await (0, m.stat)(e);
		return t.isFile() ? T(t) : `not a file`;
	}
	function T(e) {
		let t = process.geteuid ?? process.getuid;
		if (typeof t != `function`) return null;
		let n = t();
		return e.mode & 18 ? e.mode & 2 ? `world-writable` : `group-writable` : e.uid === n ? null : `owned by uid ${e.uid}, current uid is ${n}`;
	}
})), d = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.create, r = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, d = Object.getPrototypeOf, f = Object.prototype.hasOwnProperty, p = (e, t) => {
		for (var n in t) r(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, m = (e, t, n, i) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let s of o(t)) !f.call(e, s) && s !== n && r(e, s, {
			get: () => t[s],
			enumerable: !(i = a(t, s)) || i.enumerable
		});
		return e;
	}, h = {};
	p(h, {
		clearCachedCliInvocation: () => D,
		clearVercelCliLookupCache: () => E,
		findVercelCli: () => C,
		getLocalBinSearch: () => I,
		resolveCachedCliInvocation: () => w,
		stripCheckoutPathEntries: () => L,
		toVercelCliInvocation: () => T
	}), t.exports = ((e) => m(r({}, `__esModule`, { value: !0 }), e))(h);
	var g = (/* @__PURE__ */ i())(`node:fs/promises`), _ = ((e, t, i) => (i = e == null ? {} : n(d(e)), m(!e || !e.__esModule ? r(i, `default`, {
		value: e,
		enumerable: !0
	}) : i, e)))((/* @__PURE__ */ i())(`node:path`)), v = s(), y = c(), b = l(), x = u();
	let S = /* @__PURE__ */ new Map();
	async function C(e = {}) {
		let t = await w(_.default.resolve(e.cwd ?? process.cwd()), e.path ?? (0, v.getEnvPath)(process.env), e.localBin !== !1);
		return t.found ? T(t) : null;
	}
	function w(e, t, n = !0) {
		let r = Y(e, t, n);
		if (S.has(r)) return S.get(r);
		let i = O(e, t, n).catch((e) => {
			throw S.delete(r), e;
		});
		return S.set(r, i), i;
	}
	function T(e) {
		return {
			command: e.command,
			commandArgs: e.commandArgs,
			source: e.source
		};
	}
	function E() {
		S.clear();
	}
	function D(e, t, n = !0) {
		S.delete(Y(e, t, n));
	}
	async function O(e, t, n) {
		let r = await I(e), i = n ? r : {
			directories: [],
			diagnostics: r.diagnostics
		}, a = {
			localBinSearch: r.diagnostics,
			skippedLocalBins: []
		}, o = (0, v.prependPathEntries)(t, i.directories);
		if (!n) {
			let n = await L(e, t, r.diagnostics);
			o = n.pathValue;
			for (let e of n.skippedEntries) P(a, e.directory, e.reason);
		}
		for (let t of F()) {
			let n = await k(t, o, e, i, a);
			if (n) return (0, b.isNodeScript)(n.realPath) ? {
				found: !0,
				command: process.execPath,
				commandArgs: [n.realPath],
				source: n.source,
				diagnostics: a
			} : {
				found: !0,
				command: n.realPath,
				commandArgs: [],
				source: n.source,
				diagnostics: a
			};
		}
		return {
			found: !1,
			diagnostics: a
		};
	}
	async function k(e, t, n, r, i) {
		for (let a of (0, v.splitPath)(t)) {
			let t = A(a, e, n);
			try {
				if (await j(t, r, i)) {
					let n = await N(e, t, r, i);
					if (n) return n;
				}
			} catch {}
		}
		return null;
	}
	function A(e, t, n) {
		let r = _.default.isAbsolute(e) ? e : _.default.resolve(n, e);
		return _.default.join(r, t);
	}
	async function j(e, t, n) {
		try {
			return await (0, g.access)(e, process.platform === `win32` ? g.constants.F_OK : g.constants.F_OK | g.constants.X_OK), !0;
		} catch (r) {
			return (0, y.isMissingPathError)(r) || await M(e, r, t, n), !1;
		}
	}
	async function M(e, t, n, r) {
		let i = await W(e, n.directories);
		i && P(r, e, `reason` in i ? i.reason : `local bin is not accessible: ${(0, y.getErrorMessage)(t)}`);
	}
	async function N(e, t, n, r) {
		if (!(await (0, g.stat)(t)).isFile()) return null;
		let i = await (0, g.realpath)(t), a = await W(t, n.directories);
		if (!a) return {
			realPath: i,
			source: `path`
		};
		if (`reason` in a) return P(r, t, a.reason), null;
		let o = await G(e, a.directory);
		return `reason` in o ? (P(r, t, o.reason), null) : {
			realPath: o.binPath,
			source: `local-bin`
		};
	}
	function P(e, t, n) {
		e.skippedLocalBins.push({
			candidate: t,
			reason: n
		});
	}
	function F() {
		let e = [`vercel`];
		if (process.platform !== `win32`) return e;
		let t = [
			`.cmd`,
			`.exe`,
			``
		];
		return e.flatMap((e) => t.map((t) => `${e}${t}`));
	}
	async function I(e) {
		let t = await (0, b.getCanonicalPath)(_.default.resolve(e)), n = await B(t), r = [], i = [];
		for (let e of n.directories) {
			let a = _.default.join(e, `node_modules`), o = n.stopReason === `project-root-marker` ? (0, b.getDirectoriesBetween)(n.stoppedAt, e) : (0, b.getDirectoriesBetween)(e, t), s = await (0, x.getSkippedNodeModulesReason)(a, o);
			s ? r.push({
				directory: a,
				reason: s
			}) : i.push(_.default.join(a, `.bin`));
		}
		return {
			directories: i,
			diagnostics: {
				searchRoot: t,
				stoppedAt: n.stoppedAt,
				stopReason: n.stopReason,
				markerPath: n.markerPath,
				skippedNodeModules: r
			}
		};
	}
	async function L(e, t, n) {
		let r = n.stopReason === `project-root-marker` ? n.stoppedAt : n.searchRoot, i = [], a = [];
		for (let n of (0, v.splitPath)(t)) {
			let t = _.default.resolve(e, n), o = R(n, t, await (0, b.getCanonicalPath)(t), r);
			o ? a.push({
				directory: t,
				reason: o
			}) : i.push(n);
		}
		return {
			pathValue: i.join(_.default.delimiter),
			skippedEntries: a
		};
	}
	function R(e, t, n, r) {
		return (0, b.isSubpath)(r, n) ? `PATH entry is inside the project` : z(t) || z(n) ? `PATH entry is a node_modules/.bin directory` : _.default.isAbsolute(e) ? null : `PATH entry is relative`;
	}
	function z(e) {
		return _.default.basename(e) === `.bin` && _.default.basename(_.default.dirname(e)) === `node_modules`;
	}
	async function B(e) {
		let t = [], n = _.default.resolve(e);
		for (;;) {
			t.push(n);
			let e = await V(n);
			if (e) return {
				directories: t,
				stoppedAt: n,
				stopReason: `project-root-marker`,
				markerPath: e.path
			};
			let r = _.default.dirname(n);
			if (r === n) return {
				directories: t,
				stoppedAt: n,
				stopReason: `filesystem-root`
			};
			n = r;
		}
	}
	async function V(e) {
		let t = _.default.join(e, `.git`);
		try {
			return await (0, g.stat)(t), { path: t };
		} catch {}
		return null;
	}
	async function H(e, t) {
		let n = _.default.resolve(e), r = n;
		try {
			r = _.default.join(await (0, g.realpath)(_.default.dirname(n)), _.default.basename(n));
		} catch {}
		for (let e of t) {
			try {
				e = await (0, g.realpath)(e);
			} catch {}
			if (r.startsWith(`${e}${_.default.sep}`)) return e;
		}
		return null;
	}
	async function U(e) {
		let t = _.default.resolve(_.default.dirname(e)), n = [t];
		try {
			let e = await (0, g.realpath)(t);
			n.includes(e) || n.push(e);
		} catch {}
		for (let e of n) if (_.default.basename(e) === `.bin` && _.default.basename(_.default.dirname(e)) === `node_modules`) return e;
		return null;
	}
	async function W(e, t) {
		let n = await H(e, t);
		if (n) return { directory: n };
		let r = await U(e);
		if (!r) return null;
		let i = _.default.dirname(r), a = await (0, x.getSkippedNodeModulesReason)(i);
		return a ? { reason: `local node_modules is ${a}` } : { reason: `local bin is outside project lookup boundary` };
	}
	async function G(e, t) {
		let n = (0, b.getCommandBase)(e), r = _.default.dirname(t);
		if (n !== `vercel` || _.default.basename(r) !== `node_modules`) return { reason: `not a local vercel bin` };
		try {
			let e = await K(r);
			if (`reason` in e) return e;
			let t = await q(e.realPackageDirectory);
			return `reason` in t ? t : (e.packageJson = t.packageJson, await J(e, n));
		} catch (e) {
			return { reason: `could not validate local vercel package: ${(0, y.getErrorMessage)(e)}` };
		}
	}
	async function K(e) {
		let t = _.default.join(e, `vercel`), n = await (0, g.realpath)(e), r = await (0, g.realpath)(t);
		if (!(0, b.isSubpath)(n, r)) return { reason: `local vercel package resolves outside local node_modules` };
		let i = await (0, x.getUnsafePackageDirectoryReason)(n, r);
		return i ? { reason: `local vercel package is unsafe: ${i}` } : {
			realNodeModulesDirectory: n,
			realPackageDirectory: r,
			packageJson: {}
		};
	}
	async function q(e) {
		let t = _.default.join(e, `package.json`), n = await (0, g.realpath)(t);
		if (!(0, b.isSubpath)(e, n)) return { reason: `local vercel package.json resolves outside package` };
		let r = await (0, x.getUnsafePackageFileReason)(e, n);
		if (r) return { reason: `local vercel package.json is unsafe: ${r}` };
		let i = JSON.parse(await (0, g.readFile)(n, `utf8`));
		return i.name === `vercel` ? { packageJson: i } : { reason: `local vercel package.json does not have name "vercel"` };
	}
	async function J(e, t) {
		let { packageJson: n, realNodeModulesDirectory: r, realPackageDirectory: i } = e, a = function(e, t) {
			let n = e.bin;
			if (typeof n == `string`) return t === `vercel` ? n : null;
			if (n && typeof n == `object`) {
				let e = n[t];
				if (typeof e == `string`) return e;
			}
			return null;
		}(n, t);
		if (!a) return { reason: `local vercel package does not declare bin.vercel` };
		let o = _.default.resolve(i, a), s = await (0, g.realpath)(o);
		if (!(0, b.isSubpath)(i, s)) return { reason: `local vercel package bin resolves outside package` };
		let c = await (0, x.getUnsafePackageBinReason)(r, i, s);
		if (c) return { reason: `local vercel package bin is unsafe: ${c}` };
		if (process.platform !== `win32` && !(0, b.isNodeScript)(s)) try {
			await (0, g.access)(s, g.constants.F_OK | g.constants.X_OK);
		} catch (e) {
			return { reason: `local vercel package bin is not executable: ${(0, y.getErrorMessage)(e)}` };
		}
		return { binPath: s };
	}
	function Y(e, t, n) {
		return `${e}\0${t}\0${n ? `local-bin` : `path-only`}`;
	}
})), f = /* @__PURE__ */ c$2(((e, n) => {
	var r = Object.create, a = Object.defineProperty, c = Object.getOwnPropertyDescriptor, l = Object.getOwnPropertyNames, u = Object.getPrototypeOf, f = Object.prototype.hasOwnProperty, p = (e, t) => {
		for (var n in t) a(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, m = (e, t, n, r) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let i of l(t)) !f.call(e, i) && i !== n && a(e, i, {
			get: () => t[i],
			enumerable: !(r = c(t, i)) || r.enumerable
		});
		return e;
	}, h = (e, t, n) => (n = e == null ? {} : r(u(e)), m(t || !e || !e.__esModule ? a(n, `default`, {
		value: e,
		enumerable: !0
	}) : n, e)), g = {};
	p(g, { execVercelCli: () => S }), n.exports = ((e) => m(a({}, `__esModule`, { value: !0 }), e))(g);
	var _ = h((/* @__PURE__ */ i())(`node:path`)), v = h(I()), y = s(), b = o(), x = d();
	async function S(e, t = {}) {
		var n;
		let r = _.default.resolve(t.cwd ?? process.cwd());
		await (0, b.assertValidCwd)(r);
		let i = (n = t.env) ? {
			...process.env,
			...n
		} : process.env, a = (0, y.getEnvPath)(i), o = t.localBin !== !1;
		try {
			return await C(e, t, r, i, a, o);
		} catch (n) {
			if (n instanceof b.VercelCliError && n.code === `VERCEL_CLI_NOT_FOUND`) return (0, x.clearCachedCliInvocation)(r, a, o), await C(e, t, r, i, a, o);
			throw n;
		}
	}
	async function C(e, t, n, r, i, a) {
		let o = await w(n, i, a);
		try {
			let i = {
				input: t.input,
				stdio: t.stdio,
				stdin: t.stdin,
				stdout: t.stdout,
				stderr: t.stderr,
				timeout: t.timeout,
				cwd: n,
				env: await T(n, r, a),
				windowsHide: !0
			};
			t.signal && (i.signal = t.signal);
			let { stdout: s, stderr: c } = await (0, v.default)(o.command, [...o.commandArgs, ...e], i);
			return {
				stdout: s,
				stderr: c,
				invocation: o
			};
		} catch (e) {
			throw (0, b.toVercelCliError)(o, e);
		}
	}
	async function w(e, t, n) {
		let r = await (0, x.resolveCachedCliInvocation)(e, t, n);
		if (!r.found) throw new b.VercelCliError({
			code: `VERCEL_CLI_NOT_FOUND`,
			message: (0, b.getCliNotFoundMessage)(r.diagnostics)
		});
		return (0, x.toVercelCliInvocation)(r);
	}
	async function T(e, t = process.env, n = !0) {
		let r = await E(e, (0, y.getEnvPath)(t), n);
		return (0, y.setEnvPath)(t, (0, y.prependPathEntries)(r, [_.default.dirname(process.execPath)]));
	}
	async function E(e, t = ``, n = !0) {
		let r = await (0, x.getLocalBinSearch)(e);
		return n ? (0, y.prependPathEntries)(t, r.directories) : (await (0, x.stripCheckoutPathEntries)(e, t, r.diagnostics)).pathValue;
	}
})), p = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, {
		VercelCliError: () => u.VercelCliError,
		clearVercelCliLookupCache: () => m.clearVercelCliLookupCache,
		execVercelCli: () => p.execVercelCli,
		findVercelCli: () => m.findVercelCli
	}), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = o(), p = f(), m = d();
})), m = /* @__PURE__ */ c$2(((e, t) => {
	let n = (/* @__PURE__ */ i())(`os`), r = (/* @__PURE__ */ i())(`path`), a = /^win/i.test(process.platform);
	function o(e) {
		return r.normalize(r.join(e, `.`));
	}
	let s = () => {
		let { env: e } = process, t = {};
		return t.home = () => o(n.homedir ? n.homedir() : e.HOME), t.temp = () => o(n.tmpdir ? n.tmpdir() : e.TMPDIR || e.TEMP || e.TMP), t;
	}, c = () => {
		let { env: e } = process, t = {};
		return t.home = () => o(n.homedir ? n.homedir() : e.USERPROFILE || r.join(e.HOMEDRIVE, e.HOMEPATH) || e.HOME), t.temp = () => o(n.tmpdir ? n.tmpdir() : e.TEMP || e.TMP || r.join(e.LOCALAPPDATA || e.SystemRoot || e.windir, `Temp`)), t;
	};
	t.exports = new class e {
		constructor() {
			let t = function() {
				return new e();
			};
			this._fn = t;
			let n = a ? c() : s();
			return Object.keys(n).forEach((e) => {
				this._fn[e] = n[e];
			}), this._fn;
		}
	}();
})), h = /* @__PURE__ */ c$2(((e, t) => {
	let n = (/* @__PURE__ */ i())(`path`), r = m(), a = () => {
		let e = {};
		return e.cache = () => process.env.XDG_CACHE_HOME || n.join(r.home() || r.temp(), `.cache`), e.config = () => process.env.XDG_CONFIG_HOME || n.join(r.home() || r.temp(), `.config`), e.data = () => process.env.XDG_DATA_HOME || n.join(r.home() || r.temp(), `.local`, `share`), e.runtime = () => process.env.XDG_RUNTIME_DIR || void 0, e.state = () => process.env.XDG_STATE_HOME || n.join(r.home() || r.temp(), `.local`, `state`), e;
	}, o = () => {
		let e = {};
		return e.cache = () => process.env.XDG_CACHE_HOME || n.join(n.join(r.home() || r.temp(), `Library`), `Caches`), e.config = () => process.env.XDG_CONFIG_HOME || n.join(n.join(r.home() || r.temp(), `Library`), `Preferences`), e.data = () => process.env.XDG_DATA_HOME || n.join(n.join(r.home() || r.temp(), `Library`), `Application Support`), e.runtime = () => process.env.XDG_RUNTIME_DIR || void 0, e.state = () => process.env.XDG_STATE_HOME || n.join(n.join(r.home() || r.temp(), `Library`), `State`), e;
	}, s = () => {
		let e = {};
		return e.cache = () => {
			let e = process.env.LOCALAPPDATA || n.join(r.home() || r.temp(), `AppData`, `Local`);
			return process.env.XDG_CACHE_HOME || n.join(e, `xdg.cache`);
		}, e.config = () => {
			let e = process.env.APPDATA || n.join(r.home() || r.temp(), `AppData`, `Roaming`);
			return process.env.XDG_CONFIG_HOME || n.join(e, `xdg.config`);
		}, e.data = () => {
			let e = process.env.APPDATA || n.join(r.home() || r.temp(), `AppData`, `Roaming`);
			return process.env.XDG_DATA_HOME || n.join(e, `xdg.data`);
		}, e.runtime = () => process.env.XDG_RUNTIME_DIR || void 0, e.state = () => {
			let e = process.env.LOCALAPPDATA || n.join(r.home() || r.temp(), `AppData`, `Local`);
			return process.env.XDG_STATE_HOME || n.join(e, `xdg.state`);
		}, e;
	}, c = () => {
		let e = function() {
			return c();
		}, t = {};
		return t = /^darwin$/i.test(process.platform) ? o() : /^win/i.test(process.platform) ? s() : a(), t.configDirs = () => {
			let e = [];
			return e.push(t.config()), process.env.XDG_CONFIG_DIRS && e.push(...process.env.XDG_CONFIG_DIRS.split(n.delimiter)), e;
		}, t.dataDirs = () => {
			let e = [];
			return e.push(t.data()), process.env.XDG_DATA_DIRS && e.push(...process.env.XDG_DATA_DIRS.split(n.delimiter)), e;
		}, Object.keys(t).forEach((n) => {
			e[n] = t[n];
		}), e;
	};
	t.exports = c();
})), g = /* @__PURE__ */ c$2(((e, t) => {
	let n = (/* @__PURE__ */ i())(`path`), r = (/* @__PURE__ */ i())(`os`), a = h(), o = /^win/i.test(process.platform);
	function s(e, t) {
		if (typeof (e ||= {}) != `object` && (e = { isolated: e }), e.isolated = e.isolated === void 0 || e.isolated === null ? t : e.isolated, typeof e.isolated != `boolean`) throw TypeError(`Expected boolean for "isolated" argument, got ${typeof e.isolated}`);
		return e;
	}
	let c = (e, t) => {
		let r = {};
		return r.cache = (r = { isolated: null }) => (r = s(r, t), n.join(a.cache(), r.isolated ? e : ``)), r.config = (r = { isolated: null }) => (r = s(r, t), n.join(a.config(), r.isolated ? e : ``)), r.data = (r = { isolated: null }) => (r = s(r, t), n.join(a.data(), r.isolated ? e : ``)), r.runtime = (r = { isolated: null }) => (r = s(r, t), a.runtime() ? n.join(a.runtime(), r.isolated ? e : ``) : void 0), r.state = (r = { isolated: null }) => (r = s(r, t), n.join(a.state(), r.isolated ? e : ``)), r.configDirs = (r = { isolated: null }) => (r = s(r, t), a.configDirs().map((t) => n.join(t, r.isolated ? e : ``))), r.dataDirs = (r = { isolated: null }) => (r = s(r, t), a.dataDirs().map((t) => n.join(t, r.isolated ? e : ``))), r;
	}, l = (e, t) => {
		let { env: i } = process, o = r.homedir(), c = r.tmpdir(), l = i.APPDATA || n.join(o || c, `AppData`, `Roaming`), u = i.LOCALAPPDATA || n.join(o || c, `AppData`, `Local`), d = {};
		return d.cache = (r = { isolated: null }) => !(r = s(r, t)).isolated || i.XDG_CACHE_HOME ? n.join(a.cache(), r.isolated ? e : ``) : n.join(u, r.isolated ? e : ``, `Cache`), d.config = (r = { isolated: null }) => !(r = s(r, t)).isolated || i.XDG_CONFIG_HOME ? n.join(a.config(), r.isolated ? e : ``) : n.join(l, r.isolated ? e : ``, `Config`), d.data = (r = { isolated: null }) => !(r = s(r, t)).isolated || i.XDG_DATA_HOME ? n.join(a.data(), r.isolated ? e : ``) : n.join(l, r.isolated ? e : ``, `Data`), d.runtime = (r = { isolated: null }) => (r = s(r, t), a.runtime() ? n.join(a.runtime(), r.isolated ? e : ``) : void 0), d.state = (r = { isolated: null }) => !(r = s(r, t)).isolated || i.XDG_STATE_HOME ? n.join(a.state(), r.isolated ? e : ``) : n.join(u, r.isolated ? e : ``, `State`), d.configDirs = (r = { isolated: null }) => {
			r = s(r, t);
			let a = [d.config(r)];
			return i.XDG_CONFIG_DIRS && a.push(...i.XDG_CONFIG_DIRS.split(n.delimiter).map((t) => n.join(t, r.isolated ? e : ``))), a;
		}, d.dataDirs = (r = { isolated: null }) => {
			r = s(r, t);
			let a = [d.data(r)];
			return i.XDG_DATA_DIRS && a.push(...i.XDG_DATA_DIRS.split(n.delimiter).map((t) => n.join(t, r.isolated ? e : ``))), a;
		}, d;
	};
	t.exports = new class e {
		constructor(t = {
			name: null,
			suffix: null,
			isolated: !0
		}) {
			let r = function(t = {
				name: null,
				suffix: null,
				isolated: !0
			}) {
				return new e(t);
			};
			this._fn = r, typeof (t ||= {}) != `object` && (t = { name: t });
			let a = t.name || ``;
			if (typeof a != `string`) throw TypeError(`Expected string for "name" argument, got ${typeof a}`);
			let s = t.suffix || ``;
			if (typeof s != `string`) throw TypeError(`Expected string for "suffix" argument, got ${typeof s}`);
			let u = t.isolated === void 0 || t.isolated === null || t.isolated;
			if (typeof u != `boolean`) throw TypeError(`Expected boolean for "isolated" argument, got ${typeof u}`);
			a ||= n.parse(process.pkg ? process.execPath : (/* @__PURE__ */ i()).main ? (/* @__PURE__ */ i()).main.filename : process.argv[0]).name, s && (a += s), this._fn.$name = () => a, this._fn.$isolated = () => u;
			let d = o ? l(a, u) : c(a, u);
			return Object.keys(d).forEach((e) => {
				this._fn[e] = d[e];
			}), this._fn;
		}
	}();
})), _ = /* @__PURE__ */ c$2(((e, t, n) => {
	var r = n && n.__importDefault || function(e) {
		return e && e.__esModule ? e : { default: e };
	};
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getDataPath = function() {
		return l(`com.vercel.cli`)[0];
	}, e.getCachePath = function() {
		let e = process.env.XDG_CACHE_HOME;
		return e ? o.default.join(e, `com.vercel.cli`) : c(`com.vercel.cli`).cache();
	}, e.getGlobalPathConfig = function() {
		let e = l(`com.vercel.cli`), t = function() {
			if (process.platform !== `win32` || process.env.XDG_DATA_HOME) return;
			let e = process.env.APPDATA || o.default.join((0, s.homedir)(), `AppData`, `Roaming`);
			return o.default.join(e, `xdg.data`, `com.vercel.cli`);
		}();
		return [
			...e,
			...t ? [t] : [],
			o.default.join((0, s.homedir)(), `.now`),
			...l(`now`)
		].find((e) => function(e) {
			try {
				return a.default.lstatSync(e).isDirectory();
			} catch {
				return !1;
			}
		}(e)) || e[0];
	}, e.getConfigFilePath = function(e) {
		return o.default.join(e, `config.json`);
	}, e.getAuthConfigFilePath = function(e) {
		return o.default.join(e, `auth.json`);
	}, e.getDpopAuthConfigFilePath = function(e) {
		return o.default.join(e, `credentials.json`);
	}, e.readGlobalConfigFlag = function(e, t) {
		try {
			let n = a.default.readFileSync(e, `utf8`).replace(/^\uFEFF/, ``), r = JSON.parse(n);
			if (r && typeof r == `object`) return r[t];
		} catch {}
	};
	let a = r((/* @__PURE__ */ i())(`node:fs`)), o = r((/* @__PURE__ */ i())(`node:path`)), s = (/* @__PURE__ */ i())(`node:os`);
	function c(e) {
		return g()(e);
	}
	function l(e) {
		return c(e).dataDirs();
	}
})), v = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.create, r = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, s = Object.getPrototypeOf, c = Object.prototype.hasOwnProperty, l = (e, t) => {
		for (var n in t) r(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, u = (e, t, n, i) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let s of o(t)) !c.call(e, s) && s !== n && r(e, s, {
			get: () => t[s],
			enumerable: !(i = a(t, s)) || i.enumerable
		});
		return e;
	}, d = (e, t, i) => (i = e == null ? {} : n(s(e)), u(t || !e || !e.__esModule ? r(i, `default`, {
		value: e,
		enumerable: !0
	}) : i, e)), f = {};
	l(f, {
		CRED_STORAGE_VALUES: () => g,
		getConfigFilePath: () => b,
		getGlobalPathConfig: () => y,
		getLikelyEffectiveCredStorage: () => A,
		readGlobalConfigFile: () => O,
		tryReadAuthConfig: () => E,
		writeAuthConfig: () => D
	}), t.exports = ((e) => u(r({}, `__esModule`, { value: !0 }), e))(f);
	var p = d((/* @__PURE__ */ i())(`node:fs`)), m = d((/* @__PURE__ */ i())(`node:path`));
	let h = _(), g = [
		`auto`,
		`file`,
		`keyring`
	], v = `VERCEL_TOKEN_STORAGE`;
	function y() {
		return h.getGlobalPathConfig();
	}
	function b(e) {
		return h.getConfigFilePath(e);
	}
	function x(e) {
		let t = p.default.readFileSync(e, `utf8`);
		return JSON.parse(t.startsWith(`﻿`) ? t.slice(1) : t);
	}
	function S(e) {
		return typeof e == `object` && !!e && !Array.isArray(e);
	}
	function C(e) {
		return e === void 0 || typeof e == `string`;
	}
	function w(e) {
		return C(e.token) && C(e.refreshToken) && (e.expiresAt === void 0 || typeof e.expiresAt == `number` && Number.isFinite(e.expiresAt));
	}
	function T(e) {
		return typeof e == `object` && !!e && `code` in e;
	}
	function E(e) {
		try {
			let t = x(h.getAuthConfigFilePath(e));
			return S(t) && w(t) ? t : null;
		} catch {
			return null;
		}
	}
	function D(e, t) {
		if (!w({ ...t })) throw TypeError(`The login to save has a field of the wrong type.`);
		let n = {
			token: t.token,
			refreshToken: t.refreshToken,
			expiresAt: t.expiresAt
		}, r = h.getAuthConfigFilePath(e), i = m.default.join(e, `.${m.default.basename(r)}.${process.pid}.${Date.now()}.tmp`);
		p.default.mkdirSync(e, { recursive: !0 });
		try {
			p.default.writeFileSync(i, `${JSON.stringify(n, null, 2)}
`, {
				encoding: `utf8`,
				mode: 384
			}), p.default.renameSync(i, r);
		} catch (e) {
			try {
				p.default.rmSync(i, { force: !0 });
			} catch {}
			throw e;
		}
	}
	function O(e) {
		let t = x(e);
		if (!S(t)) throw TypeError(`Expected the CLI config file to hold a JSON object.`);
		if (t.dpopLogin !== void 0 && typeof t.dpopLogin != `boolean`) throw TypeError(`Invalid value for \`dpopLogin\`: ${JSON.stringify(t.dpopLogin)}. Expected a boolean.`);
		return t;
	}
	function k(e, t) {
		if (e !== void 0) {
			if (g.includes(e)) return e;
			throw Error(`Invalid value for \`${t}\`: ${JSON.stringify(e)}. Expected one of: ${g.map((e) => JSON.stringify(e)).join(`, `)}.`);
		}
	}
	function A(e) {
		var t;
		let n = k(process.env[v], v);
		if (process.env[v] === void 0) try {
			n = k(O(b(e)).credStorage, `credStorage`);
		} catch (e) {
			if (!(T(e) && e.code === `ENOENT`)) throw e;
		}
		return n === `keyring` ? `keyring` : n === `auto` ? (t = E(e))?.token || t?.refreshToken ? `file` : `keyring` : `file`;
	}
})), y = /* @__PURE__ */ c$2(((e, t) => {
	var r = Object.create, a = Object.defineProperty, o = Object.getOwnPropertyDescriptor, s = Object.getOwnPropertyNames, c = Object.getPrototypeOf, l = Object.prototype.hasOwnProperty, u = (e, t) => {
		for (var n in t) a(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, d = (e, t, n, r) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let i of s(t)) !l.call(e, i) && i !== n && a(e, i, {
			get: () => t[i],
			enumerable: !(r = o(t, i)) || r.enumerable
		});
		return e;
	}, f = (e, t, n) => (n = e == null ? {} : r(c(e)), d(t || !e || !e.__esModule ? a(n, `default`, {
		value: e,
		enumerable: !0
	}) : n, e)), p = {};
	u(p, {
		findRootDir: () => v,
		getUserDataDir: () => y
	}), t.exports = ((e) => d(a({}, `__esModule`, { value: !0 }), e))(p);
	var m = f((/* @__PURE__ */ i())(`path`)), h = f((/* @__PURE__ */ i())(`fs`)), g = f((/* @__PURE__ */ i())(`os`)), _ = l$2();
	function v() {
		try {
			let e = process.cwd();
			for (; e !== m.default.dirname(e);) {
				let t = m.default.join(e, `.vercel`);
				if (h.default.existsSync(t)) return e;
				e = m.default.dirname(e);
			}
		} catch {
			throw new _.VercelOidcTokenError(`Token refresh only supported in node server environments`);
		}
		return null;
	}
	function y() {
		if (process.env.XDG_DATA_HOME) return process.env.XDG_DATA_HOME;
		switch (g.default.platform()) {
			case `darwin`: return m.default.join(g.default.homedir(), `Library/Application Support`);
			case `linux`: return m.default.join(g.default.homedir(), `.local/share`);
			case `win32`: return process.env.LOCALAPPDATA ? process.env.LOCALAPPDATA : null;
			default: return null;
		}
	}
})), b = /* @__PURE__ */ c$2(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, {
		processTokenResponse: () => h,
		refreshTokenRequest: () => m
	}), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = (/* @__PURE__ */ i())(`os`);
	let d = `@vercel/oidc node-${process.version} ${(0, u.platform)()} (${(0, u.arch)()}) ${(0, u.hostname)()}`, f = null;
	async function p() {
		if (f) return f;
		let e = await fetch(`https://vercel.com/.well-known/openid-configuration`, { headers: { "user-agent": d } });
		if (!e.ok) throw Error(`Failed to discover OAuth endpoints`);
		let t = await e.json();
		if (!t || typeof t.token_endpoint != `string`) throw Error(`Invalid OAuth discovery response`);
		let n = t.token_endpoint;
		return f = n, n;
	}
	async function m(e) {
		let t = await p();
		return await fetch(t, {
			method: `POST`,
			headers: {
				"Content-Type": `application/x-www-form-urlencoded`,
				"user-agent": d
			},
			body: new URLSearchParams({
				client_id: `cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp`,
				grant_type: `refresh_token`,
				...e
			})
		});
	}
	async function h(e) {
		let t = await e.json();
		if (!e.ok) {
			let e = typeof t == `object` && t && `error` in t ? String(t.error) : `Token refresh failed`;
			return [Error(e)];
		}
		return typeof t != `object` || !t ? [/* @__PURE__ */ Error(`Invalid token response`)] : typeof t.access_token == `string` ? t.token_type === `Bearer` ? typeof t.expires_in == `number` ? [null, t] : [/* @__PURE__ */ Error(`Missing expires_in in response`)] : [/* @__PURE__ */ Error(`Invalid token_type in response`)] : [/* @__PURE__ */ Error(`Missing access_token in response`)];
	}
})), x = /* @__PURE__ */ c$2(((e, t) => {
	var r = Object.create, o = Object.defineProperty, s = Object.getOwnPropertyDescriptor, c = Object.getOwnPropertyNames, l = Object.getPrototypeOf, u = Object.prototype.hasOwnProperty, d = (e, t) => {
		for (var n in t) o(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, f = (e, t, n, r) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let i of c(t)) !u.call(e, i) && i !== n && o(e, i, {
			get: () => t[i],
			enumerable: !(r = s(t, i)) || r.enumerable
		});
		return e;
	}, m = (e, t, n) => (n = e == null ? {} : r(l(e)), f(t || !e || !e.__esModule ? o(n, `default`, {
		value: e,
		enumerable: !0
	}) : n, e)), h = {};
	d(h, {
		assertVercelOidcTokenResponse: () => N,
		findProjectInfo: () => P,
		getTokenPayload: () => R,
		getVercelOidcToken: () => M,
		getVercelOidcTokenFromCli: () => j,
		getVercelToken: () => D,
		isExpired: () => z,
		loadToken: () => L,
		saveToken: () => I
	}), t.exports = ((e) => f(o({}, `__esModule`, { value: !0 }), e))(h);
	var g = m((/* @__PURE__ */ i())(`path`)), _ = m((/* @__PURE__ */ i())(`fs`)), x = p(), S = v(), C = l$2(), w = y(), T = b(), E = a();
	async function D(e) {
		let t = (0, S.getGlobalPathConfig)(), n = (0, S.tryReadAuthConfig)(t);
		if (!n || !n.token && !n.refreshToken) throw new E.AccessTokenMissingError();
		if (O(n, e?.expirationBufferMs)) return n.token;
		if (!n.refreshToken) throw (0, S.writeAuthConfig)(t, {}), new E.RefreshAccessTokenFailedError(`No refresh token available`);
		try {
			let e = await (0, T.refreshTokenRequest)({ refresh_token: n.refreshToken }), [r, i] = await (0, T.processTokenResponse)(e);
			if (r || !i) throw (0, S.writeAuthConfig)(t, {}), new E.RefreshAccessTokenFailedError(r);
			let a = {
				token: i.access_token,
				expiresAt: Math.floor(Date.now() / 1e3) + i.expires_in,
				refreshToken: i.refresh_token || n.refreshToken
			};
			return (0, S.writeAuthConfig)(t, a), a.token;
		} catch (e) {
			throw (0, S.writeAuthConfig)(t, {}), e instanceof E.AccessTokenMissingError || e instanceof E.RefreshAccessTokenFailedError ? e : new E.RefreshAccessTokenFailedError(e);
		}
	}
	function O(e, t = 0) {
		if (!e.token) return !1;
		if (typeof e.expiresAt != `number`) return !0;
		let n = Math.floor(Date.now() / 1e3), r = t / 1e3;
		return e.expiresAt >= n + r;
	}
	let k = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
	function A(e, t) {
		if (!k.test(e)) throw new C.VercelOidcTokenError(`Failed to refresh OIDC token: ${JSON.stringify(e)} is not a valid ${t} ID or name. Try re-linking your project with \`vc link\``);
	}
	async function j(e, t) {
		A(e, `project`), t && A(t, `team`);
		let n = [
			`project`,
			`token`,
			e,
			`--format=json`
		];
		t && n.push(`--scope`, t);
		try {
			let { stdout: e } = await (0, x.execVercelCli)(n, { localBin: !1 }), t;
			if (typeof e != `string`) throw new C.VercelOidcTokenError("Failed to refresh OIDC token: `vercel project token` did not return stdout");
			try {
				t = JSON.parse(e);
			} catch {
				throw new C.VercelOidcTokenError("Failed to refresh OIDC token: `vercel project token` returned invalid JSON: " + e);
			}
			return N(t), t;
		} catch (e) {
			if (e instanceof C.VercelOidcTokenError) throw e;
			let t = e instanceof Error ? e.message : ``, n = e instanceof x.VercelCliError ? e.stderr?.trim() : void 0;
			throw n && !t.includes(n) && (t = `${t}
${n}`.trim()), new C.VercelOidcTokenError(t ? `Failed to refresh OIDC token with the Vercel CLI: ${t}` : `Failed to refresh OIDC token with the Vercel CLI`, e);
		}
	}
	async function M(e, t, n) {
		let r = `https://api.vercel.com/v1/projects/${t}/token?source=vercel-oidc-refresh${n ? `&teamId=${n}` : ``}`, i = await fetch(r, {
			method: `POST`,
			headers: { Authorization: `Bearer ${e}` }
		});
		if (!i.ok) throw new C.VercelOidcTokenError(`Failed to refresh OIDC token: ${i.statusText}`);
		let a = await i.json();
		return N(a), a;
	}
	function N(e) {
		if (!e || typeof e != `object`) throw TypeError(`Vercel OIDC token is malformed. Expected an object.`);
		if (!(`token` in e) || typeof e.token != `string`) throw TypeError(`Vercel OIDC token is malformed. Expected a string-valued token property.`);
	}
	function P() {
		let e = (0, w.findRootDir)();
		if (!e) throw new C.VercelOidcTokenError("Unable to find project root directory. Have you linked your project with `vc link?`");
		let t = g.join(e, `.vercel`, `project.json`);
		if (!_.existsSync(t)) throw new C.VercelOidcTokenError("project.json not found, have you linked your project with `vc link?`");
		let n = JSON.parse(_.readFileSync(t, `utf8`));
		if (typeof n.projectId != `string` && typeof n.orgId != `string`) throw TypeError("Expected a string-valued projectId property. Try running `vc link` to re-link your project.");
		return {
			projectId: n.projectId,
			teamId: n.orgId
		};
	}
	function F(e, t) {
		return A(t, `project`), g.join(e, `com.vercel.token`, `${t}.json`);
	}
	function I(e, t) {
		let n = (0, w.getUserDataDir)();
		if (!n) throw new C.VercelOidcTokenError(`Unable to find user data directory. Please reach out to Vercel support.`);
		let r = F(n, t), i = JSON.stringify(e);
		_.mkdirSync(g.dirname(r), {
			mode: 504,
			recursive: !0
		}), _.writeFileSync(r, i), _.chmodSync(r, 432);
	}
	function L(e) {
		let t = (0, w.getUserDataDir)();
		if (!t) throw new C.VercelOidcTokenError(`Unable to find user data directory. Please reach out to Vercel support.`);
		let n = F(t, e);
		if (!_.existsSync(n)) return null;
		let r = JSON.parse(_.readFileSync(n, `utf8`));
		return N(r), r;
	}
	function R(e) {
		let t = e.split(`.`);
		if (t.length !== 3) throw new C.VercelOidcTokenError(`Invalid token.`);
		let n = t[1].replace(/-/g, `+`).replace(/_/g, `/`), r = n.padEnd(n.length + (4 - n.length % 4) % 4, `=`);
		return JSON.parse(Buffer.from(r, `base64`).toString(`utf8`));
	}
	function z(e, t = 0) {
		return e.exp * 1e3 < Date.now() + t;
	}
}));
export { a, g, p, v, x };
