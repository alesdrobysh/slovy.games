"use client";
import {
	ArrowDown,
	ArrowLeft,
	ArrowRight,
	ChevronLeft,
	ChevronRight,
	Delete,
	Lightbulb,
	ListChecks,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDateBel } from "@/shared/lib/formatDate";
import {
	getMskDateString,
	msUntilNextMskMidnight,
} from "@/shared/lib/timezone";
import { entries } from "./entries";
import type { dailyPuzzle } from "./schedule";

const keyboard = ["йцукенгшўзх", "фывапролджэ", "ячсмітьбюё"];
const alphabet = keyboard.join("");
type Props = ReturnType<typeof dailyPuzzle>;

export function Mini({
	date,
	today,
	selected,
	grid,
	clues,
	storageKey,
}: Props) {
	const router = useRouter();
	const isToday = today === selected;
	useEffect(() => {
		if (!isToday) return;
		let timer: ReturnType<typeof setTimeout>;
		function update() {
			clearTimeout(timer);
			if (getMskDateString() !== date) router.refresh();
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
	}, [date, isToday, router]);
	return (
		<main className="mx-auto max-w-5xl px-inset-sm pb-inset-xl">
			<header className="flex items-center justify-between border-b border-rule py-inset-sm gap-flow-sm">
				<Link
					href="/"
					aria-label="Да ўсіх гульняў"
					className="flex items-center gap-flow-xs text-ink-muted"
				>
					<ArrowLeft />
					<span className="hidden sm:inline">Словы</span>
				</Link>
				<div className="text-center">
					<h1 className="font-display font-bold text-lg sm:text-3xl">
						Міні-крыжаванка
					</h1>
					{isToday ? (
						<time className="text-sm text-ink-muted" dateTime={date}>
							{formatDateBel(date)}
						</time>
					) : (
						<Link href="/mini?show=true" className="text-sm text-valoshka">
							Да сённяшняй
						</Link>
					)}
				</div>
				<select
					aria-label="Крыжаванка"
					className="bg-card rounded-lg border border-rule px-inset-xs py-inset-xs font-semibold"
					key={selected}
					defaultValue={selected}
					onChange={(e) => {
						const n = Number(e.target.value);
						e.currentTarget.blur();
						router.push(
							n === today ? "/mini?show=true" : `/mini?show=true&puzzle=${n}`
						);
					}}
				>
					{Array.from({ length: today }, (_, i) => today - i).map((number) => (
						<option key={number} value={number}>
							№ {number}
						</option>
					))}
				</select>
			</header>
			<Puzzle
				key={selected}
				grid={grid}
				storageKey={storageKey}
				clues={clues}
				isToday={isToday}
			/>
		</main>
	);
}

function Puzzle({
	grid,
	clues,
	isToday,
	storageKey,
}: Pick<Props, "grid" | "clues" | "storageKey"> & { isToday: boolean }) {
	const lines = entries(grid, clues);
	const [cell, select] = useState(lines[0].cells[0]);
	const [down, orient] = useState(false);
	const [letters, setLetters] = useState(" ".repeat(25));
	const [checking, check] = useState(false);
	const active =
		lines.find((line) => line.down === down && line.cells.includes(cell)) ??
		lines[0];

	const solved = [...grid].every((c, i) => c === "#" || letters[i] === c);
	const full = [...grid].every((c, i) => c === "#" || letters[i] !== " ");
	useEffect(() => {
		try {
			const saved = localStorage.getItem(storageKey);
			if (
				saved?.length === 25 &&
				[...saved].every((c) => c === " " || alphabet.includes(c))
			) {
				setLetters(saved);
				const empty = grid
					.split("")
					.findIndex((c, i) => c !== "#" && saved[i] === " ");
				if (empty >= 0) select(empty);
			}
		} catch {}
	}, [storageKey, grid]);

	function go(line: typeof active) {
		orient(line.down);
		select(line.cells.find((i) => letters[i] === " ") ?? line.cells[0]);
	}
	function cycle(delta: number) {
		go(lines[(lines.indexOf(active) + delta + lines.length) % lines.length]);
	}
	function input(key: string) {
		if (solved) return;
		let i = cell;
		if (key === "Backspace" && letters[i] === " ")
			i = active.cells[active.cells.indexOf(i) - 1] ?? i;
		const value = key === "Backspace" ? " " : key;
		const updated = letters.slice(0, i) + value + letters.slice(i + 1);
		setLetters(updated);
		try {
			localStorage.setItem(storageKey, updated);
		} catch {}
		if (value === " ") {
			select(i);
			return;
		}
		const pos = active.cells.indexOf(i);
		const remaining = [
			...active.cells.slice(pos + 1),
			...active.cells.slice(0, pos),
		];
		const empty = remaining.find((k) => updated[k] === " ");
		if (empty !== undefined) {
			select(empty);
			return;
		}
		const start = lines.indexOf(active) + 1;
		for (const line of [...lines.slice(start), ...lines.slice(0, start)]) {
			const k = line.cells.find((k) => updated[k] === " ");
			if (k !== undefined) {
				orient(line.down);
				select(k);
				return;
			}
		}
		select(active.cells[pos + 1] ?? i);
	}

	useEffect(() => {
		function handle(e: KeyboardEvent) {
			if (
				e.altKey ||
				e.ctrlKey ||
				e.metaKey ||
				e.target instanceof HTMLSelectElement
			)
				return;
			const key = e.key.toLowerCase();
			if (key.length === 1 && alphabet.includes(key)) input(key);
			else if (e.key === "Backspace") input(e.key);
			else if (e.key.startsWith("Arrow")) {
				const vertical = e.key === "ArrowUp" || e.key === "ArrowDown";
				const offset =
					(vertical ? 5 : 1) *
					(e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1);
				orient(vertical);
				const to = cell + offset;
				if (
					grid[to] &&
					grid[to] !== "#" &&
					(vertical || Math.floor(to / 5) === Math.floor(cell / 5))
				)
					select(to);
			} else if (e.key === " " && !(e.target instanceof HTMLButtonElement))
				orient(!down);
			else return;
			e.preventDefault();
		}
		window.addEventListener("keydown", handle);
		return () => window.removeEventListener("keydown", handle);
	});

	return (
		<div className="grid lg:grid-cols-2 gap-inset-lg lg:gap-section-gap pt-inset-sm lg:pt-inset-xl">
			<div className="mx-auto w-full max-w-md flex flex-col gap-flow-sm">
				<div
					className="flex items-center rounded-xl bg-valoshka-soft text-ink min-h-16"
					aria-live="polite"
				>
					<button
						type="button"
						className="p-inset-xs"
						aria-label="Папярэдняе слова"
						onClick={() => cycle(-1)}
					>
						<ChevronLeft />
					</button>
					<button
						type="button"
						className="flex flex-1 items-center text-left gap-flow-sm font-semibold leading-tight"
						onClick={() => orient(!down)}
					>
						<span className="flex items-center text-valoshka font-bold">
							{active.number}
							{down ? <ArrowDown size={18} /> : <ArrowRight size={18} />}
						</span>
						{active.clue}
					</button>
					<button
						type="button"
						className="p-inset-xs"
						aria-label="Наступнае слова"
						onClick={() => cycle(1)}
					>
						<ChevronRight />
					</button>
				</div>
				<div className="grid grid-cols-5 grid-rows-5 aspect-square w-full max-w-[min(48dvh,100%)] mx-auto bg-ink border-2 border-ink gap-px">
					{[...grid].map((c, i) => {
						const number = lines.find((l) => l.cells[0] === i)?.number;
						const wrong = checking && letters[i] !== " " && letters[i] !== c;
						// The cell's position is its stable identity within a puzzle.
						// biome-ignore lint/suspicious/noArrayIndexKey: fixed coordinates
						if (c === "#") return <div key={i} />;
						return (
							<button
								// biome-ignore lint/suspicious/noArrayIndexKey: fixed coordinates
								key={i}
								type="button"
								aria-label={`Радок ${Math.floor(i / 5) + 1}, слупок ${(i % 5) + 1}, ${letters[i] === " " ? "пуста" : letters[i]}`}
								aria-pressed={i === cell}
								aria-invalid={wrong}
								className={`relative font-bold text-3xl sm:text-4xl uppercase ${solved ? "bg-sakretna-soft text-sakretna" : i === cell ? "bg-valoshka text-paper" : active.cells.includes(i) ? "bg-[var(--accent-dim)]" : "bg-card"}`}
								onClick={() => {
									if (cell === i) orient(!down);
									select(i);
								}}
							>
								<span className="absolute left-flow-xs top-0 text-xs font-medium">
									{number}
								</span>
								{letters[i]}
								{wrong && (
									<span className="absolute bottom-0 right-flow-xs text-destructive text-lg">
										×
									</span>
								)}
							</button>
						);
					})}
				</div>
				{solved ? (
					<div
						role="status"
						className="flex items-center justify-between py-inset-sm font-bold text-sakretna"
					>
						Разгадана!
						{isToday ? (
							<span className="text-sm">Новая крыжаванка заўтра</span>
						) : (
							<Link href="/mini?show=true">Да сённяшняй →</Link>
						)}
					</div>
				) : (
					<>
						<div className="flex justify-between text-sm font-semibold">
							<button
								type="button"
								className="flex gap-flow-xs items-center py-inset-xs"
								aria-pressed={checking}
								onClick={() => check(!checking)}
							>
								<ListChecks size={18} />
								{checking ? "Схаваць памылкі" : "Праверыць"}
							</button>
							<button
								type="button"
								className="flex gap-flow-xs items-center py-inset-xs"
								onClick={() => input(grid[cell])}
							>
								<Lightbulb size={18} />
								Адкрыць літару
							</button>
						</div>
						{full && (
							<p role="status" className="text-center text-warning">
								Ёсць памылкі. Праверце літары.
							</p>
						)}
						<div className="grid gap-flow-xs">
							{keyboard.map((row) => (
								<div key={row} className="flex gap-flow-xs">
									{[...row].map((c) => (
										<button
											type="button"
											className="flex-1 rounded-md bg-secondary border-b border-rule-strong font-semibold uppercase text-lg min-h-[var(--control-min-height)] active:bg-valoshka-soft"
											key={c}
											onClick={() => input(c)}
										>
											{c}
										</button>
									))}
									{row === keyboard[2] && (
										<button
											type="button"
											aria-label="Сцерці"
											className="flex-1 grid place-items-center rounded-md bg-secondary border-b border-rule-strong"
											onClick={() => input("Backspace")}
										>
											<Delete size={20} />
										</button>
									)}
								</div>
							))}
						</div>
					</>
				)}
			</div>
			<div className="grid gap-inset-md sm:grid-cols-2 lg:grid-cols-1 content-start">
				{["Па гарызанталі", "Па вертыкалі"].map((title, i) => (
					<section key={title}>
						<h2 className="font-display font-bold text-xl border-b border-rule pb-inset-xs">
							{title}
						</h2>
						{lines.slice(i * 5, i * 5 + 5).map((line) => (
							<button
								type="button"
								key={line.number}
								onClick={() => {
									go(line);
									if (window.innerWidth < 1024) window.scrollTo(0, 0);
								}}
								className={`flex items-baseline w-full gap-flow-md text-left px-inset-xs py-inset-xs rounded-md ${line === active ? "bg-valoshka-soft font-semibold" : "hover:bg-secondary"}`}
							>
								<span className="font-bold text-valoshka">{line.number}</span>
								<span
									className={
										line.cells.every((k) => letters[k] !== " ")
											? "text-ink-muted"
											: ""
									}
								>
									{line.clue}
								</span>
							</button>
						))}
					</section>
				))}
				<p className="text-sm text-ink-muted">
					Націсніце на выбранае поле яшчэ раз, каб змяніць кірунак.
				</p>
			</div>
		</div>
	);
}
