import { useEffect, useState } from "react";
import { playResultFeedback } from "@/shared/lib/gameFeedback";
import { readProgress } from "./competition";
import { type Entry, entries } from "./entries";
import { alphabet, useKeyboard } from "./keyboard";

export function usePuzzle(
	grid: string,
	clues: Record<string, string>,
	storageKey: string,
	update: (assisted: boolean, solved: boolean) => void,
	day: number
) {
	const lines = entries(grid, clues);
	const [cell, select] = useState(lines[0].cells[0]);
	const [down, orient] = useState(false);
	const [letters, setLetters] = useState(" ".repeat(25));
	const [checking, check] = useState(false);
	useEffect(() => {
		if (!checking) return;
		const timeout = setTimeout(() => check(false), 2500);
		return () => clearTimeout(timeout);
	}, [checking]);
	const active =
		lines.find((line) => line.down === down && line.cells.includes(cell)) ??
		lines[0];

	const solved = [...grid].every((c, i) => c === "#" || letters[i] === c);
	const full = [...grid].every((c, i) => c === "#" || letters[i] !== " ");
	useEffect(() => {
		try {
			const saved = readProgress(storageKey, grid, day);
			if (
				saved?.length === 25 &&
				[...saved].every((c) => c === " " || alphabet.includes(c))
			) {
				setLetters(saved);
				const empty = grid
					.split("")
					.findIndex((c, i) => c !== "#" && saved[i] === " ");
				if (empty >= 0) select(empty);
			}
		} catch {}
	}, [storageKey, grid, day]);

	function go(line: Entry) {
		orient(line.down);
		select(line.cells.find((i) => letters[i] === " ") ?? line.cells[0]);
	}
	function cycle(delta: number) {
		go(lines[(lines.indexOf(active) + delta + lines.length) % lines.length]);
	}

	function toggle() {
		orient(!down);
	}
	function chooseCell(i: number) {
		if (i === cell) toggle();
		select(i);
	}
	function move(key: string) {
		const vertical = key === "ArrowUp" || key === "ArrowDown";
		const offset =
			(vertical ? 5 : 1) * (key === "ArrowUp" || key === "ArrowLeft" ? -1 : 1);
		orient(vertical);
		const to = cell + offset;
		if (
			grid[to] &&
			grid[to] !== "#" &&
			(vertical || Math.floor(to / 5) === Math.floor(cell / 5))
		)
			select(to);
	}
	function input(key: string, assisted = false) {
		if (solved) return;
		const next = applyInput(lines, active, cell, letters, key);
		const complete = next.letters === grid.replaceAll("#", " ");
		if ((key !== "Backspace" && key !== " ") || assisted || complete)
			update(assisted, complete);
		setLetters(next.letters);
		if (complete) {
			playResultFeedback("mini", "win");
		}
		select(next.cell);
		orient(next.down);
		try {
			localStorage.setItem(storageKey, next.letters);
		} catch {}
	}
	useKeyboard(input, move, toggle);
	return {
		lines,
		active,
		cell,
		letters,
		solved,
		full,
		checking,
		go,
		cycle,
		toggle,
		chooseCell,
		input,
		toggleCheck: () => {
			if (!checking) update(true, false);
			check(!checking);
		},
		reveal: () => input(grid[cell], true),
	};
}

// Finish the current entry first, then advance in clue order.
function applyInput(
	lines: Entry[],
	active: Entry,
	cell: number,
	letters: string,
	key: string
) {
	let i = cell;
	if (key === "Backspace" && letters[i] === " ")
		i = active.cells[active.cells.indexOf(i) - 1] ?? i;
	const value = key === "Backspace" ? " " : key;
	const updated = letters.slice(0, i) + value + letters.slice(i + 1);

	const result = { letters: updated, cell: i, down: active.down };
	if (value === " ") return result;
	const pos = active.cells.indexOf(i);
	const remaining = [
		...active.cells.slice(pos + 1),
		...active.cells.slice(0, pos),
	];
	const empty = remaining.find((k) => updated[k] === " ");

	if (empty !== undefined) return { ...result, cell: empty };
	const start = lines.indexOf(active) + 1;
	for (const line of [...lines.slice(start), ...lines.slice(0, start)]) {
		const k = line.cells.find((k) => updated[k] === " ");

		if (k !== undefined) return { ...result, cell: k, down: line.down };
	}
	return { ...result, cell: active.cells[pos + 1] ?? i };
}
