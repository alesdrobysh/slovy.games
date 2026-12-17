import { dateForDayIndex, dayIndexForDate } from "@/shared/lib/timezone";

const START = "2026-12-15T00:00:00Z";
const FIRST_DAILY = 31;
export function puzzleNumber(date: string) {
	return FIRST_DAILY + Math.max(0, dayIndexForDate(START, date));
}
export function puzzleDate(number: number) {
	return dateForDayIndex(START, number - FIRST_DAILY)
		.toISOString()
		.slice(0, 10);
}
