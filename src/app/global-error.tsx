"use client";

export default function GlobalError({
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	return (
		<html lang="be">
			<body>
				<h1>Нешта пайшло не так</h1>
				<button type="button" onClick={reset}>
					Паспрабаваць яшчэ раз
				</button>
			</body>
		</html>
	);
}
