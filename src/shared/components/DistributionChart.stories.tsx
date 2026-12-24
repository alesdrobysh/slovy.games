import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DistributionChart } from "./DistributionChart";

const meta = {
	title: "Shared/DistributionChart",
	component: DistributionChart,
	parameters: { layout: "padded" },
	decorators: [
		(Story) => (
			<div
				className="theme-pobach"
				style={{ maxWidth: 420, background: "var(--bg)", padding: 16 }}
			>
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DistributionChart>;

export default meta;
type Story = StoryObj<typeof DistributionChart>;

export const Attempts: Story = {
	args: {
		rows: [
			{ label: "1", count: 5 },
			{ label: "2–10", count: 12 },
			{ label: "11–50", count: 8 },
			{ label: "51–100", count: 3 },
			{ label: "101+", count: 0 },
		],
	},
};
