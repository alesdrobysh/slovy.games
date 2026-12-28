import clues from "../data/clues.json";
import { dailyBoard } from "./board";
import { entries } from "./entries";

export function dailyPuzzle(date?: string) {
	const board = dailyBoard(date);
	const { grid } = board;
	const lines = entries(grid, clues);

	const puzzleClues = Object.fromEntries(
		lines.map((line) => [line.cells.map((i) => grid[i]).join(""), line.clue])
	);
	return { ...board, clues: puzzleClues };
}
