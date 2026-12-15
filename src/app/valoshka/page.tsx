import { getPuzzleForToday } from "@/games/valoshka/lib/puzzles";
import { Typography } from "@/shared/components/ui/Typography";
import { GameShell } from "./GameShell";

export const dynamic = "force-dynamic";

export default function ValoshkaPage() {
	const puzzle = getPuzzleForToday();
	return (
		<GameShell puzzle={puzzle} currentDate={puzzle.date}>
			<ValoshkaSeo />
		</GameShell>
	);
}

function ValoshkaSeo() {
	return (
		<section className="page-container page-section">
			<div className="page-narrow flex flex-col gap-section-gap">
				<div className="flex flex-col gap-flow-lg">
					<Typography variant="subheading" as="h2">
						Як гуляць у «Валошку»?
					</Typography>
					<Typography variant="body" as="p">
						Штодня вы атрымліваеце сем літар. Складзіце з іх як мага больш
						беларускіх слоў даўжынёй ад чатырох літар. У кожным слове павінна
						быць цэнтральная літара. Літары можна паўтараць.
					</Typography>
				</div>
				<div className="flex flex-col gap-flow-lg">
					<Typography variant="subheading" as="h2">
						Як налічваюцца балы?
					</Typography>
					<Typography variant="body" as="p">
						За слова з чатырох літар вы атрымаеце 1 бал, а за даўжэйшае — па
						бале за кожную літару. Калі ў слове ёсць усе сем літар, дадаецца
						яшчэ 7 балаў. Так, за слова з сямі розных літар вы атрымаеце 14
						балаў.
					</Typography>
				</div>
			</div>
		</section>
	);
}
