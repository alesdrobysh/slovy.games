"use client";
import { Board } from "./Board";
import { ActiveClue, ClueList } from "./Clues";
import { useCompetition } from "../lib/competition";
import { MiniHeader } from "./MiniHeader";
import { Completion, PuzzleControls } from "./PuzzleControls";
import { Result, Timer } from "./Result";
import type { dailyPuzzle } from "../lib/schedule";
import { usePuzzle } from "../lib/usePuzzle";

type Props = ReturnType<typeof dailyPuzzle>;

export function Mini(props: Props) {
	return <Puzzle key={props.selected} {...props} />;
}
function Puzzle({ date, today, selected, grid, clues, storageKey }: Props) {
	const isToday = selected === today;
	const { run, update } = useCompetition(isToday ? today : 0, date, storageKey);
	const game = usePuzzle(grid, clues, storageKey, update);
	const { active, lines, letters, checking, solved } = game;
	return (
		<main className="theme-mini mx-auto max-w-5xl px-inset-sm pb-inset-xl">
			<MiniHeader
				hasErrors={game.full && !solved}
				date={date}
				today={today}
				selected={selected}
			>
				{run && !solved ? (
					<Timer run={run} />
				) : !isToday ? (
					<span className="text-right text-xs text-ink-muted">Трэніроўка</span>
				) : null}
			</MiniHeader>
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
							<Completion isToday={isToday} />
							{run?.finish && <Result day={today} run={run} />}
						</>
					) : (
						<PuzzleControls
							timed={!!run}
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
