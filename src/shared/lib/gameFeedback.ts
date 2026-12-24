import { type ConfettiGame, triggerConfetti } from "./confetti";
import { vibrate } from "./haptics";

export function playResultFeedback(
	game: ConfettiGame,
	outcome: "win" | "loss"
) {
	vibrate(outcome === "win" ? "long" : "short");
	if (outcome === "win") {
		const reduceMotion = window.matchMedia?.(
			"(prefers-reduced-motion: reduce)"
		).matches;
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: reduceMotion ? "instant" : "smooth",
		});
		triggerConfetti(game);
	}
}
