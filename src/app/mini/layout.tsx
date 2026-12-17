import type { Metadata } from "next";

const title = "Міні";
const description =
	"Міні-крыжаванка з беларускімі словамі.";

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
	return <div className="theme-mini">{children}</div>;
}
