import { act, render, screen } from "@testing-library/react";
import { SakretnaStatsPage } from "./SakretnaStatsPage";

it("keeps history and calendar on the Minsk day and labels free play", () => {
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
		expect(screen.getByText("Вольная гульня")).toBeInTheDocument();
		expect(screen.getAllByText(/3 спробы/)).toHaveLength(2);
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
