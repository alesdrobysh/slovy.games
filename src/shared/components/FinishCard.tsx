import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import type { GameId } from "@/shared/config";
import { NextGameCountdown } from "./NextGameCountdown";
import { TryOtherGamesLink } from "./TryOtherGamesLink";
import { Typography } from "./ui/Typography";

interface FinishCardProps {
	game: GameId;
	won: boolean;
	title?: string;
	icon?: ReactNode;
	children: ReactNode;
	countdown?: { isNewDayAvailable: boolean; newGameLabel: string };
	footer?: ReactNode;
}
const backgrounds = {
	pobach: "bg-pobach-soft ring-pobach/30",
	valoshka: "bg-valoshka-soft ring-valoshka/30",
	sakretna: "bg-card ring-rule",
};
export function FinishCard({
	game,
	won,
	title,
	icon,
	children,
	countdown,
	footer,
}: FinishCardProps) {
	return (
		<section
			data-testid="finish-card"
			className={`rounded-2xl ring-1 flex flex-col gap-flow-lg ${countdown ? "p-inset-xl sm:p-inset-2xl my-inset-lg animate-fade-in-up" : "p-inset-lg"} ${won ? backgrounds[game] : "bg-card ring-rule"}`}
		>
			{title && (
				<div className="flex items-center gap-flow-sm">
					{icon}
					<Typography
						variant={icon ? "heading" : "title"}
						as="h2"
						noMargin
						tone={icon ? (won ? game : "muted") : won ? undefined : game}
					>
						{title}
					</Typography>
					{won && !icon && (
						<Sparkles
							size={28}
							className="text-(--accent)"
							aria-hidden="true"
						/>
					)}
				</div>
			)}
			{children}
			{countdown && <NextGameCountdown {...countdown} />}
			<div>
				<TryOtherGamesLink className="text-(--accent)" fromGame={game} />
			</div>
			{footer}
		</section>
	);
}
