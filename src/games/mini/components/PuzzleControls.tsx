import { Delete, Lightbulb, ListChecks } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Run } from "../lib/competition";
import { keyboard } from "../lib/keyboard";
import { Timer } from "./Result";

type ControlProps = {
	run: Run | null;
	timed: boolean;
	checking: boolean;

	onCheck: () => void;
	onReveal: () => void;
	input: (key: string) => void;
};
export function PuzzleControls({
	run,
	timed,
	checking,
	onCheck,
	onReveal,
	input,
}: ControlProps) {
	return (
		<div className="mini-controls @container grid gap-flow-xs bg-paper">
			<div className="flex items-center justify-between text-sm font-semibold min-h-(--control-min-height) @max-[385px]:text-xs">
				<button
					type="button"
					className="flex min-h-(--control-min-height) gap-flow-xs items-center py-inset-xs"
					aria-pressed={checking}
					onClick={onCheck}
				>
					<ListChecks className="@max-[385px]:hidden" size={18} />
					<span>{checking ? "Схаваць памылкі" : "Праверыць"}</span>
				</button>
				{timed && (
					<div className="text-center font-bold tabular-nums text-mini">
						{run ? <Timer run={run} /> : "--:--"}
					</div>
				)}
				<button
					type="button"
					className="flex min-h-(--control-min-height) gap-flow-xs items-center py-inset-xs"
					onClick={onReveal}
				>
					<Lightbulb className="@max-[385px]:hidden" size={18} />
					<span>Адкрыць літару</span>
				</button>
			</div>
			<Keyboard input={input} />
		</div>
	);
}
function Keyboard({ input }: Pick<ControlProps, "input">) {
	const keys = useRef<HTMLDivElement>(null);
	useEffect(() => {
		// On a short first visit the consent banner and keyboard can take up
		// nearly the full viewport. Scroll past the masthead only when necessary.
		const root = document.documentElement;
		const revealKeys = () => {
			const banner = parseFloat(
				root.style.getPropertyValue("--bottom-banner-height")
			);
			if (!banner || !keys.current || window.scrollY > 0) return;
			const bottom = keys.current.getBoundingClientRect().bottom;
			const overlap = bottom + banner - window.innerHeight;
			if (overlap > 0) window.scrollBy(0, Math.ceil(overlap));
		};
		revealKeys();
		const observer = new MutationObserver(revealKeys);
		observer.observe(root, { attributes: true, attributeFilter: ["style"] });
		return () => observer.disconnect();
	}, []);
	return (
		<div ref={keys} className="grid gap-flow-xs">
			{keyboard.map((row) => (
				<div key={row} className="flex gap-flow-xs">
					{[...row].map((c) => (
						<button
							type="button"
							className="min-w-0 flex-1 rounded-md bg-secondary border-b border-rule-strong font-semibold uppercase text-lg min-h-[var(--control-min-height)] active:bg-mini-soft"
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
							className="flex-1 grid place-items-center rounded-md bg-secondary border-b border-rule-strong active:bg-mini-soft"
							onClick={() => input("Backspace")}
						>
							<Delete size={20} />
						</button>
					)}
				</div>
			))}
		</div>
	);
}
