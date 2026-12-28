import { DiagConsoleLogger, DiagLogLevel, SamplingDecision, SeverityNumber, ValueType, createNoopLogger, dist_exports, logs, src_default } from "./opentelemetry__api.mjs";
import { ROOT_CONTEXT, context, createContextKey, createTraceState } from "./opentelemetry__api2.mjs";
import { baggageEntryMetadataFromString, defaultTextMapGetter, defaultTextMapSetter, propagation } from "./opentelemetry__api3.mjs";
import { TraceFlags, createNoopMeter, metrics } from "./opentelemetry__api4.mjs";
import { INVALID_SPANID, INVALID_SPAN_CONTEXT, INVALID_TRACEID, ProxyTracer, ProxyTracerProvider, SpanKind, SpanStatusCode, isSpanContextValid, isValidSpanId, isValidTraceId, trace } from "./opentelemetry__api5.mjs";
import { diag } from "./opentelemetry__api6.mjs";
export { DiagConsoleLogger, DiagLogLevel, INVALID_SPANID, INVALID_SPAN_CONTEXT, INVALID_TRACEID, ProxyTracer, ProxyTracerProvider, ROOT_CONTEXT, SamplingDecision, SeverityNumber, SpanKind, SpanStatusCode, TraceFlags, ValueType, baggageEntryMetadataFromString, context, createContextKey, createNoopLogger, createNoopMeter, createTraceState, src_default as default, defaultTextMapGetter, defaultTextMapSetter, diag, dist_exports, isSpanContextValid, isValidSpanId, isValidTraceId, logs, metrics, propagation, trace };
