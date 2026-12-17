import type { Entry } from "../lib/entries";

type BoardProps = {
	grid: string;
	letters: string;
	lines: Entry[];
	active: Entry;
	cell: number;
	checking: boolean;
	solved: boolean;
	onSelect: (cell: number) => void;
};
export function Board({
	grid,
	letters,
	lines,
	active,
	cell,
	checking,
	solved,
	onSelect,
}: BoardProps) {
	return (
		<div className="grid grid-cols-5 grid-rows-5 aspect-square w-full max-w-[min(100%,max(15rem,100svh-20rem))] sm:max-w-[min(48svh,100%)] mx-auto bg-ink border-2 border-ink gap-px">
			{[...grid].map((c, i) => {
				const number = lines.find((l) => l.cells[0] === i)?.number;
				const wrong = checking && letters[i] !== " " && letters[i] !== c;
				// The cell's position is its stable identity within a puzzle.
				// biome-ignore lint/suspicious/noArrayIndexKey: fixed coordinates
				if (c === "#") return <div key={i} />;
				return (
					<button
						// biome-ignore lint/suspicious/noArrayIndexKey: fixed coordinates
						key={i}
						type="button"
						aria-label={`Радок ${Math.floor(i / 5) + 1}, слупок ${(i % 5) + 1}, ${letters[i] === " " ? "пуста" : letters[i]}`}
						aria-pressed={i === cell}
						aria-invalid={wrong}
						className={`relative font-bold text-2xl sm:text-4xl uppercase ${solved ? "bg-[var(--accent-dim)] text-ink" : i === cell ? "bg-mini text-paper" : active.cells.includes(i) ? "bg-[var(--accent-dim)]" : "bg-card"}`}
						onClick={() => onSelect(i)}
					>
						<span className="absolute left-flow-xs top-0 text-xs font-medium">
							{number}
						</span>
						{letters[i]}
						{wrong && (
							<span className="absolute bottom-0 right-flow-xs text-destructive bg-card rounded-full leading-none text-lg">
								×
							</span>
						)}
					</button>
				);
			})}
		</div>
	);
}
