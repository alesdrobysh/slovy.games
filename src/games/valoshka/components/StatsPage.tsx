"use client";

import { useEffect, useMemo, useState } from "react";
import { RANKS } from "@/games/valoshka/lib/scoring";
import { DEFAULT_STATS, loadStats } from "@/games/valoshka/lib/storage";
import type { GameStats } from "@/games/valoshka/types";
import { StatsLayout } from "@/shared/components/StatsLayout";
import { useDictReady } from "@/shared/hooks/useDictReady";
import { pluralize } from "@/shared/lib/pluralize";

interface HistoryEntry {
	date: string;
	rankIdx: number;
	foundCount: number;
}

function buildHistory(stats: GameStats): HistoryEntry[] {
	return Object.entries(stats.perDateBest)
		.map(([date, entry]) => ({ date, ...entry }))
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, 10);
}

export function StatsPage() {
	"use no memo";
	useDictReady();
	const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
	useEffect(() => {
		setStats(loadStats());
	}, []);

	const streak = stats.currentStreak;
	const longest = stats.longestStreak;
	const played = stats.datesPlayed.length;
	const words = stats.totalWordsFound;
	const cornflowers = stats.topRankCount;

	const history = useMemo(() => buildHistory(stats), [stats]);

	const rankDistribution = useMemo(() => {
		const dist: Record<number, number> = {};
		for (const entry of Object.values(stats.perDateBest)) {
			dist[entry.rankIdx] = (dist[entry.rankIdx] ?? 0) + 1;
		}
		return dist;
	}, [stats]);
	const hasDistribution = Object.keys(rankDistribution).length > 0;

	const shareText = useMemo(() => {
		const lines = [
			"Мая статыстыка ў «Валошка»:",
			`Гульняў: ${stats.datesPlayed.length}`,
			`Слоў знойдзена: ${stats.totalWordsFound}`,
			`Бягучая серыя: ${stats.currentStreak}`,
			`Макс. серыя: ${stats.longestStreak}`,
		];
		if (stats.topRankCount > 0) {
			lines.push(`Васількоў: ${stats.topRankCount}`);
		}
		lines.push("slovy.games");
		return lines.join("\n");
	}, [stats]);

	return (
		<StatsLayout
			game="valoshka"
			metrics={[
				{ label: "Гульняў", value: played },
				{ label: "Слоў", value: words },
				{ label: "Серыя", value: streak },
				{ label: "Макс. серыя", value: longest },
				...(cornflowers ? [{ label: "Васількоў", value: cornflowers }] : []),
			]}
			shareText={shareText}
			played={played}
			distribution={
				hasDistribution
					? {
							title: "Размеркаванне рангаў",
							rows: RANKS.map((rank, index) => ({
								label: rank.name,
								count: rankDistribution[index] ?? 0,
							})),
						}
					: undefined
			}
			history={history.map((entry) => ({
				date: entry.date,
				description: RANKS[entry.rankIdx]?.name ?? "—",
				result: `${entry.foundCount} ${pluralize(entry.foundCount, "слова")}`,
			}))}
		/>
	);
}
