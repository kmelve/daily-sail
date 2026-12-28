const agentInfoRouteResponseKey = Symbol.for(`eve.route.agentInfoRouteResponse`);
const homeRouteMetadataKey = Symbol.for(`eve.route.homeRouteMetadata`);
const routeChannelNameKey = Symbol.for(`eve.route.channelName`);
const remoteAgentStreamHeadersResolverKey = Symbol.for(`eve.route.remoteAgentStreamHeadersResolver`);
const routeSessionCreatorKey = Symbol.for(`eve.route.sessionCreator`);
const skillFileSourceKey = Symbol.for(`eve.route.skillFileSource`);
function defineRouteContext(e, t, n) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		value: n,
		writable: !0
	}), e;
}
function attachRouteChannelName(e, t) {
	return defineRouteContext(e, routeChannelNameKey, t);
}
function readRouteChannelName(e) {
	return e[routeChannelNameKey];
}
function attachAgentInfoRouteResponse(e, t) {
	return defineRouteContext(e, agentInfoRouteResponseKey, t);
}
function readAgentInfoRouteResponse(e) {
	return e[agentInfoRouteResponseKey];
}
function attachHomeRouteMetadata(e, t) {
	return defineRouteContext(e, homeRouteMetadataKey, t);
}
function readHomeRouteMetadata(e) {
	return e[homeRouteMetadataKey];
}
function attachRouteSessionCreator(e, t) {
	return defineRouteContext(e, routeSessionCreatorKey, t);
}
function readRouteSessionCreator(e) {
	let t = e[routeSessionCreatorKey];
	if (t !== void 0) return t;
	let n = Reflect.get(e, `__eveRouteSessionCreator`);
	return typeof n == `function` ? n : void 0;
}
function attachRemoteAgentStreamHeadersResolver(e, t) {
	return defineRouteContext(e, remoteAgentStreamHeadersResolverKey, t);
}
function readRemoteAgentStreamHeadersResolver(e) {
	return e[remoteAgentStreamHeadersResolverKey];
}
function attachSkillFileSource(e, t) {
	return defineRouteContext(e, skillFileSourceKey, t);
}
function readSkillFileSource(e) {
	return e[skillFileSourceKey];
}
export { attachAgentInfoRouteResponse, attachHomeRouteMetadata, attachRemoteAgentStreamHeadersResolver, attachRouteChannelName, attachRouteSessionCreator, attachSkillFileSource, readAgentInfoRouteResponse, readHomeRouteMetadata, readRemoteAgentStreamHeadersResolver, readRouteChannelName, readRouteSessionCreator, readSkillFileSource };
