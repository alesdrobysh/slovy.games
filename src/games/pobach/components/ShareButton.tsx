"use client";

import { useMemo } from "react";
import { generateShareText } from "@/games/pobach/lib/share-text";
import type { Guess } from "@/games/pobach/types";
import { ShareButton as ShareResult } from "@/shared/components/ShareButton";
import { useDictReady } from "@/shared/hooks/useDictReady";

type ShareButtonProps = {
	dayIndex: number;
	guesses: Guess[];
	won: boolean;
};

export default function ShareButton({
	dayIndex,
	guesses,
	won,
}: ShareButtonProps) {
	useDictReady();
	const text = useMemo(
		() => generateShareText({ dayIndex, guesses, won }),
		[dayIndex, guesses, won]
	);
	return <ShareResult game="pobach" text={text} />;
}
