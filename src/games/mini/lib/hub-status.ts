import { formatElapsedTime } from "@/shared/lib/formatElapsedTime";
import type { GameHubStatus } from "@/shared/types";
import { dailyBoard } from "./board";
import { historyFor, readProgress, summarize } from "./competition";

export function getHubStatus(): GameHubStatus {
	const { today, grid, storageKey } = dailyBoard();
	const letters = readProgress(storageKey, grid, today);
	const games = historyFor(today);
	const stats = summarize(today, games);
	const result = games[0]?.day === today ? games[0] : null;
	const filled = letters?.replaceAll(" ", "").length ?? 0;
	const total = grid.replaceAll("#", "").length;
	const solved = letters === grid.replaceAll("#", " ");
	let progressText = "Чакае вас";
	if (solved) {
		progressText = result
			? `Разгадана за ${formatElapsedTime(result.seconds)}`
			: "Разгадана";
	} else if (filled) {
		progressText = `Запоўнена ${filled} з ${total}`;
	}
	return {
		gameId: "mini",
		status: solved ? "won" : filled ? "in_progress" : "not_started",
		progressText,
		currentStreak: stats.streak,
		longestStreak: stats.longest,
		totalPlayed: stats.count,
	};
}
