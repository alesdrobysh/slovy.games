import {
	getMskDateString,
	getMskYesterdayDateString,
} from "@/shared/lib/timezone";
import type { GameStats, SavedProgress } from "../types";
import { migrateFoundLemmas } from "./lemmaOverrides";

const STORAGE_KEY = (date: string) => `sakretna_${date}`;
export const STATS_KEY = "sakretna_stats";

export const DEFAULT_STATS: GameStats = {
	datesPlayed: [],
	datesWon: [],
	currentStreak: 0,
	longestStreak: 0,
	totalPlayed: 0,
	totalWins: 0,
	hintsUsedCount: 0,
	winsByAttempts: [],
};

export function loadProgress(date: string): SavedProgress | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY(date));
		if (!raw) return null;
		const parsed = JSON.parse(raw) as SavedProgress;
		if (parsed.date !== date) return null;
		return {
			...parsed,
			foundLemmas: migrateFoundLemmas(
				parsed.foundLemmas,
				parsed.guesses,
				parsed.articleId
			),
		};
	} catch {
		return null;
	}
}

export function saveProgress(progress: SavedProgress): void {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(STORAGE_KEY(progress.date), JSON.stringify(progress));
	} catch {
		// localStorage may be unavailable
	}
}

export function loadStats(): GameStats {
	if (typeof window === "undefined") return { ...DEFAULT_STATS };
	try {
		const raw = localStorage.getItem(STATS_KEY);
		if (!raw) return { ...DEFAULT_STATS };
		const parsed = JSON.parse(raw) as Partial<GameStats>;
		const stats = {
			...DEFAULT_STATS,
			...parsed,
			datesWon: parsed.datesWon ?? [],
		};
		if (stats.datesPlayed.includes("custom")) {
			stats.datesPlayed = stats.datesPlayed.filter((date) => date !== "custom");
			stats.datesWon = stats.datesWon.filter((date) => date !== "custom");
			stats.totalPlayed = stats.datesPlayed.length;
			stats.totalWins = stats.datesWon.length;
			// Different custom articles shared one save, so rebuild from daily games.
			stats.hintsUsedCount = 0;
			stats.winsByAttempts = [];
			for (const date of stats.datesPlayed) {
				const game = loadProgress(date);
				if (game) countAttemptsAndHints(stats, game);
			}
			stats.longestStreak = 0;
			updateStreaks(stats);
		}
		return stats;
	} catch {
		return { ...DEFAULT_STATS };
	}
}

export function saveStats(stats: GameStats): void {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(STATS_KEY, JSON.stringify(stats));
	} catch {
		// localStorage may be unavailable
	}
}

/** Persist a day's progress and update aggregate stats. */
export function recordResult(progress: SavedProgress): number {
	if (typeof window === "undefined") return 0;
	saveProgress(progress);
	const stats = loadStats();
	const isFirstForDate = !stats.datesPlayed.includes(progress.date);

	if (isFirstForDate) {
		stats.datesPlayed.push(progress.date);
		stats.datesPlayed.sort();
		countAttemptsAndHints(stats, progress);

		if (progress.won) {
			stats.totalWins += 1;
			stats.datesWon.push(progress.date);
			stats.datesWon.sort();
		}
	}

	stats.totalPlayed = stats.datesPlayed.length;

	updateStreaks(stats);
	saveStats(stats);
	return stats.currentStreak;
}

function countAttemptsAndHints(
	stats: GameStats,
	progress: SavedProgress
): void {
	stats.hintsUsedCount += progress.hintsUsed ?? 0;
	const attempts = progress.guesses.length;
	if (!progress.won || !attempts) return;
	while (stats.winsByAttempts.length < attempts) {
		stats.winsByAttempts.push(0);
	}
	stats.winsByAttempts[attempts - 1] += 1;
}

function updateStreaks(stats: GameStats): void {
	const sortedWins = [...stats.datesWon].sort();
	let longest = 0;
	let run = sortedWins.length > 0 ? 1 : 0;
	for (let i = 1; i < sortedWins.length; i++) {
		const prev = new Date(`${sortedWins[i - 1]}T00:00:00Z`).getTime();
		const curr = new Date(`${sortedWins[i]}T00:00:00Z`).getTime();
		const diff = (curr - prev) / 86400000;
		if (diff === 1) {
			run += 1;
		} else {
			if (run > longest) longest = run;
			run = 1;
		}
	}
	if (run > longest) longest = run;

	const today = getMskDateString();
	const yesterday = getMskYesterdayDateString();
	const lastPlayed = stats.datesPlayed[stats.datesPlayed.length - 1];
	const latestWasWin = lastPlayed ? stats.datesWon.includes(lastPlayed) : false;
	const current =
		latestWasWin && (lastPlayed === today || lastPlayed === yesterday)
			? run
			: 0;

	stats.currentStreak = current;
	stats.longestStreak = Math.max(longest, stats.longestStreak);
}

export function getYesterdayDateString(): string {
	return getMskYesterdayDateString();
}
