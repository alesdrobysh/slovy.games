import { act, renderHook } from "@testing-library/react";
import posthog from "posthog-js";
import { PostHogProvider, useAnalytics } from "./analytics";

jest.mock("posthog-js", () => {
	process.env.NEXT_PUBLIC_POSTHOG_KEY = "test";
	process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://example.test";
	return {
		__loaded: false,
		init: jest.fn(),
		has_opted_out_capturing: jest.fn(() => false),
		opt_out_capturing: jest.fn(),
		reset: jest.fn(),
		get_distinct_id: () => "browser",
	};
});

function mount() {
	return renderHook(useAnalytics, { wrapper: PostHogProvider });
}

beforeEach(() => {
	localStorage.clear();
	jest.clearAllMocks();
	Object.assign(posthog, { __loaded: false });
	jest.mocked(posthog.init).mockImplementation(() => {
		Object.assign(posthog, { __loaded: true });
		return posthog;
	});
});
afterEach(() => {
	jest.useRealTimers();
});

it("discards legacy identifiers and remembers refusal without initializing PostHog", () => {
	localStorage.setItem("cookie_consent", "1");
	localStorage.setItem("pobach_session_id", "old");
	localStorage.setItem("ph_test_posthog", "old");
	localStorage.setItem("pobach_storage", "progress");
	const { result, unmount } = mount();
	expect(result.current.choice).toBe("pending");
	expect(localStorage.getItem("ph_test_posthog")).toBeNull();
	expect(localStorage.getItem("pobach_session_id")).toBeNull();
	act(() => result.current.decide("denied"));
	unmount();
	expect(mount().result.current.choice).toBe("denied");
	expect(localStorage.getItem("pobach_storage")).toBe("progress");
	expect(posthog.init).not.toHaveBeenCalled();
});

it("blocks events immediately on withdrawal, including changes in another tab", () => {
	const { result } = mount();
	act(() => result.current.decide("allowed"));
	expect(result.current.browserId).toBe("browser");
	const config = jest.mocked(posthog.init).mock.calls[0][1];
	expect(config).toMatchObject({
		autocapture: false,
		disable_session_recording: true,
		request_batching: false,
		capture_exceptions: false,
	});
	const send = config?.before_send;
	if (typeof send !== "function") throw Error("Missing consent guard");
	const event = { uuid: "test-id", event: "test", properties: {} };
	expect(send(event)).toMatchObject({ properties: { $geoip_disable: true } });
	localStorage.clear();
	expect(send(event)).toBeNull();
	act(() => window.dispatchEvent(new StorageEvent("storage")));
	expect(result.current.choice).toBe("pending");
	expect(posthog.opt_out_capturing).toHaveBeenCalled();
	expect(posthog.reset).toHaveBeenCalledWith(true);
});

it("expires even in an open tab", () => {
	jest.useFakeTimers();
	const { result } = mount();
	act(() => result.current.decide("allowed"));
	act(() => jest.advanceTimersByTime(365 * 86400000 - 1));
	expect(result.current.choice).toBe("allowed");
	act(() => jest.advanceTimersByTime(1));
	expect(result.current.choice).toBe("pending");
	expect(posthog.opt_out_capturing).toHaveBeenCalled();
});
