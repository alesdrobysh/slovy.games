import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { formatDateBel } from "@/shared/lib/formatDate";
import {
	getMskDateString,
	msUntilNextMskMidnight,
} from "@/shared/lib/timezone";
import type { dailyPuzzle } from "./schedule";

type HeaderProps = Pick<
	ReturnType<typeof dailyPuzzle>,
	"date" | "today" | "selected"
>;
export function MiniHeader({ date, today, selected }: HeaderProps) {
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
				<h1 className="text-mini font-display font-bold text-lg sm:text-3xl">
					Міні-крыжаванка
				</h1>
				{isToday ? (
					<time className="text-sm text-ink-muted" dateTime={date}>
						{formatDateBel(date)}
					</time>
				) : (
					<Link href="/mini?show=true" className="text-sm text-mini">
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
	);
}
