import { act, render, screen } from "@testing-library/react";
import { SakretnaStatsPage } from "./SakretnaStatsPage";

it("keeps history on the Minsk day and ignores legacy free play", () => {
	jest.useFakeTimers();
	try {
		jest.setSystemTime(new Date("2026-12-15T20:59:59Z"));
		const datesPlayed = ["2026-12-15", "custom"];
		localStorage.setItem("sakretna_stats", JSON.stringify({ datesPlayed }));
		for (const date of datesPlayed) {
			localStorage.setItem(
				`sakretna_${date}`,
				JSON.stringify({
					date,
					articleId: "wiki-2038",
					foundLemmas: [],
					guesses: ["лес", "дом", "снег"],
				})
			);
		}
		const view = render(<SakretnaStatsPage />);
		expect(screen.queryByText("Вольная гульня")).not.toBeInTheDocument();
		expect(screen.getByText(/3 спробы/).closest("a")).toHaveAttribute(
			"href",
			"/sakretna/day/2026-12-15"
		);
		expect(screen.getByText("Сёння")).toBeInTheDocument();
		act(() => jest.advanceTimersByTime(1000));
		expect(screen.getByText("Учора")).toBeInTheDocument();
		view.unmount();
	} finally {
		localStorage.clear();
		jest.useRealTimers();
	}
});

it("groups stored wins by attempt count, including the final open range", () => {
	const winsByAttempts = Array(51).fill(0);
	for (const attempts of [1, 2, 5, 6, 10, 11, 20, 21, 50, 51])
		winsByAttempts[attempts - 1]++;
	localStorage.setItem(
		"sakretna_stats",
		JSON.stringify({ totalPlayed: 12, totalWins: 10, winsByAttempts })
	);
	try {
		const { container } = render(<SakretnaStatsPage />);
		expect(
			Array.from(container.querySelectorAll("dd"), (el) => el.textContent)
		).toEqual(["1", "2", "2", "2", "2", "1"]);
	} finally {
		localStorage.clear();
	}
});
