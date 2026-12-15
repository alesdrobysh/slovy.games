import { notFound } from "next/navigation";
import { Mini } from "./Mini";
import { dailyPuzzle } from "./schedule";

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
	return <Mini {...dailyPuzzle(puzzle)} />;
}
