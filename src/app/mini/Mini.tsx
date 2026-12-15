"use client";
import { Board } from "./Board";
import { ActiveClue, ClueList } from "./Clues";
import { MiniHeader } from "./MiniHeader";
import { Completion, PuzzleControls } from "./PuzzleControls";
import type { dailyPuzzle } from "./schedule";
import { usePuzzle } from "./usePuzzle";

type Props = ReturnType<typeof dailyPuzzle>;

export function Mini({
	date,
	today,
	selected,
	grid,
	clues,
	storageKey,
}: Props) {
	return (
		<main className="theme-mini mx-auto max-w-5xl px-inset-sm pb-inset-xl">
			<MiniHeader date={date} today={today} selected={selected} />
			<Puzzle
				key={selected}
				grid={grid}
				storageKey={storageKey}
				clues={clues}
				isToday={selected === today}
			/>
		</main>
	);
}

function Puzzle({
	grid,
	clues,
	isToday,
	storageKey,
}: Pick<Props, "grid" | "clues" | "storageKey"> & { isToday: boolean }) {
	const game = usePuzzle(grid, clues, storageKey);
	const { active, lines, letters, checking, solved } = game;
	return (
		<div className="grid lg:grid-cols-2 gap-inset-lg lg:gap-section-gap pt-inset-sm lg:pt-inset-xl">
			<div className="mx-auto w-full max-w-md flex flex-col gap-flow-sm">
				<ActiveClue active={active} cycle={game.cycle} onToggle={game.toggle} />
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
					<Completion isToday={isToday} />
				) : (
					<PuzzleControls
						checking={checking}
						full={game.full}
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
	);
}
