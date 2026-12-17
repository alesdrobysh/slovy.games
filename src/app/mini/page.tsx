import { notFound } from "next/navigation";
import { Mini } from "@/games/mini/components/Mini";
import { Nav } from "@/shared/components/Nav";

export const metadata = { title: "Міні-крыжаванка", robots: { index: false } };

export default async function MiniPage({
	searchParams,
}: {
	searchParams: Promise<{
		show?: string | string[];
	}>;
}) {
	const { show } = await searchParams;
	if (show !== "true") notFound();
	return (
		<>
			<Nav />
			<Mini />
		</>
	);
}
