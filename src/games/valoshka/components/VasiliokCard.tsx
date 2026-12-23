"use client";

import { getRank, getRankIndex } from "@/games/valoshka/lib/scoring";
import { generateShareText } from "@/games/valoshka/lib/share-text";
import { FinishCard as ResultCard } from "@/shared/components/FinishCard";
import { ShareButton } from "@/shared/components/ShareButton";
import { Typography } from "@/shared/components/ui/Typography";
import { getMskDateString } from "@/shared/lib/timezone";

interface VasiliokCardProps {
	date: string;
	score: number;
	maxScore: number;
	streak: number;
}

export function VasiliokCard({
	date,
	score,
	maxScore,
	streak,
}: VasiliokCardProps) {
	const isNewDayAvailable = getMskDateString() !== date;
	const rank = getRank(score, maxScore);
	const rankIdx = getRankIndex(score, maxScore);

	return (
		<ResultCard
			game="valoshka"
			won
			title="Васілёк"
			streak={streak}
			share={
				<ShareButton
					game="valoshka"
					text={generateShareText({
						date,
						rankName: rank.name,
						rankIdx,
						score,
					})}
				/>
			}
			countdown={{
				isNewDayAvailable,
				newGameLabel: "Даступна новая галаваломка",
			}}
		>
			<Typography variant="subheading">
				{score} / {maxScore}
			</Typography>
			<Typography variant="body">
				Вы дасягнулі найвышэйшага рангу. Цудоўная гульня. Да новых сустрэч з
				родным словам.
			</Typography>
			<Typography variant="caption">
				«Я ж кажу вам: добра быць коласам; але шчаслівы той, каму дадзена быць
				васільком. Бо нашто каласы, калі няма васількоў?»
				<br />— Максім Багдановіч, «Апокрыф»
			</Typography>
		</ResultCard>
	);
}
