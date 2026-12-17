import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Entry } from "../lib/entries";

export function ActiveClue({
	active,
	cycle,
	onToggle,
}: {
	active: Entry;
	cycle: (delta: number) => void;
	onToggle: () => void;
}) {
	return (
		<div
			className="flex items-center rounded-xl bg-mini-soft text-ink min-h-14 sm:min-h-16 text-sm sm:text-base [overflow-wrap:anywhere]"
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
				onClick={onToggle}
			>
				<span className="flex items-center text-mini font-bold">
					{active.number}
					{active.down ? <ArrowDown size={18} /> : <ArrowRight size={18} />}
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
	);
}

export function ClueList({
	lines,
	active,
	letters,
	onChoose,
}: {
	lines: Entry[];
	active: Entry;
	letters: string;
	onChoose: (line: Entry) => void;
}) {
	return (
		<div className="grid gap-inset-md sm:grid-cols-2 lg:grid-cols-1 content-start">
			{["Па гарызанталі", "Па вертыкалі"].map((title, i) => (
				<section key={title}>
					<h2 className="font-display font-bold text-xl border-b border-rule pb-inset-xs">
						{title}
					</h2>
					{lines
						.filter((line) => line.down === (i === 1))
						.map((line) => (
							<button
								type="button"
								key={line.number}
								onClick={() => {
									onChoose(line);
									if (window.innerWidth < 1024) window.scrollTo(0, 0);
								}}
								className={`flex items-baseline w-full gap-flow-md text-left px-inset-xs py-inset-xs rounded-md ${line === active ? "bg-mini-soft font-semibold" : "hover:bg-secondary"}`}
							>
								<span className="font-bold text-mini">{line.number}</span>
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
	);
}
