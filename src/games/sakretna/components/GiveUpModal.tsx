import { MAX_HINTS } from "@/games/sakretna/lib/constants";
import Confirmation from "@/shared/components/GiveUpModal";
import { Button } from "@/shared/components/ui/Button";
import { Typography } from "@/shared/components/ui/Typography";

interface GiveUpModalProps {
	isOpen: boolean;
	onConfirm: () => void;
	onClose: () => void;
	onUseHint: () => void;
	hintsLeft: number;
	guessCount: number;
}

export function GiveUpModal({
	isOpen,
	onConfirm,
	onClose,
	onUseHint,
	hintsLeft,
	guessCount,
}: GiveUpModalProps) {
	return (
		<Confirmation
			confirmLabel="Усё роўна здацца"
			onConfirm={onConfirm}
			isOpen={isOpen}
			onClose={onClose}
			title="Патрэбна дапамога?"
		>
			<div className="flex flex-col gap-flow-md">
				<div className="text-ink-muted">
					<Typography variant="body">
						Прагрэс захаваецца. Паспрабуйце адзін з варыянтаў або здайцеся
						адразу.
					</Typography>
				</div>
				<div className="rounded-xl bg-paper p-inset-md ring-1 ring-rule flex flex-col gap-flow-sm">
					<div>
						<p className="font-semibold text-ink">Падказка: адкрыць слова</p>
						<p className="text-sm text-ink-muted">
							{hintsLeft > 0
								? `Засталося ${hintsLeft} з ${MAX_HINTS} падказак. Абярыце любы схаваны прастакутнік, акрамя слоў назвы.`
								: "Усе падказкі выкарыстаны."}
						</p>
					</div>
					<Button
						variant="outline"
						color="primary"
						onClick={onUseHint}
						disabled={hintsLeft === 0}
					>
						Выбраць слова
					</Button>
				</div>
				<div className="rounded-xl bg-paper p-inset-md ring-1 ring-rule">
					<p className="font-semibold text-ink">Парада без штрафу</p>
					<p className="text-sm text-ink-muted">
						{guessCount === 0
							? "Пачніце з частых слоў у загалоўках: месца, асоба, горад, твор."
							: "Націсніце знойдзенае слова ў гісторыі, каб вярнуцца да яго кантэксту."}
					</p>
				</div>
			</div>
		</Confirmation>
	);
}
