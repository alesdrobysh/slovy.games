import type { ArticleToken } from "../types";
import { FREE_WORD_LEMMAS, MIN_REDACTED_LENGTH } from "./constants";
import {
	lemmaOf as clientLemmaOf,
	lemmasOf as clientLemmasOf,
} from "./lemmatize";

/**
 * Regex matching a contiguous run of letter characters in the Cyrillic or
 * Latin scripts. Diacritics are kept as part of the word. Numbers and other
 * characters fall into the separator bucket.
 */
const LETTER_RUN = /[\p{Letter}\p{M}]+/u;
// An internal apostrophe belongs to the word (e.g. Аліг’еры), unlike quotes.
const WORD_RUN = /^[\p{Letter}\p{M}]+(?:['‘’ʼ][\p{Letter}\p{M}]+)*/u;

/**
 * Tokenize plain text into word/separator tokens, computing a lemma and
 * `isFree` flag for each word token. Pure function; lemmatization results
 * depend on the analyzer being loaded. On the server, the caller is expected
 * to pre-load the dictionary or pass in `serverLemmasOf` from
 * `./lemmatize.server` so the resulting tokens carry real lemmas.
 */
export function tokenize(
	text: string,
	lemmaFn: (word: string) => string | string[] = clientLemmasOf
): ArticleToken[] {
	const tokens: ArticleToken[] = [];
	let i = 0;
	while (i < text.length) {
		const ch = text[i];
		if (LETTER_RUN.test(ch)) {
			const match = text.slice(i).match(WORD_RUN);
			if (!match) break;
			const word = match[0];
			const result = lemmaFn(word);
			const lemmas = [...new Set(Array.isArray(result) ? result : [result])];
			const lemma = lemmas[0] ?? word.toLowerCase();
			const isFree =
				word.length < MIN_REDACTED_LENGTH || FREE_WORD_LEMMAS.has(lemma);
			tokens.push({ type: "word", text: word, lemma, lemmas, isFree });
			i += word.length;
		} else {
			tokens.push({ type: "sep", text: ch });
			i += 1;
		}
	}
	return tokens;
}

export function lemmasForToken(token: ArticleToken): string[] {
	return token.lemmas?.length ? token.lemmas : token.lemma ? [token.lemma] : [];
}

/** Lowercase lookup of all distinct word lemmas present in the token list. */
export function collectLemmas(tokens: ArticleToken[]): Set<string> {
	const lemmas = new Set<string>();
	for (const t of tokens) {
		if (t.type === "word") {
			for (const lemma of lemmasForToken(t)) lemmas.add(lemma);
		}
	}
	return lemmas;
}

/** Alternative lemma sets per non-free title word; any lemma in a group fits. */
export function collectLemmaGroups(tokens: ArticleToken[]): string[][] {
	const groups = new Map<string, string[]>();
	for (const token of tokens) {
		if (token.type !== "word" || token.isFree) continue;
		const lemmas = lemmasForToken(token);
		if (lemmas.length > 0)
			groups.set([...lemmas].sort().join("\u0000"), lemmas);
	}
	return [...groups.values()];
}

/**
 * Distinct non-free word lemmas that make up an article title. Free/common
 * words are excluded since they're never redacted and so don't need to be
 * guessed to complete the title.
 */
export function titleLemmas(
	title: string,
	lemmaFn: (word: string) => string | string[] = clientLemmaOf
): Set<string> {
	const lemmas = new Set<string>();
	for (const t of tokenize(title, lemmaFn)) {
		if (t.type === "word" && t.lemma && !t.isFree) lemmas.add(t.lemma);
	}
	return lemmas;
}
