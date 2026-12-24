export function formatElapsedTime(seconds: number) {
	if (!Number.isFinite(seconds)) return "—";
	return [Math.floor(seconds / 60), seconds % 60]
		.map((n) => String(n).padStart(2, "0"))
		.join(":");
}
