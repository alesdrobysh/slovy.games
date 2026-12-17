import { useEffect, useState } from "react";
import { clock, duration, type Run, statistics } from "../lib/competition";

export function Timer({ run }: { run: Run }) {
	const [now, setNow] = useState(run.start);
	useEffect(() => {
		if (run.finish !== null) return;
		const tick = () => setNow(Date.now());
		tick();
		const id = setInterval(tick, 1000);
		return () => clearInterval(id);
	}, [run.finish]);
	return (
		<div className="text-right font-bold text-mini tabular-nums">
			{clock(duration(run, now))}
			{run.penalty > 0 && (
				<div className="text-xs text-ink-muted">+{clock(run.penalty)}</div>
			)}
		</div>
	);
}

export function Result({ day, run }: { day: number; run: Run }) {
	const [stats] = useState(() => statistics(day, run));
	const [feedback, setFeedback] = useState("");
	const time = clock(duration(run, 0));
	const mode = run.penalty
		? `З падказкамі (+${clock(run.penalty)})`
		: "Без падказак";
	const text = `Міні-крыжаванка №${day}\n⏱ ${time} · ${mode}\n🔥 Дзён запар: ${stats.streak}\n\nА ты за колькі?\nhttps://slovy.games/mini?show=true`;
	async function share() {
		if (navigator.share) {
			try {
				await navigator.share({ text });
				return;
			} catch (error) {
				if (error instanceof Error && error.name === "AbortError") return;
			}
		}
		try {
			await navigator.clipboard.writeText(text);
			setFeedback("Скапіявана");
		} catch {
			setFeedback(text);
		}
	}
	return (
		<section
			aria-label="Вынік"
			className="grid gap-inset-sm text-center border-t border-rule pt-inset-sm"
		>
			<div>
				<p className="font-display text-3xl font-bold text-mini">{time}</p>
				<p className="text-sm">
					{mode}
					{stats.record && " · Асабісты рэкорд!"}
				</p>
			</div>
			<dl className="grid grid-cols-4 text-sm">
				{(
					[
						["Гульняў", stats.count],
						["Дзён запар", stats.streak],
						["Рэкорд", clock(stats.best)],
						["Сярэдні час", clock(stats.average)],
					] as const
				).map(([label, value]) => (
					<div key={label}>
						<dt className="text-xs text-ink-muted">{label}</dt>
						<dd className="font-bold tabular-nums">{value}</dd>
					</div>
				))}
			</dl>
			<button
				type="button"
				className="bg-mini text-paper font-bold rounded-md py-inset-sm"
				onClick={share}
			>
				Падзяліцца
			</button>
			{feedback && (
				<p aria-live="polite" className="whitespace-pre-line text-sm">
					{feedback}
				</p>
			)}
		</section>
	);
}
