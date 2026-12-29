import { useEffect } from "react";

export const keyboard = ["йцукенгшўзх", "фывапролджэ", "ячсмітьбюё"];
export const alphabet = keyboard.join("");

export function useKeyboard(
	input: (key: string) => void,
	move: (key: string) => void,
	toggle: () => void
) {
	useEffect(() => {
		function handle(e: KeyboardEvent) {
			if (
				document.querySelector('[role="dialog"]') ||
				e.altKey ||
				e.ctrlKey ||
				e.metaKey ||
				e.target instanceof HTMLSelectElement
			)
				return;
			const key = e.key.toLowerCase();
			if (key.length === 1 && alphabet.includes(key)) input(key);
			else if (e.key === "Backspace") input(e.key);
			else if (e.key.startsWith("Arrow")) {
				move(e.key);
			} else if (e.key === " " && !(e.target instanceof HTMLButtonElement))
				toggle();
			else return;
			e.preventDefault();
		}
		window.addEventListener("keydown", handle);
		return () => window.removeEventListener("keydown", handle);
	});
}
