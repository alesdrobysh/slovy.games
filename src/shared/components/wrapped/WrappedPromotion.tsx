"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Typography } from "../ui/Typography";
import "./palette.css";

export function SiteWrappedBanner({ year }: { year: number }) {
	const pathname = usePathname();
	const storageKey = `slovy:wrapped-banner-dismissed:${year}`;
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		try {
			setVisible(localStorage.getItem(storageKey) !== "1");
		} catch {
			setVisible(true);
		}
	}, [storageKey]);

	function dismiss() {
		setVisible(false);
		try {
			localStorage.setItem(storageKey, "1");
		} catch {
			// The banner can still be dismissed when browser storage is blocked.
		}
	}

	if (!visible || pathname === "/wrapped") return null;

	return (
		<aside
			aria-label="Вынікі года"
			className="wrapped-palette bg-(--wrapped-yellow) text-(--wrapped-blue-deep)"
		>
			<div className="page-container flex items-center justify-between gap-flow-sm">
				<Link
					href="/wrapped"
					className="flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					<Typography variant="displaySm">
						Твой {year} год у{" "}
						<span className="whitespace-nowrap">
							«Словах»
							<ArrowRight
								aria-hidden="true"
								className="ms-flow-xs inline-block size-[1em] align-[calc((1cap_-_1em)/2)]"
							/>
						</span>
					</Typography>
				</Link>
				<button
					type="button"
					aria-label="Закрыць банер"
					onClick={dismiss}
					className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-(--wrapped-cream) focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					<X aria-hidden="true" size={20} />
				</button>
			</div>
		</aside>
	);
}

export function WrappedCard({ year }: { year: number }) {
	return (
		<Link
			href="/wrapped"
			className="wrapped-palette group relative isolate flex items-center justify-between gap-flow-lg overflow-hidden rounded-2xl bg-(--wrapped-blue) p-inset-lg text-(--wrapped-cream) hover:bg-(--wrapped-blue-deep) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
		>
			<div className="relative flex flex-col gap-flow-md">
				<div className="text-(--wrapped-yellow)">
					<Typography variant="displayHeading">Твой год у «Словах»</Typography>
				</div>
				<Typography variant="body">
					Твае гульні і дасягненні за {year} год.
				</Typography>
				<div className="text-(--wrapped-yellow) group-hover:underline">
					<Typography variant="displaySm">Глядзець вынікі</Typography>
				</div>
			</div>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -z-10 end-0 bottom-0 text-(--wrapped-yellow)/15 sm:static sm:rotate-[-7deg] sm:text-(--wrapped-yellow)"
			>
				<Typography variant="statHero">{year}</Typography>
			</div>
		</Link>
	);
}
