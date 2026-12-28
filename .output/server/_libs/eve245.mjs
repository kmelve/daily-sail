import { prettifyError } from "./zod.mjs";
import { _enum, array, literal, never, number, object, record, string, union, unknown } from "./zod4.mjs";
import { cause, conforming, envelopeOf, errorInfo, id, jsonObject, jsonValue, known, principal, usage, userPart, valueReference } from "./eve184.mjs";
import { interactionSchemas } from "./eve188.mjs";
import { sessionSchemas, traceContext } from "./eve185.mjs";
const owner$1 = conforming()(union([
	object({ runId: id }),
	object({ callId: id }),
	object({ turnId: id })
]));
const clearedBySchema = conforming()(union([object({ policy: string() }), object({ interactionId: id })]));
const callSchemas = {
	"call.requested": envelopeOf(`call.requested`, conforming()(object({
		callId: id,
		capability: object({
			kind: known(),
			name: string(),
			remote: literal(!0).optional(),
			label: string().optional(),
			hidden: literal(!0).optional()
		}),
		input: jsonValue.optional(),
		inputError: errorInfo.optional(),
		inputRef: valueReference.optional(),
		owner: owner$1
	}))),
	"call.settled": envelopeOf(`call.settled`, conforming()(object({
		callId: id,
		cause: cause.optional(),
		error: errorInfo.optional(),
		outcome: known(),
		output: jsonValue.optional(),
		outputOf: object({ callId: id }).optional(),
		outputRef: valueReference.optional(),
		reason: string().optional(),
		label: string().optional()
	}))),
	"call.started": envelopeOf(`call.started`, conforming()(object({
		callId: id,
		clearedBy: clearedBySchema.optional(),
		taskId: id.optional()
	})))
};
const callProgressSchemas = {
	"call.input": envelopeOf(`call.input`, conforming()(object({
		callId: id,
		delta: string(),
		kind: known().optional(),
		name: string().optional()
	}))),
	"call.progress": envelopeOf(`call.progress`, conforming()(object({
		callId: id,
		output: jsonValue,
		label: string().optional()
	})))
};
const childSchemas = {
	"child.opened": envelopeOf(`child.opened`, conforming()(object({
		name: string(),
		owner: union([object({ callId: id }), object({ taskId: id })]),
		sessionId: id,
		stream: string()
	}))),
	"child.sent": envelopeOf(`child.sent`, conforming()(object({
		callId: id,
		childDeliveryId: id,
		sessionId: id
	})))
};
const contentSchemas = { "content.completed": envelopeOf(`content.completed`, conforming()(object({
	fallbackText: string().optional(),
	interrupted: literal(!0).optional(),
	kind: string(),
	mediaType: string().optional(),
	partId: id,
	phase: string(),
	runId: id.optional(),
	value: jsonValue.optional(),
	valueRef: valueReference.optional()
}))) };
const contentProgressSchemas = { "content.delta": envelopeOf(`content.delta`, conforming()(object({
	delta: string(),
	kind: string().optional(),
	partId: id
}))) };
const contextSchemas = {
	"context.settled": envelopeOf(`context.settled`, conforming()(object({
		changeId: id,
		error: errorInfo.optional(),
		kind: string(),
		outcome: known(),
		selects: object({ turnId: id }).nullable().optional()
	}))),
	"context.started": envelopeOf(`context.started`, conforming()(object({
		cause: cause.optional(),
		changeId: id,
		kind: string(),
		trigger: object({ inputTokens: number().int().nonnegative() }).optional(),
		turnId: id.optional()
	})))
};
const dataPayloadSchema = conforming()(object({
	id: id.optional(),
	kind: string().min(1),
	value: jsonValue
}));
const dataSchemas = { "data.emitted": envelopeOf(`data.emitted`, dataPayloadSchema) };
const deliverySource = conforming()(union([
	object({
		channel: string(),
		channelName: string().optional(),
		scheduleId: string().optional(),
		hook: string().optional()
	}),
	object({ control: string() }),
	object({ callback: string() })
]));
const importedTextPart = conforming()(object({
	text: string(),
	type: literal(`text`)
}));
const importedFilePart = conforming()(object({
	filename: string().optional(),
	mediaType: string(),
	size: number().optional(),
	type: literal(`file`),
	unavailable: literal(!0).optional(),
	url: string().optional()
}));
const importedToolPart = conforming()(union([object({
	error: never().optional(),
	input: jsonObject.optional(),
	name: string(),
	output: jsonValue,
	type: literal(`tool`)
}), object({
	error: string(),
	input: jsonObject.optional(),
	name: string(),
	output: never().optional(),
	type: literal(`tool`)
})]));
const importedPart = conforming()(union([
	importedTextPart,
	importedFilePart,
	importedToolPart
]));
const importedMessage = conforming()(object({
	id: string().optional(),
	parts: array(importedPart).optional(),
	role: _enum([`user`, `assistant`]),
	text: string()
}));
const deliverySchemas = {
	"delivery.admitted": envelopeOf(`delivery.admitted`, conforming()(object({
		deliveryId: id,
		metadata: jsonObject.optional(),
		principal: principal.optional(),
		reply: literal(!0).optional(),
		source: deliverySource.optional()
	}))),
	"delivery.consumed": envelopeOf(`delivery.consumed`, conforming()(object({
		deliveryId: id,
		history: array(importedMessage).optional(),
		parts: array(userPart),
		turnId: id
	}))),
	"delivery.settled": envelopeOf(`delivery.settled`, conforming()(object({
		deliveryId: id,
		outcome: known(),
		reason: string().optional(),
		turnId: id.optional()
	})))
};
const attempt = number().int().nonnegative();
const owner = conforming()(union([object({ turnId: id }), object({ changeId: id })]));
const modelSchemas = {
	"model.requested": envelopeOf(`model.requested`, conforming()(object({
		owner,
		runId: id
	}))),
	"model.retried": envelopeOf(`model.retried`, conforming()(object({
		attempt,
		error: errorInfo,
		runId: id
	}))),
	"model.settled": envelopeOf(`model.settled`, conforming()(object({
		error: errorInfo.optional(),
		finishReason: string().optional(),
		generationId: string().optional(),
		outcome: known(),
		providerMetadata: record(string(), record(string(), unknown())).optional(),
		responseModelId: string().optional(),
		runId: id
	}))),
	"model.started": envelopeOf(`model.started`, conforming()(object({
		attempt,
		modelId: string(),
		runId: id
	})))
};
const responseSchemas = {
	"response.admitted": envelopeOf(`response.admitted`, conforming()(object({ responseId: id }))),
	"response.settled": envelopeOf(`response.settled`, conforming()(object({
		outcome: known(),
		reason: string().optional(),
		responseId: id
	}))),
	"response.submitted": envelopeOf(`response.submitted`, conforming()(object({
		deliveryId: id,
		interactionId: id,
		responseId: id,
		value: object({
			optionId: string().optional(),
			text: string().optional()
		}).optional()
	})))
};
const taskSchemas = {
	"task.ended": envelopeOf(`task.ended`, conforming()(object({
		error: errorInfo.optional(),
		outcome: known(),
		reason: string().optional(),
		taskId: id
	}))),
	"task.started": envelopeOf(`task.started`, conforming()(object({
		kind: string(),
		name: string(),
		startedBy: object({ callId: id }),
		taskId: id
	})))
};
const turnSchemas = {
	"turn.paused": envelopeOf(`turn.paused`, conforming()(object({
		awaiting: array(object({ interactionId: id })),
		turnId: id
	}))),
	"turn.settled": envelopeOf(`turn.settled`, conforming()(object({
		cause: cause.optional(),
		error: errorInfo.optional(),
		outcome: known(),
		reply: array(id).optional(),
		turnId: id
	}))),
	"turn.started": envelopeOf(`turn.started`, conforming()(object({
		cause,
		follows: id.nullable(),
		metadata: jsonObject.optional(),
		trace: traceContext.optional(),
		turnId: id
	})))
};
const usageSchemas = { "usage.recorded": envelopeOf(`usage.recorded`, conforming()(object({
	kind: string(),
	owner: union([
		object({ runId: id }),
		object({ callId: id }),
		object({ changeId: id })
	]).optional(),
	usage
}))) };
const FACT_SCHEMAS = {
	...sessionSchemas,
	...deliverySchemas,
	...turnSchemas,
	...modelSchemas,
	...contentSchemas,
	...callSchemas,
	...taskSchemas,
	...interactionSchemas,
	...responseSchemas,
	...childSchemas,
	...contextSchemas,
	...dataSchemas,
	...usageSchemas
};
const PROGRESS_SCHEMAS = {
	...contentProgressSchemas,
	...callProgressSchemas
};
function schemaViolation(e, t) {
	let n = typeof e == `object` && e ? e.type : void 0;
	if (typeof n != `string`) return `A ${t} has no type.`;
	let r = (t === `fact` ? FACT_SCHEMAS : PROGRESS_SCHEMAS)[n];
	if (r === void 0) return;
	let i = r.safeParse(e);
	return i.success ? void 0 : `${n}: ${prettifyError(i.error)}`;
}
export { FACT_SCHEMAS, PROGRESS_SCHEMAS, schemaViolation };
