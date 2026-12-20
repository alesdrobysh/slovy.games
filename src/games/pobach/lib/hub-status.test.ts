import { getHubStatus } from "./hub-status";
import {
	getCurrentDayIndex,
	migrateStorage,
	saveGameResult,
	saveGameState,
} from "./storage";

beforeEach(() => {
	localStorage.clear();
	migrateStorage();
});

it("shows today's surrender from history without an active game", () => {
	saveGameResult(getCurrentDayIndex(), false, 0, 0, []);
	expect(getHubStatus()).toMatchObject({
		status: "given_up",
		progressText: "Здаліся",
	});
});

it("recognizes surrender from the saved game alone", () => {
	saveGameState({
		dayIndex: getCurrentDayIndex(),
		guesses: [],
		startedAt: Date.now(),
		gameOver: true,
		won: false,
	});
	expect(getHubStatus().status).toBe("given_up");
});

it("ignores yesterday's surrender", () => {
	saveGameResult(getCurrentDayIndex() - 1, false, 0, 0, []);
	expect(getHubStatus().status).toBe("not_started");
});
