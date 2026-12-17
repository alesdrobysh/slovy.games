import { notFound } from "next/navigation";
import { MiniStats } from "./MiniStats";
export const metadata = {
	title: "Статыстыка · Міні-крыжаванка",
	robots: { index: false },
};
export default async function StatsPage({
	searchParams,
}: {
	searchParams: Promise<{ show?: string | string[] }>;
}) {
	if ((await searchParams).show !== "true") notFound();
	return <MiniStats />;
}
