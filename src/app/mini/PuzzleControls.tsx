import { Delete, Lightbulb, ListChecks } from "lucide-react";
import Link from "next/link";
import { keyboard } from "./keyboard";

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
	checking: boolean;
	full: boolean;
	onCheck: () => void;
	onReveal: () => void;
	input: (key: string) => void;
};
export function PuzzleControls({
	checking,
	full,
	onCheck,
	onReveal,
	input,
}: ControlProps) {
	return (
		<>
			<div className="flex justify-between text-sm font-semibold">
				<button
					type="button"
					className="flex gap-flow-xs items-center py-inset-xs"
					aria-pressed={checking}
					onClick={onCheck}
				>
					<ListChecks size={18} />
					{checking ? "Схаваць памылкі" : "Праверыць"}
				</button>
				<button
					type="button"
					className="flex gap-flow-xs items-center py-inset-xs"
					onClick={onReveal}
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
