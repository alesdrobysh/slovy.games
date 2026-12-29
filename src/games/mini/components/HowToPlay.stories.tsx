import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HowToPlay } from "./HowToPlay";

const meta = {
	title: "Mini/HowToPlay",
	component: HowToPlay,
	parameters: {
		layout: "fullscreen",
	},
	args: {
		onClose: () => {},
	},
} satisfies Meta<typeof HowToPlay>;

export default meta;
type Story = StoryObj<typeof HowToPlay>;

export const Open: Story = {};
