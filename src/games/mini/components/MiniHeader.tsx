import { ArrowLeft, ChartNoAxesColumn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { formatDateBel } from "@/shared/lib/formatDate";
import {
	getMskDateString,
	msUntilNextMskMidnight,
} from "@/shared/lib/timezone";
import type { dailyPuzzle } from "../lib/schedule";

type HeaderProps = Pick<
	ReturnType<typeof dailyPuzzle>,
	"date" | "today" | "selected"
>;
export function MiniHeader({
	date,
	today,
	selected,
	children,
	hasErrors,
}: React.PropsWithChildren<HeaderProps & { hasErrors: boolean }>) {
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
		<header className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-rule py-flow-xs sm:py-inset-sm gap-flow-xs sm:gap-flow-sm">
			<Link
				href="/"
				aria-label="Да ўсіх гульняў"
				className="flex items-center justify-self-start gap-flow-xs text-ink-muted"
			>
				<ArrowLeft />
				<span className="hidden sm:inline">Словы</span>
			</Link>
			<div className="text-center">
				<h1 className="text-mini font-display font-bold text-base sm:text-3xl">
					Міні-крыжаванка
				</h1>
				{hasErrors ? (
					<p role="status" className="text-xs leading-6 text-warning">
						Праверце літары
					</p>
				) : isToday ? (
					<time className="text-xs sm:text-sm text-ink-muted" dateTime={date}>
						{formatDateBel(date)}
					</time>
				) : (
					<Link href="/mini?show=true" className="text-sm text-mini">
						Да сённяшняй
					</Link>
				)}
			</div>
			<div className="flex items-center justify-end gap-flow-xs">
				{children}
				<Link
					href="/mini/stats?show=true"
					aria-label="Статыстыка"
					className="text-mini p-flow-xs"
				>
					<ChartNoAxesColumn />
				</Link>
			</div>
		</header>
	);
}
