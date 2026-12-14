import { useEffect, useRef, useState } from "react";
import { Button } from "@/shared/components/ui/Button";
import { Modal } from "@/shared/components/ui/Modal";
import { useShareImage } from "@/shared/hooks/useShareImage";

interface Props {
	frame: HTMLElement;
	year: number;
	page: number;
	onClose: () => void;
}

export function SlideShareDialog({ frame, year, page, onClose }: Props) {
	const preview = useRef<HTMLCanvasElement>(null);
	const [image, setImage] = useState<Blob | null>(null);
	const [failed, setFailed] = useState(false);
	const { share, isSharing, feedback } = useShareImage({
		getBlob: async () => {
			if (!image) throw new Error("Slide is not ready");
			return image;
		},
		filename: `slovy-${year}-${page}.png`,
		text: `Мой ${year} у Словах`,
		url: "https://slovy.games/",
	});

	useEffect(() => {
		let cancelled = false;
		async function capture() {
			const [{ toCanvas }] = await Promise.all([
				import("html-to-image"),
				document.fonts?.ready,
				...(frame.getAnimations?.({ subtree: true }) ?? []).map((animation) =>
					animation.finished.catch(() => {})
				),
			]);
			if (cancelled) return;
			const canvas = await toCanvas(frame, {
				pixelRatio: Math.min(
					3,
					1920 / Math.max(frame.clientWidth, frame.clientHeight)
				),
			});
			const target = preview.current;
			if (cancelled || !target) return;
			target.width = canvas.width;
			target.height = canvas.height;
			target.getContext("2d")?.drawImage(canvas, 0, 0);
			canvas.toBlob((blob) => {
				if (cancelled) return;
				if (blob) setImage(blob);
				else setFailed(true);
			});
		}
		capture().catch(() => {
			if (!cancelled) setFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [frame]);

	return (
		<Modal isOpen title="Падзяліцца слайдам" onClose={onClose}>
			<div className="flex flex-col items-center gap-flow-md">
				<canvas
					ref={preview}
					hidden={!image}
					className="max-h-[50dvh] max-w-full object-contain"
					aria-label="Папярэдні прагляд слайда"
				/>
				<div role="status">
					{failed || feedback === "failed"
						? "Не атрымалася падзяліцца"
						: !image
							? "Рыхтуем слайд…"
							: feedback === "downloaded"
								? "Захавана ў файл"
								: feedback === "copied"
									? "Скапіявана"
									: null}
				</div>
				<Button
					variant="solid"
					color="primary"
					size="lg"
					onClick={share}
					disabled={!image || isSharing}
				>
					Падзяліцца
				</Button>
			</div>
		</Modal>
	);
}
