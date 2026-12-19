import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { Run } from "../lib/competition";
import { Completion, PuzzleControls } from "./PuzzleControls";

const run: Run = { start: 1_000, finish: null, assisted: false };
const meta = {
	title: "Mini/PuzzleControls",
	component: PuzzleControls,
	args: {
		run,
		timed: true,
		checking: false,
		onCheck: () => {},
		onReveal: () => {},
		input: () => {},
	},
} satisfies Meta<typeof PuzzleControls>;
export default meta;
type Story = StoryObj<typeof PuzzleControls>;

export const Default: Story = {};
export const Checking: Story = { args: { checking: true } };
export const Untimed: Story = { args: { timed: false, run: null } };
export const Completed: StoryObj<typeof Completion> = {
	render: () => <Completion />,
};
