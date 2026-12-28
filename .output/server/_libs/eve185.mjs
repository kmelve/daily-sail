import { number, object, string } from "./zod4.mjs";
import { cause, conforming, envelopeOf, errorInfo, id, known } from "./eve184.mjs";
const traceContext = object({
	spanId: string(),
	traceFlags: number().int(),
	traceId: string()
});
const sessionStartedData = conforming()(object({
	parent: object({
		callId: id,
		sessionId: id
	}).optional(),
	predecessor: object({ sessionId: id }).optional(),
	runtime: object({
		agentId: string(),
		agentName: string().optional(),
		build: object({
			deployedAt: string().optional(),
			gitBranch: string().optional(),
			gitSha: string().optional()
		}).optional(),
		eveVersion: string()
	}).optional(),
	trace: traceContext.optional()
}));
const sessionEndedData = conforming()(object({
	cause: cause.optional(),
	error: errorInfo.optional(),
	outcome: known()
}));
const sessionSchemas = {
	"session.ended": envelopeOf(`session.ended`, sessionEndedData),
	"session.started": envelopeOf(`session.started`, sessionStartedData)
};
export { sessionSchemas, traceContext };
