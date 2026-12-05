import { connection } from "next/server";
import { isWrappedOpen, wrappedYearFor } from "@/shared/lib/wrapped/window";
import { HubPageClient } from "./HubPageClient";

export default async function HubPage() {
	await connection();
	const now = Date.now();
	const wrappedYear = isWrappedOpen(now) ? wrappedYearFor(now) : null;

	return <HubPageClient wrappedYear={wrappedYear} />;
}
