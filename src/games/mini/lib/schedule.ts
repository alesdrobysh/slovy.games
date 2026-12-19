import { getMskDateString } from "@/shared/lib/timezone";
import clues from "../data/clues.json";
import grids from "../data/grids.json";
import { puzzleNumber } from "./calendar";
import { entries } from "./entries";

export function dailyPuzzle(date = getMskDateString()) {
	const today = puzzleNumber(date);

	const grid = grids[Math.max(0, today - 1) % grids.length];
	const lines = entries(grid, clues);

	const puzzleClues = Object.fromEntries(
		lines.map((line) => [line.cells.map((i) => grid[i]).join(""), line.clue])
	);
	const storageKey = `mini:v3:${date}:${grid}`;

	return { date, today, grid, clues: puzzleClues, storageKey };
}
