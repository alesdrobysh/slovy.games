import { cookies } from "next/headers";
import { isWrappedOpen, wrappedYearFor } from "@/shared/lib/wrapped/window";
import { HubPageClient } from "./HubPageClient";

export default async function HubPage() {
	const showMini = (await cookies()).get("mini_beta")?.value === "1";
	const now = Date.now();
	const wrappedYear = isWrappedOpen(now) ? wrappedYearFor(now) : null;

	return <HubPageClient showMini={showMini} wrappedYear={wrappedYear} />;
}
