import { Flame, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { GameId } from "@/shared/config";
import { useDictReady } from "@/shared/hooks/useDictReady";
import { pluralize } from "@/shared/lib/pluralize";
import { NextGameCountdown } from "./NextGameCountdown";
import { TryOtherGamesLink } from "./TryOtherGamesLink";
import { Button } from "./ui/Button";
import { Typography } from "./ui/Typography";

interface FinishCardProps {
	game: GameId | "mini";
	share: ReactNode;
	streak: number;
	won: boolean;
	title?: string;
	children: ReactNode;
	countdown: { isNewDayAvailable: boolean; newGameLabel: string };
	footer?: ReactNode;
}
const backgrounds = {
	mini: "bg-mini-soft ring-mini/30",
	pobach: "bg-pobach-soft ring-pobach/30",
	valoshka: "bg-valoshka-soft ring-valoshka/30",
	sakretna: "bg-sakretna-soft ring-sakretna/30",
};

function StreakLink({
	game,
	streak,
}: Pick<FinishCardProps, "game" | "streak">) {
	"use no memo";
	useDictReady();
	const unit = game === "valoshka" || game === "mini" ? "дзень" : "перамога";
	return (
		<Button
			variant="ghost"
			className="self-start"
			color="primary"
			as={Link}
			href={game === "mini" ? "/mini/stats?show=true" : `/${game}/stats`}
		>
			<Flame size={14} />
			{streak} {pluralize(streak, unit)} запар
		</Button>
	);
}

export function FinishCard({
	game,
	won,
	title,
	children,
	share,
	streak,
	countdown,
	footer,
}: FinishCardProps) {
	return (
		<section
			data-testid="finish-card"
			aria-label={game === "pobach" ? undefined : "Вынік"}
			className={`rounded-2xl ring-1 flex flex-col gap-flow-lg p-inset-xl sm:p-inset-2xl my-inset-lg animate-fade-in-up ${won ? backgrounds[game] : "bg-card ring-rule"}`}
		>
			{title && (
				<div
					role={game === "pobach" ? undefined : "status"}
					className="flex items-center gap-flow-sm"
				>
					<Typography
						variant="title"
						as="h2"
						noMargin
						tone={won ? undefined : game === "mini" ? "accent" : game}
					>
						{title}
					</Typography>
					{won && (
						<Sparkles
							size={28}
							className="text-(--accent)"
							aria-hidden="true"
						/>
					)}
				</div>
			)}
			{children}
			{won && share}
			{won && streak > 0 && <StreakLink game={game} streak={streak} />}
			<NextGameCountdown {...countdown} />
			<div>
				<TryOtherGamesLink className="text-(--accent)" fromGame={game} />
			</div>
			{footer}
		</section>
	);
}
