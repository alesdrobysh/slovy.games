import { Modal } from "@/shared/components/ui/Modal";
import { Typography } from "@/shared/components/ui/Typography";

export function HowToPlay({ onClose }: { onClose: () => void }) {
	return (
		<Modal isOpen onClose={onClose} title="Як гуляць?">
			<div className="flex flex-col gap-flow-md text-ink">
				<Typography variant="body">
					Разгадайце крыжаванку. Націсніце на пытанне або клетку і ўвядзіце
					адказ. На скрыжаванні двух слоў літара агульная.
				</Typography>
				<Typography variant="body">
					Каб змяніць кірунак з гарызантальнага на вертыкальны ці наадварот,
					націсніце на выбраную клетку яшчэ раз.
				</Typography>
				<Typography variant="body">
					<strong>«Праверыць»</strong> пакажа памылкі, а{" "}
					<strong>«Адкрыць літару»</strong> запоўніць выбраную клетку. У абодвух
					выпадках вынік будзе залічаны як гульня з падказкамі.
				</Typography>
			</div>
		</Modal>
	);
}
