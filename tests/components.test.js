import { describe, expect, test } from "bun:test";
import css from "../src/js/uicss.js";
import all from "../src/css/all.js";
import components from "../src/css/components.js";
import { SEMANTIC } from "../src/css/colors.js";

const output = [...css(all())].join("\n");

describe("CSS-first components", () => {
	test("includes meter and progress once in standalone and full output", () => {
		const standalone = [...css(components)].join("\n");
		// The .ui-classic theme restyles the bars in its own layer.
		const unthemed = output.replace(/@layer classic \{[\s\S]*?\/\* @end classic \*\/\n\}/, "");
		for (const rendered of [standalone, unthemed]) {
			for (const selector of ["progress, meter {", "progress::-webkit-progress-value", "meter::-moz-meter-bar"]) {
				expect(rendered.split(selector)).toHaveLength(2);
			}
		}
	});

	test("exports semantic color names as an ordered vocabulary", () => {
		expect(SEMANTIC).toEqual([
			"paper",
			"ink",
			"neutral",
			"primary",
			"secondary",
			"tertiary",
			"success",
			"info",
			"warning",
			"danger",
			"error",
			"accent",
		]);
	});
	test("styles explicit alert classes and native feedback elements", () => {
		expect(output).toContain(".alert {");
		expect(output).toContain(".alert.outline");
		expect(output).toContain(".alert.outline.success");
		expect(output).toContain("--accent: var(--color-success);");
		expect(output).toContain(
			":where(.alert.outline) :where(input, textarea, select, .input, .textarea, .select):not(.colored)",
		);
		expect(output).toContain("background-color: transparent;");
		expect(output).not.toContain("[role=alert]");
		expect(output).toContain("animation: loading-spinner 720ms linear infinite;");
		expect(output).toContain("translate(-50%, -50%) rotate(360deg)");
		expect(output).toContain("progress, meter");
		expect(output).toContain("progress::-webkit-progress-value");
		expect(output).toContain("meter::-webkit-meter-optimum-value");
		expect(output).toContain("progress.success, meter.success");
		expect(output).not.toContain("progress.tinted.success");
		expect(output).toContain("--meter-color: var(--color-success);");
		expect(output).toContain("background: var(--meter-color, var(--color-neutral)) !important;");
		expect(output).toContain(".pagination");
	});

	test("includes native dialog, popover, and switch styling", () => {
		expect(output).toContain("dialog");
		expect(output).toContain("[popover]");
		expect(output).toContain("[popover]:not(:popover-open)");
		expect(output).toContain("menu[popover]:popover-open");
		expect(output).toContain("input[type=checkbox][role=switch]");
	});

	test("includes catalog composition primitives", () => {
		expect(output).toContain(".avatars");
		expect(output).toContain("[data-tooltip]");
		expect(output).toContain(".buttons");
		expect(output).toContain("gap: 1px;");
		expect(output).toContain(".buttons.outline");
		expect(output).toContain(".pagination > * > :is(a, .button)");
		expect(output).toContain("padding: 0.5em 1em;");
		expect(output).toContain("border-style: solid;");
		expect(output).toContain(".toast");
		expect(output).not.toContain(".sidebar-layout");
		expect(output).not.toContain("min-width: 32rem");
		expect(output).not.toContain(".table {");
});

	test("clips panel tracks without creating a scroll container", () => {
		expect(output).toMatch(/\.panels \{[^}]*overflow: clip;/);
		expect(output).toMatch(/\.panels > \.horizontal > \* \{[^}]*overflow: auto;/);
		expect(output).toMatch(/\.panels > \.vertical > \* \{[^}]*overflow: auto;/);
	});

	test("includes a resizable divider with an optional handle", () => {
		expect(output).toContain(".divider {");
		expect(output).toContain("cursor: col-resize;");
		expect(output).toContain(".divider > .handle {");
		expect(output).toContain(".divider.horizontal, .divider[aria-orientation=horizontal] {");
		expect(output).toContain("cursor: row-resize;");
	});

	test("uses clip for non-scrollable visual and animated overflow", () => {
		expect(output).toMatch(/\.avatar, figure\[data-avatar\] \{[^}]*overflow: clip;/);
		expect(output).toMatch(/progress, meter \{[^}]*overflow: clip;/);
		expect(output).toMatch(/\.shimmer \{[^}]*overflow: clip;/);
		expect(output).toMatch(/\.progress-indeterminate \{[^}]*overflow: clip;/);
		// Only div panels clip their body; details clips at ::details-content,
		// so a details.accordion child can scroll.
		expect(output).toMatch(/\.accordion:not\(details\) > :not\(summary\) \{[^}]*overflow: clip;/);
		expect(output).not.toMatch(/(^|[\s,])\.accordion > :not\(summary\) \{/m);
	});

	test("animates disclosure bodies with an instant fallback", () => {
		expect(output).toMatch(/details::details-content \{[^}]*height: 0;/);
		expect(output).toContain("allow-discrete");
		expect(output).toContain("@supports not (interpolate-size: allow-keywords)");
		// Component chrome must not shadow the shared behavior-layer transition.
		expect(output).not.toContain("details.section::details-content");
	});

	test("keeps legacy figure avatar markup styled", () => {
		expect(output).toContain("figure[data-avatar]");
		expect(output).toContain(".avatars > :is(.avatar, figure[data-avatar])");
	});

	test("routes pill and badge fills through the background channel", () => {
		expect(output).toContain(".bgc, .pill, .badge, .count {");
		expect(output).toContain("--background-color-base: var(--color-neutral);");
		expect(output).toContain("background-color: var(--background-color);");
		expect(output).toContain("--background-color-blend: 0.1;");
		expect(output).toContain("--background-color-opacity: 0;");
	});

	test("keeps badges as text chips and reserves circles for counters", () => {
		// Bare .badge shares the pill base and must not be force-circled.
		expect(output).not.toContain("&.badge {");
		// Circular counter chips are opt-in via .count, which is also a
		// standalone host (pill count, badge count, or bare count).
		expect(output).toContain("&:where(.count) {");
		expect(output).toMatch(/&:where\(\.count\) \{[^}]*width: var\(--badge-size, 1\.25rem\);/);
		expect(output).toMatch(/&:where\(\.count\) \{[^}]*aspect-ratio: 1;/);
	});

	test("uses the shared accent role for component identities", () => {
		expect(output).toContain("--accent: var(--color-neutral);");
		expect(output).toContain("&.soft");
		expect(output).not.toContain(".pill.secondary {");
		expect(output).not.toContain("--pill-color");
		expect(output).not.toContain("--pagination-color");
	});

	test("routes card variants through shared paint channels", () => {
		expect(output).toContain("--background-color-base: var(--color-primary);");
		expect(output).toContain("--border-color-base: var(--color-primary);");
		expect(output).toContain("background-color: var(--background-color);");
		expect(output).toContain("border-color: var(--border-color);");
	});

	test("interactive menu items expose a compact padding variant", () => {
		// One scope for popover menus and static `.menu` surfaces, on items or the menu.
		const scope = ":is(menu[popover]:popover-open, [popover]:popover-open menu, .menu)";
		const items = ":is(a, button, [role=menuitem], [role=option])";
		expect(output).toContain(`${scope} ${items}.compact`);
		expect(output).toContain(`${scope}.compact ${items}`);
		expect(output).toContain("padding: 0.35rem 0.5rem;");
	});

	test("styles attachments with media, content, actions, and states", () => {
		expect(output).toContain(".attachment {");
		expect(output).toContain(".attachment .media {");
		expect(output).toContain(".attachment .media > img {");
		expect(output).toContain(".attachment .title {");
		expect(output).toContain(".attachment .description {");
		expect(output).toContain(".attachment .actions {");
		expect(output).toContain(".attachment .trigger {");
		expect(output).toContain(".attachment[data-state=error] {");
		expect(output).toContain(".attachment[data-state=idle] {");
		expect(output).toContain(".attachment.small {");
		expect(output).toContain(".attachment.smaller {");
		expect(output).toContain(".attachment.vertical {");
		expect(output).toContain("@keyframes attachment-pulse");
	});

	test("items are neutral rows that choices share, joined in .items", () => {
		expect(output).toContain(":is(.item, .choice) {");
		expect(output).toContain(":is(.item, .choice).expanded {");
		expect(output).toContain(":is(.item, .choice).expanded small {");
		expect(output).toContain(":is(.item, .choice) > .media {");
		expect(output).toContain(":is(.item, .choice):has(> :is(.media, .avatar):first-child) {");
		expect(output).toContain(":is(.item, .choice) > button {");
		expect(output).toContain("a.item:hover {");
		expect(output).toContain(".items {");
		// Joined rows draw hairlines between the visible rows only.
		expect(output).toContain(".items > :is(.item, .choice):not(:nth-last-child(1 of :not([hidden]))) {");
	});

	test("styles choice rows from the checked control's accent", () => {
		expect(output).toContain(".choice:has(input) {");
		expect(output).toContain(".choice:has(input):hover {");
		expect(output).toContain(".choice:has(:checked) {");
		expect(output).toContain(".choice:has(:focus-visible) {");
		expect(output).toContain(".choice:has(> input:disabled), .choice.disabled {");
		expect(output).toMatch(/\.choice\.danger \{\s*--control-checked: var\(--color-danger\)/);
		expect(output).toContain(".choice:has(:checked) > .media {");
	});

	test("data tables: compact density, sortable headers, selected rows", () => {
		expect(output).toMatch(/table\.compact \{\s*--text-table-padding-vertical: 0\.375em;/);
		expect(output).toContain("thead th > button {");
		expect(output).toContain("thead th[aria-sort=ascending] > button::after {");
		expect(output).toContain("tbody tr:has(> td > input[type=checkbox]:checked) {");
	});

	test("toggle segments keep a gap between a label and its count or icon", () => {
		expect(output).toMatch(/\.selector\.toggle > \* \{\s*--control-gap: 0\.375em;/);
	});

	test("timeline rails leave the same gap above and below, tunable to a connected path", () => {
		expect(output).toContain("top: calc(var(--timeline-dot-top, 0.35em) + var(--timeline-dot-size, 0.625em) + var(--timeline-rail-gap, 0.375em));");
		expect(output).toContain("bottom: calc(var(--timeline-rail-gap, 0.375em) - var(--timeline-dot-top, 0.35em));");
	});

	test("a timeline with a current step renders done, current, and upcoming steps", () => {
		expect(output).toContain("&:has(> [aria-current=step]) {");
		expect(output).toContain("& > :has(~ [aria-current=step])::before");
		expect(output).toContain("& > [aria-current=step]::before");
		expect(output).toContain("& > [aria-current=step] ~ *::before");
	});

	test("wells are a mode-aware wash of the surface text color", () => {
		expect(output).toMatch(/\.well \{[^}]*background-color: color-mix\(in srgb, var\(--color-surface-text\) 6%, transparent\);/);
	});

	test("hidden wins over component display and native buttons center their label", () => {
		expect(output).toMatch(/\[hidden\]:not\(\[hidden=until-found\]\) \{\s*display: none !important;/);
		expect(output).toMatch(/&:is\(button, input\) \{\s*justify-content: center;/);
	});
});

describe("value bars and pagination cells", () => {
	test("the value bar keeps the track's pill ends in every engine", () => {
		// WebKit already rounds its value; Gecko's bar needs the same radius.
		expect(output).toMatch(/progress::-webkit-progress-value, [^{]*\{[^}]*border-radius: 999px;/);
		expect(output).toMatch(/progress::-moz-progress-bar, meter::-moz-meter-bar \{[^}]*border-radius: 999px;/);
	});

	test("page cells are at least as wide as the row is tall, with an icon gap", () => {
		const size = "calc(1lh + 1em + 2 * var(--control-border-width, 1px))";
		expect(output).toMatch(new RegExp(`\\.pagination > \\* > :is\\(a, \\.button\\) \\{[^}]*gap: 0\\.375em;[^}]*min-width: ${size.replace(/[()*+.]/g, "\\$&")};`));
		// Joined cells drop the shared edge, which belongs to the previous cell.
		expect(output).toContain(`min-width: calc(${size} - var(--control-border-width, 1px));`);
	});
});

describe("composer", () => {
	test("the box is the field, and its text area grows to a cap", () => {
		// A grid sets no flex direction, so `.row` still makes a one-line composer.
		expect(output).toMatch(/\.composer \{\s*display: grid;/);
		// It rings as a field does, through the field's focus ring hooks.
		expect(output).toMatch(/\.composer:focus-within \{[^}]*outline: var\(--field-focus-ring-width, 3px\) solid var\(--field-focus-ring-color, /);
		expect(output).toMatch(/\.composer:focus-within \{[^}]*outline-offset: var\(--field-focus-ring-offset, 0px\);/);
		expect(output).toMatch(/\.composer textarea \{[^}]*max-height: var\(--composer-max-height, 10em\);[^}]*field-sizing: content;/);
		// The send action, the toolbar's last item, sits at its end.
		expect(output).toMatch(/\.composer > footer > :last-child \{\s*margin-inline-start: auto;/);
	});

	test("text areas wrap, unlike the single-line controls", () => {
		expect(output).toMatch(/\ttextarea \{[^}]*white-space: pre-wrap;/);
	});
});
