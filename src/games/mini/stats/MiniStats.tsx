"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatCard } from "@/shared/components/ui/StatCard";
import { useMinskDate } from "@/shared/hooks/useTodayLabel";
import { formatDateBel } from "@/shared/lib/formatDate";
import { puzzleDate, puzzleNumber } from "../lib/calendar";
import { clock, historyFor, summarize } from "../lib/competition";

export function MiniStats() {
	const date = useMinskDate();
	const today = date ? puzzleNumber(date) : 0;
	const [games, setGames] = useState<ReturnType<typeof historyFor> | null>(
		null
	);
	useEffect(() => {
		if (!today) return;
		function refresh() {
			setGames(historyFor(today));
		}
		refresh();
		window.addEventListener("storage", refresh);
		window.addEventListener("pageshow", refresh);
		return () => {
			window.removeEventListener("storage", refresh);
			window.removeEventListener("pageshow", refresh);
		};
	}, [today]);
	const stats = summarize(today, games ?? []);
	return (
		<main className="theme-mini mx-auto max-w-2xl px-inset-sm sm:px-inset-md py-inset-lg grid gap-inset-lg sm:gap-section-gap">
			<header className="grid gap-inset-md">
				<Link
					href="/mini?show=true"
					className="flex items-center gap-flow-xs text-mini font-semibold"
				>
					<ArrowLeft /> Міні-крыжаванка
				</Link>
				<h1 className="font-display font-bold text-3xl">Статыстыка</h1>
			</header>
			{games === null ? (
				<p>Загрузка…</p>
			) : games.length === 0 ? (
				<section className="grid gap-inset-md justify-items-start">
					<p>
						Разгадайце першую штодзённую крыжаванку на час, каб убачыць свае
						вынікі.
					</p>
					<Link
						href="/mini?show=true"
						className="rounded-md bg-mini text-paper font-bold px-inset-md py-inset-sm"
					>
						Гуляць сёння
					</Link>
				</section>
			) : (
				<>
					<div className="grid grid-cols-2 sm:grid-cols-3 gap-inset-sm tabular-nums max-sm:[&>div]:p-inset-sm max-sm:[&>div]:justify-between">
						<StatCard label="Разгадана" value={stats.count} />
						<StatCard label="Без падказак" value={stats.clean} />
						<StatCard label="Найлепшы час" value={clock(stats.best)} />
						<StatCard label="Сярэдні час" value={clock(stats.average)} />
						<StatCard label="Дзён запар" value={stats.streak} />
						<StatCard label="Рэкорд серыі" value={stats.longest} />
					</div>
					<section>
						<h2 className="font-display font-bold text-xl pb-inset-sm">
							Гісторыя гульняў
						</h2>
						<ol>
							{games.map(({ day, seconds, penalty }) => (
								<li
									key={day}
									className="flex justify-between items-center border-t border-rule py-inset-sm gap-flow-sm"
								>
									<div>
										<p className="font-bold">
											№{day} ·{" "}
											{day === today ? "Сёння" : formatDateBel(puzzleDate(day))}
										</p>
										<p className="text-sm text-ink-muted">
											{penalty
												? `З падказкамі (+${clock(penalty)})`
												: "Без падказак"}
										</p>
									</div>
									<strong className="tabular-nums text-mini text-lg">
										{clock(seconds)}
									</strong>
								</li>
							))}
						</ol>
					</section>
				</>
			)}
			<p className="text-sm text-ink-muted">
				Вынікі захоўваюцца толькі ў гэтым браўзеры. Час уключае штрафы за
				праверкі і адкрытыя літары. Трэніроўкі не ўлічваюцца.
			</p>
		</main>
	);
}
