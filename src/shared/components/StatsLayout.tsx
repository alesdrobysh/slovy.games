"use client";

import { Share2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { GAME_ROUTES, type GameKey } from "@/shared/gameRoutes";
import { useShare } from "@/shared/hooks/useShare";
import { useMinskDate } from "@/shared/hooks/useTodayLabel";
import { formatStatsDate } from "@/shared/lib/formatDate";
import { DistributionChart, type DistributionRow } from "./DistributionChart";
import { Button } from "./ui/Button";
import { StatCard, type StatCardProps } from "./ui/StatCard";
import { Typography } from "./ui/Typography";

interface StatsProps {
	game: GameKey;
	played: number;
	metrics: Pick<StatCardProps, "label" | "value">[];
	distribution?: { title: string; rows: DistributionRow[] };
	history: {
		date: string;
		description: ReactNode;
		result: ReactNode;
		href?: string;
	}[];

	shareText: string;

	loading?: boolean;
}

function StatsShare({ game, text }: { game: string; text: string }) {
	const { share, isSharing, showToast } = useShare(text, {
		game,
		context: "stats",
	});
	return (
		<div className="flex flex-col items-center gap-flow-sm">
			<Button
				onClick={share}
				disabled={isSharing}
				variant="solid"
				color="primary"
				startIcon={<Share2 size={16} />}
			>
				Падзяліцца статыстыкай
			</Button>
			<span aria-live="polite" className="text-sm text-ink-muted">
				{showToast && "Скапіявана"}
			</span>
		</div>
	);
}

export function StatsLayout({
	game,
	played,
	metrics,
	distribution,
	history,

	shareText,

	loading,
}: StatsProps) {
	const today = useMinskDate();
	const row =
		"flex items-center justify-between gap-flow-md px-inset-md py-flow-lg";
	return (
		<main
			className="page-narrow page-container py-inset-lg flex flex-col gap-inset-lg sm:gap-section-gap"
			aria-busy={loading}
		>
			<Typography variant="title" as="h1">
				Статыстыка
			</Typography>
			{loading ? (
				<p role="status">Загрузка…</p>
			) : played === 0 ? (
				<div className="grid justify-items-center gap-flow-lg bg-card ring-1 ring-rule rounded-2xl p-inset-lg text-center">
					<Typography variant="body" tone="muted">
						Пакуль няма гісторыі гульняў
					</Typography>
					<Button
						as={Link}
						href={GAME_ROUTES[game].route}
						variant="solid"
						color="primary"
					>
						Гуляць сёння
					</Button>
				</div>
			) : (
				<>
					{metrics.length > 0 && (
						<div
							className={`grid grid-cols-2 gap-flow-md tabular-nums ${metrics.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}
						>
							{metrics.map((metric) => (
								<StatCard key={metric.label} {...metric} />
							))}
						</div>
					)}
					{distribution && (
						<section
							aria-labelledby="distribution-heading"
							className="grid gap-flow-md"
						>
							<div id="distribution-heading">
								<Typography variant="heading" as="h2">
									{distribution.title}
								</Typography>
							</div>
							<DistributionChart rows={distribution.rows} />
						</section>
					)}
					<section aria-labelledby="games-heading" className="grid gap-flow-md">
						<div id="games-heading">
							<Typography variant="heading" as="h2">
								Гісторыя гульняў
							</Typography>
						</div>
						<div className="bg-card ring-1 ring-rule rounded-2xl">
							{history.length ? (
								<ol className="divide-y divide-rule">
									{[...history]
										.sort((a, b) => b.date.localeCompare(a.date))
										.map(({ date, description, result, href }) => {
											const content = (
												<>
													<div>
														<p className="font-semibold text-ink">
															<time dateTime={date}>
																{formatStatsDate(date, today)}
															</time>
														</p>
														<p className="text-sm text-ink-muted">
															{description}
														</p>
													</div>
													<span className="font-display tabular-nums text-right shrink-0">
														{result}
													</span>
												</>
											);
											return (
												<li key={date}>
													{href ? (
														<Link
															href={href}
															className={`${row} hover:bg-paper focus-visible:ring-2 focus-visible:ring-(--accent)`}
														>
															{content}
														</Link>
													) : (
														<div className={row}>{content}</div>
													)}
												</li>
											);
										})}
								</ol>
							) : (
								<div className="p-inset-lg text-center text-ink-muted">
									Пакуль няма гісторыі гульняў
								</div>
							)}
						</div>
					</section>
					<StatsShare game={game} text={shareText} />
				</>
			)}
		</main>
	);
}
