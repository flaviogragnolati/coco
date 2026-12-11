import "server-only";

import { createHmac, hkdfSync } from "node:crypto";

/**
 * A keyed hash of the sender IP, for spam brakes that must never store the IP
 * itself. The key is derived per purpose, so the auth secret signs nothing
 * outside better-auth and two forms never share hashes.
 */
export function hashClientIp(
	clientIp: string,
	secret: string,
	purpose: string,
) {
	const key = Buffer.from(hkdfSync("sha256", secret, "", purpose, 32));
	return createHmac("sha256", key).update(clientIp).digest("hex");
}
