"use client";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import "./PlayArea.css";

export function PlayArea({
	active,
	className,
	children,
}: {
	active: boolean;
	className: string;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const area = ref.current;
		if (!active || !area) return;
		// Measure in document coordinates so scrolling never resizes the board.
		// The masthead, promotions and expanded word list can all change this offset.
		const measure = () => {
			area.style.setProperty(
				"--play-top",
				`${Math.round(area.getBoundingClientRect().top + window.scrollY)}px`
			);
		};
		measure();
		const observer =
			typeof ResizeObserver === "undefined"
				? null
				: new ResizeObserver(measure);
		observer?.observe(document.body);
		observer?.observe(area);
		window.addEventListener("resize", measure);
		return () => {
			observer?.disconnect();
			window.removeEventListener("resize", measure);
		};
	}, [active]);
	return (
		<div
			ref={ref}
			data-active={active}
			className={`play-area flex flex-col w-full ${className}`}
		>
			{children}
		</div>
	);
}
