"use client";

import { useCallback, useMemo } from "react";
import { AnalyticsService } from "@/games/pobach/lib/analytics-service";

export function useAnalytics(dayIndex: number | null) {
	const analytics = useMemo(() => new AnalyticsService(dayIndex), [dayIndex]);
	const trackGameStart = useCallback(() => {
		analytics.trackGameStart();
	}, [analytics]);

	const trackGuess = useCallback(
		(word: string, rank: number, similarity: number) => {
			analytics.trackGuess(word, rank, similarity);
		},
		[analytics]
	);

	const trackUnknownWord = useCallback(() => {
		analytics.trackUnknownWord();
	}, [analytics]);

	const trackHint = useCallback(
		(word: string, rank: number) => {
			analytics.trackHint(word, rank);
		},
		[analytics]
	);

	const trackWin = useCallback(
		(attempts: number) => {
			analytics.trackWin(attempts);
		},
		[analytics]
	);

	const trackGiveUp = useCallback(
		(attempts: number, bestRank: number) => {
			analytics.trackGiveUp(attempts, bestRank);
		},
		[analytics]
	);

	return {
		trackGameStart,
		trackGuess,
		trackUnknownWord,
		trackHint,
		trackWin,
		trackGiveUp,
	};
}
