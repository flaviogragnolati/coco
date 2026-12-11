import "server-only";

import { TRPCError } from "@trpc/server";

import { env } from "~/env";
import type { db } from "~/server/db";
import { hashClientIp } from "~/server/services/_base/client-ip-hash";
import { appLogger } from "~/server/services/logging/app-logger.service";
import type { SupplierApplicationSubmitInput } from "~/shared/common/supplier-application.types";
import {
	countSupplierApplicationsSince,
	createSupplierApplication,
} from "./supplier-application.data";

const MAX_APPLICATIONS_PER_IP = 3;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

const IP_HASH_PURPOSE = "supplier-application-ip-hash";

/**
 * A filled honeypot is answered exactly like a real submission, so a bot
 * cannot tell it was discarded, and it never counts toward the rate limit.
 *
 * Count and insert are not atomic: concurrent requests from one IP can each
 * pass the check and overshoot the limit by a row or two, acceptable for a
 * spam brake.
 */
export async function submit(
	{ website, ...application }: SupplierApplicationSubmitInput,
	database: typeof db,
	clientIp: string | null,
) {
	if (website?.trim()) return;

	const secret = env.BETTER_AUTH_SECRET;
	const ipHash =
		clientIp && secret ? hashClientIp(clientIp, secret, IP_HASH_PURPOSE) : null;

	if (ipHash) {
		const recent = await countSupplierApplicationsSince(
			database,
			ipHash,
			new Date(Date.now() - RATE_LIMIT_WINDOW_MS),
		);
		if (recent >= MAX_APPLICATIONS_PER_IP) {
			throw new TRPCError({
				code: "TOO_MANY_REQUESTS",
				message:
					"Ya recibimos tu solicitud. Si necesitás algo más, escribinos.",
			});
		}
	} else {
		appLogger.debug("supplierApplicationRateLimitSkipped", {
			reason: clientIp ? "missingSecret" : "missingClientIp",
		});
	}

	await createSupplierApplication(database, application, ipHash);
}
