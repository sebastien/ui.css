import { describe, expect, test } from "bun:test";
import css from "../src/js/uicss.js";
import all from "../src/css/all.js";
import { VARIANTS } from "../src/css/variants.js";

const output = [...css(all())].join("\n");

// Declarations of the first rule whose selector line is exactly `selector {`.
const block = (selector) => {
	const start = output.indexOf(`\t${selector} {\n`);
	expect(start, selector).toBeGreaterThan(-1);
	const body = output.slice(output.indexOf("{", start) + 1, output.indexOf("}", start));
	return Object.fromEntries(
		body
			.split("\n")
			.map((line) => line.trim().match(/^(--[\w-]+):\s*(.*);$/))
			.filter(Boolean)
			.map(([, name, value]) => [name, value]),
	);
};

// Every :root token, merged across the tokens layer's :root blocks.
const rootTokens = () => {
	const tokensLayer = output.slice(0, output.indexOf("@layer variants"));
	return Object.fromEntries(
		[...tokensLayer.matchAll(/^(--[\w-]+):\s*(.*);$/gm)].map(([, name, value]) => [name, value]),
	);
};

describe("ui-* variants", () => {
	const root = rootTokens();

	test("ship in their own layer right above tokens", () => {
		const order = [...output.matchAll(/^@layer (\w+) \{/gm)].map(([, name]) => name);
		expect(order.slice(0, 3)).toEqual(["tokens", "variants", "reset"]);
	});

	for (const name of Object.keys(VARIANTS)) {
		test(`.ui-${name} only sets known tokens, never per-mode colors`, () => {
			const declared = block(`.ui-${name}`);
			for (const prop of Object.keys(declared)) {
				// A typo would silently do nothing: every dial must exist at :root.
				expect(root[prop], `${name} ${prop}`).toBeDefined();
				expect(prop.startsWith("--color-"), `${name} ${prop}`).toBe(false);
			}
		});

		test(`.ui-${name} re-declares derived tokens exactly as :root does`, () => {
			const declared = block(`.ui-${name}`);
			for (const prop of ["--scaling-pad", "--radius-small", "--pad-4", "--gap-6", "--control-border-radius", "--card-border-radius", "--micro-radius"]) {
				expect(declared[prop], `${name} ${prop}`).toBe(root[prop]);
			}
		});
	}
});
