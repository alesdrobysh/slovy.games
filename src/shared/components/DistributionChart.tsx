export interface DistributionRow {
	label: string;
	count: number;
}

// Each upper bound is inclusive. Use Infinity for the final open-ended range.
export function groupDistribution(
	entries: Iterable<[number, number]>,
	ranges: readonly [label: string, max: number][]
): DistributionRow[] {
	const rows = ranges.map(([label]) => ({ label, count: 0 }));
	for (const [value, count] of entries) {
		const index = ranges.findIndex(([, max]) => value <= max);
		if (index >= 0) rows[index].count += count;
	}
	return rows;
}

export function DistributionChart({ rows }: { rows: DistributionRow[] }) {
	const max = Math.max(1, ...rows.map((row) => row.count));
	return (
		<dl className="grid grid-cols-[max-content_1fr] items-center gap-x-flow-md gap-y-flow-md tabular-nums text-sm">
			{rows.map(({ label, count }) => (
				<div key={label} className="contents">
					<dt className="text-right text-ink-muted">{label}</dt>
					<dd className="flex items-center gap-flow-md">
						<div
							aria-hidden="true"
							className="flex-1 h-4 rounded-full bg-rule overflow-hidden"
						>
							<div
								className="h-full rounded-full bg-(--accent)"
								style={{ width: `${(count / max) * 100}%` }}
							/>
						</div>
						<span className="min-w-[3ch] text-right font-display font-bold text-ink">
							{count}
						</span>
					</dd>
				</div>
			))}
		</dl>
	);
}
