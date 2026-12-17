import { dateForDayIndex, dayIndexForDate } from "@/shared/lib/timezone";

const START = "2026-12-15T00:00:00Z";
export function puzzleNumber(date: string) {
	return Math.max(0, dayIndexForDate(START, date));
}
export function puzzleDate(number: number) {
	return dateForDayIndex(START, number)
		.toISOString()
		.slice(0, 10);
}
