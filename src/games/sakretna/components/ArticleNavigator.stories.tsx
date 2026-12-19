import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArticleNavigator } from "./ArticleNavigator";

const meta = {
	title: "Sakretna/ArticleNavigator",
	component: ArticleNavigator,
} satisfies Meta<typeof ArticleNavigator>;
export default meta;
type Story = StoryObj<typeof ArticleNavigator>;

export const NoHighlights: Story = {};
export const WithMatches: Story = {
	args: { highlighted: ["горад"] },
	render: (args) => (
		<div className="theme-sakretna bg-paper min-h-screen p-inset-md">
			<div id="sakretna-article-top" />
			<p>
				{["Мінск — сталіца Беларусі. Горад стаіць на рацэ Свіслач."].map(
					(line) => (
						<span key={line}>
							<span data-sakretna-lemma="горад">Горад</span> стаіць на рацэ
							Свіслач.
						</span>
					)
				)}
			</p>
			<ArticleNavigator {...args} />
		</div>
	),
};
