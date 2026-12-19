import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HintPickPanel } from "./HintPickPanel";

const meta = {
	title: "Sakretna/HintPickPanel",
	component: HintPickPanel,
	args: {
		hintsAfter: 2,
		pending: null,
		onConfirm: () => {},
		onCancel: () => {},
	},
	decorators: [
		(Story) => (
			<div className="theme-sakretna bg-paper max-w-xl p-inset-md">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof HintPickPanel>;
export default meta;
type Story = StoryObj<typeof HintPickPanel>;

export const ChoosingWord: Story = {};
export const ConfirmingWord: Story = {
	args: { pending: { lemma: "горад", length: 5, count: 2 } },
};
