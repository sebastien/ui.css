import { describe, expect, test } from "bun:test";
import all from "../src/css/all.js";
import css from "../src/js/uicss.js";

const output = [...css(all())].join("\n");

describe("color utility override channels", () => {
	test("color utilities publish the control border and outline channels", () => {
		expect(output).toContain("--border-base: var(--color-danger);");
		expect(output).toContain("--outline-base: var(--color-danger);");
	});

	test("blend and opacity modifiers publish border and outline overrides", () => {
		expect(output).toContain("--border-opacity: 0.3;");
		expect(output).toContain("--outline-opacity: 0.3;");
		expect(output).toContain("--border-blend: 0.4;");
		expect(output).toContain("--outline-blend: 0.4;");
	});

	test("to-color utilities publish border and outline tints", () => {
		expect(output).toContain("--border-tint: var(--color-danger);");
		expect(output).toContain("--outline-tint: var(--color-danger);");
	});
});

describe("dark / light mode", () => {
	test("mode rules re-derive the paint channels in :where rules", () => {
		expect(output).toContain(":where(:root.light, .light)");
		expect(output).toContain(":where(:root.dark, .dark)");
	});

	test("dark mode swaps the tint toward ink", () => {
		expect(output).toContain("--color-tint: var(--color-ink)");
	});

	test("mode rules publish color-scheme", () => {
		expect(output).toContain("color-scheme: light;");
		expect(output).toContain("color-scheme: dark;");
	});

	test("mode rules pair the neutral chrome, link, and neutral surface", () => {
		expect(output).toContain("--color-neutral: var(--color-neutral-light);");
		expect(output).toContain("--color-neutral: var(--color-neutral-dark);");
		expect(output).toContain("--color-link: var(--color-link-light);");
		expect(output).toContain("--color-link: var(--color-link-dark);");
		expect(output).toContain(
			"--background-color-neutral: var(--background-color-neutral-dark);",
		);
	});

	test("dark semantic pairs are solved recipes over the palette source", () => {
		expect(output).toContain(
			"--color-neutral-dark: color-mix(in oklch, var(--color-gray), var(--color-ink) 54.7%);",
		);
		expect(output).toContain(
			"--color-link-dark: color-mix(in oklch, var(--color-blue), var(--color-paper) 24.3%);",
		);
		// Every role lifts its own light source to the dark non-text floor.
		expect(output).toContain(
			"--color-primary-dark: color-mix(in oklch, var(--color-primary-light), var(--color-paper) 3.1%);",
		);
		expect(output).toContain(
			"--color-secondary-dark: color-mix(in oklch, var(--color-secondary-light), var(--color-paper) 7.3%);",
		);
		expect(output).toContain("--color-primary: var(--color-primary-dark);");
		expect(output).toContain("--color-accent: var(--color-accent-dark);");
	});

	test("semantic roles publish solved foreground pairs that swap with the mode", () => {
		expect(output).toContain("--color-primary-light: #2563eb;");
		expect(output).toContain("--color-secondary-light: #7c3aed;");
		// Shades the effective role (a theme's --color-warning override flows
		// through), then caps its luminance so any theme hue stays AA.
		expect(output).toContain(
			"--color-warning-text-light: color(from color-mix(in srgb, var(--color-warning), var(--color-ink) 44.5%) srgb-linear calc(r * min(1, 0.1681 /",
		);
		expect(output).toContain("--color-primary-text-light: color(from var(--color-primary) srgb-linear");
		expect(output).toContain("--color-warning-text: var(--color-warning-text-dark);");
		expect(output).toContain("--color-danger-text: var(--color-error-text);");
		// .tx-{role} reads the foreground pair, not the fill.
		expect(output).toContain(".tx-warning {\n\t\t--text-color-base: var(--color-warning-text);");
	});

	test(".bg auto-label skips translucent fills and keeps the theme poles", () => {
		const opaque =
			":not(:where(.bg-0o, .bg-1o, .bg-2o, .bg-3o, .bg-4o, .bg-5o, .bg-6o, .bg-7o, .bg-8o, .bg-9o, .bg-to-transparent))";
		// contrast-color() ignores alpha: a 10% tint must inherit the text.
		expect(output).toMatch(/\.bg:where\(\.bg-paper, \.bg-ink, .*\.bg-black\):not\(:where\(\.bg-0o, /);
		expect(output).toContain(`.bg:where(.bg-paper, .bg-white)${opaque} {\n\t\tcolor: var(--color-ink);`);
		expect(output).toContain(`.bg:where(.bg-ink, .bg-black)${opaque} {\n\t\tcolor: var(--color-paper);`);
	});

	test("baseline channel opacities are solver values, not magic constants", () => {
		expect(output).toContain("--border-color-opacity: 0.35;");
		// Control edges sit on the 3:1 non-text floor, solved over the page
		// (light) and the raised surface (dark), worst case of both.
		expect(output).toContain("--control-border-opacity: 0.498;");
		expect(output).toContain("--outline-color-opacity: 0.79;");
		// Control outlines are the focus rung: the mode-paired link color,
		// solved to the 3:1 focus floor in both modes (spec-003).
		expect(output).toContain("--control-outline-base: var(--color-link);");
		expect(output).toContain("--control-outline-opacity: 0.775;");
	});

	test("border softness dial ships with tokens, clamp, and utilities", () => {
		// Tokens (spec-003): global dial + container family default.
		expect(output).toContain("--border-softness: 1;");
		expect(output).toContain("--border-container-softness: 0.75;");
		// Structural compositions multiply by dial × cap, clamped at 1.
		expect(output).toContain(
			"min(1, var(--border-color-opacity) * min(var(--border-softness, 1), var(--border-softness-cap, 1)))",
		);
		// Named dial steps.
		expect(output).toContain(".bd-soft");
		expect(output).toContain(".bd-softer");
	});

	test("tab and pagination recipes use the mode text role", () => {
		// Tabs and pagination labels follow the surface beneath; only explicit
		// .ink variants may pin the pole.
		expect(output).not.toMatch(/\.tabs \.tab \{[^}]*color: var\(--color-ink\)/);
		expect(output).not.toMatch(
			/\.pagination > \* > :is\(a, \.button\) \{[^}]*color: var\(--color-ink\)/,
		);
	});

	test("card and panel surfaces follow the mode", () => {
		// No root --card-color-tint alias: it would freeze to paper at :root.
		// The recipes carry the per-element fallback instead.
		expect(output).not.toContain("--card-color-tint:");
		expect(output).toContain(
			"--background-color-tint: var(--card-color-tint, var(--color-surface));",
		);
	});

	test("skeleton shimmer blends toward the surface, not the light pole", () => {
		// Bars resolve the neutral grey over the surface beneath (mode-paired);
		// tint, crest, angle, and period are tokenized dial values.
		expect(output).toContain("--skeleton-tint: 0.35;");
		expect(output).toContain("--skeleton-tint-peak: 0.55;");
		expect(output).toContain("--skeleton-angle: 45deg;");
		expect(output).toContain("--skeleton-duration: 1.4s;");
		expect(output).toContain(
			"background-color: color-mix(in oklch, var(--color-neutral), var(--color-surface) calc(100% - 100% * var(--skeleton-tint)));",
		);
		// The wave is a narrow 45° glint (crest pinched between transparent
		// stops), sliding via transform.
		expect(output).toMatch(
			/\.skeleton::after \{[^}]*linear-gradient\(var\(--skeleton-angle\), transparent 35%/,
		);
		// Squares pulse between rest and crest instead of sweeping.
		expect(output).toMatch(
			/\.skeleton\.box \{[^}]*animation: skeleton-pulse var\(--skeleton-duration\)/,
		);
		expect(output).toContain(".skeleton.box::after");
		expect(output).toContain("@keyframes skeleton-pulse");
		expect(output).toMatch(
			/\.skeleton::after \{[^}]*animation: skeleton-shimmer var\(--skeleton-duration\) linear infinite;/,
		);
	});

	test("pill outline keeps accent hue instead of mixing toward the poles", () => {
		// oklch mixes toward the ink/paper poles interpolate hue by shortest
		// arc (~260), swinging amber→pink and red→magenta. The edge (an inset
		// ring) fades with alpha; the text mixes toward the text pole in srgb.
		expect(output).toContain(
			"box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--accent), transparent 60%);",
		);
		expect(output).toContain(
			"color: color-mix(in srgb, var(--accent), var(--color-surface-text) 60%);",
		);
	});

	test("solid pills pick a contrast pole and tinted pills tint their text", () => {
		// Solid fills (neutral, green, amber, blue, …) need a readable label:
		// a fixed paper label was ~1.4:1 on the neutral fill.
		expect(output).toContain(
			"color: var(--pill-text, contrast-color(var(--background-color)));",
		);
		// Tinted text keeps the accent hue but mixes toward the text pole.
		expect(output).toContain(
			"color: var(--pill-text, color-mix(in srgb, var(--accent), var(--color-surface-text) 60%));",
		);
	});

	test("semantic message text mixes toward the text pole", () => {
		// Alerts, danger menu labels, and form errors keep their hue but clear
		// AA on the pale tint (raw red/green/amber was 2–3.9:1).
		expect(output).toContain(
			"color: color-mix(in srgb, var(--color-success), var(--color-surface-text) 60%);",
		);
		expect(output).toContain(
			"color: color-mix(in srgb, var(--color-danger), var(--color-surface-text) 60%);",
		);
		expect(output).toContain(
			"color: color-mix(in srgb, var(--color-error), var(--color-surface-text) 60%);",
		);
	});

	test("semantic card borders fade the accent, not mix toward the surface", () => {
		expect(output).toContain("--border-color-blend: 1;");
		expect(output).toContain("--border-color-opacity: 0.65;");
	});

	test("outline and ghost variants use the mode text role, not raw ink", () => {
		expect(output).toContain(
			"--control-color-base: var(--color-surface-text);",
		);
	});
});
