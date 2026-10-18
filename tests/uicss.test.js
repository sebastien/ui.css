import { describe, expect, test } from "bun:test";
import css, {
	blended, block, docs, group, guard, media, named, nesting, rule, splitselectors, supports, tokens, vars,
} from "../src/js/uicss.js";
import all from "../src/css/all.js";

describe("rule", () => {
	test("merges all body arguments into one rule", () => {
		const output = [...css(rule(".probe", { color: "red" }, { background_color: "blue" }))].join("\n");

		expect(output).toContain("color: red;");
		expect(output).toContain("background-color: blue;");
	});

	test("renders a compact stylesheet without formatting comments", () => {
		const output = [...css.compact(rule(".probe", { color: "red" }), tokens({ probe: "1" }))].join("");

		expect(output).toContain(".probe{color:red;}");
		expect(output).not.toContain("/* @tokens */");
	});
});

describe("Group", () => {
	test("can be spread for css.mount composition", () => {
		expect(() => css.mount(...all(), tokens({}))).not.toThrow();
	});
});

describe("guard", () => {
	test("scopes rules without native nesting", () => {
		const output = [...css(all(undefined, { guard: ".uicss" }))].join("\n");

		expect(output).toContain(".uicss .bg {");
		expect(output).toContain(".uicss .bg-paper {");
		expect(output).toContain(".uicss .sh-2 {");
		expect(output).toContain(".uicss {\n--font-mono:");
		expect(output).not.toContain("& .bg {");
	});

	test("constrains every alternative when a functional selector contains :root", () => {
		const output = [...css.compact(guard(rule(":where(:root.dark,.dark)", { color: "red" }), ".ui"))].join("");
		expect(output).toBe(":where(.ui.dark,.dark):where(.ui, .ui *){color:red;}");
	});

	test("scopes comma-separated parents independently", () => {
		const output = [...css.compact(guard(rule(".probe", { color: "red" }), ".ui, .preview"))].join("");
		expect(output).toBe(".ui .probe,.preview .probe{color:red;}");
	});

	test("keeps the scope constraint before functional-root pseudo-elements", () => {
		const output = [...css.compact(guard(rule(":where(:root,.foo)::before", { content: '""' }), ".ui"))].join("");
		expect(output).toBe(':where(.ui,.foo):where(.ui, .ui *)::before{content:"";}');
	});

	test("does not reroot attribute values or escaped root text", () => {
		const selectors = ['[data-value=":root"]', '[data-value=":root::before"]', ".\\:root", ":rooted"];
		for (const selector of selectors) {
			const output = [...css.compact(guard(rule(selector, { color: "red" }), ".ui"))].join("");
			expect(output).toBe(`.ui ${selector}{color:red;}`);
		}
	});

	test("constrains root sibling selectors to the host", () => {
		for (const combinator of ["+", "~"]) {
			const output = [...css.compact(guard(rule(`:root ${combinator} .outside`, { color: "red" }), ".ui"))].join("");
			expect(output).toBe(`.ui ${combinator} .outside:where(.ui, .ui *){color:red;}`);
		}
	});

	test("keeps constraints before legacy pseudo-elements", () => {
		for (const pseudo of ["before", "after", "first-line", "first-letter"]) {
			const output = [...css.compact(guard(rule(`:where(:root,.foo):${pseudo}`, { color: "red" }), ".ui"))].join("");
			expect(output).toBe(`:where(.ui,.foo):where(.ui, .ui *):${pseudo}{color:red;}`);
		}
	});
});

describe("selector lists", () => {
	test("composes only syntactic ampersands, preserving attribute values and escapes", () => {
		const output = [...css.compact(block({ ".parent": {
			"[data-x=\"&\"]": { color: "red" },
			".\\&": { color: "blue" },
			"&[data-x=\"&\"] .\\& &": { color: "green" },
		} }))].join("");
		expect(output).toBe('.parent [data-x="&"]{color:red;}.parent .\\&{color:blue;}.parent[data-x="&"] .\\& .parent{color:green;}');
	});

	test("preserves quoted, escaped and nested commas", () => {
		const selectors = ['[data-label="a,b)"]', "[data-label='a,\\'b']", ".a\\,b", ":is(.a,:not(.b,.c))"];
		expect(splitselectors(selectors.join(", "))).toEqual(selectors);
		const output = [...css.compact(block({ [selectors.join(", ")]: { color: "red" } }))].join("");
		expect(output).toBe(`${selectors.join(",")}{color:red;}`);
	});
});

describe("tokens and colors", () => {
	test("stringifies tokens as valid var() references with fallbacks", () => {
		const [token] = tokens({ x: "red" }).contents;
		expect(String(token)).toBe("var(--x, red)");
		expect([...css.compact(rule(".probe", { color: token }))].join("")).toBe(".probe{color:var(--x, red);}");
	});

	test("uses valid color-mix opacity, including fully transparent blends", () => {
		for (const opacity of [0, 0.25, 1]) {
			const value = blended("--probe", "red", "blue", 0.5, opacity);
			expect(value["--probe-base"]).toBe("color-mix(in oklab, red, blue 50%)");
			expect(value["--probe"]).toBe(`color-mix(in oklab,color-mix(in oklab, red, blue 50%), transparent ${(1 - opacity) * 100}%)`);
		}
		expect(blended("--probe", "red", "blue")).toEqual({ "--probe": "color-mix(in oklab, red, blue 50%)" });
	});

	test("allows assignment through the scope proxy in strict modules", () => {
		expect(() => { vars.reviewProbe = "red"; }).not.toThrow();
		expect(vars.reviewProbe).toBe("red");
		delete vars.reviewProbe;
	});
});

describe("traversal", () => {
	test("ignores nullish values in rendering and properties at every nesting level", () => {
		const probe = rule(".probe", null, undefined, { color: "red", missing: null, absent: undefined, display: [null, "block", undefined] });
		const values = [null, { nested: [undefined, group([null, [probe]])] }];
		expect([...css.compact(values)].join("")).toBe(".probe{color:red;display:block;}");
		expect([...css.compact(block({ ".probe": { color: "red", missing: null, absent: undefined } }))].join("")).toBe(".probe{color:red;}");
		expect([...css.compact(media("screen", [null, [probe]]))].join("")).toContain(".probe{color:red;display:block;}");
		expect([...css.compact(nesting(".parent", null, [null, [probe]]))].join("")).toContain(".probe{color:red;display:block;}");
	});

	test("documents arrays and preserves named ancestors through unnamed groups", () => {
		const value = named({ outer: group(null, [[group(rule(".probe", { color: "red" }))]], media("screen", [null, [rule(".media", { color: "blue" })]])) });
		const entries = [...docs([null, { nested: [undefined, value] }])];
		expect(entries.filter(({ type }) => type === "Rule").map(({ name, path }) => ({ name, path }))).toEqual([
			{ name: ".probe", path: ["outer"] },
			{ name: ".media", path: ["outer"] },
		]);
	});

	test("mounts all renderer-supported values and returns mounted style elements", () => {
		const previous = globalThis.document;
		const mounted = [];
		globalThis.document = {
			createElement: () => ({ setAttribute(name, value) { this[name] = value; } }),
			head: { appendChild: (style) => mounted.push(style) },
		};
		try {
			const values = [null, { nested: [[media("screen", rule(".media", { color: "red" })), supports("(display: grid)", rule(".supports", { display: "grid" })), nesting(".nested", { color: "blue" })]] }];
			expect(css.mount(values)).toEqual(mounted);
			expect(mounted).toHaveLength(3);
			expect(mounted.map(({ textContent }) => textContent).join("\n")).toBe([...css.compact(values)].join("\n"));
		} finally {
			if (previous === undefined) delete globalThis.document;
			else globalThis.document = previous;
		}
	});
});
