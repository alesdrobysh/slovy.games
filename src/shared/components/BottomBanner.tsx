"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/shared/components/ui/Button";

interface BottomBannerProps {
	ariaLabel: string;
	message: React.ReactNode;
	secondary?: { label: string; onClick: () => void };
	buttonLabel: string;
	onAction: () => void;
	isVisible: boolean;
	themeClass?: string;
}

export function BottomBanner({
	ariaLabel,
	message,
	secondary,
	buttonLabel,
	onAction,
	isVisible,
	themeClass = "",
}: BottomBannerProps) {
	const bannerRef = useRef<HTMLElement>(null);

	useEffect(() => {
		if (!isVisible || !bannerRef.current) return;
		const root = document.documentElement;
		const updateReservedHeight = () => {
			const height = bannerRef.current?.getBoundingClientRect().height ?? 0;
			root.style.setProperty("--bottom-banner-height", `${height}px`);
		};
		updateReservedHeight();
		window.addEventListener("resize", updateReservedHeight);
		return () => {
			window.removeEventListener("resize", updateReservedHeight);
			root.style.removeProperty("--bottom-banner-height");
		};
	}, [isVisible]);

	if (!isVisible) return null;

	return (
		<section
			ref={bannerRef}
			role="status"
			aria-label={ariaLabel}
			className={`${themeClass} fixed bottom-0 left-0 right-0 z-40`}
			style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
		>
			<div
				className={`${secondary ? "flex-col md:flex-row" : ""} w-full bg-card border-t border-rule px-inset-lg py-inset-md flex items-center justify-between gap-flow-md`}
			>
				<p className="text-sm text-ink-muted flex-1">{message}</p>
				<div
					className={
						secondary
							? "grid grid-cols-2 gap-flow-sm w-full md:w-auto"
							: undefined
					}
				>
					{secondary && (
						<Button onClick={secondary.onClick}>{secondary.label}</Button>
					)}
					<Button
						onClick={onAction}
						variant={secondary ? "outline" : "solid"}
						color={secondary ? "neutral" : "primary"}
					>
						{buttonLabel}
					</Button>
				</div>
			</div>
		</section>
	);
}
