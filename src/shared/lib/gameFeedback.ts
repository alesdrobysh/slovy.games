import { type ConfettiGame, triggerConfetti } from "./confetti";
import { vibrate } from "./haptics";

export function playResultFeedback(
	game: ConfettiGame,
	outcome: "win" | "loss"
) {
	vibrate(outcome === "win" ? "long" : "short");
	if (outcome === "win") triggerConfetti(game);
}
