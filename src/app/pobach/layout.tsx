import type { Metadata } from "next";

const title = "Побач — адгадайце беларускае слова па сэнсе";
const description =
	"Увядзіце слова ў гульні «Побач» і паглядзіце на яго нумар. Чым меншы нумар, тым бліжэй вы да адгадкі. Штодня пад нумарам 1 хаваецца новае слова.";

export const metadata: Metadata = {
	title,
	description,
	openGraph: {
		title: `${title} | Словы`,
		description,
	},
};

export default function PobachLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return <div className="theme-pobach">{children}</div>;
}
