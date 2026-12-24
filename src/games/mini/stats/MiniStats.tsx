"use client";
import { useEffect, useState } from "react";
import { groupDistribution } from "@/shared/components/DistributionChart";
import { StatsLayout } from "@/shared/components/StatsLayout";
import { useMinskDate } from "@/shared/hooks/useTodayLabel";
import { formatElapsedTime } from "@/shared/lib/formatElapsedTime";
import { puzzleDate, puzzleNumber } from "../lib/calendar";
import { historyFor, summarize } from "../lib/competition";

export function MiniStats() {
	const date = useMinskDate();
	const today = date ? puzzleNumber(date) : 0;
	const [games, setGames] = useState<ReturnType<typeof historyFor> | null>(
		null
	);
	useEffect(() => {
		if (!today) return;
		function refresh() {
			setGames(historyFor(today));
		}
		refresh();
		window.addEventListener("storage", refresh);
		window.addEventListener("pageshow", refresh);
		return () => {
			window.removeEventListener("storage", refresh);
			window.removeEventListener("pageshow", refresh);
		};
	}, [today]);
	const stats = summarize(today, games ?? []);
	return (
		<StatsLayout
			game="mini"
			played={stats.count}
			loading={games === null}
			shareText={[
				"Мая статыстыка ў «Міні»:",
				`Разгадана: ${stats.count}`,
				`Без падказак: ${stats.clean}`,
				...(stats.clean
					? [`Найлепшы час: ${formatElapsedTime(stats.best)}`]
					: []),
				`Сярэдні час: ${formatElapsedTime(stats.average)}`,
				`Бягучая серыя: ${stats.streak}`,
				`Макс. серыя: ${stats.longest}`,
				"slovy.games",
			].join("\n")}
			metrics={[
				{ label: "Разгадана", value: stats.count },
				{ label: "Без падказак", value: stats.clean },
				{
					label: "Найлепшы час",
					value: stats.clean ? formatElapsedTime(stats.best) : "—",
				},
				{ label: "Сярэдні час", value: formatElapsedTime(stats.average) },
				{ label: "Серыя", value: stats.streak },
				{ label: "Макс. серыя", value: stats.longest },
			]}
			distribution={{
				title: "Размеркаванне часу",
				rows: groupDistribution(
					(games ?? []).map(({ seconds }) => [seconds, 1] as [number, number]),
					[
						["< 01:00", 59],
						["01:00–01:59", 119],
						["02:00–02:59", 179],
						["03:00–04:59", 299],
						["05:00–09:59", 599],
						["10:00+", Infinity],
					]
				),
			}}
			history={(games ?? []).map(({ day, assisted, seconds }) => ({
				date: puzzleDate(day),
				description: assisted ? "З падказкамі" : "Без падказак",
				result: formatElapsedTime(seconds),
			}))}
		/>
	);
}
