import { render, screen } from "@testing-library/react";
import { StatsLayout } from "./StatsLayout";

jest.mock("@/shared/hooks/useTodayLabel", () => ({
	useMinskDate: () => "2027-01-01",
}));

test("history labels follow Minsk dates across year boundaries, newest first", () => {
	render(
		<StatsLayout
			game="mini"
			played={4}
			shareText="Міні"
			metrics={[]}
			history={["2026-12-27", "2026-12-31", "2027-01-01", "2026-12-30"].map(
				(date) => ({ date, description: null, result: null })
			)}
		/>
	);
	expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(
		["Сёння", "Учора", "Пазаўчора", "27 снежня 2026 г."]
	);
});

it.each([
	"pobach",
	"valoshka",
	"sakretna",
	"mini",
] as const)("shows only a play prompt for %s before the first game", (game) => {
	render(
		<StatsLayout
			game={game}
			played={0}
			metrics={[{ label: "Гульняў", value: 0 }]}
			shareText="test"
			history={[]}
		/>
	);
	expect(screen.getByRole("link", { name: "Гуляць сёння" })).toHaveAttribute(
		"href",
		game === "mini" ? "/mini?show=true" : `/${game}`
	);
	expect(screen.queryByRole("button")).toBeNull();
	expect(screen.queryByText("Гульняў")).toBeNull();
});
