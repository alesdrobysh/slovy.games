"use client";

import { ChevronDown } from "lucide-react";
import { useGame } from "@/games/valoshka/hooks/useGame";
import type { Puzzle } from "@/games/valoshka/types";
import { PlayArea } from "@/shared/components/PlayArea";
import { Button } from "@/shared/components/ui/Button";
import { Typography } from "@/shared/components/ui/Typography";
import { ActionButtons } from "./ActionButtons";
import { CompanionGrid } from "./CompanionGrid";
import { Cornflower } from "./Cornflower";
import { FoundWordsList } from "./FoundWordsList";
import { HintDisplay } from "./HintDisplay";
import { HowToPlay, useHowToPlay } from "./HowToPlay";
import { InputDisplay } from "./InputDisplay";
import { ProgressBar } from "./ProgressBar";
import { VasiliokCard } from "./VasiliokCard";

interface GamePageProps {
	puzzle: Puzzle;
}

export function GamePage({ puzzle }: GamePageProps) {
	const { state, actions } = useGame(puzzle);
	const { isOpen: showHowToPlay, close: closeHowToPlay } = useHowToPlay();

	return (
		<div className="valoshka-game mx-auto max-w-5xl px-inset-sm sm:px-inset-xl select-none font-sans">
			{state.vasiliokReached && (
				<div className="order-first">
					<VasiliokCard
						streak={state.streak}
						date={puzzle.date}
						score={state.score}
						maxScore={puzzle.max_score}
					/>
				</div>
			)}
			{/* Mobile: collapsible words toggle */}
			<div className="lg:hidden border-b border-rule py-flow-xs">
				<Button
					variant="ghost"
					color="neutral"
					onClick={actions.toggleWordsOpen}
					className="w-full flex items-center justify-start gap-flow-md"
				>
					<span className="shrink-0 whitespace-nowrap">
						Словы ({state.foundWords.length}/{puzzle.answers.length})
					</span>
					{!state.wordsOpen && state.foundWords.length > 0 && (
						<span className="flex-1 min-w-0 truncate text-left">
							<Typography variant="label">
								{state.foundWords.slice().reverse().join("  ")}
							</Typography>
						</span>
					)}
					<ChevronDown
						className={`ml-auto shrink-0 transition-transform ${state.wordsOpen ? "rotate-180" : ""}`}
						size={14}
					/>
				</Button>
			</div>

			{/* Mobile: collapsible words panel */}
			{state.wordsOpen && (
				<div className="lg:hidden py-flow-sm px-flow-sm max-h-[30dvh] overflow-y-auto">
					<FoundWordsList words={state.foundWords} pangrams={puzzle.pangrams} />
				</div>
			)}

			{/* Main area */}
			<div className="valoshka-main flex flex-col items-center py-flow-sm lg:flex-row lg:items-start lg:gap-14">
				{/* Left: game controls */}
				<div className="w-full max-w-sm lg:shrink-0">
					<PlayArea active className="items-center gap-flow-xs sm:gap-flow-sm">
						<div className="w-full">
							<ProgressBar
								score={state.score}
								maxScore={puzzle.max_score}
								date={puzzle.date}
								foundCount={state.foundWords.length}
								totalWords={puzzle.answers.length}
							/>
						</div>

						<InputDisplay
							value={state.currentInput}
							center={puzzle.center}
							errorType={state.errorType}
							errorKey={state.errorKey}
							lastFoundWord={state.lastFoundWord}
							lastFoundIsPangram={state.lastFoundIsPangram}
							successKey={state.successKey}
						/>

						<div className="valoshka-hint w-full max-w-sm h-[38px]">
							{state.hint.isActive && <HintDisplay hint={state.hint} />}
						</div>

						<div className="play-board touch-none">
							<Cornflower
								center={puzzle.center}
								outer={state.outerLetters}
								onLetter={actions.handleLetter}
								shuffleCount={state.shuffleCount}
							/>
						</div>

						<ActionButtons
							onDelete={actions.handleDelete}
							onShuffle={actions.handleShuffle}
							onSubmit={actions.handleSubmit}
							onHint={actions.handleStartHint}
							onOpenGrid={actions.toggleCompanionGrid}
							hintCredits={state.hintCredits}
						/>
					</PlayArea>
				</div>

				{/* Right: found words — desktop only */}
				<div className="hidden lg:block flex-1 min-h-0 pt-10">
					<FoundWordsList words={state.foundWords} pangrams={puzzle.pangrams} />
				</div>
			</div>

			{showHowToPlay && (
				<HowToPlay isOpen={showHowToPlay} onClose={closeHowToPlay} />
			)}

			<CompanionGrid
				isOpen={state.companionGridOpen}
				onClose={actions.toggleCompanionGrid}
				answers={puzzle.answers}
				foundWords={state.foundWords}
				pangrams={puzzle.pangrams}
			/>
		</div>
	);
}
