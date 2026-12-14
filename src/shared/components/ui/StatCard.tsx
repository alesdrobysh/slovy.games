"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Typography } from "@/shared/components/ui/Typography";

export interface StatCardProps {
	label: string;
	value: string | number;
	/** Small print under the value. */
	caption?: string;
	/** Words shown as chips under the caption. */
	words?: string[];
	/** A larger value, for the card that leads a group. Wrapped only. */
	prominent?: boolean;
	className?: string;
	appearance?: "default" | "wrapped";
}

/** Past this many letters a word no longer fits a half-width Wrapped card
 *  at the regular size, and would otherwise break mid-word. */
const LONG_WORD = 9;
/** Past this many characters a lead value, such as an article title, runs
 *  to three lines at the prominent size. */
const LONG_VALUE = 18;

function wrappedValueVariant(value: string | number, prominent: boolean) {
	const text = String(value);
	if (prominent) return text.length > LONG_VALUE ? "metric" : "displayMd";
	const longest = Math.max(...text.split(/[\s-]/).map((w) => w.length));
	return longest > LONG_WORD ? "displaySm" : "metric";
}

/** Measure the widest unbreakable word at the normal typography size.
 * Zoom the wrapper only when it cannot fit, keeping normal line wrapping. */
function FitWords({ children }: { children: ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const box = ref.current;
		if (!box || typeof ResizeObserver === "undefined") return;
		const text = box.firstElementChild as HTMLElement;
		function fitWords() {
			if (!box?.clientWidth) return;
			text.style.zoom = "";
			text.style.width = "min-content";
			const needed = text.offsetWidth;
			text.style.width = "";
			if (needed > box.clientWidth) {
				text.style.zoom = String((box.clientWidth - 1) / needed);
			}
		}
		fitWords();
		const observer = new ResizeObserver(fitWords);
		observer.observe(box);
		document.fonts?.addEventListener("loadingdone", fitWords);
		return () => {
			observer.disconnect();
			document.fonts?.removeEventListener("loadingdone", fitWords);
		};
	});
	return (
		<div ref={ref} className="min-w-0">
			<div>{children}</div>
		</div>
	);
}

export function StatCard({
	label,
	value,
	caption,
	words,
	prominent = false,
	className,
	appearance = "default",
}: StatCardProps) {
	const wrapped = appearance === "wrapped";
	const fitWords = (node: ReactNode) =>
		wrapped ? <FitWords>{node}</FitWords> : node;
	const valueVariant = wrapped
		? wrappedValueVariant(value, prominent)
		: "heading";
	return (
		<div
			className={`flex flex-col gap-flow-xs p-inset-md ${wrapped ? "" : "rounded-2xl bg-card text-ink ring-1 ring-rule"} ${className ?? ""}`}
		>
			{fitWords(<Typography variant="overline">{label}</Typography>)}
			{fitWords(<Typography variant={valueVariant}>{value}</Typography>)}
			{caption && fitWords(<Typography variant="label">{caption}</Typography>)}
			{words && words.length > 0 && (
				<div className="flex flex-wrap justify-center gap-flow-sm">
					{words.map((word) => (
						<div
							key={word}
							className="max-w-full rounded-full border border-current px-inset-xs py-flow-xs"
						>
							{fitWords(<Typography variant="displaySm">{word}</Typography>)}
						</div>
					))}
				</div>
			)}
		</div>
	);
}
