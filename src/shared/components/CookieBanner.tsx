"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useBannerSlot } from "@/shared/components/BannerContext";
import { BottomBanner } from "@/shared/components/BottomBanner";
import { useAnalytics } from "@/shared/lib/analytics";

export default function CookieBanner() {
	const { choice, decide } = useAnalytics();
	const { isVisible, show, dismiss } = useBannerSlot("cookie", 1);
	const pathname = usePathname();

	const themeClass = pathname?.startsWith("/pobach")
		? "theme-pobach"
		: pathname?.startsWith("/valoshka")
			? "theme-valoshka"
			: pathname?.startsWith("/sakretna")
				? "theme-sakretna"
				: "";

	useEffect(() => {
		if (choice === "pending" && pathname !== "/privacy") show();
		else dismiss();
	}, [choice, pathname, show, dismiss]);

	return (
		<BottomBanner
			ariaLabel="Згода на аналітыку"
			message={
				<>
					Дапаможаце палепшыць гульні? З вашай згоды PostHog будзе звязваць вашы
					наведванні па ідэнтыфікатары браўзера і збіраць даныя пра словы,
					падказкі і вынікі. Гуляць можна і без аналітыкі.{" "}
					<Link href="/privacy" className="underline">
						Падрабязней пра прыватнасць
					</Link>
				</>
			}
			secondary={{ label: "Адмовіцца", onClick: () => decide("denied") }}
			buttonLabel="Дазволіць аналітыку"
			onAction={() => decide("allowed")}
			isVisible={isVisible}
			themeClass={themeClass}
		/>
	);
}
