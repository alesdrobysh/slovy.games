import { render, screen } from "@testing-library/react";
import StatsPage from "../../../app/mini/stats/page";
import { historyFor, summarize } from "../lib/competition";

jest.mock("@/shared/components/Nav", () => ({ Nav: () => null }));
jest.mock("next/navigation", () => ({
	notFound: () => {
		throw new Error("404");
	},
}));
jest.mock("@/shared/hooks/useTodayLabel", () => ({
	useMinskDate: () => "2026-12-21",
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
test("completed daily games exclude assisted games from streaks", async () => {
	for (const day of [1, 2, 3, 5, 6, 7]) {
		const start = Date.parse(`2026-12-${15 + day}T10:00:00Z`);
		localStorage.setItem(
			`mini:score:v1:${day}`,
			JSON.stringify({
				start,
				finish: day === 6 ? null : start + 60000,
				penalty: day === 5 ? 60 : 0,
			})
		);
	}
	localStorage.setItem("mini:score:v1:4", "broken");
	const games = historyFor(6);
	expect(summarize(6, games)).toMatchObject({
		count: 4,
		clean: 3,
		longest: 3,
		streak: 0,
		best: 60,
		average: 60,
	});
	expect(summarize(7, games).streak).toBe(0);
	render(await visit("true"));
	expect(
		screen.getByRole("button", { name: "Падзяліцца статыстыкай" })
	).toBeInTheDocument();
	expect(screen.getByText("01:00–01:59").nextElementSibling).toHaveTextContent(
		"4"
	);
	expect(screen.getAllByText("01:00")[0]).toBeInTheDocument();
	expect(screen.getAllByRole("listitem")[0]).toHaveTextContent(
		"УчораЗ падказкамі01:00"
	);
});
