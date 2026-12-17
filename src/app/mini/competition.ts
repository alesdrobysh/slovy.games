import { useEffect, useState } from "react";
import { getMskDateString } from "@/shared/lib/timezone";

export const CHECK = 30;
export const REVEAL = 60;
const prefix = "mini:score:v1:";
export type Run = { start: number; penalty: number; finish: number | null };

export function duration(run: Run, now: number) {
	return (
		Math.max(0, Math.floor(((run.finish ?? now) - run.start) / 1000)) +
		run.penalty
	);
}

export function clock(seconds: number) {
	return [Math.floor(seconds / 60), seconds % 60]
		.map((n) => String(n).padStart(2, "0"))
		.join(":");
}

function read(day: number): Run | null {
	try {
		const r = JSON.parse(localStorage.getItem(prefix + day) ?? "null");
		if (
			Number.isSafeInteger(r?.start) &&
			r.start > 0 &&
			Number.isSafeInteger(r.penalty) &&
			r.penalty >= 0 &&
			(r.finish === null ||
				(Number.isSafeInteger(r.finish) && r.finish >= r.start))
		)
			return r;
	} catch {}
	return null;
}

function save(day: number, run: Run) {
	try {
		localStorage.setItem(prefix + day, JSON.stringify(run));
	} catch {}
}

export function useCompetition(day: number, date: string, storageKey: string) {
	const [run, setRun] = useState<Run | null>(null);
	useEffect(() => {
		if (!day) return;
		const existing = read(day);
		if (existing) {
			setRun(existing);
			return;
		}
		// Pilot games with progress predate timing. Keep them unranked.
		try {
			if (localStorage.getItem(storageKey)?.trim()) return;
		} catch {}
		const fresh = { start: Date.now(), penalty: 0, finish: null };
		save(day, fresh);
		setRun(fresh);
	}, [day, storageKey]);
	function update(penalty: number, solved: boolean) {
		if (!run || run.finish !== null || date !== getMskDateString()) return;
		const previous = read(day);
		const next = previous?.finish
			? previous
			: {
					...run,
					penalty: Math.max(previous?.penalty ?? 0, run.penalty) + penalty,
					finish: solved ? Math.max(Date.now(), run.start) : null,
				};
		save(day, next);
		setRun(next);
	}
	return { run, update };
}

export function historyFor(today: number, current?: Run) {
	const games = [];
	for (let day = today; day > 0; day--) {
		const run = day === today && current ? current : read(day);
		if (run?.finish)
			games.push({ day, seconds: duration(run, 0), penalty: run.penalty });
	}
	return games;
}

export function summarize(today: number, games: ReturnType<typeof historyFor>) {
	const scores = games.map((game) => game.seconds);
	let streak = 0;
	let longest = 0;
	let consecutive = 0;
	let previous = today + 2;
	for (const { day } of games) {
		consecutive = previous === day + 1 ? consecutive + 1 : 1;
		longest = Math.max(longest, consecutive);
		previous = day;
	}
	const latest = games[0]?.day;
	if (latest >= today - 1) {
		while (games[streak]?.day === latest - streak) streak++;
	}
	return {
		count: scores.length,
		streak,
		longest,
		clean: games.filter((game) => !game.penalty).length,
		best: scores.length ? Math.min(...scores) : 0,
		average: scores.length
			? Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length)
			: 0,
		record: scores.length > 1 && scores[0] < Math.min(...scores.slice(1)),
	};
}

export function statistics(day: number, run: Run) {
	const { count, streak, best, average, record } = summarize(
		day,
		historyFor(day, run)
	);
	return { count, streak, best, average, record };
}
