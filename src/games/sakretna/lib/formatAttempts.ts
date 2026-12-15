import { agree } from "@/shared/lib/wrapped/format";

export function formatAttempts(count: number): string {
	return `${count} ${agree(count, "спроба", "спробы", "спроб")}`;
}
