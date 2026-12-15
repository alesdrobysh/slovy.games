"use client";

import { useEffect, useState } from "react";
import { formatDateBel } from "@/shared/lib/formatDate";
import {
	getMskDateString,
	msUntilNextMskMidnight,
} from "@/shared/lib/timezone";

/** Keep static HTML independent of the build date and follow Minsk midnight. */
export function useMinskDate(): string {
	const [date, setDate] = useState("");

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>;
		function update() {
			clearTimeout(timer);
			setDate(getMskDateString());
			timer = setTimeout(update, msUntilNextMskMidnight());
		}

		update();
		document.addEventListener("visibilitychange", update);
		window.addEventListener("pageshow", update);
		return () => {
			clearTimeout(timer);
			document.removeEventListener("visibilitychange", update);
			window.removeEventListener("pageshow", update);
		};
	}, []);

	return date;
}

export function useTodayLabel(): string {
	const date = useMinskDate();
	return date ? formatDateBel(date) : "";
}
