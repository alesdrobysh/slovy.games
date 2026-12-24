"use client";

import { useEffect, useMemo, useState } from "react";
import {
	DEFAULT_STATS,
	loadProgress,
	loadStats,
} from "@/games/sakretna/lib/storage";
import type { GameStats, SavedProgress } from "@/games/sakretna/types";
import { groupDistribution } from "@/shared/components/DistributionChart";
import { StatsLayout } from "@/shared/components/StatsLayout";
import { formatElapsedTime } from "@/shared/lib/formatElapsedTime";
import { formatAttempts } from "../lib/formatAttempts";

export function formatDuration(progress: SavedProgress): string {
	if (!progress.startedAt || !progress.finishedAt) return "—";
	const seconds = Math.max(
		0,
		Math.round(
			(new Date(progress.finishedAt).getTime() -
				new Date(progress.startedAt).getTime()) /
				1000
		)
	);
	return formatElapsedTime(seconds);
}

export function SakretnaStatsPage() {
	const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
	const [games, setGames] = useState<SavedProgress[]>([]);
	useEffect(() => {
		const loaded = loadStats();
		setStats(loaded);
		setGames(
			[...loaded.datesPlayed]
				.sort()
				.reverse()
				.map(loadProgress)
				.filter((game): game is SavedProgress => game !== null)
		);
	}, []);

	const winRate =
		stats.totalPlayed > 0
			? Math.round((stats.totalWins / stats.totalPlayed) * 100)
			: 0;
	const shareText = useMemo(
		() =>
			[
				"Мая статыстыка ў «Сакрэтна»:",
				`Гульняў: ${stats.totalPlayed}`,
				`Адгадана: ${stats.totalWins} (${winRate}%)`,
				`Бягучая серыя: ${stats.currentStreak}`,
				`Макс. серыя: ${stats.longestStreak}`,
				`Падказак: ${stats.hintsUsedCount}`,
				"slovy.games/sakretna",
			].join("\n"),
		[stats, winRate]
	);
	return (
		<StatsLayout
			game="sakretna"
			metrics={[
				{ label: "Гульняў", value: stats.totalPlayed },
				{ label: "Адгадана", value: `${stats.totalWins} (${winRate}%)` },
				{ label: "Серыя", value: stats.currentStreak },
				{ label: "Макс. серыя", value: stats.longestStreak },
				{ label: "Падказак", value: stats.hintsUsedCount },
			]}
			shareText={shareText}
			played={stats.totalPlayed}
			distribution={{
				title: "Размеркаванне спроб",
				rows: groupDistribution(
					stats.winsByAttempts.map(
						(count, i) => [i + 1, count] as [number, number]
					),
					[
						["1", 1],
						["2–5", 5],
						["6–10", 10],
						["11–20", 20],
						["21–50", 50],
						["51+", Infinity],
					]
				),
			}}
			history={games.slice(0, 10).map((game) => ({
				date: game.date,
				href: `/sakretna/day/${game.date}`,
				description: (
					<>
						{game.won ? "Перамога" : "Здача"} ·{" "}
						{formatAttempts(game.guesses.length)} ·{" "}
						{game.hintsUsed ? "з падказкай" : "без падказкі"}
					</>
				),
				result: formatDuration(game),
			}))}
		/>
	);
}
