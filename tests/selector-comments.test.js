import { describe, expect, test } from "bun:test";
import catalog from "../src/js/catalog.js";
import css, { block, guard, rule, splitselectors } from "../src/js/uicss.js";

describe("selector comments", () => {
	test("splits only real commas and preserves comments and quoted comment markers", () => {
		const selector = '.a /* comma, comment ) */ , [data-value="/*,*/"], .b';
		expect(splitselectors(selector)).toEqual(['.a /* comma, comment ) */', '[data-value="/*,*/"]', ".b"]);
		expect(splitselectors(".a /* unfinished, .b")).toEqual([".a /* unfinished, .b"]);
	});

	test("does not compose or reroot syntax inside comments", () => {
		const selector = ".item/* &, :root, ::before */";
		expect([...css.compact(guard(rule(selector, { color: "red" }), ".ui"))].join(""))
			.toBe(`.ui ${selector}{color:red;}`);
		expect([...css.compact(block({ ".parent": { [selector]: { color: "red" } } }))].join(""))
			.toBe(`.parent ${selector}{color:red;}`);
	});

	test("catalog ignores commented classes and combinators", () => {
		const result = catalog(rule("button/* .fake, > */.compact, input.small", { color: "red" }));
		expect(result.ops).toContainEqual({ template: ".compact", on: ["button"] });
		expect(result.ops).toContainEqual({ template: ".small", on: ["input"] });
		expect(result.ops.some(({ template }) => template === ".fake")).toBe(false);
	});
});
