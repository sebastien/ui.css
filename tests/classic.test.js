import { describe, expect, test } from "bun:test";
import css from "../src/js/uicss.js";
import all from "../src/css/all.js";
import { FONTS, ROLES, TOKENS } from "../src/css/classic.js";
import { VARIANTS } from "../src/css/variants.js";

const output = [...css(all())].join("\n");
// The classic layer alone: up to the next layer.
const start = output.indexOf("@layer classic {");
const themeLayer = output.slice(start, output.indexOf("\n@layer ", start + 1));
const DARK = ".ui-classic:is(.dark, .dark *):not(.light)";

// Every rule of the classic layer, at any nesting depth: [selector, body].
const rules = [...themeLayer.matchAll(/^\t+(\.ui-classic.*) \{\n([^{}]*)\}/gm)].map(([, sel, body]) => [sel, body]);
const find = (match) => rules.find(([sel]) => match(sel));

// Declarations of every rule whose selector is exactly `selector`.
const block = (selector) =>
	Object.fromEntries(
		rules
			.filter(([sel]) => sel === selector)
			.flatMap(([, body]) => [...body.matchAll(/^\s*(--[\w-]+|-?[a-z-]+):\s*(.*);$/gm)])
			.map(([, name, value]) => [name, value]),
	);

const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

describe(".ui-classic 1-bit theme", () => {
	test("ships in its own layer, right after the sketch theme and below the utilities", () => {
		const order = [...output.matchAll(/^@layer (\w+) \{/gm)].map(([, name]) => name);
		expect(order.indexOf("classic")).toBe(order.indexOf("sketch") + 1);
		expect(order.indexOf("classic")).toBeLessThan(order.indexOf("text"));
		expect(themeLayer).toContain(".ui-classic {");
	});

	test("only sets tokens the library declares or reads", () => {
		// A typo would silently do nothing: every token must be declared
		// outside the classic layer, or read there as an override hook.
		const below = output.replace(themeLayer, "");
		for (const key of Object.keys(TOKENS)) {
			const prop = literal(key.replace(/^__/, "--").replaceAll("_", "-"));
			expect(new RegExp(`(^|[\\s;{])${prop}:\\s|var\\(${prop}[,)]`, "m").test(below), prop).toBe(true);
		}
	});

	test("is 1-bit: every role is ink in light mode and paper in dark mode", () => {
		const declared = block(".ui-classic");
		expect(declared["--color-ink"]).toBe("#000000");
		expect(declared["--color-paper"]).toBe("#ffffff");
		for (const role of ROLES) {
			expect(declared[`--color-${role}-light`], role).toBe("#000000");
			expect(declared[`--color-${role}-dark`], role).toBe("#ffffff");
		}
		// No other literal color anywhere in the layer: grays are patterns.
		const literals = new Set([...themeLayer.matchAll(/#[0-9a-f]{3,8}\b/gi)].map(([hex]) => hex.toLowerCase()));
		for (const hex of literals) {
			expect(["#000", "#000000", "#fff", "#ffffff"], hex).toContain(hex);
		}
	});

	test("re-resolves the page roles and mode channels for subtree and dark use", () => {
		expect(block(".ui-classic")["--color-page"]).toBe("var(--color-paper)");
		expect(block(DARK)["--color-page"]).toBe("var(--color-ink)");
		expect(block(".ui-classic")["--color-success"]).toBe("var(--color-success-light)");
		expect(block(DARK)["--color-success"]).toBe("var(--color-success-dark)");
	});

	test("sets the interface in Chicago and code in Monaco, and keeps the library's text face", () => {
		const declared = block(".ui-classic");
		// An outline Chicago, then the library's own faces.
		expect(FONTS.system).toStartWith('"ChicagoFLF", "Chicago"');
		expect(FONTS.system).toEndWith("var(--font-sans)");
		expect(FONTS.mono).toBe('"Monaco", var(--font-mono)');
		for (const prop of ["--font-heading-family", "--font-controls-family", "--control-font-family"]) {
			expect(declared[prop], prop).toBe(FONTS.system);
		}
		expect(declared["--font-code-family"]).toBe(FONTS.mono);
		expect(declared["--font-text-family"]).toBeUndefined();
		// Labels are dialog text; small print in them keeps the text face.
		expect(block(".ui-classic :is(label, legend)")["font-family"]).toBe("var(--font-controls-family)");
		const [small, body] = find((sel) => sel.startsWith(".ui-classic :is(small, .hint"));
		expect(body).toContain("font-family: var(--font-text-family);");
		expect(small).toContain(":not(button, .button, input, select, textarea");
		// Chicago has one weight: bold titles never get a faux bold.
		expect(declared["font-synthesis-weight"]).toBe("none");
	});

	test("frames progress bars around a paper pixel and turns an indeterminate one into a barber pole", () => {
		const bar = block(".ui-classic :is(progress, meter)");
		expect(bar.border).toBe("1px solid var(--color-surface-text)");
		expect(bar.padding).toBe("1px");
		// The first rule; the reduced-motion one stops it.
		const [, pole] = find((sel) => sel === ".ui-classic progress:indeterminate");
		expect(pole).toContain("background: linear-gradient(-45deg");
		expect(pole).toContain("animation: classic-barber 0.8s linear infinite;");
		expect(themeLayer).toContain("@keyframes classic-barber");
		expect(themeLayer).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\n\t+\.ui-classic progress:indeterminate \{\n\t+animation: none;/);
	});

	test("rings the default button and inverts pressed buttons", () => {
		const [ring] = find((sel) => sel.includes(".default") && !sel.includes(":focus-visible")) ?? [];
		expect(ring).toContain(":is(.primary, .accent):not(.outline, .ghost, .onoff)");
		expect(block(ring)["box-shadow"]).toBe("0 0 0 1px var(--color-surface), 0 0 0 4px var(--color-surface-text)");
		const [pressed, body] = find((sel) => sel.includes(":is(:active, .active):not(:disabled, .disabled)"));
		expect(body).toContain("background-color: var(--color-surface-text);");
		expect(body).toContain("color: var(--color-surface);");
		// Tabs and menu rows keep their own state model.
		expect(pressed).toContain(".tab");
		expect(pressed).toContain("[role=menuitem]");
	});

	test("checks boxes with a ✕ and grays disabled controls out with a checker mask", () => {
		const [, cross] = find((sel) => sel.includes("input[type=checkbox]") && sel.endsWith(":is(:checked, .checked):not(:indeterminate, .indeterminate)"));
		expect(cross).toContain("linear-gradient(to top right");
		expect(cross).toContain("linear-gradient(to bottom right");
		const [, disabled] = find((sel) => sel.includes(":is(:disabled, .disabled)"));
		expect(disabled).toContain("opacity: 1;");
		expect(disabled).toContain("mask: repeating-conic-gradient(#000 0 25%, transparent 0 50%) 0 0 / 2px 2px;");
	});

	test("keeps the library's type sizes, on rows and spacing as dense as .ui-crisp", () => {
		const declared = block(".ui-classic");
		// No type size of its own: text, controls, check boxes and headings
		// stay the size they are in the other themes.
		expect(declared["font-size"]).toBeUndefined();
		for (const key of Object.keys(TOKENS)) {
			expect(key).not.toMatch(/font_size|font_line|heading_(scale|size|line)|checkbox_size|radio_size/);
		}
		expect(declared["--control-height"]).toBe(VARIANTS.crisp.control.height);
		expect(declared["--control-height-compact"]).toBe(VARIANTS.crisp.control.height_compact);
		expect(declared["--card-padding"]).toBe(VARIANTS.crisp.card.padding);
		// The spacing scale, re-declared with the dial.
		const scale = output.slice(start, output.indexOf("}", start));
		expect(scale).toContain(`--density: ${VARIANTS.crisp.density};`);
	});

	test("turns the heading that opens a window header into a striped title bar across the top edge", () => {
		const card = ".ui-classic :is(.card, .panel) > header:first-child:not(.row) > :is(h1, h2, h3, h4, h5, h6):first-child";
		const [selector, bar] = find((sel) => sel.startsWith(card) && !sel.includes("::") && !sel.includes(" + "));
		expect(selector).toContain("dialog > header:first-child:not(.row) >");
		expect(selector).toContain("dialog > :first-child > header:first-child:not(.row) >");
		// Pulled to the window's edges by its padding, past .m-0, at the
		// control size, past .h4.
		expect(bar).toContain("margin-top: calc(-1 * var(--classic-window-padding)) !important;");
		expect(bar).toContain("margin-inline: calc(-1 * var(--classic-window-padding)) !important;");
		expect(bar).toContain("font-size: var(--control-font-size) !important;");
		expect(bar).toContain("border-bottom: 1px solid var(--color-surface-text);");
		// The padding is a registered length, computed on the window, so a
		// title at its own size pulls out by the window's padding.
		expect(themeLayer).toMatch(/@property --classic-window-padding \{\n\t+syntax: "<length>";\n\t+inherits: true;\n\t+initial-value: 0px;/);
		expect(block(".ui-classic :is(.card, .panel)")["--classic-window-padding"]).toBe("var(--card-padding, 1em)");
		expect(block(".ui-classic dialog")["--classic-window-padding"]).toBe("var(--dialog-padding, 1em)");
		const [, stripes] = find((sel) => sel.startsWith(card) && sel.includes("::before"));
		expect(stripes).toContain("background: repeating-linear-gradient(currentColor 0 1px, transparent 1px 2px);");
	});

	test("frames untitled dialogs twice, titled ones as windows, and leaves the page undimmed", () => {
		expect(block(".ui-classic dialog")["box-shadow"]).toBe(
			"inset 0 0 0 1px var(--color-surface), inset 0 0 0 3px var(--color-surface-text), 1px 1px 0 currentColor",
		);
		const [, titled] = find((sel) => sel.startsWith(".ui-classic dialog:has(> header:first-child:not(.row)"));
		expect(titled).toContain("box-shadow: 1px 1px 0 currentColor;");
		expect(block(".ui-classic dialog::backdrop")["background-color"]).toBe("transparent");
	});

	test("inverts highlighted menu rows", () => {
		const [, body] = find((sel) => sel.includes("menu[popover]:popover-open") && sel.includes(":hover"));
		expect(body).toContain("background-color: var(--color-surface-text);");
		expect(body).toContain("color: var(--color-surface);");
	});

	test("dithers scroll tracks where ::-webkit-scrollbar exists and colors them elsewhere", () => {
		expect(block(".ui-classic::-webkit-scrollbar, .ui-classic ::-webkit-scrollbar").background).toStartWith("repeating-conic-gradient(");
		expect(themeLayer).toMatch(/@supports not selector\(::-webkit-scrollbar\) \{\n\t+\.ui-classic \{\n\t+scrollbar-color:/);
	});
});
