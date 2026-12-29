"use client";
import { useEffect } from "react";
import { Nav } from "@/shared/components/Nav";
import { PlayArea } from "@/shared/components/PlayArea";
import { useModal } from "@/shared/hooks/useModal";
import { useMinskDate } from "@/shared/hooks/useTodayLabel";
import { useCompetition } from "../lib/competition";
import { dailyPuzzle } from "../lib/schedule";
import { usePuzzle } from "../lib/usePuzzle";
import { Board } from "./Board";
import { ActiveClue, ClueList } from "./Clues";
import { HowToPlay } from "./HowToPlay";
import { PuzzleControls } from "./PuzzleControls";
import { Result } from "./Result";

const helpSeen = "mini-how-to-play-seen";

export function Mini() {
	const date = useMinskDate();
	const { isOpen, open, close } = useModal();
	useEffect(() => {
		if (!localStorage.getItem(helpSeen)) open();
	}, [open]);

	function dismiss() {
		localStorage.setItem(helpSeen, "true");
		close();
	}

	return (
		<>
			<Nav onHelpClick={open} />
			{date && <DailyGame key={date} date={date} />}
			{isOpen && <HowToPlay onClose={dismiss} />}
		</>
	);
}

function DailyGame({ date }: { date: string }) {
	const { today, grid, clues, storageKey } = dailyPuzzle(date);

	const { run, update } = useCompetition(today, date);
	const game = usePuzzle(grid, clues, storageKey, update, today);
	const { active, lines, letters, checking, solved } = game;
	return (
		<main className="mx-auto max-w-5xl px-inset-sm pb-inset-xl">
			{solved && <Result day={today} run={run?.finish ? run : null} />}
			<div className="grid lg:grid-cols-2 gap-inset-lg lg:gap-section-gap pt-flow-xs sm:pt-inset-sm">
				<PlayArea
					className="mx-auto max-w-md gap-flow-xs sm:gap-flow-sm"
					active={!solved}
				>
					<ActiveClue
						active={active}
						cycle={game.cycle}
						onToggle={game.toggle}
					/>
					<div className="play-board">
						<Board
							grid={grid}
							lines={lines}
							active={active}
							cell={game.cell}
							letters={letters}
							checking={checking}
							solved={solved}
							onSelect={game.chooseCell}
						/>
					</div>
					{!solved && (
						<PuzzleControls
							run={run}
							timed={today > 0}
							checking={checking}
							onCheck={game.toggleCheck}
							onReveal={game.reveal}
							input={game.input}
						/>
					)}
				</PlayArea>
				<ClueList
					lines={lines}
					active={active}
					letters={letters}
					onChoose={game.go}
				/>
			</div>
		</main>
	);
}
