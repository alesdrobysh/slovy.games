import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GiveUpModal } from "./GiveUpModal";

const meta = {
	title: "Sakretna/GiveUpModal",
	component: GiveUpModal,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="theme-sakretna bg-paper min-h-screen">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof GiveUpModal>;
export default meta;
type Story = StoryObj<typeof GiveUpModal>;

const actions = {
	onUseHint: () => {},
	onConfirm: () => {},
	onClose: () => {},
};

export const WithHints: Story = {
	args: { isOpen: true, hintsLeft: 2, guessCount: 4, ...actions },
};
export const NoHints: Story = {
	args: { isOpen: true, hintsLeft: 0, guessCount: 4, ...actions },
};
