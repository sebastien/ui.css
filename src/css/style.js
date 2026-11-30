import { group, mods, named, rule, times, vars } from "../js/uicss.js";

// Module: style
// Visual styling utilities for spacing, typography, borders, shadows, depth,
// and interaction cursors. Generates named CSS class rules that reference
// design token variables from `tokens.js`.
//
// Spacing classes use a 0–8 index scale mapped to `--margin-{i}` and
// `--pad-{i}` token variables. Directional shorthands follow the pattern:
// `m`/`p` = margin/padding, `t/b/l/r` = side, `h/v` = horizontal/vertical.

// ----------------------------------------------------------------------------
//
// SPACING
//
// ----------------------------------------------------------------------------

// Spacing index scale for margin/padding utilities (0–8).
const spacingSizes = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export default named({
	// .base — root font setup from token variables
	base: rule(".base", {
		font_family: `${vars.font.family}`,
		font_size: vars.font.size,
		line_height: `${vars.font.line}`,
	}),
	style: group(
		rule([".nolink", ".nolink:hover"], {
			color: vars.text.color.or("currentColor"),
			text_decoration: "none",
		}),
		rule(".noresize", { resize: "none" }),
		rule(".noshrink", { flex_shrink: "0" }),
		rule(".nolh", { line_height: "0em" }),
		rule(".noblur", { __shadow_spread: "0" }),
		rule(".nogap", { gap: "0em" }),
		rule(".nosel", { user_select: "none" }),
		rule(".nosh", { box_shadow: "0px 0px 0px transparent" }),
		rule(".sel", { user_select: "text" }),
		rule(".ma", { margin: "auto" }),
		spacingSizes.map((i) =>
			rule(`.m-${i}`, {
				margin: `${vars.margin[i]}`,
				__margin: `${vars.margin[i]}`,
			}),
		),
		spacingSizes.map((i) =>
			rule(`.mt-${i}`, { margin_top: `${vars.margin[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.mb-${i}`, { margin_bottom: `${vars.margin[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.ml-${i}`, { margin_left: `${vars.margin[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.mr-${i}`, { margin_right: `${vars.margin[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.mw-${i}`, {
				margin_left: `${vars.margin[i]}`,
				margin_right: `${vars.margin[i]}`,
			}),
		),
		spacingSizes.map((i) =>
			rule(`.mh-${i}`, {
				margin_top: `${vars.margin[i]}`,
				margin_bottom: `${vars.margin[i]}`,
			}),
		),
		spacingSizes.map((i) =>
			rule(`.m--${i}`, { margin: `calc(${vars.margin[i]} * -1)` }),
		),
		...[["mt", "top"], ["mb", "bottom"], ["ml", "left"], ["mr", "right"]].map(([prefix, side]) =>
			spacingSizes.map((i) =>
				rule(`.${prefix}--${i}`, { [`margin_${side}`]: `calc(${vars.margin[i]} * -1)` }),
			),
		),
		spacingSizes.map((i) =>
			rule(`.mw--${i}`, {
				margin_left: `calc(${vars.margin[i]} * -1)`,
				margin_right: `calc(${vars.margin[i]} * -1)`,
			}),
		),
		spacingSizes.map((i) =>
			rule(`.mh--${i}`, {
				margin_top: `calc(${vars.margin[i]} * -1)`,
				margin_bottom: `calc(${vars.margin[i]} * -1)`,
			}),
		),
		spacingSizes.map((i) =>
			rule(`.p-${i}`, {
				padding: `${vars.pad[i]}`,
				__pad: `${vars.pad[i]}`,
			}),
		),
		spacingSizes.map((i) =>
			rule(`.pt-${i}`, { padding_top: `${vars.pad[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.pb-${i}`, { padding_bottom: `${vars.pad[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.pl-${i}`, { padding_left: `${vars.pad[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.pr-${i}`, { padding_right: `${vars.pad[i]}` }),
		),
		spacingSizes.map((i) =>
			rule(`.pw-${i}`, {
				padding_left: `${vars.pad[i]}`,
				padding_right: `${vars.pad[i]}`,
			}),
		),
		spacingSizes.map((i) =>
			rule(`.ph-${i}`, {
				padding_top: `${vars.pad[i]}`,
				padding_bottom: `${vars.pad[i]}`,
			}),
		),
		rule([".nop", ".no-p"], { padding: "0px" }),
		rule([".nom", ".no-m"], { margin: "0px" }),
		rule([".noph", ".no-ph"], { padding_left: "0px", padding_right: "0px" }),
		rule([".nopv", ".no-pv"], { padding_top: "0px", padding_bottom: "0px" }),
		rule([".nomh", ".no-mh"], { margin_left: "0px", margin_right: "0px" }),
		rule([".nomv", ".no-mv"], { margin_top: "0px", margin_bottom: "0px" }),
		rule([".nostyle", ":hover .hover-nostyle", ".hover-nostyle:hover"], {
			appearance: "none",
			padding: "unset",
			margin: "unset",
			color: "unset",
			border: "unset",
			background: "unset",
			outline: "unset",
			width: "unset",
			min_width: "unset",
			max_width: "unset",
		}),
	),

	// ----------------------------------------------------------------------------
	//
	// INTERACTION
	//
	// ----------------------------------------------------------------------------

	interaction: group(
		rule(".noev", { pointer_events: "none" }),
		rule(".notouch", { touch_action: "none" }),
		rule(".ev", { pointer_events: "auto" }),
		rule(".pointer", { cursor: "pointer" }),
		rule(".action", { cursor: "pointer", user_select: "none" }),
		rule(".help", { cursor: "help" }),
		rule(".grab", { cursor: "grab" }),
		rule(".grabbing", { cursor: "grabbing" }),
		rule([".cross", ".crosshair"], { cursor: "crosshair" }),
		rule(".move", { cursor: "move", user_select: "none" }),
		rule(".move-h", { cursor: "ns-resize", user_select: "none" }),
		rule(".move-w", { cursor: "ew-resize", user_select: "none" }),
		rule(".resize-w", { cursor: "col-resize", user_select: "none" }),
		rule(".resize-h", { cursor: "row-resize", user_select: "none" }),
		rule([".resize", ".resize-lr"], {
			cursor: "nwse-resize",
			user_select: "none",
		}),
	),

	// ----------------------------------------------------------------------------
	//
	// TYPOGRAPHY
	//
	// ----------------------------------------------------------------------------

	font: group(
		rule(".lll", { font_weight: 100 }),
		rule(".ll", { font_weight: 200 }),
		rule(".l", { font_weight: 300 }),
		rule(".b", { font_weight: 600 }),
		rule(".bb", { font_weight: 700 }),
		rule(".bbb", { font_weight: 800 }),
	),

	// ----------------------------------------------------------------------------
	//
	// OPACITY & VISIBILITY
	//
	// ----------------------------------------------------------------------------

	opacity: group(
		rule(".dim", { opacity: vars.opacity.dim }),
		rule(".dimmer", { opacity: vars.opacity.dimmer }),
		rule(".dimmest", { opacity: vars.opacity.dimmest }),
		// FIXME: Maybe should be deprecated or moved to colors.js
		// Background opacity variants using new color system
		rule(".bg-dim", {
			__background_color_opacity: 0.6,
		}),
		rule(".bg-dimmer", {
			__background_color_opacity: 0.4,
		}),
		rule(".bg-dimmest", {
			__background_color_opacity: 0.2,
		}),
	),
	visibility: group(
		// Uppercase SKIP is nice for temporary debugging
		rule([".skip", ".SKIP"], { display: "none !important" }),
		rule(".invisible", { visibility: "hidden !important" }),
		rule(".hidden", { display: "none !important" }),
	),

	// ----------------------------------------------------------------------------
	//
	// BORDERS & ROUNDING
	//
	// ----------------------------------------------------------------------------

	rounding: group(
		rule("tr.rounded > *:first-child", {
			border_top_left_radius: vars.border.radius,
			border_bottom_left_radius: vars.border.radius,
		}),
		rule("tr.rounded > *:last-child", {
			border_top_right_radius: vars.border.radius,
			border_bottom_right_radius: vars.border.radius,
		}),
		// Radii follow the line height, floored in em so controls with no line
		// height (icon buttons) still round.
		rule(".rounded", {
			__border_radius: "max(0.25lh, 0.25em)",
			border_radius: vars.border.radius,
		}),
		rule(".rounder", {
			__border_radius: "max(0.5lh, 0.5em)",
			border_radius: vars.border.radius,
		}),
		rule(".roundest", {
			__border_radius: "max(1.5lh, 1.5em)",
			border_radius: vars.border.radius,
		}),
		// Switches: .rounded is the Apple-like pill (overrides the utility radius)
		rule(
			[
				"input[type=checkbox][role=switch].rounded",
				":not(.selector) input[type=checkbox].toggle.rounded",
				".toggle.rounded:not(.selector)",
				".selector.toggle.rounded",
				".selector.toggle.rounded > button",
			],
			{
				__border_radius: "999px",
				border_radius: "999px",
			},
		),
		rule([".squared", ".nord"], { border_radius: "0px" }),
		rule(".nord-tl", { border_top_left_radius: "0px" }),
		rule(".nord-tr", { border_top_right_radius: "0px" }),
		rule(".nord-br", { border_bottom_right_radius: "0px" }),
		rule(".nord-bl", { border_bottom_left_radius: "0px" }),
		rule(".nord-r", {
			border_top_right_radius: "0px",
			border_bottom_right_radius: "0px",
		}),
		rule(".nord-l", {
			border_top_left_radius: "0px",
			border_bottom_left_radius: "0px",
		}),
		rule(".nord-t", {
			border_top_left_radius: "0px",
			border_top_right_radius: "0px",
		}),
		rule(".nord-b", {
			border_bottom_left_radius: "0px",
			border_bottom_right_radius: "0px",
		}),
	),
	border: group(
		rule(".rd", { border_radius: vars.border.radius }),
		// .rd on one corner or one side, as .nord-* squares them: the rest keep their own.
		rule(".rd-tl", { border_top_left_radius: vars.border.radius }),
		rule(".rd-tr", { border_top_right_radius: vars.border.radius }),
		rule(".rd-br", { border_bottom_right_radius: vars.border.radius }),
		rule(".rd-bl", { border_bottom_left_radius: vars.border.radius }),
		rule(".rd-r", {
			border_top_right_radius: vars.border.radius,
			border_bottom_right_radius: vars.border.radius,
		}),
		rule(".rd-l", {
			border_top_left_radius: vars.border.radius,
			border_bottom_left_radius: vars.border.radius,
		}),
		rule(".rd-t", {
			border_top_left_radius: vars.border.radius,
			border_top_right_radius: vars.border.radius,
		}),
		rule(".rd-b", {
			border_bottom_left_radius: vars.border.radius,
			border_bottom_right_radius: vars.border.radius,
		}),
		...times(5, (i) => rule(`.rd-${i}`, { __border_radius: `${i}px` })),
		...times(5, (i) => rule(`.bdw-${i}`, { __border_width: `${i}px` })),
		...times(5, (i) => rule(`.olw-${i}`, { __outline_width: `${i}px` })),
		rule(".dashed", { border_style: "dashed" }),
		rule(".dotted", { border_style: "dotted" }),
		// Horizontal rules every --rule-size. .mid adds a halfway tick
		// (calendar half-hours). --rule-mid overrides that position.
		rule(".ruled", {
			background_image: "repeating-linear-gradient(to bottom, var(--border-color, var(--border-color-base)) 0, var(--border-color, var(--border-color-base)) 1px, transparent 1px, transparent var(--rule-size, 3rem))",
		}),
		rule(".ruled.mid", {
			background_image: "repeating-linear-gradient(to bottom, var(--border-color, var(--border-color-base)) 0, var(--border-color, var(--border-color-base)) 1px, transparent 1px, transparent var(--rule-size, 3rem)), repeating-linear-gradient(to bottom, transparent 0, transparent calc(var(--rule-mid, calc(var(--rule-size, 3rem) / 2)) - 1px), color-mix(in oklch, var(--border-color, var(--border-color-base)), transparent 45%) calc(var(--rule-mid, calc(var(--rule-size, 3rem) / 2)) - 1px), color-mix(in oklch, var(--border-color, var(--border-color-base)), transparent 45%) var(--rule-mid, calc(var(--rule-size, 3rem) / 2)), transparent var(--rule-mid, calc(var(--rule-size, 3rem) / 2)), transparent var(--rule-size, 3rem))",
		}),
	),

	// ----------------------------------------------------------------------------
	//
	// SHADOW & DEPTH
	//
	// ----------------------------------------------------------------------------

	shadow: group(
		// Elevation rungs: soft vertical shadows from the --elevation-N scale.
		...times(6, (i) =>
			rule(`.sh-${i}`, {
				box_shadow: vars.elevation[i],
			}),
		),
		// Legacy directional shadow driven by --shadow-x/-y/-spread (.sh-x*,
		// .sh-y*, .sh-b* tune it).
		rule(".sh-offset", {
			box_shadow: `${vars.shadow.x} ${vars.shadow.y} ${vars.shadow.spread} ${vars.shadow.color}`,
		}),
		...times(5, (i) =>
			rule(`.sh-x${i}`, {
				__shadow_x: `${i}px`,
			}),
		),
		...times(5, (i) =>
			rule(`.sh-y${i}`, {
				__shadow_y: `${i}px`,
			}),
		),
		...times(5, (i) =>
			rule(`.sh-b${i}`, {
				__shadow_spread: `${i}px`,
			}),
		),
	),

	// ----------------------------------------------------------------------------
	//
	// MEDIA
	//
	// ----------------------------------------------------------------------------

	media: group(
		rule(".of-contain", { object_fit: "contain" }),
		rule(".of-cover", { object_fit: "cover" }),
		rule(".of-fill", { object_fit: "fill" }),
		rule(".of-none", { object_fit: "none" }),
		rule(".of-scale-down", { object_fit: "scale-down" }),
	),

	// ----------------------------------------------------------------------------
	//
	// TABLE & LIST
	//
	// ----------------------------------------------------------------------------

	table: group(
		rule("table", {
			border_collapse: "separate",
			border_spacing: "0px",
		}),
		rule(["table.collapse", ".t table", "table.t"], {
			border_collapse: "collapse",
		}),
		rule(
			[
				"table.lined tbody tr:last-child td",
				"table.lined tbody tr:last-child th",
			],
			{
				border_bottom_width: "0px",
			},
		),
	),
	sep: group(
		rule(".sep > *:after", {
			content: `"/"`,
		}),
		rule(".sep.dash > *:after", {
			content: `"-"`,
		}),
		rule(".sep.comma > *:after", {
			content: `", "`,
		}),
		rule(".sep:not(.trailing) > *:last-child:after", {
			content: `""`,
		}),
	),
	// Alternating background wash on alternating children. Uses `currentColor`
	// so the stripe adapts to the element's text color in light and dark modes.
	// Override `--striped-background` to supply an explicit color.
	striped: group(
		rule(".striped > *:nth-child(even)", {
			background_color: vars.striped.background.or(
				"color-mix(in oklch, currentColor, transparent 94%)",
			),
		}),
	),
	depth: group(
		...times(10, (i) => rule(`.z-${i}`, { z_index: i * 10 })),
		rule(".d", { __depth: "0.25px" }),
		...times(5, (i) => rule(`.d-${i}`, { __depth: `${i / 4}px` })),
		rule(".icon", {
			display: "inline-flex",
			align_items: "center",
			justify_content: "center",
			aspect_ratio: "1/1",
			line_height: "0em",
		}),
		rule(mods([".inset"], undefined, "focus", "hover", "active"), {
			__inset_shadow: `oklch(0 0 0 / 0.1)`,
			__inset_light: `oklch(1 0 0 / 0.5)`,
			border_width: vars.border.width,
			border_top_color: vars.inset.shadow,
			border_left_color: vars.inset.shadow,
			border_bottom_color: vars.inset.light,
			border_right_color: vars.inset.light,
			box_shadow: `inset 0 ${vars.depth.or("0.25px")} calc(${vars.depth.or("0.25px")} * 2) ${vars.inset.shadow}, inset 0 calc(${vars.depth.or("0.25px")} * -1) ${vars.depth.or("0.25px")} ${vars.inset.light}`,
		}),
		rule(mods([".outset", ".raised"], undefined, "focus", "hover", "active"), {
			__inset_shadow: `oklch(0 0 0 / 0.1)`,
			__inset_light: `oklch(1 0 0 / 0.5)`,
			border_width: vars.border.width,
			border_top_color: vars.inset.light,
			border_left_color: vars.inset.light,
			border_bottom_color: vars.inset.shadow,
			border_right_color: vars.inset.shadow,
			box_shadow: `0 calc(${vars.depth.or("0.25px")} * 2) calc(${vars.depth.or("0.25px")} * 3) rgb(0 0 0 / 0.12)`,
		}),
		rule(mods([".t-inset"], undefined, "focus", "hover", "active"), {
			__inset_shadow: `oklch(0 0 0 / 0.1)`,
			__inset_light: `oklch(1 0 0 / 0.5)`,
			text_shadow: `calc(${vars.depth.or("1px")} * -1) calc(${vars.depth.or("1px")} * -1) calc(${vars.depth.or("1px")} * 0.5) ${vars.inset.shadow}, ${vars.depth.or("1px")} ${vars.depth.or("1px")} calc(${vars.depth.or("1px")} * 0.5) ${vars.inset.light}`,
		}),
		rule(mods([".t-outset"], undefined, "focus", "hover", "active"), {
			__inset_shadow: `oklch(0 0 0 / 0.1)`,
			__inset_light: `oklch(1 0 0 / 0.5)`,
			text_shadow: `calc(${vars.depth.or("1px")} * -1) calc(${vars.depth.or("1px")} * -1) calc(${vars.depth.or("1px")} * 0.5) ${vars.inset.light}, ${vars.depth.or("1px")} ${vars.depth.or("1px")} calc(${vars.depth.or("1px")} * 0.5) ${vars.inset.shadow}`,
		}),
		rule(mods([".embossed"], undefined, "focus", "hover", "active"), {
			__inset_shadow: `oklch(0 0 0 / 0.1)`,
			__inset_light: `oklch(1 0 0 / 0.5)`,
			border_width: vars.border.width,
			border_top_color: vars.inset.shadow,
			border_left_color: vars.inset.shadow,
			border_bottom_color: vars.inset.light,
			border_right_color: vars.inset.light,
			box_shadow: `inset 0 ${vars.depth.or("0.25px")} calc(${vars.depth.or("0.25px")} * 2) rgb(0 0 0 / 0.12), inset 0 calc(${vars.depth.or("0.25px")} * -1) ${vars.depth.or("0.25px")} rgb(255 255 255 / 0.5)`,
		}),
	),
});
// EOF
