import { Delete, Lightbulb, ListChecks } from "lucide-react";
import type { Run } from "../lib/competition";
import { keyboard } from "../lib/keyboard";
import { Timer } from "./Result";

export function Completion() {
	return (
		<div
			role="status"
			className="flex items-center justify-between py-inset-sm font-bold text-sakretna"
		>
			Разгадана!
			<span className="text-sm">Новая крыжаванка заўтра</span>
		</div>
	);
}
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
		<>
			<div className="relative flex items-center justify-between text-sm font-semibold min-h-(--control-min-height) max-[360px]:text-xs">
				<button
					type="button"
					className="flex justify-self-start gap-flow-xs items-center py-inset-xs"
					aria-pressed={checking}
					onClick={onCheck}
				>
					<ListChecks className="max-[370px]:hidden" size={18} />
					<span>{checking ? "Схаваць памылкі" : "Праверыць"}</span>
				</button>
				{timed && (
					<div className="absolute left-1/2 -translate-x-1/2 text-center font-bold tabular-nums text-mini">
						{run ? <Timer run={run} /> : "--:--"}
					</div>
				)}
				<button
					type="button"
					className="flex justify-self-end gap-flow-xs items-center py-inset-xs"
					onClick={onReveal}
				>
					<Lightbulb className="max-[370px]:hidden" size={18} />
					<span>Адкрыць літару</span>
				</button>
			</div>
			<Keyboard input={input} />
		</>
	);
}
function Keyboard({ input }: Pick<ControlProps, "input">) {
	return (
		<div className="grid gap-flow-xs">
			{keyboard.map((row) => (
				<div key={row} className="flex gap-flow-xs">
					{[...row].map((c) => (
						<button
							type="button"
							className="flex-1 rounded-md bg-secondary border-b border-rule-strong font-semibold uppercase text-lg min-h-[var(--control-min-height)] active:bg-mini-soft"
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
