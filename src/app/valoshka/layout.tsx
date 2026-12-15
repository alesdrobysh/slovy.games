import type { Metadata } from "next";

const title = "Валошка — складайце беларускія словы з сямі літар";
const description =
	"Колькі слоў вы складзяце з сямі літар? У «Валошцы» кожнае слова мусіць мець цэнтральную літару. Выкарыстайце ўсе сем у адным слове і атрымайце 7 дадатковых балаў.";

export const metadata: Metadata = {
	title,
	description,
	openGraph: {
		title: `${title} | Словы`,
		description,
	},
};

export default function ValoshkaLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return <div className="theme-valoshka">{children}</div>;
}
