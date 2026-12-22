"use client";

import { Flame } from "lucide-react";
import Link from "next/link";
import { getCurrentDayIndex, getStats } from "@/games/pobach/lib/storage";
import type { Guess } from "@/games/pobach/types";
import { FinishCard as ResultCard } from "@/shared/components/FinishCard";
import { Button } from "@/shared/components/ui/Button";
import { Typography } from "@/shared/components/ui/Typography";
import { useDictReady } from "@/shared/hooks/useDictReady";
import { pluralize } from "@/shared/lib/pluralize";
import ShareButton from "./ShareButton";
import TopWordsList from "./TopWordsList";

type FinishCardProps = {
	dayIndex: number;
	sessionDayIndex: number | null;
	guesses: Guess[];
	mode: "win" | "lose";
	targetWord?: string;
};

export default function FinishCard({
	dayIndex,
	sessionDayIndex,
	guesses,
	mode,
	targetWord,
}: FinishCardProps) {
	"use no memo";
	useDictReady();
	const attempts = guesses.length;
	const hintsCount = guesses.filter((g) => g.isHint).length;
	const streak = mode === "win" ? getStats().currentStreak : 0;
	const currentDayIndex = getCurrentDayIndex();
	const isNewDayAvailable =
		sessionDayIndex !== null && currentDayIndex > sessionDayIndex;
	const isWin = mode === "win";

	return (
		<ResultCard
			game="pobach"
			won={isWin}
			title={isWin ? "Адгадана" : targetWord}
			countdown={{ isNewDayAvailable, newGameLabel: "Даступна новае слова" }}
			footer={
				<div className="-mx-inset-md">
					<TopWordsList dayIndex={dayIndex} />
				</div>
			}
		>
			<Typography variant="body">
				{isWin
					? `Вы адгадалі слова за ${attempts} ${pluralize(attempts, "спроба", "accusative")}${hintsCount > 0 ? ` з ${hintsCount} ${pluralize(hintsCount, "падказка", "instrumental")}` : ""}. Заўтра будзе новае слова.`
					: `Дзякуй за гульню.${hintsCount > 0 ? ` Выкарыстана ${hintsCount} ${pluralize(hintsCount, "падказка")}.` : ""} Заўтра будзе новае слова.`}
			</Typography>

			{isWin && (
				<ShareButton dayIndex={dayIndex} guesses={guesses} won={isWin} />
			)}

			{isWin && streak > 0 && (
				<Button variant="ghost" color="primary" as={Link} href="/pobach/stats">
					<Flame size={14} />
					{streak} {pluralize(streak, "перамога")} запар
				</Button>
			)}
		</ResultCard>
	);
}
