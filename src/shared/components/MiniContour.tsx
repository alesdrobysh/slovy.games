const rows = ["...xx", "....x", ".....", "x....", "xx..."];
const cellSize = 34;

const cells = rows.flatMap((row, y) =>
	Array.from(row, (cell, x) => ({
		x: x * cellSize,
		y: y * cellSize,
		filled: cell === "x",
	}))
);

export function MiniContour({ className }: { className?: string }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 240 240"
			className={className}
			fill="none"
			stroke="currentColor"
			strokeWidth={1.6}
			strokeLinejoin="round"
		>
			<g transform="translate(95 14) rotate(12 85 85)">
				{cells.map(({ x, y, filled }) => (
					<rect
						key={`${x}-${y}`}
						x={x}
						y={y}
						width={cellSize}
						height={cellSize}
						fill={filled ? "currentColor" : "none"}
					/>
				))}
			</g>
		</svg>
	);
}
