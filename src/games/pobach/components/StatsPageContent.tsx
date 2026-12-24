// src/games/pobach/components/StatsPageContent.tsx
"use client";

import type { GameStats, HistoryRecord } from "@/games/pobach/types";
import { groupDistribution } from "@/shared/components/DistributionChart";
import { StatsLayout } from "@/shared/components/StatsLayout";
import { POBACH_EPOCH_DATE } from "@/shared/config";
import { useDictReady } from "@/shared/hooks/useDictReady";
import { pluralize } from "@/shared/lib/pluralize";
import { dateForDayIndex } from "@/shared/lib/timezone";
export function StatsPageContent({
	stats,
	history,
}: {
	stats: GameStats;
	history: HistoryRecord[];
}) {
	"use no memo";
	useDictReady();
	const winRate =
		stats.gamesPlayed > 0
			? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
			: 0;

	const shareText = [
		"Мая статыстыка ў «Побач»:",
		`Перамог: ${stats.gamesWon}/${stats.gamesPlayed} (${winRate}%)`,
		`Макс. серыя: ${stats.maxStreak}`,
		stats.bestAttempts > 0
			? `Лепшы вынік: ${stats.bestAttempts} ${pluralize(stats.bestAttempts, "спроба")}`
			: null,
		"slovy.games",
	]
		.filter(Boolean)
		.join("\n");

	return (
		<StatsLayout
			game="pobach"
			metrics={[
				{ label: "Гульняў", value: stats.gamesPlayed },
				{ label: "Перамог %", value: winRate },
				{ label: "Серыя", value: stats.currentStreak },
				{ label: "Макс. серыя", value: stats.maxStreak },
			]}
			shareText={shareText}
			played={stats.gamesPlayed}
			distribution={{
				title: "Размеркаванне спроб",
				rows: groupDistribution(
					Object.entries(stats.distribution).map(
						([attempts, count]) => [Number(attempts), count] as [number, number]
					),
					[
						["1", 1],
						["2–10", 10],
						["11–50", 50],
						["51–100", 100],
						["101+", Infinity],
					]
				),
			}}
			history={history.map((game) => {
				const hints = game.guesses.filter((g) => g.isHint).length;
				return {
					date: dateForDayIndex(POBACH_EPOCH_DATE, game.dayIndex)
						.toISOString()
						.slice(0, 10),
					description:
						(game.won ? "Перамога" : "Не адгадана") +
						(hints ? ` · ${hints} падк.` : ""),
					result: `${game.attempts} ${pluralize(game.attempts, "спроба")}`,
				};
			})}
		/>
	);
}
