import { localDev } from "eve/channels/auth";
import { eveChannel } from "eve/channels/eve";

// Chatting with the agent works on your own computer only. Production refuses every caller here.
export default eveChannel({ auth: [localDev()] });
