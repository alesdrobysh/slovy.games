import { act, render, screen } from "@testing-library/react";
import { SakretnaStatsPage } from "./SakretnaStatsPage";

it("keeps history and calendar on the Minsk day and ignores legacy free play", () => {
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
		expect(screen.getByTitle("Сёння: здача")).toBeInTheDocument();
		act(() => jest.advanceTimersByTime(1000));
		expect(screen.getByText("15 снежня 2026 г.")).toBeInTheDocument();
		expect(screen.getByTitle("Сёння: не гулялі")).toBeInTheDocument();
		expect(screen.getByTitle("15 снежня 2026 г.: здача")).toBeInTheDocument();
		view.unmount();
	} finally {
		localStorage.clear();
		jest.useRealTimers();
	}
});
