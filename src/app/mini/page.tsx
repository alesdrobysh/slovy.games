import { notFound } from "next/navigation";
import clues from "@/data/mini/clues.json";
import grids from "@/data/mini/grids.json";
import { Mini } from "./Mini";

export const metadata = { title: "Міні-крыжаванка", robots: { index: false } };

export default async function MiniPage({
	searchParams,
}: {
	searchParams: Promise<{ show?: string | string[] }>;
}) {
	if ((await searchParams).show !== "true") notFound();
	return <Mini grids={grids} clues={clues} />;
}
