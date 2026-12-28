import { eveChannel, localDev, placeholderAuth, vercelOidc } from "./eve83.mjs";
function createDefaultEveChannel() {
	return eveChannel({ auth: [
		vercelOidc(),
		localDev(),
		placeholderAuth()
	] });
}
export { createDefaultEveChannel };
