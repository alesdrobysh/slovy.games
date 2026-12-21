/** @jest-environment node */
import { GET, POST } from "./route";

jest.mock("@/games/pobach/lib/container", () => ({
	initializeGameService: jest.fn(),
	gameService: {
		getDailySecret: () => ({ dayIndex: 1 }),
		makeGuess: (word: string) => ({ word, isUnknown: word !== "лес" }),
	},
}));

test.each([
	["лес", "public, s-maxage=86400"],
	["ыыыфф", "private, no-store"],
])("GET cache policy for %s", async (word, expected) => {
	const response = await GET(
		new Request(`https://slovy.games/api/pobach/guess?word=${word}&dayIndex=1`)
	);
	expect(response.status).toBe(200);
	expect(response.headers.get("Cache-Control")).toBe(expected);
});

test("POST stays private even for a dictionary hit", async () => {
	const response = await POST(
		new Request("https://slovy.games/api/pobach/guess", {
			method: "POST",
			body: JSON.stringify({ word: "лес", dayIndex: 1 }),
		})
	);
	expect(response.status).toBe(200);
	expect(response.headers.get("Cache-Control")).toBe("private, no-store");
});
