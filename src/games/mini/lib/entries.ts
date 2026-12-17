export type Entry = {
	number: number;
	down: boolean;
	cells: number[];
	clue: string;
};

// Each puzzle has one continuous answer in every row and column.
export function entries(grid: string, clues: Record<string, string>): Entry[] {
	const lines = Array.from({ length: 10 }, (_, i) => {
		const down = i >= 5;
		const cells = Array.from({ length: 5 }, (_, j) =>
			down ? j * 5 + (i % 5) : i * 5 + j
		).filter((k) => grid[k] !== "#");
		return { down, cells, clue: clues[cells.map((k) => grid[k]).join("")] };
	});
	const starts = [...new Set(lines.map((line) => line.cells[0]))].sort(
		(a, b) => a - b
	);
	return lines
		.map((line) => ({
			...line,
			number: starts.indexOf(line.cells[0]) + 1,
		}))
		.sort((a, b) => Number(a.down) - Number(b.down) || a.number - b.number);
}
