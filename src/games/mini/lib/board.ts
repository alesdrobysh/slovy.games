import { getMskDateString } from "@/shared/lib/timezone";
import grids from "../data/grids.json";
import { puzzleNumber } from "./calendar";

export function dailyBoard(date = getMskDateString()) {
	const today = puzzleNumber(date);
	const grid = grids[Math.max(0, today - 1) % grids.length];
	return { date, today, grid, storageKey: `mini:v3:${date}:${grid}` };
}
