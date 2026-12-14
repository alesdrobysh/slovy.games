import { fireEvent, render, screen } from "@testing-library/react";
import clues from "@/data/mini/clues.json";
import grids from "@/data/mini/grids.json";
import { entries } from "./entries";
import { Mini } from "./Mini";
import MiniPage from "./page";

jest.mock("next/navigation", () => ({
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
	expect(new Set(grids).size).toBe(30);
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
	render(<Mini grids={grids} clues={clues} />);
	fireEvent.keyDown(window, { key: "я" });
	fireEvent.click(screen.getByText("Праверыць"));
	expect(screen.getByLabelText(/Радок 1, слупок 3/)).toHaveAttribute(
		"aria-invalid",
		"true"
	);
	fireEvent.keyDown(window, { key: "Backspace" });
	fireEvent.click(screen.getByText("Адкрыць літару"));
	const picker = screen.getByRole("combobox");
	fireEvent.change(picker, { target: { value: "1" } });
	fireEvent.change(picker, { target: { value: "0" } });
	expect(screen.getByLabelText(/Радок 1, слупок 3/)).toHaveTextContent("г");
});
