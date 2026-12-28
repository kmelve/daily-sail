import { Ar, installProviderOnlyInstrumentationRuntime, tt } from "./eve192.mjs";
import { contentFilteringProcessor, createLocalTracesProcessor, et, resolveLocalTracesExportPolicy } from "./eve117.mjs";
import { TraceFlags } from "./opentelemetry__api4.mjs";
import { context, createContextKey } from "./opentelemetry__api2.mjs";
import { createLogger, formatError } from "./eve18.mjs";
import { getInstrumentationRuntime } from "./eve23.mjs";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
import { eveGlobal } from "./eve.mjs";
const PROVIDER = Symbol.for(`eve.instrumentation.provider`);
const OTEL_DECLARATION = Symbol.for(`eve.instrumentation.otel`);
function isOtelDeclaration(e) {
	return typeof e == `object` && !!e && e[OTEL_DECLARATION] === !0;
}
const SUPPRESS_TRACING_KEY = createContextKey(`OpenTelemetry SDK Context Key SUPPRESS_TRACING`);
const DEFAULTS = {
	exportTimeoutMillis: 3e4,
	maxExportBatchSize: 512,
	maxQueueSize: 2048,
	scheduledDelayMillis: 5e3
};
function transitionBatchProcessor(e, t) {
	switch (t.type) {
		case `schedule-timer`:
			if (e.status !== `running`) throw Error(`Cannot schedule span drain timer in "${e.status}" state.`);
			if (e.timer !== void 0) throw Error(`Span drain timer is already scheduled.`);
			return {
				...e,
				timer: t.timer
			};
		case `clear-timer`: return e.status === `running` ? (e.timer !== void 0 && clearTimeout(e.timer), {
			...e,
			timer: void 0
		}) : e;
		case `set-pending`:
			if (e.status !== `running`) throw Error(`Cannot schedule span drain in "${e.status}" state.`);
			return {
				...e,
				pending: t.pending
			};
		case `shutdown`: return e.status === `stopped` ? e : (e.timer !== void 0 && clearTimeout(e.timer), {
			status: `stopped`,
			shutdownPromise: t.shutdownPromise
		});
	}
}
function batchSpanProcessor(e, t = {}) {
	let report = (e, n) => {
		try {
			t.diagnostic?.(e, n);
		} catch {}
	};
	let n = t.exportTimeoutMillis ?? DEFAULTS.exportTimeoutMillis;
	let r = t.maxExportBatchSize ?? DEFAULTS.maxExportBatchSize;
	let i = t.maxQueueSize ?? DEFAULTS.maxQueueSize;
	let a = t.scheduledDelayMillis ?? DEFAULTS.scheduledDelayMillis;
	let o = {
		status: `running`,
		buffer: [],
		timer: void 0,
		pending: Promise.resolve()
	};
	function drain() {
		return o.status === `running` ? waitForExporter(pendingDrain(o), `span export`).then(() => void 0) : Promise.resolve();
	}
	async function exportBatch(t) {
		try {
			await new Promise((n, r) => {
				try {
					context.with(context.active().setValue(SUPPRESS_TRACING_KEY, !0), () => {
						e.export(t, (e) => {
							e.code === 0 ? n() : r(e.error ?? Error(`Span export failed.`));
						});
					});
				} catch (e) {
					r(e instanceof Error ? e : Error(String(e)));
				}
			});
		} catch (e) {
			report(`span export failed`, { error: e });
		}
	}
	return {
		async forceFlush() {
			o.status === `running` && await waitForExporter(pendingDrain(o), `span export`) && e.forceFlush !== void 0 && await waitForExporter(settleExporter(`exporter flush`, e.forceFlush), `exporter flush`);
		},
		onEnd(e) {
			o.status === `running` && function(e) {
				if (typeof e != `object` || !e || !(`spanContext` in e)) return !1;
				let t = e.spanContext;
				if (typeof t != `function`) return !1;
				let n = Reflect.apply(t, e, []);
				return typeof n.traceFlags == `number` && (n.traceFlags & TraceFlags.SAMPLED) === TraceFlags.SAMPLED;
			}(e) && (o.buffer.length >= i || (o.buffer.push(e), o.buffer.length >= r ? drain() : function() {
				if (o.status !== `running` || o.timer !== void 0) return;
				let e = setTimeout(() => {
					o.status === `running` && (o = transitionBatchProcessor(o, { type: `clear-timer` }), drain());
				}, a);
				e.unref?.(), o = transitionBatchProcessor(o, {
					type: `schedule-timer`,
					timer: e
				});
			}()));
		},
		onStart() {},
		shutdown() {
			if (o.status === `stopped`) return o.shutdownPromise;
			let t = pendingDrain(o);
			let n = (async () => {
				await waitForExporter(t, `span export`) ? await waitForExporter(settleExporter(`exporter shutdown`, e.shutdown), `exporter shutdown`) : t.then(() => settleExporter(`exporter shutdown`, e.shutdown));
			})();
			return o = transitionBatchProcessor(o, {
				type: `shutdown`,
				shutdownPromise: n
			}), n;
		}
	};
	function pendingDrain(e) {
		o = transitionBatchProcessor(o, { type: `clear-timer` });
		let { buffer: t } = e;
		let n = e.pending.then(async () => {
			for (; t.length > 0;) await exportBatch(t.splice(0, r));
		});
		return o = transitionBatchProcessor(o, {
			type: `set-pending`,
			pending: n
		}), n;
	}
	async function waitForExporter(e, t) {
		let r;
		let i = new Promise((e) => {
			r = setTimeout(() => {
				report(`${t} timed out; preserving exporter serialization`, { timeoutMillis: n }), e(!1);
			}, n), r.unref?.();
		});
		let a = e.then(() => !0);
		try {
			return await Promise.race([a, i]);
		} finally {
			clearTimeout(r);
		}
	}
	async function settleExporter(t, n) {
		try {
			await n.call(e);
		} catch (e) {
			report(`${t} failed`, { error: e });
		}
	}
}
const VERCEL_REQUEST_CONTEXT = Symbol.for(`@vercel/request-context`);
const log$1 = createLogger(`tracing.vercel-runtime-span-exporter`);
function vercelRuntimeSpanExporter() {
	return {
		export(e, t) {
			let n = globalThis[VERCEL_REQUEST_CONTEXT]?.get()?.telemetry;
			if (n === void 0) t({ code: 0 });
			else try {
				let r = et.serializeRequest([...e]);
				if (r === void 0) throw Error(`Failed to serialize spans.`);
				n.reportSpans(JSON.parse(new TextDecoder().decode(r))), t({ code: 0 });
			} catch (e) {
				t({
					code: 1,
					error: e instanceof Error ? e : Error(String(e))
				});
			}
		},
		forceFlush: async () => void 0,
		shutdown: async () => void 0
	};
}
function vercelRuntimeSpanProcessor() {
	let e = vercelRuntimeSpanExporter();
	let t = !1;
	return {
		forceFlush: () => e.forceFlush?.() ?? Promise.resolve(),
		onEnd(n) {
			!t && function(e) {
				if (typeof e != `object` || !e || !(`spanContext` in e)) return !1;
				let t = e.spanContext;
				if (typeof t != `function`) return !1;
				let n = Reflect.apply(t, e, []);
				return typeof n.traceFlags == `number` && (n.traceFlags & TraceFlags.SAMPLED) === TraceFlags.SAMPLED;
			}(n) && e.export([n], (e) => {
				e.code !== 0 && log$1.warn(`Agent Runs export failed`, { error: formatError(e.error ?? Error(`Span export failed.`)) });
			});
		},
		onStart() {},
		async shutdown() {
			t = !0, await e.shutdown();
		}
	};
}
const log = createLogger(`tracing.export`);
const OTEL_INTEGRATION = Symbol.for(`eve.instrumentation.otel-integration`);
const OTEL_MANAGED = Symbol.for(`eve.instrumentation.otel-managed`);
function managedOtelIntegration(e = {}) {
	return {
		...createOtelIntegration(e),
		[OTEL_MANAGED]: !0
	};
}
function parseOtlpHeaders(e) {
	let t = {};
	if (e === void 0 || e.trim().length === 0) return t;
	for (let n of e.split(`,`)) {
		let e = n.indexOf(`=`);
		if (e <= 0) continue;
		let r = n.slice(0, e).trim();
		let i = n.slice(e + 1).trim();
		if (r.length === 0) continue;
		let a = r;
		let o = i;
		try {
			a = decodeURIComponent(r), o = decodeURIComponent(i);
		} catch {}
		t[a] = o;
	}
	return t;
}
function buildEnvOtlpTraceExporter(e = process.env) {
	let t = e.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT?.trim();
	let n = e.OTEL_EXPORTER_OTLP_ENDPOINT?.trim();
	let r = t !== void 0 && t.length > 0 ? t : n !== void 0 && n.length > 0 ? `${n.replace(/\/+$/u, ``)}/v1/traces` : void 0;
	if (r === void 0) return;
	let i = {
		...parseOtlpHeaders(e.OTEL_EXPORTER_OTLP_HEADERS),
		...parseOtlpHeaders(e.OTEL_EXPORTER_OTLP_TRACES_HEADERS)
	};
	let a = (e.OTEL_EXPORTER_OTLP_TRACES_PROTOCOL?.trim() || e.OTEL_EXPORTER_OTLP_PROTOCOL?.trim() || `http/protobuf`).toLowerCase();
	let o = Object.keys(i).length > 0 ? {
		headers: i,
		url: r
	} : { url: r };
	if (a === `http/json`) return new Ar(o);
	if (a === `http/protobuf`) return new tt(o);
	log.warn(`Skipping OTEL_EXPORTER_OTLP_ENDPOINT trace exporter fallback: unsupported protocol "${a}". Use "http/protobuf" or "http/json", or pass an explicit traceExporter.`, {
		protocol: a,
		url: r
	});
}
function createOtelIntegration(e) {
	assertNoRemovedContentOptions(e);
	let t = e.spanProcessors ?? [];
	let n = e.traceExporter === void 0 ? t : [...t, batchSpanProcessor(e.traceExporter, { diagnostic: (e, t) => log.warn(e, {
		...t,
		error: t.error === void 0 ? void 0 : formatError(t.error)
	}) })];
	let r = e.metricReaders ?? [];
	let i = e.traceExporter === void 0 && t.length === 0 && r.length === 0 && e.runtimeContext === void 0;
	return {
		[OTEL_INTEGRATION]: !0,
		[PROVIDER]: !0,
		...i && { envTraceFallback: { exportPolicy: e.exportPolicy } },
		metricReaders: r,
		runtimeContext: e.runtimeContext,
		spanProcessors: n.map((t) => contentFilteringProcessor(t, e.exportPolicy))
	};
}
function agentRunsIntegration(e = {}) {
	return assertNoRemovedContentOptions(e), {
		[OTEL_INTEGRATION]: !0,
		[OTEL_MANAGED]: !0,
		[PROVIDER]: !0,
		metricReaders: [],
		spanProcessors: [contentFilteringProcessor(vercelRuntimeSpanProcessor(), e.exportPolicy)]
	};
}
function assertNoRemovedContentOptions(e) {
	if (Object.hasOwn(e, `recordInputs`) || Object.hasOwn(e, `recordOutputs`)) throw Error("OpenTelemetry destination options no longer support `recordInputs` or `recordOutputs`. Use an `exportPolicy` span decision with `{ redact: true, inputs: true }`, `{ redact: true, outputs: true }`, or both.");
}
function isOtelIntegration(e) {
	return typeof e == `object` && !!e && e[OTEL_INTEGRATION] === !0;
}
function collectOtelPipeline(e) {
	let t = [];
	let n = [];
	let r = [];
	let i;
	let a = !1;
	let o = !1;
	let s;
	for (let c of e) if (isOtelIntegration(c)) a = !0, t.push(...c.spanProcessors), c[OTEL_MANAGED] !== !0 && c.spanProcessors.length > 0 && (o = !0), n.push(...c.metricReaders), c.runtimeContext !== void 0 && r.push(c.runtimeContext), c[OTEL_MANAGED] !== !0 && s === void 0 && c.envTraceFallback !== void 0 && (s = c.envTraceFallback);
	else if (isOtelDeclaration(c)) {
		if (i !== void 0) throw Error("Instrumentation declares `otel()` more than once. One process has one OpenTelemetry tracer provider, so it has one resource, one sampler, and one propagator set — declare them in a single `otel()`.");
		a = !0, i = c;
	}
	if (!o && s !== void 0) {
		let e = buildEnvOtlpTraceExporter();
		e !== void 0 && t.push(contentFilteringProcessor(batchSpanProcessor(e, { diagnostic: (e, t) => log.warn(e, {
			...t,
			error: t.error === void 0 ? void 0 : formatError(t.error)
		}) }), s.exportPolicy));
	}
	let c = i?.options ?? {};
	let l = {
		functionId: c.functionId,
		traceChannelRequests: c.traceChannelRequests === !0
	};
	return c.tracePolicy !== void 0 && Object.assign(l, { tracePolicy: c.tracePolicy }), {
		declared: a,
		configuration: {
			instrumentations: c.instrumentations,
			metricReaders: n.length > 0 ? n : void 0,
			propagators: c.propagators,
			...c.redactSpanAttributes !== void 0 && { redactSpanAttributes: c.redactSpanAttributes },
			resource: c.resource,
			sampler: c.sampler,
			spanProcessors: t
		},
		runtimeContextResolvers: r,
		settings: l
	};
}
function agentRuns(e = {}) {
	return agentRunsIntegration(e);
}
function localTraces(e = {}) {
	return managedOtelIntegration({
		...e,
		exportPolicy: resolveLocalTracesExportPolicy(e.exportPolicy),
		spanProcessors: [createLocalTracesProcessor()]
	});
}
function providerRegistry() {
	return eveGlobal(`eve.harness-instrumentation-providers`, () => /* @__PURE__ */ new Map());
}
function seedInstrumentationProviders() {
	let e = providerRegistry();
	(process.env.VERCEL_ENV === `preview` || process.env.VERCEL_ENV === `production`) && e.set(`agent-runs`, agentRuns()), process.env["EVE_DEV_WORKER_APP_ROOT"] !== void 0 && e.set(`local`, localTraces());
}
function getInstrumentationProviders() {
	return [...providerRegistry()].sort(([e], [t]) => e.localeCompare(t)).map(([e, t]) => ({
		provider: t,
		slot: e
	}));
}
async function finalizeInstrumentationProviders(e) {
	let t = getInstrumentationProviders();
	let n = t.filter((e) => !isOtelDeclaration(e.provider) && !isOtelIntegration(e.provider)).map(toProviderDefinition);
	let r = collectOtelPipeline(t.map((e) => e.provider));
	if (!r.declared) return installProviderOnlyInstrumentationRuntime({
		providers: n,
		runtimeContextResolvers: r.runtimeContextResolvers
	});
	let { installInstrumentationRuntime: i } = await import("./_49.mjs");
	return i({
		collected: r,
		frameworkVersion: resolveInstalledPackageInfo().version,
		providers: n,
		runtimeContextResolvers: r.runtimeContextResolvers,
		serviceName: e.serviceName
	});
}
async function shutdownInstrumentationProviders() {
	await getInstrumentationRuntime()?.shutdown();
}
function toProviderDefinition(e) {
	return {
		events: e.provider.events,
		flush: e.provider.flush,
		name: e.slot,
		shutdown: e.provider.shutdown,
		stateNamespace: `authored:${e.slot}`,
		tracePolicy: e.provider.tracePolicy
	};
}
export { finalizeInstrumentationProviders, seedInstrumentationProviders, shutdownInstrumentationProviders };
