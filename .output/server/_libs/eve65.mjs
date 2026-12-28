function formatDuration(e) {
	if (e < 1e3) return `${String(Math.max(0, Math.round(e)))}ms`;
	let t = Math.round(e / 1e3);
	let n = Math.floor(t / 3600);
	let r = Math.floor(t % 3600 / 60);
	let i = t % 60;
	let a = [];
	return n > 0 && a.push(`${String(n)}h`), r > 0 && a.push(`${String(r)}m`), i > 0 && a.push(`${String(i)}s`), a.join(` `);
}
const TASK_SYSTEM_BLOCK_OPENING = `Tasks
- A call that returns "Started task <id>" is a task: it keeps working while you continue. Every agent call is a task.
- Each result arrives once, in a <task_result> message. Until then you know nothing about it, so don't guess or report its result.
- Ending your reply doesn't end your turn. While tasks work, eve holds your turn and calls you again with each result.`;
const TASK_SYSTEM_BLOCK_CLOSING = `- Don't redo work you delegated. Never use sleep or shell commands to wait for a task.
- To correct or continue an agent, or any task that accepts more input, call its tool again with its taskId. A new message never stops your tasks: answer it if it asks you something, decide whether it changes the work, then keep each task, correct an agent by taskId, or stop a task with eve__task_cancel.
- status="waiting_on_person" means the task is paused on a request the person answers in their own card (waitingOn names its kind). Don't redo or re-ask it; if the person asks about that work, tell them it is waiting on their answer.`;
const TASK_SYSTEM_BLOCK = `${TASK_SYSTEM_BLOCK_OPENING}
- If the person asked for the result, or you have nothing to tell them until it arrives, call eve__task_wait. Start every independent task first, then wait; do not send an interim confirmation in place of the requested result.
- If the person should hear from you now, for example to confirm work is underway when they don't need the result yet, reply. When results arrive, report them without repeating yourself.
${TASK_SYSTEM_BLOCK_CLOSING}`;
const FINAL_REPLY_TASK_SYSTEM_BLOCK = `${TASK_SYSTEM_BLOCK_OPENING}
- Only your final reply reaches your caller. While tasks work, call eve__task_wait instead of replying. Start every independent task first, then wait.
${TASK_SYSTEM_BLOCK_CLOSING}`;
function renderTaskReceipt(e) {
	let t = `Started task ${e.id}. Its result will arrive in a <task_result> message.`;
	return e.resumable ? `${t} To send it another message, call ${e.tool} again with taskId ${e.id}.` : t;
}
function renderTaskSentReceipt(e) {
	return `Sent to task ${e}. Its reply will arrive in a <task_result> message.`;
}
function renderUnknownTaskError(e, t) {
	return `No task "${e}" is available to ${t}: it may have ended or belong to another tool. Start a new one by calling ${t} without taskId.`;
}
function renderUnknownCancelTaskError(e) {
	return `No task "${e}" is in this session. Copy an id from a "Started task" receipt or the [Tasks] note.`;
}
function renderTaskCancelResult(e, t) {
	return t.status === `already_finished` ? `${e} had no work to stop.` : t.resumable ? `Stopped ${e}'s current work; it won't report back. To give it new work, call ${t.tool} again with taskId ${e}.` : `Stopped ${e}; it won't report back.`;
}
function renderTooManyTasksError(e, t) {
	return `${String(e)} tasks are already working (${t.join(`, `)}). Wait with eve__task_wait or stop one with eve__task_cancel, then try again.`;
}
function renderFinalOutputWhileWorkingError(e) {
	return `You can't give your final reply while tasks you started are working (${e.join(`, `)}). Wait for their results with eve__task_wait, or stop a task with eve__task_cancel, then call eve__reply.`;
}
function renderTaskWaitResult(e, t) {
	switch (e.status) {
		case `settled`: return renderSettledWait(e.settled, e.working, e.awaiting);
		case `timeout`: {
			let n = [`Stopped waiting after ${formatDuration(t)}; ${countTasks(e, `is`)}.`];
			return e.working.length > 0 && n.push(resultsArriveLater(e.working.length)), e.awaiting.length > 0 && n.push(e.awaiting.length === 1 ? `The waiting task continues once they answer; don't redo or re-ask it.` : `The waiting tasks continue once they answer; don't redo or re-ask them.`), n.join(` `);
		}
		case `interrupt`: {
			let n = `A new message arrived, so the wait ended after ${formatDuration(t)}; ${countTasks(e, `was`)}.`;
			if (e.working.length === 0) return `${n} Read the message and answer it; the [Tasks] note shows whether ${e.awaiting.length === 1 ? `that task still waits` : `those tasks still wait`}.`;
			let r = `${n} Read the message, answer it if it asks you something, and decide whether it changes this work: ${interruptChoices(e.working.length)}`;
			if (e.awaiting.length === 0) return r;
			return `${r} The [Tasks] note shows whether ${e.awaiting.length === 1 ? `the waiting task still waits` : `the waiting tasks still wait`}.`;
		}
	}
}
function countTasks(e, t) {
	return joinList([...e.working.length > 0 || e.awaiting.length === 0 ? [countWorking(e.working)] : [], ...e.awaiting.length > 0 ? [countAwaiting(e.awaiting, t)] : []]);
}
function renderSettledWait(e, t, n) {
	if (e.length === 0 && t.length === 0 && n.length === 0) return `No tasks are working.`;
	let r = [];
	if (e.length > 0) {
		let t = e.map((e) => `${e.id} ${e.status}`);
		let n = e.length === 1 ? `its result follows` : `their results follow`;
		r.push(`${joinList(t)}; ${n}.`);
	}
	if (t.length > 0) {
		r.push(`${capitalize(countWorking(t))}: ${t.join(`, `)}.`);
		let e = t.length === 1 ? `its result` : `their results`;
		r.push(`If your reply needs ${e}, call eve__task_wait again before replying.`);
	}
	return n.length > 0 && r.push(`${capitalize(countAwaiting(n, `is`))}.`), r.join(` `);
}
function countWorking(e) {
	return e.length === 1 ? `1 task is still working` : `${String(e.length)} tasks are still working`;
}
function countAwaiting(e, t) {
	let n = e.map((e) => `${e.id} (${joinList(e.waitingOn)})`).join(`, `);
	if (e.length === 1) return `1 task ${t} waiting on the person's answer: ${n}`;
	let r = t === `is` ? `are` : `were`;
	return `${String(e.length)} tasks ${r} waiting on the person's answers: ${n}`;
}
function resultsArriveLater(e) {
	return e === 1 ? `Its result arrives before your turn ends; wait again only if you need it now.` : `Their results arrive before your turn ends; wait again only if you need them now.`;
}
function interruptChoices(e) {
	return `${e === 1 ? `keep the task` : `keep the tasks`}, call an agent again with its taskId to correct it, or stop a task with eve__task_cancel.`;
}
function renderTaskResults(e) {
	let t = {
		bytes: 51200,
		lines: 2e3
	};
	return e.map((e) => {
		let n = function(e, t) {
			let n = new TextEncoder();
			let r = e.split(`
`);
			let i = [];
			for (let e of r) {
				let r = n.encode(e).byteLength + 1;
				if (t.lines === 0 || r > t.bytes) {
					let r = t.lines === 0 ? `` : cutToBytes(n, e, t.bytes - 1);
					r !== `` && i.push(r), i.push(`[truncated]`), t.lines = 0, t.bytes = 0;
					break;
				}
				i.push(e), --t.lines, t.bytes -= r;
			}
			return i.join(`
`);
		}(e.body.replaceAll(`</task_result`, `<\\/task_result`), t);
		return `<task_result ${`id="${escapeAttribute(e.taskId)}" tool="${escapeAttribute(e.tool)}" status="${e.status}"`}>${n}</task_result>`;
	}).join(`
`);
}
const TASK_RESULT_BLOCK = /<task_result id="([^"]*)" tool="([^"]*)" status="(completed|failed)">([\s\S]*?)<\/task_result>/g;
function readTaskResults(e) {
	return [...e.matchAll(TASK_RESULT_BLOCK)].map(([, e, t, n, r]) => ({
		body: r.replaceAll(`<\\/task_result`, `</task_result`),
		status: n,
		taskId: e,
		tool: t
	}));
}
function cutToBytes(e, t, n) {
	if (n <= 0) return ``;
	let { read: r } = e.encodeInto(t, new Uint8Array(n));
	return t.slice(0, r);
}
function renderModelOutputText(e) {
	if (typeof e == `string`) return e;
	if (function(e) {
		if (typeof e != `object` || !e) return !1;
		let t = Reflect.get(e, `type`);
		return (t === `text` || t === `error-text` || t === `json` || t === `error-json` || t === `content`) && `value` in e;
	}(e)) switch (e.type) {
		case `text`:
		case `error-text`: return String(e.value);
		case `json`:
		case `error-json`: return JSON.stringify(e.value);
		case `content`: return renderContentParts(e.value);
	}
	return JSON.stringify(e ?? null);
}
function renderContentParts(e) {
	return Array.isArray(e) ? e.map((e) => e.type === `text` ? String(e.text) : `[file: ${typeof e.filename == `string` ? e.filename : String(e.mediaType)}]`).join(`
`) : ``;
}
function renderTasksNote(e) {
	let t = ["[Tasks]", `<tasks>`];
	for (let n of e.working) {
		let e = n.waitingOn === void 0 || n.waitingOn.length === 0 ? `status="working"` : `status="waiting_on_person" waitingOn="${escapeAttribute(n.waitingOn.join(` `))}"`;
		t.push(`<task ${listedTaskAttributes(n)} ${e}/>`);
	}
	if (t.push(`</tasks>`), e.idle.length > 0) {
		t.push(`<idle>`);
		for (let n of e.idle) t.push(`<task ${listedTaskAttributes(n)}/>`);
		t.push(`</idle>`);
	}
	return t.join(`
`);
}
function listedTaskAttributes(e) {
	return `id="${escapeAttribute(e.id)}" tool="${escapeAttribute(e.tool)}"`;
}
function joinList(e) {
	return e.length <= 1 ? e.join(``) : `${e.slice(0, -1).join(`, `)} and ${e.at(-1)}`;
}
function capitalize(e) {
	return e.charAt(0).toUpperCase() + e.slice(1);
}
function escapeAttribute(e) {
	return e.replaceAll(`&`, `&amp;`).replaceAll(`"`, `&quot;`).replaceAll(`<`, `&lt;`).replaceAll(`>`, `&gt;`);
}
export { FINAL_REPLY_TASK_SYSTEM_BLOCK, TASK_SYSTEM_BLOCK, formatDuration, readTaskResults, renderFinalOutputWhileWorkingError, renderModelOutputText, renderTaskCancelResult, renderTaskReceipt, renderTaskResults, renderTaskSentReceipt, renderTaskWaitResult, renderTasksNote, renderTooManyTasksError, renderUnknownCancelTaskError, renderUnknownTaskError };
