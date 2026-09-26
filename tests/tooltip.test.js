import { describe, expect, test } from "bun:test";
import css from "../src/js/uicss.js";
import all from "../src/css/all.js";

const output = [...css(all())].join("\n");

describe("tooltip", () => {
	test("host hooks cover class and attribute", () => {
		expect(output).toContain(".tooltip, [data-tooltip] {");
		expect(output).toContain(".tooltip::after, [data-tooltip]::after {");
		expect(output).toContain(".tooltip::before, [data-tooltip]::before {");
	});

	test("bubble reads authored text and arrow is a border triangle", () => {
		expect(output).toContain("content: attr(data-tooltip);");
		expect(output).toContain("border-top: var(--tooltip-arrow, 0.35rem) solid var(--accent);");
		expect(output).toContain("border-bottom: var(--tooltip-arrow, 0.35rem) solid var(--accent);");
		expect(output).toContain("border-left: var(--tooltip-arrow, 0.35rem) solid var(--accent);");
		expect(output).toContain("border-right: var(--tooltip-arrow, 0.35rem) solid var(--accent);");
	});

	test("bubble and arrow share the accent channel", () => {
		expect(output).toContain("--accent: var(--color-surface-text);");
		expect(output).toContain("background-color: var(--accent);");
		// Label hook. Unset, ink sticks where contrast-color() is unsupported
		// and the painted layer wins where it is.
		expect(output).toContain("color: var(--tooltip-color, var(--color-ink));");
		expect(output).toContain(
			"color: var(--tooltip-color, contrast-color(var(--accent)));",
		);
	});

	test("all four placements reposition the pair", () => {
		expect(output).toContain(".tooltip.bottom::after, [data-tooltip].bottom::after {");
		expect(output).toContain(".tooltip.bottom::before, [data-tooltip].bottom::before {");
		expect(output).toContain(".tooltip.left::after, [data-tooltip].left::after {");
		expect(output).toContain(".tooltip.left::before, [data-tooltip].left::before {");
		expect(output).toContain(".tooltip.right::after, [data-tooltip].right::after {");
		expect(output).toContain(".tooltip.right::before, [data-tooltip].right::before {");
	});

	test("sizes, compact, square, and semantic colors exist", () => {
		expect(output).toContain(".tooltip.small::after, [data-tooltip].small::after {");
		expect(output).toContain(".tooltip.large::after, [data-tooltip].large::after {");
		expect(output).toContain(".tooltip.compact::after, [data-tooltip].compact::after {");
		expect(output).toContain(".tooltip.square::after, [data-tooltip].square::after {");
		expect(output).toContain(".tooltip.primary, [data-tooltip].primary {");
		expect(output).toContain(".tooltip.danger, [data-tooltip].danger {");
		expect(output).toContain("--tooltip-arrow: 0.35rem;");
		expect(output).toContain("--tooltip-gap: 0.5rem;");
	});

	test("outline swaps the triangle for a rotated square", () => {
		// Surface bubble with an accent edge; the label stays on the
		// surface text pole while the edge carries the accent.
		expect(output).toContain(".tooltip.outline::after, [data-tooltip].outline::after {");
		expect(output).toContain("background-color: var(--color-surface);");
		expect(output).toContain("border-color: var(--accent);");
		// Square arrow with two outward borders and a 45-degree turn.
		expect(output).toContain(".tooltip.outline::before, [data-tooltip].outline::before {");
		expect(output).toContain("width: var(--tooltip-arrow, 0.35rem);");
		expect(output).toContain("height: var(--tooltip-arrow, 0.35rem);");
		expect(output).toContain("rotate(45deg)");
		// One diamond per placement, each with its own show transform.
		expect(output).toContain(".tooltip.bottom.outline::before, [data-tooltip].bottom.outline::before {");
		expect(output).toContain(".tooltip.left.outline::before, [data-tooltip].left.outline::before {");
		expect(output).toContain(".tooltip.right.outline::before, [data-tooltip].right.outline::before {");
		expect(output).toContain(
			".tooltip.left.outline:is(:hover, :focus-visible)::before, [data-tooltip].left.outline:is(:hover, :focus-visible)::before {",
		);
	});
});
