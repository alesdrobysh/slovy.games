import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { entries } from "../lib/entries";
import { ActiveClue, ClueList } from "./Clues";

const grid = "##гід#сушабазарулік#рак##";
const clues = {
	гід: "Вядоўца",
	суша: "Зямля, не вада",
	базар: "Рынак",
	улік: "Пчаліны дом",
	рак: "Рачны жыхар",
};
const lines = entries(grid, clues);
const meta = {
	title: "Mini/Clues",
	component: ClueList,
	args: {
		lines,
		active: lines[0],
		letters: " ".repeat(25),
		onChoose: () => {},
	},
} satisfies Meta<typeof ClueList>;
export default meta;
type Story = StoryObj<typeof ClueList>;

export const List: Story = {};
export const Active: StoryObj<typeof ActiveClue> = {
	render: () => (
		<div className="max-w-md">
			<ActiveClue active={lines[0]} cycle={() => {}} onToggle={() => {}} />
		</div>
	),
};
