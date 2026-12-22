import { Typography } from "@/shared/components/ui/Typography";
import type { GameId } from "@/shared/config";

interface GameDateProps {
	game: GameId;
	date: string;
}

export function GameDate({ game, date }: GameDateProps) {
	return (
		<Typography variant="overline" as="span" tone={game}>
			{date}
		</Typography>
	);
}
