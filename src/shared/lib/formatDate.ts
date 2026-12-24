import { dayIndexForDate, getMskDateString } from "@/shared/lib/timezone";

const MONTHS = [
	"студзеня",
	"лютага",
	"сакавіка",
	"красавіка",
	"траўня",
	"чэрвеня",
	"ліпеня",
	"жніўня",
	"верасня",
	"кастрычніка",
	"лістапада",
	"снежня",
];

export function formatFullDateBel(isoDate: string): string {
	const [year, month, day] = isoDate.split("-").map(Number);
	return `${day} ${MONTHS[month - 1]} ${year} г.`;
}

const WEEKDAYS = ["нд", "пн", "аў", "ср", "чц", "пт", "сб"];

/** "2026-10-02" → "пт, 2 кастрычніка" */
export function formatDateBel(isoDate: string): string {
	const d = new Date(`${isoDate}T00:00:00Z`);
	return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** Today's puzzle day (Minsk time), formatted for the masthead. */
export function formatToday(): string {
	return formatDateBel(getMskDateString());
}

export function formatStatsDate(date: string, today: string): string {
	const daysAgo = dayIndexForDate(date, today);
	return ["Сёння", "Учора", "Пазаўчора"][daysAgo] ?? formatFullDateBel(date);
}
