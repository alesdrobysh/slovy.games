export interface ApiResult<T> {
	ok: boolean;
	data: T;
}

async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
	const data = await res.json();
	return { ok: res.ok, data };
}

export interface GuessData {
	word: string;
	rank: number;
	dayIndex: number;
	similarity?: number;
	isUnknown?: boolean;
	error?: string;
}

export function fetchGuess(
	word: string,
	dayIndex: number | null
): Promise<ApiResult<GuessData>> {
	return postJson<GuessData>("/api/pobach/guess", { word, dayIndex });
}

export interface HintData {
	word: string;
	rank: number;
	dayIndex: number;
	error?: string;
}

export function fetchHint(params: {
	bestRank: number;
	usedRanks: number[];
	dayIndex: number | null;
}): Promise<ApiResult<HintData>> {
	return postJson<HintData>("/api/pobach/hint", params);
}

export interface TargetWordData {
	targetWord: string;
	dayIndex: number;
	error?: string;
}

export function fetchTargetWord(
	dayIndex: number | null
): Promise<ApiResult<TargetWordData>> {
	return postJson<TargetWordData>("/api/pobach/target-word", { dayIndex });
}
