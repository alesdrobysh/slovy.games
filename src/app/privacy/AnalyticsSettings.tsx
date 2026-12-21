"use client";
import { Button } from "@/shared/components/ui/Button";
import { Typography } from "@/shared/components/ui/Typography";
import { useAnalytics } from "@/shared/lib/analytics";

export function AnalyticsSettings() {
	const { choice, decide, browserId } = useAnalytics();
	if (choice === "loading") return null;
	return (
		<section className="space-y-flow-md">
			<Typography variant="heading" as="h2">
				Налады аналітыкі
			</Typography>
			<div role="status">
				<Typography variant="body">
					{choice === "allowed"
						? "Вы дазволілі аналітыку."
						: choice === "denied"
							? "Вы адмовіліся ад аналітыкі."
							: "Аналітыка выключана. Вы яшчэ не зрабілі выбар."}
				</Typography>
			</div>
			{browserId && (
				<div className="break-all">
					<Typography variant="caption">
						Ідэнтыфікатар браўзера для запыту даных — {browserId}
					</Typography>
				</div>
			)}
			<div className="flex flex-wrap gap-flow-md">
				{choice !== "denied" && (
					<Button onClick={() => decide("denied")}>
						{choice === "allowed" ? "Адклікаць згоду" : "Адмовіцца"}
					</Button>
				)}
				{choice !== "allowed" && (
					<Button onClick={() => decide("allowed")}>Дазволіць аналітыку</Button>
				)}
			</div>
		</section>
	);
}
