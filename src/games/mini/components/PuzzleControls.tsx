import { Delete, Lightbulb, ListChecks } from "lucide-react";
import Link from "next/link";
import { CHECK, REVEAL } from "../lib/competition";
import { keyboard } from "../lib/keyboard";

export function Completion({ isToday }: { isToday: boolean }) {
	return (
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
	);
}
type ControlProps = {
	timed: boolean;
	checking: boolean;

	onCheck: () => void;
	onReveal: () => void;
	input: (key: string) => void;
};
export function PuzzleControls({
	timed,
	checking,
	onCheck,
	onReveal,
	input,
}: ControlProps) {
	return (
		<>
			<div className="flex justify-between text-sm font-semibold min-h-(--control-min-height) max-[360px]:text-xs">
				<button
					type="button"
					className="flex gap-flow-xs items-center py-inset-xs"
					aria-pressed={checking}
					onClick={onCheck}
				>
					<ListChecks className="max-[370px]:hidden" size={18} />
					<span>{checking ? "Схаваць памылкі" : "Праверыць"}</span>
					{timed && !checking && (
						<small className="whitespace-nowrap">+{CHECK} с</small>
					)}
				</button>
				<button
					type="button"
					className="flex gap-flow-xs items-center py-inset-xs"
					onClick={onReveal}
				>
					<Lightbulb className="max-[370px]:hidden" size={18} />
					<span>Адкрыць літару</span>
					{timed && <small className="whitespace-nowrap">+{REVEAL} с</small>}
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
