import { render, screen } from "@testing-library/react";
import { historyFor, summarize } from "../lib/competition";
import StatsPage from "../../../app/mini/stats/page";

jest.mock("next/navigation", () => ({
	notFound: () => {
		throw new Error("404");
	},
}));
jest.mock("@/shared/hooks/useTodayLabel", () => ({
	useMinskDate: () => "2026-12-20",
}));
const visit = (show?: string | string[]) =>
	StatsPage({ searchParams: Promise.resolve({ show }) });
afterEach(() => localStorage.clear());
test("stats require the preview flag", async () => {
	for (const value of [undefined, "false", ["true"]])
		await expect(visit(value)).rejects.toThrow("404");
});
test("empty stats link to the gated game without starting a timer", async () => {
	render(await visit("true"));
	expect(screen.getByText("Гуляць сёння")).toHaveAttribute(
		"href",
		"/mini?show=true"
	);
	expect(localStorage.length).toBe(0);
});
test("completed daily games include penalties and preserve yesterday's streak", async () => {
	for (const day of [31, 32, 33, 35, 36, 37]) {
		localStorage.setItem(
			`mini:score:v1:${day}`,
			JSON.stringify({
				start: 1000,
				finish: day === 36 ? null : 61000,
				penalty: day === 35 ? 60 : 0,
			})
		);
	}
	localStorage.setItem("mini:score:v1:34", "broken");
	const games = historyFor(36);
	expect(summarize(36, games)).toMatchObject({
		count: 4,
		clean: 3,
		longest: 3,
		streak: 1,
		best: 60,
		average: 75,
	});
	expect(summarize(37, games).streak).toBe(0);
	render(await visit("true"));
	expect(screen.getByText("01:15")).toBeInTheDocument();
	expect(screen.getAllByRole("listitem")[0]).toHaveTextContent(
		"№35 · сб, 19 снежняЗ падказкамі (+01:00)02:00"
	);
});
