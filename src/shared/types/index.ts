export type GameCardStatus = "not_started" | "in_progress" | "won" | "given_up";

/** Per-game status a game module reports to the hub. */
export interface GameHubStatus {
	gameId: string;
	status: GameCardStatus;
	/** Human-readable progress line, e.g. "12 слоў знойдзена" — empty if no progress */
	progressText: string;
	currentStreak: number;
	longestStreak: number;
	totalPlayed: number;
}

export interface GameInfo {
	id: string;
	name: string;
	nameBel: string;
	description: string;
	descriptionBel: string;
	path: string;
	icon: string;
	enabled: boolean;
}

export interface PlayerStats {
	totalGamesPlayed: number;
	currentStreak: number;
	longestStreak: number;
}

export interface HubGameStatus {
	hasPlayedToday: boolean;
	quickStats: PlayerStats;
}

export const GAMES: GameInfo[] = [
	{
		id: "sakretna",
		name: "Sakretna",
		nameBel: "Сакрэтна",
		description:
			"Адкрывайце словы ў тэксце і адгадайце назву артыкула беларускай Вікіпедыі.",
		descriptionBel: "Адгадайце назву артыкула Вікіпедыі",
		path: "/sakretna",
		icon: "📕",
		enabled: true,
	},
	{
		id: "pobach",
		name: "Pobač",
		nameBel: "Побач",
		description:
			"Адгадайце слова па сэнсе. Чым меншы нумар вашага слова, тым бліжэй вы да адказу.",
		descriptionBel: "Адгадайце слова па сэнсе",
		path: "/pobach",
		icon: "🔍",
		enabled: true,
	},
	{
		id: "valoshka",
		name: "Valoška",
		nameBel: "Валошка",
		description:
			"Складайце словы з сямі літар. У кожным слове павінна быць цэнтральная літара.",
		descriptionBel: "Складайце словы з сямі літар",
		path: "/valoshka",
		icon: "🌸",
		enabled: true,
	},
];
