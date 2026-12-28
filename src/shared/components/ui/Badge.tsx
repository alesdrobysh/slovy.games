import type { ReactNode } from "react";

export interface BadgeProps {
	children: ReactNode;
	variant?: "accent" | "success" | "neutral" | "pobach" | "new";
}

export function Badge({ children, variant = "accent" }: BadgeProps) {
	const variantStyles = {
		new: "bg-new text-new-ink",
		accent: "bg-valoshka/5 text-valoshka border border-valoshka/20",
		success: "bg-success/5 text-success border border-success/20",
		neutral: "bg-ink/5 text-ink-muted border border-rule",
		pobach: "bg-pobach-soft text-pobach border border-pobach/20",
	};

	const shape =
		variant === "new"
			? "inline-flex items-center gap-flow-xs rounded-full text-xs leading-4"
			: "rounded-lg text-[10px] uppercase tracking-[0.2em]";

	return (
		<span
			className={`px-inset-xs py-0.5 font-bold ${shape} ${variantStyles[variant]}`}
		>
			{children}
		</span>
	);
}
