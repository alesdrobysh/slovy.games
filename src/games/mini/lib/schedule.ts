import clues from "../data/clues.json";
import grids from "../data/grids.json";
import { getMskDateString } from "@/shared/lib/timezone";
import { puzzleNumber } from "./calendar";
import { entries } from "./entries";

export function dailyPuzzle() {
	const date = getMskDateString();
	const today = puzzleNumber(date);

	const grid = grids[(today - 1) % grids.length];
	const lines = entries(grid, clues);

	const puzzleClues = Object.fromEntries(
		lines.map((line) => [line.cells.map((i) => grid[i]).join(""), line.clue])
	);
	// Keep the pilot storage keys and start fresh when a grid cycles back.
	const storageKey =
		today <= grids.length
			? `mini:v1:${grid}`
			: `mini:v2:${today}:${grid}`;
			
	return { date, today, grid, clues: puzzleClues, storageKey };
}
