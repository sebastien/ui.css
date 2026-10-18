import { describe, expect, test } from "bun:test";
import all from "../src/css/all.js";
import catalog from "../src/js/catalog.js";
import { group, nesting, rule } from "../src/js/uicss.js";

const output = catalog(all());

describe("catalog", () => {
	test("clusters generated numeric and color utilities", () => {
		expect(output.ops).toContainEqual({ template: `.p-\${range}`, vocab: "range" });
		expect(output.ops).toContainEqual({ template: `.bg-\${color}`, vocab: "color" });
		expect(output.vocabs.range).toEqual(expect.arrayContaining([0, 8]));
		expect(output.vocabs.color).toEqual(expect.arrayContaining(["primary", "secondary"]));
	});

	test("records component-only variants with normalized hosts", () => {
		expect(output.ops.find(({ template }) => template === ".compact")).toEqual({
			template: ".compact",
			on: expect.arrayContaining(["button", "pill"]),
		});
		expect(output.ops.find(({ template }) => template === ".compact").on).not.toContain("focus");
	});

	test("includes editable token metadata", () => {
		expect(output.tokens).toContainEqual(expect.objectContaining({ name: "--color-primary", path: ["color", "primary"], kind: "color" }));
		expect(output.tokens).toContainEqual(expect.objectContaining({ name: "--gap-1", path: ["gap", "1"] }));
	});

	test("retains modifiers on native elements and classifies switches before checkboxes", () => {
		const result = catalog(group(
			rule("button.compact", { color: "red" }),
			rule("input[type=checkbox][role=switch].primary", { color: "red" }),
			rule("input[type=checkbox].secondary", { color: "red" }),
		));
		expect(result.ops).toContainEqual({ template: ".compact", on: ["button"] });
		expect(result.hosts.toggle).toEqual(["input[type=checkbox][role=switch].primary"]);
		expect(result.hosts.checkbox).toEqual(["input[type=checkbox].secondary"]);
	});

	test("preserves quoted and escaped commas while composing nested selectors", () => {
		const result = catalog(nesting('[data-label="a,b)"]', {}, rule("& button.compact, & input[data-label='a,b'].small", { color: "red" })));
		expect(result.ops).toContainEqual({ template: ".compact", on: ["button"] });
		expect(result.ops).toContainEqual({ template: ".small", on: ["input"] });
		expect(result.hosts.button).toEqual(["button.compact"]);
	});

	test("does not mistake attribute values for class selectors", () => {
		const result = catalog(rule('input[placeholder=".compact"]', { color: "red" }));
		expect(result.ops).not.toContainEqual({ template: ".compact", on: ["input"] });
	});

	test("compresses semantic variants without duplicates or unsupported host/value pairs", () => {
		const result = catalog(group(
			rule(".button.primary, .button.secondary, .pill.primary", { color: "red" }),
			rule(".button.primary", { background: "blue" }),
		));
		const semantic = result.ops.filter(({ template }) => template === `.\${semantic}`);
		expect(semantic).toHaveLength(2);
		const combinations = semantic.flatMap(({ vocab, on }) => result.vocabs[vocab].flatMap((value) => on.map((host) => `${host}.${value}`)));
		expect(combinations.sort()).toEqual(["button.primary", "button.secondary", "pill.primary"]);
		expect(new Set(result.ops.map((op) => JSON.stringify(op))).size).toBe(result.ops.length);
	});
});
