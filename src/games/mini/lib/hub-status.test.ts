import { dailyBoard } from "./board";
import { getHubStatus } from "./hub-status";

describe("Mini hub status", () => {
	const date = "2026-12-28";
	const { storageKey, grid } = dailyBoard(date);
	const answer = grid.replaceAll("#", " ");
	const total = grid.replaceAll("#", "").length;

	beforeEach(() => {
		jest.useFakeTimers().setSystemTime(new Date(`${date}T12:00:00Z`));
	});
	afterEach(() => {
		localStorage.clear();
		jest.useRealTimers();
	});

	it("ignores invalid and empty saves", () => {
		for (const save of ["broken", " ".repeat(25), "!".repeat(25)]) {
			localStorage.setItem(storageKey, save);
			expect(getHubStatus().status).toBe("not_started");
		}
	});

	it("counts filled cells and resets at Minsk midnight", () => {
		localStorage.setItem(storageKey, answer.replace(/\S/, " "));
		expect(getHubStatus()).toMatchObject({
			status: "in_progress",
			progressText: `Запоўнена ${total - 1} з ${total}`,
		});
		jest.setSystemTime(new Date(`${date}T21:00:00Z`));
		expect(getHubStatus().status).toBe("not_started");
	});

	it("keeps a full incorrect board playable", () => {
		localStorage.setItem(
			storageKey,
			answer.replace(/\S/, (c) => (c === "а" ? "б" : "а"))
		);
		expect(getHubStatus()).toMatchObject({
			status: "in_progress",
			progressText: `Запоўнена ${total} з ${total}`,
		});
	});

	it("shows a solution with or without a recorded finish time", () => {
		localStorage.setItem(storageKey, answer);
		expect(getHubStatus()).toMatchObject({
			status: "won",
			progressText: "Разгадана",
		});
		localStorage.setItem(
			`mini:score:v2:${date}`,
			JSON.stringify({
				start: Date.now() - 135000,
				finish: Date.now(),
				assisted: false,
			})
		);
		expect(getHubStatus()).toMatchObject({
			status: "won",
			progressText: "Разгадана за 02:15",
			totalPlayed: 1,
			currentStreak: 1,
		});
	});
});
