import { notFound } from "next/navigation";
import { MiniStats } from "@/games/mini/stats/MiniStats";
import { Nav } from "@/shared/components/Nav";

export default async function StatsPage({
	searchParams,
}: {
	searchParams: Promise<{ show?: string | string[] }>;
}) {
	if ((await searchParams).show !== "true") notFound();
	return ( 
		<>
			<Nav />
			<MiniStats />
		</>
	);
}
