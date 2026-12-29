import { act, fireEvent, render, screen } from "@testing-library/react";
import { triggerConfetti } from "@/shared/lib/confetti";
import MiniPage from "../../app/mini/page";
import { Mini } from "./components/Mini";
import clues from "./data/clues.json";
import grids from "./data/grids.json";
import { statistics } from "./lib/competition";
import { entries } from "./lib/entries";
import { dailyPuzzle } from "./lib/schedule";

jest.mock("@/shared/lib/confetti");
jest.mock("@/shared/components/Nav", () => ({
	Nav: ({ onHelpClick }: { onHelpClick: () => void }) => (
		<button type="button" onClick={onHelpClick}>
			Як гуляць
		</button>
	),
}));
const mockCookie = jest.fn();
jest.mock("next/headers", () => ({
	cookies: async () => ({ get: mockCookie }),
}));
jest.mock("next/navigation", () => ({
	notFound: () => {
		throw new Error("404");
	},
}));

test("Mini is opt-in", async () => {
	const visit = (show?: string | string[]) =>
		MiniPage({ searchParams: Promise.resolve({ show }) });
	for (const value of [undefined, "false", "1", ["true", "false"]])
		await expect(visit(value)).rejects.toThrow("404");
	mockCookie.mockReturnValueOnce({ value: "1" });
	await expect(visit()).resolves.toBeDefined();
	expect(mockCookie).toHaveBeenLastCalledWith("mini_beta");
	render(await visit("true"));
	expect(screen.getByText("Праверыць")).toBeInTheDocument();
});

test("every white cell has two clued entries with conventional numbering", () => {
	expect(new Set(grids).size).toBe(530);
	for (const grid of grids) {
		const lines = entries(grid, clues);
		for (const down of [true, false]) {
			const group = lines.filter((l) => l.down === down);
			expect(group.map((l) => l.number)).toEqual(
				group.map((l) => l.number).sort((a, b) => a - b)
			);
			expect(group.every((l) => l.clue && l.cells.length >= 3)).toBe(true);
			expect(group.flatMap((l) => l.cells).sort((a, b) => a - b)).toEqual(
				[...grid].flatMap((c, i) => (c === "#" ? [] : [i]))
			);
		}
	}
});

beforeEach(() => {
	jest.mocked(triggerConfetti).mockClear();
	localStorage.clear();
	localStorage.setItem("mini-how-to-play-seen", "true");
	jest.useFakeTimers();
	jest.setSystemTime(new Date("2026-12-16T10:00:00Z"));
});
afterEach(() => {
	jest.useRealTimers();
	localStorage.clear();
});

test("typing, checking mistakes and restoring progress", () => {
	const view = render(<Mini />);
	fireEvent.keyDown(window, { key: "я" });
	fireEvent.click(screen.getByText("Праверыць"));
	expect(screen.getByLabelText(/Радок 1, слупок 3/)).toHaveAttribute(
		"aria-invalid",
		"true"
	);
	fireEvent.keyDown(window, { key: "Backspace" });
	fireEvent.click(screen.getByText("Адкрыць літару"));
	view.unmount();
	render(<Mini />);
	expect(screen.getByLabelText(/Радок 1, слупок 3/)).toHaveTextContent("г");
});

test.each([
	false,
	true,
])("ignores a solved pilot grid with stale score #4 present: %s", (withFourthScore) => {
	jest.setSystemTime(new Date("2026-12-19T10:00:00Z"));
	const puzzle = dailyPuzzle();
	expect(puzzle.today).toBe(4);
	const oldKey = `mini:v1:${puzzle.grid}`;
	const solved = puzzle.grid.replaceAll("#", " ");
	localStorage.setItem(oldKey, solved);
	const start = Date.parse("2026-12-16T10:00:00Z");
	for (const day of withFourthScore ? [4, 32] : [32])
		localStorage.setItem(
			`mini:score:v1:${day}`,
			JSON.stringify({ start, finish: start + 60000, penalty: 0 })
		);
	const view = render(<Mini />);
	expect(screen.getByText("--:--")).toBeInTheDocument();
	fireEvent.keyDown(window, { key: "ж" });
	expect(localStorage.getItem(puzzle.storageKey)).toBe(`ж${" ".repeat(24)}`);
	expect(localStorage.getItem(oldKey)).toBe(solved);
	view.unmount();
	render(<Mini />);
	expect(screen.getByLabelText(/Радок 1, слупок 1,/)).toHaveTextContent("ж");
	expect(screen.getByText("00:00")).toBeInTheDocument();
});

test("restores a timed legacy solve from the same Minsk date", async () => {
	const { grid, today } = dailyPuzzle();
	const start = Date.parse("2026-12-15T21:05:00Z");
	localStorage.setItem(`mini:v1:${grid}`, grid.replaceAll("#", " "));
	localStorage.setItem(
		`mini:score:v1:${today}`,
		JSON.stringify({ start, finish: start + 60000, assisted: false })
	);
	render(<Mini />);
	expect(await screen.findByLabelText("Вынік")).toHaveTextContent("01:00");
	expect(triggerConfetti).not.toHaveBeenCalled();
});

test("midnight in Minsk resets the board and timer in an open tab", () => {
	jest.setSystemTime(new Date("2026-12-16T20:59:59Z"));
	render(<Mini />);
	fireEvent.keyDown(window, { key: "г" });
	act(() => jest.advanceTimersByTime(1000));
	expect(dailyPuzzle().grid).toBe(grids[1]);
	expect(screen.getByText("--:--")).toBeInTheDocument();
	expect(screen.getByLabelText(/Радок 1, слупок 3,/)).toHaveAccessibleName(
		/пуста/
	);
});

test("each day has its own save even when the grid repeats", () => {
	const first = dailyPuzzle();
	for (let i = 0; i < grids.length; i++) {
		expect(dailyPuzzle().grid).toBe(grids[i]);
		jest.setSystemTime(Date.now() + 86400000);
	}
	expect(dailyPuzzle().grid).toBe(first.grid);
	expect(dailyPuzzle().storageKey).not.toBe(first.storageKey);
});

test("tapping the active square changes direction and both keyboards follow it", () => {
	const puzzle = dailyPuzzle();
	localStorage.removeItem(puzzle.storageKey);
	render(<Mini />);
	const cell = (row: number, col: number) =>
		screen.getByLabelText(new RegExp(`Радок ${row}, слупок ${col},`));
	fireEvent.click(cell(1, 3));
	fireEvent.click(screen.getByText("г"));
	expect(cell(2, 3)).toHaveAttribute("aria-pressed", "true");
	fireEvent.keyDown(window, { key: "У" });
	expect(cell(2, 3)).toHaveTextContent("у");
	expect(cell(3, 3)).toHaveAttribute("aria-pressed", "true");
	fireEvent.click(screen.getByLabelText("Сцерці"));
	expect(cell(2, 3)).toHaveAttribute("aria-pressed", "true");
	expect(cell(2, 3)).toHaveAccessibleName(/пуста/);
	fireEvent.keyDown(window, { key: "ArrowRight" });
	expect(cell(2, 4)).toHaveAttribute("aria-pressed", "true");
	fireEvent.click(screen.getByLabelText("Наступнае слова"));
	expect(cell(3, 1)).toHaveAttribute("aria-pressed", "true");
	fireEvent.click(screen.getByLabelText("Папярэдняе слова"));
	expect(cell(2, 2)).toHaveAttribute("aria-pressed", "true");
});

test("reveal advances through all entries and completion locks the grid", () => {
	const puzzle = dailyPuzzle();
	localStorage.removeItem(puzzle.storageKey);
	render(<Mini />);
	for (const letter of puzzle.grid) {
		if (letter !== "#") fireEvent.click(screen.getByText("Адкрыць літару"));
	}
	expect(screen.getByRole("status")).toHaveTextContent("Разгадана");
	expect(screen.queryByText("Адкрыць літару")).toBeNull();
	fireEvent.keyDown(window, { key: "Backspace" });
	expect(localStorage.getItem(puzzle.storageKey)).toBe(
		puzzle.grid.replaceAll("#", " ")
	);
});

test("streak stops at a skipped day while older times still count", () => {
	for (const n of [1, 3]) {
		const start = Date.parse(`2026-12-${15 + n}T10:00:00Z`);
		localStorage.setItem(
			`mini:score:v1:${n}`,
			JSON.stringify({ start, finish: start + 61000, penalty: 0 })
		);
	}
	expect(
		statistics(4, { start: 1000, finish: 31000, assisted: false })
	).toEqual({ count: 3, streak: 2, best: 30, average: 51, record: true });
});
test("checks before typing survive reload without starting the timer", () => {
	const view = render(<Mini />);
	fireEvent.click(screen.getByText("Праверыць"));
	view.unmount();
	act(() => jest.advanceTimersByTime(45000));
	render(<Mini />);
	expect(screen.getByText("--:--")).toBeInTheDocument();
	fireEvent.keyDown(window, { key: "г" });
	act(() => jest.advanceTimersByTime(5000));
	for (const c of dailyPuzzle().grid.slice(3))
		if (c !== "#") fireEvent.keyDown(window, { key: c });
	expect(screen.getByLabelText("Вынік")).toHaveTextContent("00:05З падказкамі");
});
test("final reveal is counted and the result freezes across reloads", () => {
	const puzzle = dailyPuzzle();
	const view = render(<Mini />);
	for (const c of puzzle.grid)
		if (c !== "#") fireEvent.click(screen.getByText("Адкрыць літару"));
	view.unmount();
	act(() => jest.advanceTimersByTime(60000));
	render(<Mini />);
	expect(screen.getByLabelText("Вынік")).toHaveTextContent("00:00З падказкамі");
	expect(screen.queryByRole("link", { name: /запар/ })).not.toBeInTheDocument();
});
test("clean solves share only the result and gated link", async () => {
	const puzzle = dailyPuzzle();
	render(<Mini />);
	fireEvent.keyDown(window, { key: "г" });
	act(() => jest.advanceTimersByTime(64000));
	for (const c of puzzle.grid.slice(3))
		if (c !== "#") fireEvent.keyDown(window, { key: c });
	const result = screen.getByLabelText("Вынік");
	expect(triggerConfetti).toHaveBeenCalledTimes(1);
	expect(triggerConfetti).toHaveBeenCalledWith("mini");
	expect(result).toHaveTextContent("Без падказак");
	expect(
		result.compareDocumentPosition(screen.getAllByLabelText(/^Радок /)[0]) &
			Node.DOCUMENT_POSITION_FOLLOWING
	).toBeTruthy();
	expect(screen.getByRole("link", { name: /^1 .*запар$/ })).toHaveAttribute(
		"href",
		"/mini/stats?show=true"
	);
	expect(screen.getByText("Наступная гульня праз")).toBeVisible();
	expect(
		screen.getByRole("link", { name: /Паспрабуйце іншыя гульні/ })
	).toHaveAttribute("href", "/");
	const share = jest.fn().mockResolvedValue(undefined);
	Object.defineProperty(navigator, "share", {
		configurable: true,
		value: share,
	});
	try {
		await act(async () => {
			fireEvent.click(screen.getByText("Падзяліцца"));
		});
		expect(share).toHaveBeenCalledWith({
			text: `Міні-крыжаванка №1\n⏱ 01:04 · Без падказак\n🔥 Дзён запар: 1\n\nА ты за колькі?\nhttps://slovy.games/mini?show=true`,
		});
	} finally {
		Reflect.deleteProperty(navigator, "share");
	}
});

test("Mini shows help once and reopens it from navigation", () => {
	localStorage.removeItem("mini-how-to-play-seen");
	const view = render(<Mini />);
	expect(screen.getByRole("dialog")).toBeInTheDocument();
	fireEvent.keyDown(window, { key: "ж" });
	expect(
		localStorage.getItem(dailyPuzzle("2026-12-16").storageKey)?.includes("ж")
	).toBeFalsy();
	fireEvent.click(screen.getByLabelText("Закрыць"));
	expect(screen.queryByRole("dialog")).toBeNull();
	view.unmount();
	render(<Mini />);
	expect(screen.queryByRole("dialog")).toBeNull();
	fireEvent.click(screen.getByText("Як гуляць"));
	expect(screen.getByRole("dialog")).toBeInTheDocument();
});
