"use client";

import { useEffect, useState } from "react";
import { StatsPageContent } from "@/games/pobach/components/StatsPageContent";
import { getHistory, getStats } from "@/games/pobach/lib/storage";
import type { GameStats, HistoryRecord } from "@/games/pobach/types";
import { Nav } from "@/shared/components/Nav";

export default function PobachStatsPage() {
	const [stats, setStats] = useState<GameStats | null>(null);
	const [history, setHistory] = useState<HistoryRecord[]>([]);

	useEffect(() => {
		setStats(getStats());
		setHistory(getHistory().slice(0, 10));
	}, []);

	if (!stats) return null;

	return (
		<>
			<Nav />
			<StatsPageContent stats={stats} history={history} />
		</>
	);
}
