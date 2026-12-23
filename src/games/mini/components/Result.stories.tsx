import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { triggerConfetti } from "@/shared/lib/confetti";
import type { Run } from "../lib/competition";
import { Result, Timer } from "./Result";

const finishedRun: Run = {
	start: 1_000,
	finish: 181_000,
	assisted: false,
};
const meta = {
	title: "Mini/Result",
	component: Result,
	args: { day: 42, run: finishedRun },
} satisfies Meta<typeof Result>;
export default meta;
type Story = StoryObj<typeof Result>;

export const PersonalRecord: Story = {
	play: async () => {
		triggerConfetti("mini");
	},
};
export const Untimed: Story = { args: { day: 0, run: null } };
export const Assisted: Story = {
	args: { run: { ...finishedRun, assisted: true } },
};
export const RunningTimer: StoryObj<typeof Timer> = {
	render: () => <Timer run={{ ...finishedRun, finish: null }} />,
};
