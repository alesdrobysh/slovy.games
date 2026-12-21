import { NextResponse } from "next/server";
import {
	parseRequiredDayIndex,
	withPobachService,
} from "@/games/pobach/lib/api-helpers";
import { gameService } from "@/games/pobach/lib/container";
import { validateDayIndex } from "@/games/pobach/lib/utils";

// Only dictionary results are shared across players for a given day.
export const GET = withPobachService(async (request) => {
	const params = new URL(request.url).searchParams;
	return guess(params.get("word"), params.get("dayIndex"), true);
});

export const POST = withPobachService(async (request) => {
	const body = await request.json().catch(() => null);
	return guess(body?.word, body?.dayIndex);
});

function guess(word: unknown, rawDay: unknown, cacheable = false) {
	if (typeof word !== "string" || !word) {
		return NextResponse.json({ error: "Увядзіце слова" }, { status: 400 });
	}
	const parsed = parseRequiredDayIndex(
		typeof rawDay === "string" || typeof rawDay === "number" ? rawDay : null
	);
	if ("errorResponse" in parsed) return parsed.errorResponse;
	const { dayIndex } = parsed;

	const currentDayIndex = gameService.getDailySecret().dayIndex;
	if (!validateDayIndex(dayIndex, currentDayIndex)) {
		return NextResponse.json(
			{ error: "Недапушчальны dayIndex" },
			{ status: 400 }
		);
	}

	const result = gameService.makeGuess(word, dayIndex);

	return NextResponse.json(
		{ ...result, dayIndex },
		{
			headers: {
				"Cache-Control":
					cacheable && result.isUnknown === false
						? "public, s-maxage=86400"
						: "private, no-store",
			},
		}
	);
}
