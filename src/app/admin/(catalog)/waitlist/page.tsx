import type { Metadata } from "next";
import { WaitlistClient } from "./_components/waitlist-client";

export const metadata: Metadata = {
	title: "Primera etapa",
};

export default function WaitlistPage() {
	return <WaitlistClient />;
}
