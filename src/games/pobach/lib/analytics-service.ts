import posthog from "posthog-js";

export class AnalyticsService {
	constructor(private readonly dayIndex: number | null) {}
	trackGameStart(): void {
		posthog.capture("pobach_game_started", {
			day_index: this.dayIndex,
		});
	}

	trackGuess(word: string, rank: number, similarity: number): void {
		posthog.capture("pobach_guess_submitted", {
			day_index: this.dayIndex,
			word,
			rank,
			similarity,
		});
	}

	trackUnknownWord(): void {
		posthog.capture("pobach_unknown_word_submitted", {
			day_index: this.dayIndex,
		});
	}

	trackHint(word: string, rank: number): void {
		posthog.capture("pobach_hint_used", {
			day_index: this.dayIndex,
			word,
			rank,
		});
	}

	trackWin(attempts: number): void {
		posthog.capture("pobach_game_won", {
			day_index: this.dayIndex,
			attempts,
		});
	}

	trackGiveUp(attempts: number, bestRank: number): void {
		posthog.capture("pobach_game_gave_up", {
			day_index: this.dayIndex,
			attempts,
			best_rank: bestRank,
		});
	}
}
