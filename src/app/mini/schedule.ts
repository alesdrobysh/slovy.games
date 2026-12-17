import clues from "@/data/mini/clues.json";
import grids from "@/data/mini/grids.json";
import { getMskDateString } from "@/shared/lib/timezone";
import { puzzleNumber } from "./calendar";
import { entries } from "./entries";
export function dailyPuzzle(requested?: string | string[]) {
	const date = getMskDateString();
	const today = puzzleNumber(date);
	const number = Number(requested);
	const selected =
		typeof requested === "string" &&
		Number.isSafeInteger(number) &&
		number > 0 &&
		number < today
			? number
			: today;
	const grid = grids[(selected - 1) % grids.length];
	const lines = entries(grid, clues);
	const puzzleClues = Object.fromEntries(
		lines.map((line) => [line.cells.map((i) => grid[i]).join(""), line.clue])
	);
	// Keep the pilot storage keys and start fresh when a grid cycles back.
	const storageKey =
		selected <= grids.length
			? `mini:v1:${grid}`
			: `mini:v2:${selected}:${grid}`;
	return { date, today, selected, grid, clues: puzzleClues, storageKey };
}
