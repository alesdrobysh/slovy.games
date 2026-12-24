import { useEffect, useMemo, useState } from "react";
import { FinishCard as ResultCard } from "@/shared/components/FinishCard";
import { ShareButton } from "@/shared/components/ShareButton";
import { formatElapsedTime } from "@/shared/lib/formatElapsedTime";
import { duration, type Run, statistics } from "../lib/competition";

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
			{formatElapsedTime(duration(run, now))}
		</div>
	);
}

export function Result({ day, run }: { day: number; run: Run | null }) {
	const stats = useMemo(() => run && statistics(day, run), [day, run]);
	const time = run ? formatElapsedTime(duration(run, 0)) : "";
	const mode = run?.assisted ? "З падказкамі" : "Без падказак";
	const text =
		run && stats
			? `Міні-крыжаванка №${day}\n⏱ ${time} · ${mode}\n🔥 Дзён запар: ${stats.streak}\n\nА ты за колькі?\nhttps://slovy.games/mini?show=true`
			: "Міні-крыжаванка\nРазгадана\nhttps://slovy.games/mini?show=true";
	return (
		<ResultCard
			game="mini"
			won
			title="Разгадана"
			streak={stats?.streak ?? 0}
			share={<ShareButton game="mini" text={text} />}
			countdown={{
				isNewDayAvailable: false,
				newGameLabel: "Даступная новая крыжаванка",
			}}
		>
			{stats && (
				<div>
					<p className="font-display text-3xl font-bold text-mini">{time}</p>
					<p className="text-sm">
						{mode}
						{stats.record && " · Асабісты рэкорд"}
					</p>
				</div>
			)}
		</ResultCard>
	);
}
