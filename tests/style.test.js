import { describe, expect, test } from "bun:test";
import css from "../src/js/uicss.js";
import all from "../src/css/all.js";

const output = [...css(all())].join("\n");

describe("rounding utilities", () => {
	test("round one corner or one side with the current radius, as .nord-* squares them", () => {
		expect(output).toMatch(/\.rd-tl \{\s*border-top-left-radius: var\(--border-radius\);\s*\}/);
		expect(output).toMatch(
			/\.rd-t \{\s*border-top-left-radius: var\(--border-radius\);\s*border-top-right-radius: var\(--border-radius\);\s*\}/,
		);
		expect(output).toMatch(/\.nord-tl \{\s*border-top-left-radius: 0px;\s*\}/);
	});
});
