// src/games/pobach/components/StatsPageContent.tsx
"use client";

import { Share2 } from "lucide-react";
import { formatRelativeDate } from "@/games/pobach/lib/stats";
import type { GameStats, HistoryRecord } from "@/games/pobach/types";
import { Nav } from "@/shared/components/Nav";
import { Button } from "@/shared/components/ui/Button";
import { StatCard } from "@/shared/components/ui/StatCard";
import { Typography } from "@/shared/components/ui/Typography";
import { useDictReady } from "@/shared/hooks/useDictReady";
import { useShare } from "@/shared/hooks/useShare";
import { pluralize } from "@/shared/lib/pluralize";
import { DistributionChart } from "./DistributionChart";

function HistoryItem({ game }: { game: HistoryRecord }) {
	"use no memo";
	return (
		<div className="flex items-center gap-flow-md py-flow-lg border-b border-rule last:border-0">
			<span
				className={`w-2.5 h-2.5 rounded-full shrink-0 ${
					game.won ? "bg-success" : "bg-destructive"
				}`}
			/>
			<div className="flex-1">
				<Typography variant="body" as="div" tone="ink">
					<span className="font-display">#{game.dayIndex + 1}</span> Дзень
				</Typography>
			</div>
			<Typography variant="caption" as="div" tone="muted">
				<div className="flex items-center gap-flow-md">
					{game.won ? (
						<span>
							<span className="font-display tabular-nums">{game.attempts}</span>{" "}
							{pluralize(game.attempts, "спроба")}
						</span>
					) : (
						<span>Не адгадана</span>
					)}
					{(() => {
						const hintCount = game.guesses.filter((g) => g.isHint).length;
						return hintCount > 0 ? (
							<span>
								<span className="font-display">{hintCount}</span> падк.
							</span>
						) : null;
					})()}
					<span>{formatRelativeDate(game.dayIndex)}</span>
				</div>
			</Typography>
		</div>
	);
}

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

	const { share, isSharing, showToast } = useShare(shareText, {
		game: "pobach",
		context: "stats",
	});

	return (
		<>
			<Nav />

			<div className="page-narrow page-container py-inset-lg flex flex-col gap-y-flow-lg">
				<div className="grid grid-cols-2 sm:grid-cols-4 gap-flow-md">
					<StatCard label="Гульняў" value={stats.gamesPlayed} />
					<StatCard label="Перамог %" value={winRate} />
					<StatCard label="Серыя" value={stats.currentStreak} />
					<StatCard label="Макс." value={stats.maxStreak} />
				</div>

				<div className="mt-inset-xl mb-flow-lg">
					<Typography variant="heading" as="h2" tone="ink">
						Размеркаванне спроб
					</Typography>
				</div>
				<DistributionChart distribution={stats.distribution} />

				<div className="mt-inset-xl mb-flow-lg">
					<Typography variant="heading" as="h2" tone="ink">
						Гісторыя гульняў
					</Typography>
				</div>
				<div className="bg-card ring-1 ring-rule rounded-2xl px-flow-lg">
					{history.length === 0 ? (
						<div className="py-inset-lg">
							<Typography variant="body" as="div" tone="muted" align="center">
								Пакуль няма гісторыі гульняў
							</Typography>
						</div>
					) : (
						history.map((game) => (
							<HistoryItem key={game.dayIndex} game={game} />
						))
					)}
				</div>

				<div className="mt-inset-xl flex justify-center relative">
					<Button
						onClick={share}
						disabled={isSharing}
						variant="solid"
						color="primary"
						startIcon={<Share2 size={16} />}
					>
						Падзяліцца статыстыкай
					</Button>
					{showToast && (
						<div
							aria-live="polite"
							className="absolute -top-10 left-1/2 -translate-x-1/2 px-inset-sm py-flow-sm rounded-lg bg-ink text-paper text-xs font-medium whitespace-nowrap shadow-lg"
						>
							Скапіявана
						</div>
					)}
				</div>
			</div>
		</>
	);
}
