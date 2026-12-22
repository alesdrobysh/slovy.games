import confetti from "canvas-confetti";
import { triggerConfetti } from "./confetti";

jest.mock("canvas-confetti", () => jest.fn());

describe("win celebration", () => {
	const original = window.matchMedia;
	beforeEach(() => {
		jest.useFakeTimers();
		jest.clearAllMocks();
	});
	afterEach(() => {
		window.matchMedia = original;
		jest.useRealTimers();
	});

	it("skips every burst when reduced motion is requested", () => {
		window.matchMedia = jest.fn().mockReturnValue({ matches: true });
		triggerConfetti("pobach");
		expect(window.matchMedia).toHaveBeenCalledWith(
			"(prefers-reduced-motion: reduce)"
		);
		expect(jest.getTimerCount()).toBe(0);
		expect(confetti).not.toHaveBeenCalled();
	});
	it("includes the reduced-motion safeguard on delayed bursts", () => {
		window.matchMedia = jest.fn().mockReturnValue({ matches: false });
		triggerConfetti("valoshka");
		expect(confetti).toHaveBeenCalledTimes(1);
		jest.runAllTimers();
		expect(confetti).toHaveBeenCalledTimes(3);
		for (const [options] of jest.mocked(confetti).mock.calls) {
			expect(options).toMatchObject({ disableForReducedMotion: true });
		}
	});
});
