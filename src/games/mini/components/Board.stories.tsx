import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { entries } from "../lib/entries";
import { Board } from "./Board";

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
	title: "Mini/Board",
	component: Board,
	args: {
		grid,
		letters: "  гід суша  азар улiк  рак  ".replace("улiк", "улік"),
		lines,
		active: lines[0],
		cell: lines[0].cells[0],
		checking: false,
		solved: false,
		onSelect: () => {},
	},
} satisfies Meta<typeof Board>;
export default meta;
type Story = StoryObj<typeof Board>;

export const InProgress: Story = {};
export const CheckingMistakes: Story = { args: { checking: true } };
export const Solved: Story = {
	args: { letters: grid.replaceAll("#", " "), solved: true },
};
