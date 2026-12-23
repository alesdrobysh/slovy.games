import confetti from "canvas-confetti";
import type { GameId } from "@/shared/config";

export type ConfettiGame = GameId | "mini";

const palettes: Record<ConfettiGame, string[]> = {
	mini: ["#783c77", "#dfa6de", "#ac61aa", "#582956", "#f0c7ef"],
	pobach: ["#c2621c", "#e07b35", "#f0b27a", "#16a34a", "#84cc16"],
	valoshka: ["#3555BF", "#5E7ADB", "#7b9cf0", "#252850", "#88b4e8"],
	sakretna: ["#2e6b4f", "#5c9c7e", "#8cc2a6", "#1f4a37", "#b7dcc8"],
};

export function triggerConfetti(game: ConfettiGame): void {
	if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
	const options = { colors: palettes[game], disableForReducedMotion: true };
	confetti({ ...options, particleCount: 100, spread: 70, origin: { y: 0.6 } });
	for (const x of [0, 1]) {
		setTimeout(
			() => {
				confetti({
					...options,
					particleCount: 50,
					angle: x === 0 ? 60 : 120,
					spread: 55,
					origin: { x },
				});
			},
			x === 0 ? 250 : 375
		);
	}
}
