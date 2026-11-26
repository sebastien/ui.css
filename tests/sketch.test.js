import { describe, expect, test } from "bun:test";
import css from "../src/js/uicss.js";
import all from "../src/css/all.js";
import { OUTLINE, ROLES, TOKENS, outline } from "../src/css/sketch.js";

const output = [...css(all())].join("\n");
// The sketch layer alone: up to the next layer (the .ui-classic theme follows it).
const themeStart = output.indexOf("@layer sketch {");
const themeLayer = output.slice(themeStart, output.indexOf("\n@layer ", themeStart + 1));

// Declarations of every rule in the sketch layer whose selector is exactly `selector`.
const block = (selector) =>
	Object.fromEntries(
		[...themeLayer.matchAll(/^\t(.+) \{\n([^}]*)\}/gm)]
			.filter(([, sel]) => sel === selector)
			.flatMap(([, , body]) => [...body.matchAll(/^\s*(--[\w-]+|[a-z-]+):\s*(.*);$/gm)])
			.map(([, name, value]) => [name, value]),
	);

// Every :root token, merged across the tokens layer's :root blocks.
const rootTokens = Object.fromEntries(
	[...output.slice(0, output.indexOf("@layer variants")).matchAll(/^(--[\w-]+):\s*(.*);$/gm)].map(([, name, value]) => [
		name,
		value,
	]),
);

describe(".ui-sketch wireframe theme", () => {
	test("ships in its own layer, after the micro tier and below the utilities", () => {
		const order = [...output.matchAll(/^@layer (\w+) \{/gm)].map(([, name]) => name);
		expect(order.indexOf("sketch")).toBe(order.indexOf("micro") + 1);
		expect(order.indexOf("sketch")).toBeLessThan(order.indexOf("text"));
		expect(themeLayer).toContain(".ui-sketch {");
	});

	test("only sets tokens the library already declares", () => {
		// A typo would silently do nothing: every token must exist outside the
		// sketch layer (the tokens layer, or the colors layer's :root composites).
		const below = output.replace(themeLayer, "");
		for (const key of Object.keys(TOKENS)) {
			const prop = key.replace(/^__/, "--").replaceAll("_", "-");
			expect(rootTokens[prop] !== undefined || below.includes(`\t${prop}: `), prop).toBe(true);
		}
	});

	test("uses a handwritten face for text, headings and controls, and keeps code mono", () => {
		const declared = block(".ui-sketch");
		for (const prop of ["--font-text-family", "--font-heading-family", "--font-controls-family", "--control-font-family"]) {
			expect(declared[prop], prop).toStartWith('"Balsamiq Sans"');
		}
		expect(declared["--font-code-family"]).toBeUndefined();
		expect(declared["font-family"]).toBe("var(--font-text-family)");
	});

	test("turns every non-primary role gray in both modes and keeps the accent", () => {
		const declared = block(".ui-sketch");
		const gray = (hex) => {
			const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
			return Math.max(r, g, b) - Math.min(r, g, b) <= 0x24;
		};
		for (const role of Object.keys(ROLES)) {
			for (const key of ["light", "dark", "text-light", "text-dark"]) {
				const value = declared[`--color-${role}-${key}`];
				expect(value, `${role} ${key}`).toMatch(/^#[0-9a-f]{6}$/);
				expect(gray(value), `${role} ${key} ${value}`).toBe(true);
			}
		}
		expect(declared["--color-primary-light"]).toBeUndefined();
		expect(declared["--color-link-light"]).toBeUndefined();
	});

	test("re-resolves the mode channels for subtree and dark use", () => {
		expect(block(".ui-sketch")["--color-success"]).toBe("var(--color-success-light)");
		expect(block(".ui-sketch:is(.dark, .dark *):not(.light)")["--color-success"]).toBe("var(--color-success-dark)");
	});

	// Every rule of the sketch layer: [selector, body].
	const rules = [...themeLayer.matchAll(/^\t(.+) \{\n([^}]*)\}/gm)].map(([, sel, body]) => [sel, body]);
	const find = (test) => rules.find(([sel]) => test(sel));

	test("rotates four hand-drawn outlines by sibling position, the same on every build", () => {
		OUTLINE.SEEDS.forEach((seed, i) => {
			const declared = block(`.ui-sketch :nth-child(4n + ${i + 1}), .ui-sketch:nth-child(4n + ${i + 1})`);
			const { ring, shape } = outline(seed);
			expect(declared["--sketch-ring"]).toBe(ring);
			expect(declared["--sketch-shape"]).toBe(shape);
			// Four edges and four corners; the silhouette adds a solid centre.
			expect(ring.match(/url\("data:image\/svg\+xml,/g)).toHaveLength(8);
			expect(shape.split("), ").at(-1)).toBe("linear-gradient(#000 0 0)");
		});
		expect(outline(OUTLINE.SEEDS[0])).toEqual(outline(OUTLINE.SEEDS[0]));
		expect(outline(OUTLINE.SEEDS[0]).ring).not.toBe(outline(OUTLINE.SEEDS[1]).ring);
	});

	test("keeps every edge line inside its band and over the fill edge", () => {
		const { BAND, STROKE } = OUTLINE;
		const { ring } = outline(OUTLINE.SEEDS[0]);
		const top = decodeURIComponent(ring.split("), ")[0]);
		const points = top.match(/points='([^']*)'/)[1].split(" ").map(Number);
		const ys = points.filter((_, i) => i % 2 === 1);
		expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
		expect(Math.max(...ys)).toBeLessThanOrEqual(BAND);
		// The outer edge of the line never sits below the host's fill edge.
		const outer = ys.slice(0, OUTLINE.POINTS);
		expect(Math.max(...outer)).toBeLessThanOrEqual(STROKE);
	});

	test("draws boxes on a masked ::before that inherits the host's border color", () => {
		const [selector, body] = find((sel) => sel.endsWith("::before") && sel.includes(".card:not([popover])"));
		expect(body).toContain("border-color: inherit;");
		expect(body).toContain("mask-image: var(--sketch-ring);");
		expect(body).toContain("z-index: -1;");
		// Inputs cannot host a ::before: `input.input` is a field, not a frame.
		expect(selector).toContain(".input:not(input, select, textarea)");
		// The host paints no border of its own, and its fill ends under the line.
		const [hostSelector, host] = find((sel) => sel === selector.replaceAll("::before", ""));
		expect(hostSelector).toBeDefined();
		expect(host).toContain("border-image: linear-gradient(transparent 0 0) 1;");
		expect(host).toContain("background-clip: padding-box;");
	});

	test("masks native fields to the hand-drawn silhouette", () => {
		const [, body] = find((sel) => sel.startsWith(".ui-sketch :where(input:not("));
		expect(body).toContain("mask-image: var(--sketch-shape);");
	});

	test("outlines toolbar actions even when they are ghost buttons", () => {
		const [selector] = find((sel) => sel.endsWith("::before") && sel.includes("[role=toolbar]"));
		const toolbar = selector.slice(selector.indexOf(".ui-sketch [role=toolbar]"));
		expect(toolbar).not.toContain(".ghost");
		expect(selector.slice(0, selector.indexOf(".ui-sketch [role=toolbar]"))).toContain(".ghost");
	});
});
