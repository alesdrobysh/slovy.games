import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/shared/components/Nav";
import { Typography } from "@/shared/components/ui/Typography";
import { AnalyticsSettings } from "./AnalyticsSettings";

export const metadata: Metadata = {
	title: "Прыватнасць",
};

export default function PrivacyPage() {
	return (
		<>
			<Nav />
			<div className="page-narrow page-container page-section">
				<Link
					href="/"
					className="text-ink-soft hover:text-ink transition-colors mb-inset-lg inline-block no-underline"
				>
					<Typography variant="overline" as="span">
						Да гульняў
					</Typography>
				</Link>

				<div className="space-y-inset-xl">
					<Typography variant="title" as="h1">
						Прыватнасць
					</Typography>
					<Typography variant="body">
						У «Словы» можна гуляць без рэгістрацыі і без аналітыкі. Мы не
						выкарыстоўваем гульнявыя даныя для рэкламы.
					</Typography>
					<section className="space-y-flow-md">
						<Typography variant="heading" as="h2">
							Аналітыка са згоды гульца
						</Typography>
						<Typography variant="body">
							Калі вы дазволіце, мы будзем перадаваць у PostHog даныя пра
							наведаныя старонкі, час гульні, браўзер і прыладу, а таксама пра
							вашы дзеянні ў гульнях. Сярод іх — адгаданыя і знойдзеныя словы,
							спробы ў «Побач», якія ёсць у слоўніку, падказкі, колькасць спроб,
							балы, перамогі і выпадкі, калі вы здаяцеся.
						</Typography>
						<Typography variant="body">
							Выпадковы ідэнтыфікатар у браўзеры дазваляе звязаць гэтыя падзеі
							паміж наведваннямі. Так мы бачым, якія заданні занадта складаныя і
							як часта гульцы вяртаюцца. Запіс экрана выключаны.
						</Typography>
					</section>
					<AnalyticsSettings />
					<Typography variant="body">
						Браўзер запамінае ваш выбар на 180 дзён. Змяніць яго можна на гэтай
						старонцы ў любы час. Калі вы адклічаце згоду, збор спыніцца, а
						гульнявы прагрэс застанецца. Каб запытаць ранейшыя даныя, захавайце
						ідэнтыфікатар перад адкліканнем згоды.
					</Typography>
					<section className="space-y-flow-md">
						<Typography variant="heading" as="h2">
							Што патрэбна для гульні
						</Typography>
						<Typography variant="body">
							Прагрэс, статыстыка і налады захоўваюцца ў браўзеры на вашай
							прыладзе. Калі вы ачысціце даныя сайта, гэтыя запісы могуць
							знікнуць.
						</Typography>
						<Typography variant="body">
							Нават без аналітыкі «Побач» дасылае кожнае ўведзенае для праверкі
							слова на сервер, каб вызначыць яго блізкасць да адказу. Для
							падказак гульня перадае нумар задання і пазіцыі слоў. Сайт працуе
							на платформе Vercel, якая апрацоўвае сеткавыя запыты, у тым ліку
							IP-адрас, каб паказваць старонкі і забяспечваць працу сайта.
						</Typography>
					</section>
					<section className="space-y-flow-md">
						<Typography variant="heading" as="h2">
							Дзе і як доўга захоўваюцца падзеі
						</Typography>
						<Typography variant="body">
							Мы выкарыстоўваем еўрапейскі рэгіён PostHog. Стандартны тэрмін
							захоўвання падзей у нашым праекце — 12 месяцаў. Ачыстка адбываецца
							паводле раскладу, таму старыя падзеі могуць заставацца да
							наступнай ачысткі. Адкліканне згоды само па сабе не выдаляе
							ранейшыя падзеі.
						</Typography>
					</section>
					<section className="space-y-flow-md">
						<Typography variant="heading" as="h2">
							Вашы правы і кантакт
						</Typography>
						<Typography variant="body">
							Каб атрымаць копію даных, выправіць ці выдаліць іх, абмежаваць
							апрацоўку або запярэчыць супраць яе, напішыце камандзе «Слоў» на{" "}
							<a className="underline" href="mailto:support@slovy.games">
								support@slovy.games
							</a>
							. Калі маеце ідэнтыфікатар браўзера, дадайце яго да запыту. Без
							яго нам можа быць цяжка знайсці вашы падзеі.
						</Typography>
						<Typography variant="body">
							Калі вы лічыце, што вашы правы парушаныя, вы можаце звярнуцца ў
							орган па абароне персанальных даных у вашай краіне.
						</Typography>
					</section>
				</div>
			</div>
		</>
	);
}
