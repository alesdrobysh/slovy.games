"use client";

import { Grid3x3, Shuffle } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { HintButton } from "./HintButton";

interface ActionButtonsProps {
	onDelete: () => void;
	onShuffle: () => void;
	onSubmit: () => void;
	onHint: () => void;
	onOpenGrid: () => void;
	hintCredits: number;
}

export function ActionButtons({
	onDelete,
	onShuffle,
	onSubmit,
	onHint,
	onOpenGrid,
	hintCredits,
}: ActionButtonsProps) {
	return (
		<div className="valoshka-actions flex w-full items-center justify-center gap-flow-md *:shrink-0 max-[340px]:gap-flow-xs landscape:max-[600px]:gap-flow-xs bg-paper">
			<Button
				variant="outline"
				color="neutral"
				size="lg"
				onClick={onDelete}
				className="ph-no-rageclick ph-no-autocapture"
			>
				Сцерці
			</Button>

			<Button
				variant="ghost"
				color="neutral"
				aria-label="Змяшаць"
				onClick={onShuffle}
				size="lg"
				startIcon={<Shuffle size={20} />}
			/>

			<HintButton hintCredits={hintCredits} onClick={onHint} />

			<Button
				variant="ghost"
				color="neutral"
				aria-label="Сетка слоў"
				onClick={onOpenGrid}
				size="lg"
				startIcon={<Grid3x3 size={20} />}
			/>

			<Button
				variant="solid"
				color="primary"
				size="lg"
				onClick={onSubmit}
				className="ph-no-autocapture"
			>
				Увесці
			</Button>
		</div>
	);
}
