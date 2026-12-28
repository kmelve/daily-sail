function isSubagentAdapterState(e) {
	return typeof e != `object` || !e ? !1 : typeof e.callId == `string` && e.callId.length > 0 && typeof e.parentContinuationToken == `string` && e.parentContinuationToken.length > 0 && typeof e.parentSessionId == `string` && typeof e.subagentName == `string` && e.subagentName.length > 0;
}
export { isSubagentAdapterState };
