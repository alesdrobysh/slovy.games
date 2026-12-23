"use client";

import { FinishCard as ResultCard } from "@/shared/components/FinishCard";
import { ShareButton } from "@/shared/components/ShareButton";
import { Typography } from "@/shared/components/ui/Typography";
import { SAKRETNA_EPOCH_DATE } from "@/shared/config";

import { formatFullDateBel } from "@/shared/lib/formatDate";
import { dayIndexForDate, getMskDateString } from "@/shared/lib/timezone";
import { formatAttempts } from "../lib/formatAttempts";
import type { Article, SavedProgress } from "../types";

interface FinishCardProps {
	mode: "win" | "lose";
	streak: number;
	article: Article;
	progress: SavedProgress;
}

function shareDuration(progress: SavedProgress): string {
	if (!progress.startedAt || !progress.finishedAt) return "—";
	const seconds = Math.max(
		0,
		Math.round(
			(new Date(progress.finishedAt).getTime() -
				new Date(progress.startedAt).getTime()) /
				1000
		)
	);
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function buildShareText(
	mode: "win" | "lose",
	_article: Article,
	progress: SavedProgress
): string {
	const guesses = progress.guesses.length;
	const number = dayIndexForDate(SAKRETNA_EPOCH_DATE, progress.date) + 1;
	const patternCount = Math.min(guesses, 12);
	const overflow = guesses > patternCount ? `+${guesses - patternCount}` : "";
	const pattern = `${"🟧".repeat(patternCount)}${overflow}${mode === "win" ? "🟩" : "⬜"}`;
	const link = `https://slovy.games/sakretna/day/${progress.date}`;
	return [
		`Сакрэтна #${number} · ${formatFullDateBel(progress.date)}`,
		pattern,
		`${mode === "win" ? "Адгадана" : "Здача"} · ${formatAttempts(guesses)} · падказка: ${progress.hintsUsed > 0 ? "так" : "не"} · ${shareDuration(progress)}`,
		link,
	].join("\n");
}

export function FinishCard({
	mode,
	article,
	progress,
	streak,
}: FinishCardProps) {
	const shareText = buildShareText(mode, article, progress);
	return (
		<ResultCard
			game="sakretna"
			won={mode === "win"}
			title={mode === "win" ? "Адгадана" : article.title}
			streak={streak}
			share={<ShareButton game="sakretna" text={shareText} />}
			countdown={{
				isNewDayAvailable: getMskDateString() > progress.date,
				newGameLabel: "Даступны новы артыкул",
			}}
		>
			{mode === "win" && (
				<Typography variant="subheading" as="p">
					{article.title}
				</Typography>
			)}
			<Typography variant="body">
				{formatAttempts(progress.guesses.length)} · {shareDuration(progress)}
			</Typography>
			<div className="text-ink-muted text-sm">
				<a
					href={article.source}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex min-h-(--control-min-height) items-center text-sakretna underline hover:opacity-80"
				>
					Адкрыць у Вікіпедыі
				</a>
				{article.author && (
					<span className="block mt-1 text-xs text-ink-soft">
						Крыніца: {article.author}, CC BY-SA 4.0
					</span>
				)}
			</div>
		</ResultCard>
	);
}
