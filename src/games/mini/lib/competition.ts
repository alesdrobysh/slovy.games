import { useEffect, useState } from "react";
import { getMskDateString } from "@/shared/lib/timezone";

const prefix = "mini:score:v1:";
const pendingPrefix = "mini:assisted:v1:";
export type Run = {
	start: number;
	assisted: boolean;
	finish: number | null;
};

export function duration(run: Run, now: number) {
	return Math.max(0, Math.floor(((run.finish ?? now) - run.start) / 1000));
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
		localStorage.setItem(prefix + day, JSON.stringify(run));
	} catch {}
}

export function useCompetition(day: number, date: string, storageKey: string) {
	const [run, setRun] = useState<Run | null>(null);
	const [pendingAssistance, setPendingAssistance] = useState(false);
	useEffect(() => {
		if (!day) return;
		try {
			setPendingAssistance(localStorage.getItem(pendingPrefix + day) === "1");
		} catch {}
		const existing = read(day);
		if (existing) {
			setRun(existing);
			return;
		}
		// Only start a timed run when the player enters a fresh puzzle.
		try {
			if (localStorage.getItem(storageKey)?.trim()) return;
		} catch {}
	}, [day, storageKey]);
	function update(assisted: boolean, solved: boolean) {
		if (date !== getMskDateString()) return;
		if (!run && assisted && !solved) {
			setPendingAssistance(true);
			try {
				localStorage.setItem(pendingPrefix + day, "1");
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
			localStorage.removeItem(pendingPrefix + day);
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
