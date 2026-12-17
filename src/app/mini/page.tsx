import { notFound } from "next/navigation";
import { Mini } from "@/games/mini/components/Mini";
import { dailyPuzzle } from "@/games/mini/lib/schedule";
import { Nav } from "@/shared/components/Nav";

export const metadata = { title: "Міні-крыжаванка", robots: { index: false } };

export default async function MiniPage({
	searchParams,
}: {
	searchParams: Promise<{
		show?: string | string[];
		puzzle?: string | string[];
	}>;
}) {
	const { show, puzzle } = await searchParams;
	if (show !== "true") notFound();
	return (
		<>
			<Nav />
			<Mini {...dailyPuzzle(puzzle)} />
		</>
	);
}
