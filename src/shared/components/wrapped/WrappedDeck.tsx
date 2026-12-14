"use client";

import { ArrowLeft, ArrowRight, Share2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Typography } from "@/shared/components/ui/Typography";
import { buildSlides } from "@/shared/lib/wrapped/slides";
import { ShareCardSlide } from "./ShareCardSlide";
import { SlideShareDialog } from "./SlideShareDialog";
import { CalendarSlide } from "./slides/CalendarSlide";
import { CommonSlide } from "./slides/CommonSlide";
import { GameSlide } from "./slides/GameSlide";
import { HeroSlide } from "./slides/HeroSlide";
import { ThinSlide } from "./slides/ThinSlide";
import { useWrappedSummary } from "./useWrappedSummary";
import "./palette.css";
import "./wrapped.css";

export interface WrappedDeckProps {
	year: number;
	/** Сакрэтна article titles by id; see `WrappedProviderContext`. */
	sakretnaTitles?: Record<string, string>;
}

const NO_TITLES: Record<string, string> = {};

const SWIPE_THRESHOLD_PX = 40;

export function WrappedDeck({
	year,
	sakretnaTitles = NO_TITLES,
}: WrappedDeckProps) {
	const context = useMemo(() => ({ sakretnaTitles }), [sakretnaTitles]);
	const summary = useWrappedSummary(year, context);
	const [index, setIndex] = useState(0);
	const [shareFrame, setShareFrame] = useState<HTMLElement | null>(null);
	const touchStartX = useRef<number | null>(null);

	const slides = summary ? buildSlides(summary) : [];
	const lastIndex = Math.max(slides.length - 1, 0);

	const go = useCallback(
		(delta: number) => {
			setIndex((i) => Math.min(Math.max(i + delta, 0), lastIndex));
		},
		[lastIndex]
	);

	useEffect(() => {
		if (shareFrame) return;
		function onKey(e: KeyboardEvent) {
			if (e.key === "ArrowRight") go(1);
			else if (e.key === "ArrowLeft") go(-1);
			else if (e.key === "Escape") window.location.assign("/");
		}
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [go, shareFrame]);

	// A thin deck is just the hero and the invitation slide — open on the
	// invitation directly rather than making the player step past the hero
	// to find out there isn't a recap yet. The hero stays reachable by
	// swiping/clicking back.
	useEffect(() => {
		if (summary?.isThin) setIndex(lastIndex);
	}, [summary?.isThin, lastIndex]);

	if (!summary) return <div className="h-dvh bg-paper" />;

	const slide = slides[Math.min(index, lastIndex)];
	const slideTone = slide.kind === "game" ? slide.gameId : slide.kind;

	return (
		<div
			className="wrapped-palette wrapped-deck relative flex h-dvh flex-col overflow-hidden bg-paper"
			data-slide-kind={slide.kind}
			data-slide-tone={slideTone}
			onTouchStart={(e) => {
				if (shareFrame) return;
				touchStartX.current = e.touches[0]?.clientX ?? null;
			}}
			onTouchEnd={(e) => {
				const start = touchStartX.current;
				const end = e.changedTouches[0]?.clientX;
				touchStartX.current = null;
				if (start == null || end == null) return;
				if (Math.abs(end - start) < SWIPE_THRESHOLD_PX) return;
				go(end < start ? 1 : -1);
			}}
		>
			<div className="wrapped-progress flex items-center gap-flow-xs p-inset-md">
				{slides.map((s, i) => (
					<span
						key={s.kind === "game" ? `game-${s.gameId}-${s.page}` : s.kind}
						data-testid="wrapped-dot"
						data-active={i === index ? "true" : "false"}
						className="wrapped-progress__bar h-1 flex-1 rounded-full"
					/>
				))}
				<a href="/" aria-label="Зачыніць" className="wrapped-close">
					<Typography variant="label">✕</Typography>
				</a>
			</div>

			{/* Tap zones: left third goes back, the rest advances. */}
			<div className="relative min-h-0 flex-1" data-testid="wrapped-slide">
				{slide.kind === "hero" && (
					<HeroSlide year={slide.year} activeDays={summary.activeDays.length} />
				)}
				{slide.kind === "common" && <CommonSlide summary={summary} />}
				{slide.kind === "calendar" && <CalendarSlide summary={summary} />}
				{slide.kind === "game" &&
					(() => {
						const stats = summary.perGame.find(
							(g) => g.gameId === slide.gameId
						);
						return stats ? (
							<GameSlide
								sharing={!!shareFrame}
								stats={stats}
								page={slide.page}
							/>
						) : null;
					})()}
				{slide.kind === "thin" && <ThinSlide year={summary.year} />}
				{slide.kind === "share" && <ShareCardSlide summary={summary} />}

				<button
					type="button"
					aria-label="Назад"
					className="wrapped-nav-button wrapped-nav-button--prev"
					onClick={() => go(-1)}
					disabled={index === 0}
				>
					<span className="wrapped-nav-pill" aria-hidden="true">
						<ArrowLeft size="1em" strokeWidth={2.5} />
					</span>
				</button>
				{!summary.isThin && slide.kind !== "share" && (
					<button
						type="button"
						aria-label="Падзяліцца слайдам"
						aria-haspopup="dialog"
						className="wrapped-nav-button wrapped-nav-button--share"
						onClick={(event) =>
							setShareFrame(
								event.currentTarget.parentElement?.querySelector<HTMLElement>(
									".wrapped-frame"
								) ?? null
							)
						}
					>
						<span className="wrapped-nav-pill" aria-hidden="true">
							<Share2 size="1em" strokeWidth={2.5} />
						</span>
					</button>
				)}
				<button
					type="button"
					aria-label="Далей"
					className="wrapped-nav-button wrapped-nav-button--next"
					onClick={() => go(1)}
					disabled={index === lastIndex}
				>
					<span className="wrapped-nav-pill" aria-hidden="true">
						<ArrowRight size="1em" strokeWidth={2.5} />
					</span>
				</button>
			</div>
			{shareFrame && (
				<SlideShareDialog
					frame={shareFrame}
					year={year}
					page={index + 1}
					onClose={() => setShareFrame(null)}
				/>
			)}
		</div>
	);
}
