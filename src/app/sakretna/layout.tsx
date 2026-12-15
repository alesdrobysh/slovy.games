import type { Metadata } from "next";

const title = "Сакрэтна — адгадайце назву артыкула Вікіпедыі";
const description =
	"Штодня ў гульні «Сакрэтна» вас чакае новы артыкул беларускай Вікіпедыі. Уводзьце словы, каб адкрыць фрагменты тэксту і адгадаць усе словы ў назве.";

export const metadata: Metadata = {
	title,
	description,
	openGraph: {
		title: `${title} | Словы`,
		description,
	},
};

export default function SakretnaLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return <div className="theme-sakretna">{children}</div>;
}
