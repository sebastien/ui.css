import { describe, expect, test } from "bun:test";
import css from "../src/js/uicss.js";
import contrast from "../src/js/contrast.js";
import all from "../src/css/all.js";
import micro from "../src/css/micro.js";
import { INK, PAPER } from "./support/colors.js";

const output = [...css(all())].join("\n");
const standalone = [...css(micro)].join("\n");
const s = contrast();

// The value of the :root token `name`, from the tokens layer.
const token = (name) => {
	const tokensLayer = output.slice(0, output.indexOf("@layer variants"));
	return tokensLayer.match(new RegExp(`^\\s*${name}:\\s*(.*);$`, "m"))?.[1];
};

// The declarations of the first rule whose selector list contains `selector`.
const block = (selector) => {
	const at = standalone.indexOf(selector);
	expect(at, selector).toBeGreaterThan(-1);
	return standalone.slice(standalone.indexOf("{", at) + 1, standalone.indexOf("}", at));
};

describe("micro tier", () => {
	test("ships in its own layer right after components, before the utilities", () => {
		const order = [...output.matchAll(/^@layer (\w+) \{/gm)].map(([, name]) => name);
		expect(order.indexOf("micro")).toBe(order.indexOf("components") + 1);
		// Only the .ui-sketch and .ui-classic themes sit between it and the utilities.
		expect(order.slice(order.indexOf("micro") + 1, order.indexOf("text"))).toEqual(["sketch", "classic"]);
	});

	test("declares its tokens at :root, the halo only as a hook", () => {
		expect(token("--micro-font-size")).toBe("max(0.625em, 0.625rem)");
		expect(token("--micro-height")).toBe("calc(16em / 10)");
		expect(token("--micro-radius")).toBe("calc(var(--radius) / 2)");
		expect(token("--micro-value-width")).toBe("4ch");
		// The halo follows the surface per element, so it has no root value.
		expect(token("--micro-halo")).toBeUndefined();
	});

	test("the muted alpha keeps secondary text at AA on the page, raised surfaces and chips", () => {
		const alpha = Number.parseFloat(token("--micro-muted")) / 100;
		expect(alpha).toBeGreaterThan(0.5);
		expect(alpha).toBeLessThan(1);
		const pairs = [
			[INK, PAPER],
			[INK, "#ffffff"],
			[INK, "#e2e8f0"],
			[PAPER, INK],
			[PAPER, s.mix(INK, PAPER, 0.05)],
			[PAPER, "#334155"],
		];
		for (const [fg, bg] of pairs) {
			expect(s.ratio(s.composite(fg, alpha, bg), bg), `${fg} over ${bg}`).toBeGreaterThanOrEqual(4.6);
		}
	});

	test("solid and tinted bars keep labels at full color", () => {
		// White on red-600 is 4.8:1: dimming it at all would fail AA.
		expect(s.ratio("#ffffff", "#dc2626")).toBeLessThan(4.9);
		expect(block(".pill.micro.solid")).toContain("--micro-muted: 100%;");
	});

	test("works on a control itself and on any container", () => {
		for (const selector of [".micro button", "button.micro", ".micro select", "output.micro"]) {
			expect(standalone).toContain(selector);
		}
		expect(block(".micro {")).toContain("font-size: var(--micro-font-size, max(0.625em, 0.625rem));");
		// Nested components size from the tier.
		expect(block(".micro {")).toContain("--menu-font-size: 1em;");
		expect(block(".micro {")).toContain("--tooltip-font-size: 0.75rem;");
	});

	test("controls carry no chrome and paint states with washes of the current color", () => {
		const chrome = block(".micro button, button.micro");
		expect(chrome).toContain("height: var(--micro-height, calc(16em / 10));");
		expect(chrome).toContain("border-width: 0px;");
		expect(chrome).toContain("background-color: transparent;");
		expect(chrome).toContain("box-shadow: none;");
		expect(chrome).toContain("color: inherit;");
		expect(block(".micro button:hover:where(:not(:disabled))")).toContain(
			"color-mix(in srgb, currentColor var(--micro-wash, 18%), transparent)",
		);
		expect(block(".micro button[aria-pressed=true]")).toContain(
			"color-mix(in srgb, currentColor var(--micro-wash-on, 28%), transparent)",
		);
		// The focus ring fits inside the 16px row and reads on any fill.
		expect(block(".micro button:focus-visible")).toContain("outline: 1px solid currentColor;");
	});

	test("hover never outranks an on state", () => {
		// Equal specificity, hover first: the later on rule wins.
		expect(standalone.indexOf(".micro button:hover:where(:not(:disabled))")).toBeLessThan(
			standalone.indexOf(".micro button[aria-pressed=true]"),
		);
	});

	test("numbers keep a fixed slot without steppers", () => {
		expect(block(".micro input[type=number], input[type=number].micro {")).toContain("appearance: textfield;");
		expect(block(".micro input[type=number], input[type=number].micro, .micro output")).toContain(
			"font-variant-numeric: tabular-nums;",
		);
		expect(standalone).toContain("@supports (field-sizing: content)");
	});

	test("the scrub affordance is a class, the gesture is script", () => {
		expect(block(".scrub {")).toContain("touch-action: pan-y;");
		expect(block(".scrub:not(:focus)")).toContain("cursor: ew-resize;");
	});

	test("menus and pickers inside a bar take its colors", () => {
		expect(block(".pill.micro :is(menu[popover], .menu)")).toContain("var(--micro-surface");
		expect(block(".micro .pill, .pill.micro {")).toContain("--micro-surface: var(--pill-bg, var(--background-color));");
	});

	test("coarse pointers get a 24px row", () => {
		expect(standalone).toContain("@media (pointer: coarse)");
		expect(standalone).toContain("--micro-height: calc(24em / 10);");
	});

	test("never styles through data attributes", () => {
		expect(standalone).not.toContain("[data-");
	});
});

describe("widest", () => {
	test("stacks its children in one cell and hides the aria-hidden ones", () => {
		expect(output).toContain(".widest {\n\t\tdisplay: inline-grid;");
		expect(output).toContain(".widest > * {\n\t\tgrid-area: 1 / 1;");
		expect(output).toContain(".widest > [aria-hidden=true] {\n\t\tvisibility: hidden;");
	});
});
