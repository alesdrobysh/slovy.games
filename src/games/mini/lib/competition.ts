import { useEffect, useState } from "react";
import { getMskDateString } from "@/shared/lib/timezone";
import { puzzleDate } from "./calendar";

import { alphabet } from "./keyboard";

const prefix = "mini:score:v2:";
const pendingPrefix = "mini:assisted:v2:";
export type Run = {
	start: number;
	assisted: boolean;
	finish: number | null;
};

export function duration(run: Run, now: number) {
	return Math.max(0, Math.floor(((run.finish ?? now) - run.start) / 1000));
}

// The old calendar reused day numbers. Only trust a legacy run from this Minsk date.
function legacyRun(day: number, date: string) {
	const raw = localStorage.getItem(`mini:score:v1:${day}`);
	if (!raw) return null;
	const run = JSON.parse(raw);
	const midnight = Date.parse(`${date}T00:00:00+03:00`);
	return run?.start >= midnight && run.start < midnight + 86400000 ? run : null;
}

function read(day: number): Run | null {
	try {
		const date = puzzleDate(day);
		const raw = localStorage.getItem(prefix + date);
		const r = raw ? JSON.parse(raw) : legacyRun(day, date);
		if (
			Number.isSafeInteger(r?.start) &&
			r.start > 0 &&
			(typeof r.assisted === "boolean" ||
				(Number.isSafeInteger(r.penalty) && r.penalty >= 0)) &&
			(r.finish === null ||
				(Number.isSafeInteger(r.finish) && r.finish >= r.start))
		)
			return {
				start: r.start,
				assisted: r.assisted === true || (r.penalty ?? 0) > 0,
				finish: r.finish,
			};
	} catch {}
	return null;
}

function save(day: number, run: Run) {
	try {
		localStorage.setItem(prefix + puzzleDate(day), JSON.stringify(run));
	} catch {}
}

export function readProgress(storageKey: string, grid: string, day: number) {
	try {
		const saved = readBoard(storageKey, grid, day);
		return saved?.length === grid.length &&
			[...saved].every(
				(c, i) => c === " " || (grid[i] !== "#" && alphabet.includes(c))
			)
			? saved
			: null;
	} catch {
		return null;
	}
}

function readBoard(storageKey: string, grid: string, day: number) {
	const saved = localStorage.getItem(storageKey);
	if (saved !== null || localStorage.getItem(prefix + puzzleDate(day)) !== null)
		return saved;
	const run = read(day);
	if (!run) return null;
	// Pilot boards lack a date. A matching timed run confirms daily play.
	const legacy = localStorage.getItem(`mini:v1:${grid}`);
	const solved = legacy === grid.replaceAll("#", " ");
	return solved === (run.finish !== null) ? legacy : null;
}

export function useCompetition(day: number, date: string) {
	const [run, setRun] = useState<Run | null>(null);
	const [pendingAssistance, setPendingAssistance] = useState(false);
	useEffect(() => {
		if (!day) return;
		try {
			setPendingAssistance(localStorage.getItem(pendingPrefix + date) === "1");
		} catch {}
		setRun(read(day));
	}, [day, date]);
	function update(assisted: boolean, solved: boolean) {
		if (!day || date !== getMskDateString()) return;
		if (!run && assisted && !solved) {
			setPendingAssistance(true);
			try {
				localStorage.setItem(pendingPrefix + date, "1");
			} catch {}
			return;
		}
		const current = run ?? {
			start: Date.now(),
			assisted: pendingAssistance,
			finish: null,
		};
		if (current.finish !== null) return;
		const previous = read(day);
		const next = previous?.finish
			? previous
			: {
					...current,
					assisted: current.assisted || assisted,
					finish: solved ? Math.max(Date.now(), current.start) : null,
				};
		save(day, next);
		setRun(next);
		setPendingAssistance(false);
		try {
			localStorage.removeItem(pendingPrefix + date);
		} catch {}
	}
	return { run, update };
}

export function historyFor(today: number, current?: Run) {
	const games = [];
	for (let day = today; day > 0; day--) {
		const run = day === today && current ? current : read(day);
		if (run?.finish)
			games.push({ day, seconds: duration(run, 0), assisted: run.assisted });
	}
	return games;
}

export function summarize(today: number, games: ReturnType<typeof historyFor>) {
	const cleanGames = games.filter((game) => !game.assisted);
	const scores = games.map((game) => game.seconds);
	let streak = 0;
	let longest = 0;
	let consecutive = 0;
	let previous = today + 2;
	for (const { day } of cleanGames) {
		consecutive = previous === day + 1 ? consecutive + 1 : 1;
		longest = Math.max(longest, consecutive);
		previous = day;
	}
	const latest = cleanGames[0]?.day;
	if (games[0]?.day === latest && latest >= today - 1) {
		while (cleanGames[streak]?.day === latest - streak) streak++;
	}
	return {
		count: scores.length,
		streak,
		longest,
		clean: cleanGames.length,
		best: cleanGames.length
			? Math.min(...cleanGames.map((game) => game.seconds))
			: 0,
		average: scores.length
			? Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length)
			: 0,
		record:
			cleanGames.length > 1 &&
			cleanGames[0].seconds <
				Math.min(...cleanGames.slice(1).map((g) => g.seconds)),
	};
}

export function statistics(day: number, run: Run) {
	const { count, streak, best, average, record } = summarize(
		day,
		historyFor(day, run)
	);
	return { count, streak, best, average, record };
}
