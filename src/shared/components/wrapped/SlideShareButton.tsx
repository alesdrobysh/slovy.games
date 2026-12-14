import { Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useShareImage } from "@/shared/hooks/useShareImage";

export function SlideShareButton({
	year,
	page,
}: {
	year: number;
	page: number;
}) {
	const button = useRef<HTMLButtonElement>(null);
	const [image, setImage] = useState<Blob | null>(null);
	const [failed, setFailed] = useState(false);
	const { share, isSharing, feedback } = useShareImage({
		getBlob: () => {
			if (!image) throw new Error("Slide is not ready");
			return image;
		},
		filename: `slovy-${year}-${page}.png`,
		text: `Мой ${year} у Словах`,
		url: "https://slovy.games/",
	});

	// The deck remounts this button for each slide. Finish rendering before
	// enabling the tap so mobile browsers retain native share activation.
	useEffect(() => {
		const frame =
			button.current?.parentElement?.querySelector<HTMLElement>(
				".wrapped-frame"
			);
		if (!frame) return;
		let cancelled = false;
		async function capture(node: HTMLElement) {
			const [{ toBlob }] = await Promise.all([
				import("html-to-image"),
				document.fonts?.ready,
				...(node.getAnimations?.({ subtree: true }) ?? []).map((animation) =>
					animation.finished.catch(() => {})
				),
			]);
			while (!cancelled && node.querySelector('[data-counting="true"]')) {
				await new Promise(requestAnimationFrame);
			}
			if (cancelled) return;
			const blob = await toBlob(node, {
				pixelRatio: Math.min(
					3,
					1920 / Math.max(node.clientWidth, node.clientHeight)
				),
			});
			if (cancelled) return;
			if (blob) setImage(blob);
			else setFailed(true);
		}
		capture(frame).catch(() => {
			if (!cancelled) setFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, []);
	return (
		<>
			<button
				ref={button}
				type="button"
				aria-label="Падзяліцца слайдам"
				className="wrapped-nav-button wrapped-nav-button--share"
				disabled={!image || isSharing}
				aria-busy={!image && !failed}
				onClick={share}
			>
				<span className="wrapped-nav-pill" aria-hidden="true">
					<Share2 size="1em" strokeWidth={2.5} />
				</span>
			</button>
			{(failed || feedback === "failed") && (
				<span role="status" className="wrapped-slide-share-error">
					Не атрымалася падзяліцца
				</span>
			)}
		</>
	);
}
