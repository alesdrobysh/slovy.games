import type { GameAction, GameState, SavedProgress } from "../types";
import { MAX_HINTS } from "./constants";
import { collectLemmas } from "./tokenize";
import { normalizeGuess, validateGuess } from "./validation";

export function createInitialState(): GameState {
	return {
		currentInput: "",
		foundLemmas: [],
		guesses: [],
		errorType: null,
		errorKey: 0,
		statusMessage: null,
		won: false,
		givenUp: false,
		hintsUsed: 0,
		startedAt: new Date().toISOString(),
		finishedAt: null,
		highlighted: [],
	};
}

export function gameReducer(state: GameState, action: GameAction): GameState {
	switch (action.type) {
		case "SET_INPUT":
			return {
				...state,
				currentInput: action.value,
				errorType: null,
				statusMessage: null,
				highlighted: [],
			};

		case "CLEAR_ERROR":
			return {
				...state,
				errorType: null,
				statusMessage: null,
				highlighted: [],
			};

		case "SUBMIT_GUESS": {
			if (state.won || state.givenUp) {
				return {
					...state,
					errorType: "no_guesses_after_finish",
					errorKey: state.errorKey + 1,
					statusMessage: null,
				};
			}
			const result = validateGuess(
				action.rawGuess,
				action.tokens,
				new Set(state.foundLemmas),
				action.titleLemmas,
				action.articleId,
				action.translationLemmas
			);
			const normalizedGuess = normalizeGuess(action.rawGuess);
			const isRepeatedMiss =
				result.error === "not_in_article" &&
				state.guesses.includes(normalizedGuess);
			if (result.error) {
				return {
					...state,
					currentInput:
						result.error === "not_in_article" ? "" : state.currentInput,
					guesses:
						result.error === "not_in_article" && !isRepeatedMiss
							? [...state.guesses, normalizedGuess]
							: state.guesses,
					errorType: isRepeatedMiss ? "already_tried" : result.error,
					errorKey: state.errorKey + 1,
					statusMessage: null,
				};
			}
			if (result.lemmas.length === 0) return state;
			const foundLemmas = [...state.foundLemmas, ...result.lemmas];
			const titleGroups =
				action.titleLemmaGroups ??
				[...action.titleLemmas].map((lemma) => [lemma]);
			const won =
				titleGroups.length > 0 &&
				titleGroups.every((group) =>
					group.some((l) => foundLemmas.includes(l))
				);
			// A win reveals the whole article, the same way giving up does.
			const revealedLemmas = won
				? [...new Set([...foundLemmas, ...collectLemmas(action.tokens)])]
				: foundLemmas;
			return {
				...state,
				currentInput: "",
				errorType: null,
				statusMessage: `Расшыфравана: ${result.lemmas.join(", ")}`,
				foundLemmas: revealedLemmas,
				guesses: [...state.guesses, normalizedGuess],
				won,
				finishedAt: won ? new Date().toISOString() : state.finishedAt,
				highlighted: result.lemmas,
			};
		}

		case "USE_HINT":
			if (state.won || state.givenUp) return state;
			if (state.hintsUsed >= MAX_HINTS) return state;
			// Words of the title, or their translations such as Camelus for
			// вярблюды, give the answer away, so no hint may open them.
			if (action.lemma && action.lockedLemmas?.has(action.lemma)) return state;
			if (action.lemma && state.foundLemmas.includes(action.lemma))
				return state;
			return {
				...state,
				hintsUsed: state.hintsUsed + 1,
				errorType: null,
				statusMessage: action.lemma
					? `Падказка: «${action.lemma}» — раскрыта ${action.revealedCount}`
					: "Падказка недаступная",
				foundLemmas: action.lemma
					? [...state.foundLemmas, action.lemma]
					: state.foundLemmas,
				highlighted: action.lemma ? [action.lemma] : [],
			};

		case "GIVE_UP":
			if (state.won || state.givenUp) return state;
			return {
				...state,
				foundLemmas: [...new Set([...state.foundLemmas, ...action.lemmas])],
				won: false,
				givenUp: true,
				statusMessage: null,
				finishedAt: new Date().toISOString(),
			};

		case "RESTORE":
			return progressToState(action.progress);

		case "SET_HIGHLIGHT":
			return { ...state, highlighted: action.lemmas };

		default:
			return state;
	}
}

export function progressToState(p: SavedProgress): GameState {
	return {
		currentInput: "",
		foundLemmas: [...p.foundLemmas],
		guesses: [...p.guesses],
		errorType: null,
		errorKey: 0,
		statusMessage: null,
		won: p.won,
		givenUp: p.givenUp,
		hintsUsed: p.hintsUsed,
		startedAt: p.startedAt ?? p.finishedAt ?? new Date().toISOString(),
		finishedAt: p.finishedAt ?? null,
		highlighted: [],
	};
}

export function stateToProgress(
	date: string,
	articleId: string,
	state: GameState
): SavedProgress {
	return {
		date,
		articleId,
		foundLemmas: [...state.foundLemmas],
		guesses: [...state.guesses],
		won: state.won,
		givenUp: state.givenUp,
		hintsUsed: state.hintsUsed,
		startedAt: state.startedAt,
		finishedAt: state.finishedAt ?? undefined,
	};
}
