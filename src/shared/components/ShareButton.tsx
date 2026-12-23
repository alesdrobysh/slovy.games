"use client";
import { Share2 } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import type { GameId } from "@/shared/config";
import { useShare } from "@/shared/hooks/useShare";
export function ShareButton({
	text,
	game,
}: {
	text: string;
	game: GameId | "mini";
}) {
	const { share, isSharing, shareFeedback } = useShare(text, {
		game,
		context: "finish",
	});
	return (
		<div>
			<Button
				variant="solid"
				color="primary"
				startIcon={<Share2 size={16} />}
				onClick={share}
				disabled={isSharing}
			>
				Падзяліцца
			</Button>
			{shareFeedback && (
				<p
					className={
						shareFeedback === "failed"
							? "text-destructive text-sm"
							: "text-(--accent) text-sm"
					}
					role={shareFeedback === "failed" ? "alert" : "status"}
				>
					{shareFeedback === "shared"
						? "Адпраўлена"
						: shareFeedback === "copied"
							? "Скапіявана ў буфер абмену"
							: "Не атрымалася падзяліцца. Паспрабуйце яшчэ раз."}
				</p>
			)}
		</div>
	);
}
