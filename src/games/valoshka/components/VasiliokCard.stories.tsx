import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor } from "storybook/test";
import { getMskDateString } from "@/shared/lib/timezone";
import { VasiliokCard } from "./VasiliokCard";

const meta = {
	title: "Valoshka/VasiliokCard",
	component: VasiliokCard,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
	},
	argTypes: {
		date: { control: "text" },
		score: { control: { type: "number" } },
		maxScore: { control: { type: "number" } },
	},
	args: {
		date: getMskDateString(),
		score: 400,
		maxScore: 400,
		streak: 4,
	},
} satisfies Meta<typeof VasiliokCard>;

export default meta;
type Story = StoryObj<typeof VasiliokCard>;

const wrap = (children: React.ReactNode) => (
	<div
		className="theme-valoshka"
		style={{ background: "var(--bg)", maxWidth: 480 }}
	>
		{children}
	</div>
);

export const Playground: Story = {
	render: (args) => wrap(<VasiliokCard {...args} />),
};

export const NewDayAvailable: Story = {
	globals: { theme: "dark", viewport: { value: "mobile360" } },
	play: async ({ canvas }) => {
		const next = canvas.getByRole("button", {
			name: "Даступна новая галаваломка",
		});
		await waitFor(() => expect(next).toBeVisible());
		const card = canvas.getByTestId("finish-card");
		await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
	},
	args: { date: "2000-01-01" },
	render: (args) => wrap(<VasiliokCard {...args} />),
};
