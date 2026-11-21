import { vars, on, root, rule, layer, times } from "../js/uicss.js";
import { all, inputs, controls } from "./lib/tags.js";
import { colormix, mutedText, softopacity } from "./colors.js";

// Structural hairline, resolved per element so it follows .light/.dark
// (the :root-published --border-color would freeze to the light pole).
const hairline = colormix(
	vars.border.color.base,
	vars.border.color.tint,
	vars.border.color.blend,
	softopacity(vars.border.color.opacity),
);

export default layer(
	rule([...all, ".reset"], {
		box_sizing: "border-box",
		margin: "0px",
		padding: "0px",
		margin_block: "unset",
		font_style: "inherit",
		font_weight: "inherit",
		font_family: "inherit",
		line_height: "inherit",
		border: "0px solid transparent",
		outline: "0px solid transparent",
		vertical_align: "baseline",
		list_style_type: "none",
		text_rendering: "optimizeLegibility",
		background_color: "transparent",
		box_shadow: "none",
		text_shadow: "none",
		text_align: "unset",
		color: "currentColor",
	}),
	rule(root, {
		font_family: `${vars.font.text.family}`,
		font_size: `${vars.font.size}`,
		font_weight: `${vars.font.weight}`,
		line_height: `${vars.font.line}`,
		webkit_font_smoothing: "antialiased",
		// For "auto" dimensions
		interpolate_size: "allow-keywords",
	}),
	rule(inputs, {
		display: `inline-flex`,
		width: `min-content`,
		min_width: `0`,
		appearance: "none",
		font_family: `${vars.font.controls.family}`,
		font_weight: `${vars.font.controls.weight}`,
		font_size: `${vars.text.size[3]}`,
		line_height: `${vars.font.controls.line}`,
	}),
	rule(
		[
			"*[contenteditable]",
			...controls,
			...on.active(controls),
			on.focus(controls),
		],
		{
			outline: "0px solid transparent",
		},
	),
	rule([times(7, (i) => `h${i + 1}`)], {
		font_family: `${vars.font.heading.family}`,
		margin: "unset",
		padding: "unset",
		font_size: "unset",
	}),
	rule(["a", "a:link", "a:visited", "a:hover", "a:active", "a:focus"], {
		color: "inherit",
		text_decoration: "none",
	}),
	rule("a[href]", {
		cursor: "pointer",
	}),
	rule("summary::-webkit-details-marker", {
		display: "none",
	}),
	// ------------------------------------------------------------------------
	// BASELINE ELEMENTS
	// ------------------------------------------------------------------------
	// Semantic HTML reads correctly without `.t`: headings form a hierarchy,
	// strong is bold, tables are ruled. Margins stay zero (layout is the
	// parent's job via gap); `.t` adds prose rhythm on top. Living in the
	// reset layer, every component and utility still overrides these.
	...times(6, (i) =>
		rule(`h${i + 1}`, {
			font_size: vars.heading.scale[`h${i + 1}`],
		}),
	),
	rule([times(6, (i) => `h${i + 1}`)], {
		font_weight: vars.heading.weight,
		line_height: vars.heading.leading,
		letter_spacing: vars.heading.tracking,
		text_wrap: "balance",
	}),
	// `hidden` always wins over a component's display (pills, flex rows, …).
	rule("[hidden]:not([hidden=until-found])", { display: "none !important" }),
	rule("p", { text_wrap: "pretty" }),
	rule(["strong", "b"], { font_weight: vars.font.weight.bold.or("600") }),
	rule(["em", "i"], { font_style: "italic" }),
	rule("small", { font_size: "0.875em" }),
	rule(["code", "kbd", "samp", "pre"], {
		font_family: vars.font.code.family,
		font_size: "0.875em",
	}),
	rule(":not(pre) > code", {
		padding: "0.125em 0.375em",
		border_radius: vars.radius.small,
		background_color: vars.text.code.background,
	}),
	// A key cap: the code chip plus a hairline edge, centered for single keys.
	rule("kbd", {
		display: "inline-block",
		min_width: "1.75em",
		padding: "0 0.375em",
		line_height: "1.5",
		text_align: "center",
		border: `${vars.border.width} solid ${hairline}`,
		border_radius: vars.radius.small,
		background_color: vars.text.code.background,
	}),
	rule("hr", {
		height: "0px",
		border_top: `${vars.border.width} solid ${hairline}`,
	}),
	rule("legend", { font_weight: vars.font.weight.medium.or("500") }),
	rule("table", {
		width: "100%",
		border_collapse: "collapse",
		font_variant_numeric: "tabular-nums",
	}),
	rule(["th", "td"], {
		padding: `${vars.text.table.padding.vertical} ${vars.text.table.padding.horizontal}`,
		text_align: "start",
		vertical_align: "middle",
		border_bottom: `${vars.border.width} solid ${hairline}`,
	}),
	// Flush outer columns: the table aligns with the text around it.
	rule([":is(th, td):first-child"], { padding_inline_start: "0px" }),
	rule([":is(th, td):last-child"], { padding_inline_end: "0px" }),
	rule("tbody > tr:last-child > :is(th, td)", { border_bottom_width: "0px" }),
	rule("thead th", {
		font_size: "0.875em",
		font_weight: vars.font.weight.medium.or("500"),
		color: mutedText,
	}),
);

// EOF
