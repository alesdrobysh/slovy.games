"use client";

import { GameCard } from "@/shared/components/GameCard";
import { Nav } from "@/shared/components/Nav";
import { Typography } from "@/shared/components/ui/Typography";
import { WrappedCard } from "@/shared/components/wrapped/WrappedPromotion";
import { useHubState } from "@/shared/hooks/useHubState";
import { GAMES } from "@/shared/types";

const gamesWithMini = [
	{
		id: "mini",
		name: "Mini",
		nameBel: "Міні",
		description: "Разгадайце невялікую крыжаванку па гарызанталі і вертыкалі.",
		descriptionBel: "Разгадайце міні-крыжаванку",
		path: "/mini",
		enabled: true,
	},
	...GAMES,
];

interface HubPageClientProps {
	showMini?: boolean;
	wrappedYear: number | null;
}

export function HubPageClient({ wrappedYear, showMini }: HubPageClientProps) {
	const availableGames = showMini ? gamesWithMini : GAMES;
	const hub = useHubState(availableGames);
	const games = availableGames.filter((g) => g.enabled);

	return (
		<>
			<Nav />
			<div className="page-container page-section relative">
				{/* Editorial Header */}
				<div className="mb-section-gap animate-fade-in-up">
					<div className="max-w-3xl flex flex-col">
						<Typography variant="titleHero" as="h1">
							Штодзённыя галаваломкі па-беларуску
						</Typography>
					</div>
					{wrappedYear !== null && <WrappedCard year={wrappedYear} />}
				</div>

				{/* Staggered Game Grid */}
				<section
					aria-label="Сённяшнія гульні"
					className="grid grid-cols-1 lg:grid-cols-12 gap-section-gap"
				>
					{games.map((game, i) => {
						const status = hub.statuses.get(game.id);
						return (
							<div key={game.id} className="lg:col-span-6">
								<GameCard
									game={game}
									status={status?.status ?? "not_started"}
									progressText={status?.progressText}
									delay={i * 150}
								/>
							</div>
						);
					})}
					{games.length === 0 && (
						<div className="col-span-12 py-page-py text-center border-2 border-dashed border-rule rounded-3xl">
							<Typography variant="caption" tone="muted">
								Новыя выклікі рыхтуюцца для вас...
							</Typography>
						</div>
					)}
				</section>

				{/* Editorial SEO block */}
				<section className="mt-section-gap page-narrow flex flex-col gap-section-gap">
					<div className="flex flex-col gap-flow-lg">
						<Typography variant="heading" as="h2">
							Беларускія гульні ў словы анлайн
						</Typography>
						<Typography variant="body" as="p">
							На сайце «Словы» можна гуляць бясплатна і без рэгістрацыі. Штодня
							апоўначы паводле мінскага часу ва ўсіх гульнях з’яўляюцца новыя
							заданні.
						</Typography>
					</div>
					<div className="flex flex-col gap-flow-lg">
						<Typography variant="subheading" as="h3">
							«Сакрэтна» — што за артыкул?
						</Typography>
						<Typography variant="body" as="p">
							Пачніце са слоў «горад», «год» ці «чалавек». Калі слова ёсць у
							артыкуле беларускай Вікіпедыі, яно адкрыецца ва ўсіх формах. Па
							адкрытых фрагментах паспрабуйце адгадаць назву артыкула.
						</Typography>
					</div>
					<div className="flex flex-col gap-flow-lg">
						<Typography variant="subheading" as="h3">
							«Побач» — як знайсці слова № 1?
						</Typography>
						<Typography variant="body" as="p">
							Увядзіце некалькі слоў на розныя тэмы. Чым меншы нумар, тым
							бліжэйшае слова па сэнсе да загаданага. Калі «дрэва» апынулася
							блізка, паспрабуйце «лес», «дуб» ці «галіна».
						</Typography>
					</div>
					<div className="flex flex-col gap-flow-lg">
						<Typography variant="subheading" as="h3">
							«Валошка» — колькі слоў у сямі літарах?
						</Typography>
						<Typography variant="body" as="p">
							Складайце словы з чатырох і больш літар. Літару ў цэнтры
							выкарыстоўвайце ў кожным слове, а любую літару можна паўтараць.
							Паспрабуйце знайсці слова, у якім ёсць усе сем літар.
						</Typography>
					</div>
				</section>
			</div>
		</>
	);
}
