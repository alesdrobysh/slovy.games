"use client";

import type { ReactNode } from "react";
import { Button } from "@/shared/components/ui/Button";
import { Modal } from "@/shared/components/ui/Modal";
import { Typography } from "@/shared/components/ui/Typography";

type GiveUpModalProps = {
	title?: string;
	children?: ReactNode;
	confirmLabel?: string;
	isOpen: boolean;
	onConfirm: () => void;
	onClose: () => void;
};

export default function GiveUpModal({
	title = "Вы ўпэўнены?",
	children,
	confirmLabel = "Здацца",
	isOpen,
	onConfirm,
	onClose,
}: GiveUpModalProps) {
	return (
		<Modal isOpen={isOpen} onClose={onClose} title={title}>
			<div className="flex flex-col gap-flow-lg">
				{children}
				<Typography variant="body" tone="muted">
					Калі вы здасцеся, серыя перамог пачнецца спачатку
				</Typography>

				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-center gap-flow-md">
					<Button variant="outline" color="neutral" onClick={onClose}>
						Працягнуць гульню
					</Button>
					<Button variant="solid" color="danger" onClick={onConfirm}>
						{confirmLabel}
					</Button>
				</div>
			</div>
		</Modal>
	);
}
