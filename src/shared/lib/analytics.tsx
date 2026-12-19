"use client";

import posthog from "posthog-js";
import { createContext, useContext, useEffect, useState } from "react";

const KEY = "analytics_consent_v2";
const LIFETIME = 180 * 24 * 60 * 60 * 1000;
const token = process.env.NEXT_PUBLIC_POSTHOG_KEY;

type Choice = "allowed" | "denied";
type Decision = { choice: Choice; expires: number };
interface AnalyticsContextValue {
	choice: Choice | "pending" | "loading";
	decide: (choice: Choice) => void;
	browserId?: string;
}

const AnalyticsContext = createContext<AnalyticsContextValue | null>(null);

export function useAnalytics() {
	const ctx = useContext(AnalyticsContext);
	if (!ctx) throw new Error("useAnalytics must be used within PostHogProvider");
	return ctx;
}

function readDecision(): Decision | null {
	try {
		const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
		const now = Date.now();
		if (
			(value?.choice === "allowed" || value?.choice === "denied") &&
			Number.isSafeInteger(value.expires) &&
			value.expires > now &&
			value.expires <= now + LIFETIME
		)
			return value;
	} catch {
		/* Missing or inaccessible storage never grants consent. */
	}
	return null;
}

function syncPostHog(allowed: boolean) {
	if (!token || !process.env.NEXT_PUBLIC_POSTHOG_HOST) return;
	if (!allowed) {
		if (posthog.__loaded && !posthog.has_opted_out_capturing()) {
			posthog.reset(true);
			posthog.opt_out_capturing();
			try {
				localStorage.removeItem(`ph_${token}_posthog`);
			} catch {
				/* Storage may be disabled. */
			}
		}
		return;
	}
	if (!posthog.__loaded) {
		posthog.init(token, {
			api_host: "/a",
			persistence: "localStorage",
			person_profiles: "identified_only",
			autocapture: false,
			capture_pageview: true,
			capture_pageleave: false,
			capture_exceptions: false,
			capture_performance: false,
			disable_session_recording: true,
			disable_surveys: true,
			disable_web_experiments: true,
			disable_external_dependency_loading: true,
			advanced_disable_flags: true,
			request_batching: false,
			before_send: (event) => {
				if (!event || readDecision()?.choice !== "allowed") return null;
				event.properties.$geoip_disable = true;
				return event;
			},
		});
	}
	if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing();
	return posthog.get_distinct_id();
}

function load() {
	const decision = readDecision();
	const browserId = syncPostHog(decision?.choice === "allowed");
	return { decision, browserId };
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
	const [state, setState] = useState<ReturnType<typeof load>>();
	useEffect(() => {
		try {
			localStorage.removeItem("pobach_session_id");
			localStorage.removeItem("cookie_consent");
			// Never reuse an identifier collected under the old notice.
			if (!readDecision() && token)
				localStorage.removeItem(`ph_${token}_posthog`);
		} catch {
			/* Storage may be disabled. */
		}
		const refresh = () => setState(load());
		const changed = (event: StorageEvent) => {
			if (event.key === KEY || event.key === null) refresh();
		};
		refresh();
		window.addEventListener("storage", changed);
		window.addEventListener("pageshow", refresh);
		return () => {
			window.removeEventListener("storage", changed);
			window.removeEventListener("pageshow", refresh);
		};
	}, []);
	const expires = state?.decision?.expires;
	useEffect(() => {
		if (!expires) return;
		// Browser timeouts are signed 32-bit milliseconds.
		let timer: number;
		function check() {
			const remaining = (expires ?? 0) - Date.now();
			if (remaining <= 0) setState(load());
			else timer = window.setTimeout(check, Math.min(remaining, 2_000_000_000));
		}
		check();
		return () => window.clearTimeout(timer);
	}, [expires]);

	function decide(choice: Choice) {
		try {
			localStorage.setItem(
				KEY,
				JSON.stringify({ choice, expires: Date.now() + LIFETIME })
			);
			setState(load());
		} catch {
			syncPostHog(false);
			setState({
				decision: { choice: "denied", expires: Date.now() + LIFETIME },
				browserId: undefined,
			});
		}
	}
	return (
		<AnalyticsContext.Provider
			value={{
				choice: state ? (state.decision?.choice ?? "pending") : "loading",
				decide,
				browserId: state?.browserId,
			}}
		>
			{children}
		</AnalyticsContext.Provider>
	);
}
