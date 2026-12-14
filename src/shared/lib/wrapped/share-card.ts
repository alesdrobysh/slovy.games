import type { GameId } from "@/shared/config";
import { dictReady, pluralize } from "@/shared/lib/pluralize";
import type { WrappedSummary } from "@/shared/types/wrapped";
import { gameName } from "./format";

/** Story-format frame, 9:16. */
export const CARD = { w: 1080, h: 1920 } as const;

const MIN_FONT_PX = 24;

/** Card palette is fixed, independent of the viewer's site theme, so a
 *  light-mode player still shares a legible dark card. Same hues as the
 *  Wrapped slides. */
const CARD_COLORS = {
	blue: "#442fe2",
	blueDeep: "#24038d",
	orange: "#ff7a00",
	yellow: "#f2f626",
	cream: "#faf1df",
	ink: "#1c1108",
	pattern: "rgba(242, 246, 38, 0.08)",
} as const;

/** The largest size at or below `startPx` at which `text` fits `maxWidth`,
 *  floored at a readable minimum. Mutates only `ctx.font`. */
export function fitText(
	ctx: Pick<CanvasRenderingContext2D, "measureText" | "font">,
	text: string,
	maxWidth: number,
	startPx: number,
	family: string,
	weight = 500,
	style = "normal"
): number {
	if (!text) return startPx;
	let size = startPx;
	while (size > MIN_FONT_PX) {
		ctx.font = `${style} ${weight} ${size}px ${family}`;
		if (ctx.measureText(text).width <= maxWidth) break;
		size -= 2;
	}
	return Math.max(size, MIN_FONT_PX);
}

/** Family stacks read from the same CSS vars `Typography` uses, with the
 *  literal stacks as a fallback for non-browser callers. */
export function cardFontStacks(): { display: string; body: string } {
	const fallback = {
		display: '"Literata", Georgia, serif',
		body: '"Wix Madefor Text", system-ui, sans-serif',
	};
	if (typeof window === "undefined") return fallback;

	const styles = getComputedStyle(document.documentElement);
	const display = styles.getPropertyValue("--font-d").trim();
	const body = styles.getPropertyValue("--font-b").trim();
	return {
		display: display || fallback.display,
		body: body || fallback.body,
	};
}

/** Best-effort font preload. `document.fonts.load` rejects on stacks it
 *  cannot parse, which must not fail the whole card. */
async function preloadFonts(display: string, body: string): Promise<void> {
	if (typeof document === "undefined" || !document.fonts) return;
	const specs = [
		`500 230px ${display}`,
		`italic 500 230px ${display}`,
		`400 42px ${body}`,
		`italic 400 42px ${body}`,
		`800 64px ${body}`,
	];
	await Promise.all(
		specs.map((spec) => document.fonts.load(spec).catch(() => undefined))
	);
	await document.fonts.ready;
}

/** The highlight each game contributes to "Мае словы года". */
const SHARE_WORD_KEYS: Partial<Record<GameId, string>> = {
	pobach: "favoriteGuess",
	valoshka: "collection",
	sakretna: "bestWin",
};

export interface ShareWord {
	game: string;
	value: string;
	caption: string;
}

export function shareWords(summary: WrappedSummary): ShareWord[] {
	return summary.perGame.flatMap((g) => {
		const highlight = g.highlights.find(
			(h) => h.key === SHARE_WORD_KEYS[g.gameId]
		);
		if (g.gameId === "valoshka") {
			// The collection is sorted longest first, then alphabetically.
			const value = highlight?.words?.[0];
			return value
				? [
						{
							game: gameName(g.gameId),
							value,
							caption: "найдаўжэйшая знаходка",
						},
					]
				: [];
		}
		return highlight
			? [
					{
						game: gameName(g.gameId),
						value: String(highlight.value),
						caption: highlight.label.toLowerCase(),
					},
				]
			: [];
	});
}

/** The burst outline shared with the hero slide, as fractions of its box. */
const BURST = [
	[50, 0],
	[59, 12],
	[72, 4],
	[77, 20],
	[93, 18],
	[91, 35],
	[100, 44],
	[87, 54],
	[96, 68],
	[79, 72],
	[80, 89],
	[63, 87],
	[53, 100],
	[43, 87],
	[26, 95],
	[22, 78],
	[5, 78],
	[12, 61],
	[0, 51],
	[14, 40],
	[5, 24],
	[23, 22],
	[29, 6],
	[43, 15],
] as const;

function fillBurst(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	size: number,
	color: string
): void {
	ctx.fillStyle = color;
	ctx.beginPath();
	for (const [px, py] of BURST) {
		ctx.lineTo(x + (px / 100) * size, y + (py / 100) * size);
	}
	ctx.closePath();
	ctx.fill();
}

/** Canvas letter-spacing where supported (Chrome, Safari 17+); elsewhere
 *  the text is simply drawn unspaced. */
function setTracking(ctx: CanvasRenderingContext2D, px: number): void {
	if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`;
}

/** A rotated orange band of repeated text, edge to edge. The text sits
 *  at the top of the band, so a taller band runs off the card below it. */
function drawRibbon(
	ctx: CanvasRenderingContext2D,
	body: string,
	top: number,
	height: number
): void {
	ctx.save();
	ctx.translate(CARD.w / 2, top + height / 2);
	ctx.rotate((-6 * Math.PI) / 180);
	ctx.fillStyle = CARD_COLORS.orange;
	ctx.fillRect(-600, -height / 2, 1200, height);
	ctx.fillStyle = CARD_COLORS.blueDeep;
	ctx.font = `800 64px ${body}`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText("СЛОВЫ · СЛОВЫ · СЛОВЫ · СЛОВЫ · СЛОВЫ", 0, -height / 2 + 58);
	ctx.restore();
}

/** Split `text` into at most two lines that fit `maxWidth`, shrinking from
 *  `startPx`. A single line is preferred down to `oneLineMinPx`. */
function fitValue(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	startPx: number,
	oneLineMinPx: number,
	family: string
): { lines: string[]; size: number } {
	const font = (px: number) => `italic 500 ${px}px ${family}`;
	const single = fitText(ctx, text, maxWidth, startPx, family, 500, "italic");
	const words = text.split(/\s+/);
	if (single >= oneLineMinPx || words.length < 2) {
		return { lines: [text], size: single };
	}

	// Break where the two halves come out closest in width.
	ctx.font = font(oneLineMinPx);
	let lines = [text];
	let widest = Number.POSITIVE_INFINITY;
	for (let i = 1; i < words.length; i++) {
		const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
		const w = Math.max(...pair.map((l) => ctx.measureText(l).width));
		if (w < widest) {
			widest = w;
			lines = pair;
		}
	}
	const longest = lines.reduce((a, b) =>
		ctx.measureText(a).width >= ctx.measureText(b).width ? a : b
	);
	const size = fitText(
		ctx,
		longest,
		maxWidth,
		oneLineMinPx,
		family,
		500,
		"italic"
	);
	return { lines, size };
}

function paper(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	{ bg, ink, tilt }: { bg: string; ink: string; tilt: number }
): void {
	ctx.translate(x, y);
	ctx.rotate((tilt * Math.PI) / 180);
	ctx.fillStyle = CARD_COLORS.blueDeep;
	ctx.fillRect(-w / 2 + 12, -h / 2 + 12, w, h);
	ctx.fillStyle = bg;
	ctx.fillRect(-w / 2, -h / 2, w, h);
	ctx.fillStyle = ink;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
}

function drawWordCard(
	ctx: CanvasRenderingContext2D,
	word: ShareWord,
	index: number,
	count: number,
	fonts: { display: string; body: string }
): void {
	const step = 720 / count;
	const h = Math.min(step, 550);
	const w = 914;
	ctx.save();
	paper(
		ctx,
		index === 1 ? 562 : 518,
		1070 + (index - (count - 1) / 2) * step,
		w,
		h,
		WORD_CARD_PALETTES[index]
	);
	setTracking(ctx, 5);
	ctx.font = `800 32px ${fonts.body}`;
	ctx.fillText(word.game.toUpperCase(), 0, -h / 2 + 48);
	setTracking(ctx, 0);
	const { lines, size } = fitValue(
		ctx,
		word.value,
		w - 80,
		Math.min(208, h - 144),
		Math.min(88, Math.floor((h - 148) / 2)),
		fonts.display
	);
	ctx.font = `italic 500 ${size}px ${fonts.display}`;
	lines.forEach((line, i) => {
		ctx.fillText(
			line,
			0,
			(i - (lines.length - 1) / 2) * size * 1.08 - 3,
			w - 80
		);
	});
	ctx.font = `500 34px ${fonts.body}`;
	ctx.fillText(word.caption, 0, h / 2 - 47, w - 70);
	ctx.restore();
}

const WORD_CARD_PALETTES = [
	{ bg: CARD_COLORS.orange, ink: CARD_COLORS.ink, tilt: -2 },
	{ bg: CARD_COLORS.yellow, ink: CARD_COLORS.blueDeep, tilt: 1.5 },
	{ bg: CARD_COLORS.cream, ink: CARD_COLORS.blueDeep, tilt: -1.5 },
];

/** Draw the share card into a 1080×1920 context. Callers size the canvas. */
export async function drawWrappedCard(
	ctx: CanvasRenderingContext2D,
	summary: WrappedSummary
): Promise<void> {
	const fonts = cardFontStacks();
	const { display, body } = fonts;
	await Promise.all([preloadFonts(display, body), dictReady]);

	ctx.fillStyle = CARD_COLORS.blue;
	ctx.fillRect(0, 0, CARD.w, CARD.h);

	// Background: the year repeated, tilted, faint.
	ctx.save();
	ctx.translate(CARD.w / 2, CARD.h / 2);
	ctx.rotate((-4 * Math.PI) / 180);
	ctx.fillStyle = CARD_COLORS.pattern;
	ctx.font = `700 120px ${body}`;
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	const yearRow = `${summary.year}·  `.repeat(5);
	for (let y = -CARD.h / 2 - 60; y < CARD.h / 2 + 120; y += 96) {
		ctx.fillText(yearRow, 0, y);
	}
	ctx.restore();

	drawRibbon(ctx, body, 40, 108);

	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";

	const { cream, orange, yellow, blueDeep } = CARD_COLORS;
	ctx.fillStyle = cream;
	ctx.font = `italic 500 106px ${display}`;
	ctx.fillText("Год у", 288, 309);
	ctx.fillText("словах", 288, 408);
	ctx.fillStyle = yellow;
	ctx.font = `500 126px ${display}`;
	ctx.fillText(String(summary.year), 288, 546);

	fillBurst(ctx, 552, 157, 490, orange);
	fillBurst(ctx, 536, 141, 490, yellow);
	const days = summary.activeDays.length;
	ctx.fillStyle = blueDeep;
	const daysSize = fitText(ctx, String(days), 312, 184, display);
	ctx.font = `500 ${daysSize}px ${display}`;
	ctx.fillText(String(days), 781, 416);
	ctx.font = `500 34px ${body}`;
	ctx.fillText(`${pluralize(days, "дзень")} са словамі`, 781, 471);

	const words = shareWords(summary);
	ctx.fillStyle = cream;
	setTracking(ctx, 6);
	ctx.font = `800 36px ${body}`;
	ctx.fillText(
		words.length === 1
			? "МАЁ СЛОВА ГОДА"
			: words.length
				? "МАЕ СЛОВЫ ГОДА"
				: "МАЕ ГУЛЬНІ",
		540,
		664
	);
	setTracking(ctx, 0);
	const cards = words.length
		? words
		: summary.perGame.map((g) => ({
				game: gameName(g.gameId),
				value: String(g.daysPlayed.length),
				caption: "дзён у гульні",
			}));
	cards.forEach((word, i) => {
		drawWordCard(ctx, word, i, cards.length, fonts);
	});

	const wins = summary.perGame.reduce((sum, g) => sum + g.daysWon.length, 0);
	const streak = summary.longestStreakAnyGame;
	const stats = [
		{
			label: "ДЗЁН ЗАПАР",
			value: String(streak),
			bg: yellow,
			tilt: 1.5,
		},
		wins
			? { label: "ПЕРАМОГІ", value: String(wins), bg: orange, tilt: -1.5 }
			: {
					label: "ГУЛЬНЯЎ ЗА ГОД",
					value: String(
						summary.perGame.reduce((sum, g) => sum + g.daysPlayed.length, 0)
					),
					bg: orange,
					tilt: -1.5,
				},
	];
	stats.forEach(({ label, value, bg, tilt }, i) => {
		ctx.save();
		paper(ctx, 302 + i * 476, 1586, 456, 216, { bg, ink: blueDeep, tilt });
		setTracking(ctx, 4);
		ctx.font = `800 32px ${body}`;
		ctx.fillText(label, 0, -53);
		setTracking(ctx, 0);
		const size = fitText(ctx, value, 394, 96, display);
		ctx.font = `500 ${size}px ${display}`;
		ctx.fillText(value, 0, 24);
		ctx.restore();
	});

	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = CARD_COLORS.cream;
	ctx.font = `500 44px ${body}`;
	ctx.fillText("slovy.games", CARD.w / 2, 1778);

	drawRibbon(ctx, body, 1830, 220);
}

/** Render the card off-screen and return it as a PNG blob. */
export async function renderWrappedCardBlob(
	summary: WrappedSummary
): Promise<Blob> {
	const canvas = document.createElement("canvas");
	canvas.width = CARD.w;
	canvas.height = CARD.h;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("canvas 2d context unavailable");

	await drawWrappedCard(ctx, summary);

	return new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob) resolve(blob);
			else reject(new Error("canvas toBlob failed"));
		}, "image/png");
	});
}
