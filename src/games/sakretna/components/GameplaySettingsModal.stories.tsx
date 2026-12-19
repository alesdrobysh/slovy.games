import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { DEFAULT_GAMEPLAY_SETTINGS } from "../lib/gameplaySettings";
import { GameplaySettingsModal } from "./GameplaySettingsModal";

const meta = {
	title: "Sakretna/GameplaySettingsModal",
	component: GameplaySettingsModal,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="theme-sakretna bg-paper min-h-screen">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof GameplaySettingsModal>;
export default meta;
type Story = StoryObj<typeof GameplaySettingsModal>;

function SettingsFixture() {
	const [settings, setSettings] = useState(DEFAULT_GAMEPLAY_SETTINGS);
	return (
		<GameplaySettingsModal
			isOpen
			settings={settings}
			onChange={setSettings}
			onClose={() => {}}
		/>
	);
}

export const Open: Story = {
	args: {
		isOpen: true,
		settings: DEFAULT_GAMEPLAY_SETTINGS,
		onChange: () => {},
		onClose: () => {},
	},
	render: () => <SettingsFixture />,
};
