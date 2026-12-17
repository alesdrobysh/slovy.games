import { act, fireEvent, render, screen } from "@testing-library/react";
import clues from "./data/clues.json";
import grids from "./data/grids.json";
import { statistics } from "./lib/competition";
import { entries } from "./lib/entries";
import { Mini } from "./components/Mini";
import MiniPage from "../../app/mini/page";
import { dailyPuzzle } from "./lib/schedule";

const mockRouter = { refresh: jest.fn() };
jest.mock("next/navigation", () => ({
	useRouter: () => mockRouter,
	notFound: () => {
		throw new Error("404");
	},
}));

test("archive is opt-in", async () => {
	const visit = (show?: string | string[]) =>
		MiniPage({ searchParams: Promise.resolve({ show }) });
	for (const value of [undefined, "false", "1", ["true", "false"]])
		await expect(visit(value)).rejects.toThrow("404");
	expect((await visit("true")).type).toBe(Mini);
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

test("typing, checking mistakes and restoring progress across puzzles", () => {
	const view = render(<Mini {...dailyPuzzle("1")} />);
	fireEvent.keyDown(window, { key: "я" });
	fireEvent.click(screen.getByText("Праверыць"));
	expect(screen.getByLabelText(/Радок 1, слупок 3/)).toHaveAttribute(
		"aria-invalid",
		"true"
	);
	fireEvent.keyDown(window, { key: "Backspace" });
	fireEvent.click(screen.getByText("Адкрыць літару"));
	view.rerender(<Mini {...dailyPuzzle("2")} />);
	view.rerender(<Mini {...dailyPuzzle("1")} />);
	expect(screen.getByLabelText(/Радок 1, слупок 3/)).toHaveTextContent("г");
});

describe("daily puzzles", () => {
	beforeEach(() => {
		jest.useFakeTimers();
		mockRouter.refresh.mockClear();
	});
	afterEach(() => {
		jest.useRealTimers();
	});
	test("releases one new grid at midnight in Minsk and hides future grids", () => {
		jest.setSystemTime(new Date("2026-12-15T20:59:59Z"));
		const first = dailyPuzzle();
		expect(first.grid).toBe(grids[30]);
		expect(Object.keys(first.clues)).toHaveLength(10);
		expect(dailyPuzzle("32")).toEqual(first);
		const view = render(<Mini {...first} />);
		expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
		act(() => jest.advanceTimersByTime(1000));
		expect(mockRouter.refresh).toHaveBeenCalledTimes(1);
		expect(dailyPuzzle().grid).toBe(grids[31]);
		expect(dailyPuzzle("31").grid).toBe(first.grid);
		view.rerender(<Mini {...dailyPuzzle("1")} />);
		fireEvent(window, new Event("pageshow"));
		expect(mockRouter.refresh).toHaveBeenCalledTimes(1);
	});
	test("all 500 new days are unique", () => {
		for (let i = 0; i < 500; i++) {
			jest.setSystemTime(Date.parse("2026-12-14T21:00:00Z") + i * 86400000);
			expect(dailyPuzzle().grid).toBe(grids[i + 30]);
		}
	});
});

test("tapping the active square changes direction and both keyboards follow it", () => {
	const puzzle = dailyPuzzle("1");
	localStorage.removeItem(puzzle.storageKey);
	render(<Mini {...puzzle} />);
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
	const puzzle = dailyPuzzle("1");
	localStorage.removeItem(puzzle.storageKey);
	render(<Mini {...puzzle} />);
	for (const letter of puzzle.grid) {
		if (letter !== "#") fireEvent.click(screen.getByText("Адкрыць літару"));
	}
	expect(screen.getByRole("status")).toHaveTextContent("Разгадана!");
	expect(screen.queryByText("Адкрыць літару")).toBeNull();
	fireEvent.keyDown(window, { key: "Backspace" });
	expect(localStorage.getItem(puzzle.storageKey)).toBe(
		puzzle.grid.replaceAll("#", " ")
	);
});

describe("local competition", () => {
	beforeEach(() => {
		localStorage.clear();
		jest.useFakeTimers();
		jest.setSystemTime(new Date("2026-12-17T10:00:00Z"));
	});
	afterEach(() => {
		jest.useRealTimers();
		localStorage.clear();
	});
	test("streak stops at a skipped day while older times still count", () => {
		const past = { start: 1000, finish: 61000, penalty: 30 };
		for (const n of [30, 32])
			localStorage.setItem(`mini:score:v1:${n}`, JSON.stringify(past));
		expect(statistics(33, { start: 1000, finish: 31000, penalty: 0 })).toEqual({
			count: 3,
			streak: 2,
			best: 30,
			average: 70,
			record: true,
		});
	});
	test("elapsed time includes time away and checks cost only on activation", () => {
		const puzzle = dailyPuzzle();
		const view = render(<Mini {...puzzle} />);
		fireEvent.click(screen.getByText("Праверыць"));
		fireEvent.click(screen.getByText("Схаваць памылкі"));
		view.unmount();
		act(() => jest.advanceTimersByTime(45000));
		render(<Mini {...puzzle} />);
		expect(screen.getByText("01:15")).toBeInTheDocument();
		fireEvent.click(screen.getByText("Адкрыць літару"));
		expect(screen.getByText("02:15")).toBeInTheDocument();
	});
	test("final reveal is counted and the result freezes across reloads", () => {
		const puzzle = dailyPuzzle();
		const view = render(<Mini {...puzzle} />);
		for (const c of puzzle.grid)
			if (c !== "#") fireEvent.click(screen.getByText("Адкрыць літару"));
		const minutes = puzzle.grid.replaceAll("#", "").length;
		view.unmount();
		act(() => jest.advanceTimersByTime(60000));
		render(<Mini {...puzzle} />);
		expect(screen.getByLabelText("Вынік")).toHaveTextContent(
			`З падказкамі (+${minutes}:00)`
		);
		expect(screen.getByLabelText("Вынік")).toHaveTextContent(
			`${minutes}:00З падказкамі`
		);
	});
	test("clean solves share only the result and gated link", async () => {
		const puzzle = dailyPuzzle();
		render(<Mini {...puzzle} />);
		act(() => jest.advanceTimersByTime(64000));
		for (const c of puzzle.grid)
			if (c !== "#") fireEvent.keyDown(window, { key: c });
		expect(screen.getByLabelText("Вынік")).toHaveTextContent("Без падказак");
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
				text: `Міні-крыжаванка №33\n⏱ 01:04 · Без падказак\n🔥 Дзён запар: 1\n\nА ты за колькі?\nhttps://slovy.games/mini?show=true`,
			});
		} finally {
			Reflect.deleteProperty(navigator, "share");
		}
	});
	test("existing untimed saves and practice puzzles do not start a timer", () => {
		const puzzle = dailyPuzzle();
		localStorage.setItem(puzzle.storageKey, puzzle.grid.replaceAll("#", " "));
		const view = render(<Mini {...puzzle} />);
		expect(screen.queryByLabelText("Вынік")).toBeNull();
		view.rerender(<Mini {...dailyPuzzle("1")} />);
		expect(screen.getByText("Трэніроўка")).toBeInTheDocument();
		expect(localStorage.length).toBe(1);
	});
});
