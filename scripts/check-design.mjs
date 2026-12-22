import { globSync, readFileSync } from "node:fs";

const checks = [
	[/(?<!&)#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b/gi, "Use a color token"],
	[/<Typography\b[^>]*?\sclassName\s*=/g, "Remove Typography className"],
	[/\p{Script=Cyrillic}[^\n"'`<>!]*!/gu, "Remove the exclamation mark"],
];

let count = 0;
for (const file of globSync("src/**/*.tsx").sort()) {
	const source = readFileSync(file, "utf8");
	for (const [pattern, message] of checks) {
		for (const match of source.matchAll(pattern)) {
			const line = source.slice(0, match.index).split("\n").length;
			console.warn(`${file}:${line} - ${message}`);
			count++;
		}
	}
}
console.log(`${count} design warnings`);
