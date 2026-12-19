"use client";
import { useMinskDate } from "@/shared/hooks/useTodayLabel";
import { useCompetition } from "../lib/competition";
import { dailyPuzzle } from "../lib/schedule";
import { usePuzzle } from "../lib/usePuzzle";
import { Board } from "./Board";
import { ActiveClue, ClueList } from "./Clues";
import { Completion, PuzzleControls } from "./PuzzleControls";
import { Result } from "./Result";

export function Mini() {
	const date = useMinskDate();
	return date ? <DailyGame key={date} date={date} /> : null;
}

function DailyGame({ date }: { date: string }) {
	const { today, grid, clues, storageKey } = dailyPuzzle(date);

	const { run, update } = useCompetition(today, date);
	const game = usePuzzle(grid, clues, storageKey, update, today);
	const { active, lines, letters, checking, solved } = game;
	return (
		<main className="mx-auto max-w-5xl px-inset-sm pb-inset-xl">
			<div className="grid lg:grid-cols-2 gap-inset-lg lg:gap-section-gap pt-flow-xs sm:pt-inset-sm lg:pt-inset-xl">
				<div className="mx-auto w-full max-w-md flex flex-col gap-flow-xs sm:gap-flow-sm">
					<ActiveClue
						active={active}
						cycle={game.cycle}
						onToggle={game.toggle}
					/>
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
					{solved ? (
						<>
							<Completion />
							{run?.finish && <Result day={today} run={run} />}
						</>
					) : (
						<PuzzleControls
							run={run}
							timed={today > 0}
							checking={checking}
							onCheck={game.toggleCheck}
							onReveal={game.reveal}
							input={game.input}
						/>
					)}
				</div>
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
