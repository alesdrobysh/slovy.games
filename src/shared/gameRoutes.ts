export type GameKey = "pobach" | "valoshka" | "sakretna" | "mini";

export const GAME_ROUTES: Record<
	GameKey,
	{
		route: string;
		title: string;
		dotClass: string;
		statsHref: string;
	}
> = {
	mini: {
		route: "/mini?show=true",
		title: "Міні",
		dotClass: "bg-mini",
		statsHref: "/mini/stats?show=true",
	},
	pobach: {
		route: "/pobach",
		title: "Побач",
		dotClass: "bg-pobach",
		statsHref: "/pobach/stats",
	},
	valoshka: {
		route: "/valoshka",
		title: "Валошка",
		dotClass: "bg-valoshka",
		statsHref: "/valoshka/stats",
	},
	sakretna: {
		route: "/sakretna",
		title: "Сакрэтна",
		dotClass: "bg-sakretna",
		statsHref: "/sakretna/stats",
	},
};
