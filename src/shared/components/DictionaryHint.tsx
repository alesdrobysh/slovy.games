import { BookOpen } from "lucide-react";
import { Typography } from "@/shared/components/ui/Typography";

export function DictionaryHint() {
	return (
		<span className="flex items-center gap-flow-xs text-ink-muted">
			<BookOpen size={12} aria-hidden="true" />
			<Typography variant="label" as="span">
				<span className="hidden sm:inline">Слоўнік па кліку на слова</span>
				<span className="sm:hidden">Націсніце на слова</span>
			</Typography>
		</span>
	);
}
