import css, { keyframes, motionOrigin, vars } from "../js/uicss.js";
import { colormix, softopacity, contrastPaint, mutedText } from "./colors.js";
import colors from "./colors.js";

// Structural border recipe, resolved at the painted element so local
// --border-color-* overrides (.bd-3o, semantic variants) take effect. The
// opacity term carries the softness dial (spec-003).
const bd = colormix(
	vars.border.color.base,
	vars.border.color.tint,
	vars.border.color.blend,
	softopacity(vars.border.color.opacity),
);

// The lift of an open popover over the page; a theme can tint it.
const popoverShadow = vars.popover.shadow.or("0 1px 2px rgb(9 9 11 / 0.05), 0 8px 24px rgb(9 9 11 / 0.08)");

// Danger menu labels: semantic red mixed toward the text pole in srgb, matching
// the alert/pill text recipe (raw red is ~3.6:1 on a light menu).
const menuDanger = `color-mix(in srgb, ${vars.color.danger}, ${vars.color.surface_text} 60%)`;

// Where menu styling applies: an open popover menu, a menu inside an open
// popover, or a static `.menu` in the page flow. A bare <menu> is not a menu
// surface. Items are actions and listbox options alike.
const menuRoots = "menu[popover]:popover-open, [popover]:popover-open menu, .menu";
const menu = `:is(${menuRoots})`;
const items = ":is(a, button, [role=menuitem], [role=option])";
const menuItem = `${menu} ${items}`;
const labels = ":is(span, small, strong, header, p, h1, h2, h3, h4, h5, h6)";

function pill(...rest) {
	// 4px between icon or dot and label at the 12px chip size. Never the
	// inherited --gap: a pill would space its dot like the row it sits in.
	const gap = vars.pill.gap.or("calc(4em / 12)");
	return css.nesting(
		[".pill", ".badge", ".count"],
		{},
		css.rule("&", {
			// Box
			display: "inline-flex",
			padding: vars.pill.padding,
			font_size: vars.pill.font_size,
			font_weight: "500",
			align_items: "center",
			white_space: "nowrap",
			gap: gap,
			line_height: vars.pill.line_height,
			// Border — transparent by default (borderless like the reference);
			// the outline variant re-enables it.
			border_width: "0px",
			border_style: "solid",
			border_color: "transparent",
			border_radius: "9999px",
			// Accent identifies the semantic variant; paint remains in shared
			// channels. Bare pills are a quiet neutral chip (mode-paired light
			// surface); semantic pills are tinted (below); .solid fills.
			__accent: vars.color.neutral,
			__background_color_base: vars.background.color.neutral.or(vars.color.neutral),
			__background_color_tint: vars.color.surface,
			__background_color_blend: 1.0,
			__background_color_opacity: 1.0,
			background_color: vars.pill.bg.or(vars.background.color),
			color: vars.pill.text.or(vars.color.surface_text),
		}),
		css.rule("&.dot > *:first-child:before", {
			display: "inline-block",
			content: '""',
			width: vars.pill.dot_size,
			height: vars.pill.dot_size,
			margin_right: gap,
			border_radius: "50%",
			background_color: vars.pill.dot_color.or("currentColor"),
		}),
		// Icon slot: inline svg sized to the pill font (like the label).
		css.rule("& svg", {
			width: vars.pill.icon_size,
			height: vars.pill.icon_size,
		}),
		css.rule("&.compact", {
			padding: vars.pill.padding.compact,
		}),
		css.rule("&.expanded", {
			padding: vars.pill.padding.expanded,
		}),
		// Count: opt-in circular counter chip (number badge); bare .badge
		// stays a pill-shaped text chip. `.count` is also a standalone host,
		// so badge count, pill count, and count all resolve to a circle.
		css.rule("&:where(.count)", {
			width: vars.badge.size.or("1.25rem"),
			aspect_ratio: "1",
			justify_content: "center",
			padding: "0em",
			line_height: "1",
			font_size: "0.75rem",
		}),
		// Color variants: a soft wash of the semantic color with hue-keeping
		// text (borderless; .outline adds the edge), mixed toward the text pole in srgb so it
		// clears AA on the wash (see the oklch hue-arc note under .outline).
		...colors.semantic.map((color) =>
			css.rule(css.mods("&", color), {
				__accent: vars.color[color],
			}),
		),
		css.rule(
			colors.semantic
				.filter((color) => !["neutral", "paper", "ink"].includes(color))
				.map((color) => `&.${color}:not(.count, .solid)`),
			{
				__background_color_base: vars.accent,
				__background_color_tint: "transparent",
				__background_color_blend: 0.14,
				color: vars.pill.text.or(
					`color-mix(in srgb, ${vars.accent}, ${vars.color.surface_text} 55%)`,
				),
			},
		),
		// Solid: the accent fill with a contrasting label. Counters are solid
		// by default so notification badges stay loud.
		css.rule(["&.solid", "&:where(.count):not(.neutral)"], {
			__background_color_base: vars.accent,
			__background_color_tint: vars.color.surface,
			__background_color_blend: 1.0,
			box_shadow: "none",
			// Pick the readable pole for whatever the accent fill resolves to.
			color: contrastPaint(
				vars.pill.text.or(vars.color.ink),
				vars.pill.text.or(`contrast-color(${vars.background.color})`),
			),
		}),
		css.rule("&:where(.count):not(:is(.solid, .primary, .secondary, .tertiary, .success, .info, .warning, .danger, .error, .accent))", {
			__background_color_base: vars.background.color.neutral.or(vars.color.neutral),
			color: vars.pill.text.or(vars.color.surface_text),
		}),
		// Soft: light neutral background with dark text.
		css.rule("&.soft", {
			__background_color_base: vars.color.neutral,
			__background_color_tint: vars.color.paper,
			__background_color_blend: 0.1,
			__background_color_opacity: 1.0,
			color: vars.color.ink,
			border_color: "transparent",
			box_shadow: "none",
		}),
		// Tinted: accent @ 10% background with accent-tinted text. The bare
		// accent as text fails on the near-page tint (neutral ~1.4:1 light,
		// ~2.7:1 dark); mixing toward the text pole in srgb keeps the hue and
		// reaches AA without the oklch hue-arc problem noted below.
		css.rule("&.tinted", {
			__background_color_base: vars.accent,
			__background_color_tint: "transparent",
			__background_color_blend: 0.1,
			__background_color_opacity: 1.0,
			color: vars.pill.text.or(
				`color-mix(in srgb, ${vars.accent}, ${vars.color.surface_text} 60%)`,
			),
			border_color: "transparent",
		}),
		// Outline: transparent bg with color border and mode-adjusted text.
		// NOTE: never mix a saturated accent toward the ink/paper poles in
		// oklch — hue interpolates by shortest arc (~260 for both poles), so
		// amber swings through pink (70→328) and red through magenta. The
		// border fades the accent with alpha instead; the text mixes toward
		// the text pole in srgb, which darkens/lightens without hue arcs.
		css.rule("&.outline", {
			__background_color_base: vars.accent,
			__background_color_tint: vars.color.paper,
			__background_color_blend: 1.0,
			__background_color_opacity: 0,
			// An inset ring, not a border, so an outlined pill keeps the chip size.
			box_shadow: `inset 0 0 0 1px color-mix(in oklch, ${vars.accent}, transparent 60%)`,
			color: `color-mix(in srgb, ${vars.accent}, ${vars.color.surface_text} 60%)`,
		}),
		// Semantic outline keeps its wash: an edged chip rather than a hollow one.
		css.rule(
			colors.semantic
				.filter((color) => !["neutral", "paper", "ink"].includes(color))
				.map((color) => `&.${color}.outline:not(.count, .solid)`),
			{ __background_color_opacity: 1.0 },
		),
		...rest,
	);
}

function tooltip(...rest) {
	// Host hooks: `.tooltip` class or `[data-tooltip]` attribute. The bubble
	// is `::after` (text from `attr(data-tooltip)`), the CSS triangle arrow
	// is `::before`; both share the `--accent` channel so they always match.
	// Default placement is top; `.bottom` / `.left` / `.right` reposition the
	// pair and flip the triangle. Semantic color classes drive `--accent`,
	// the label clears via `contrast-color()`.
	const hosts = [".tooltip", "[data-tooltip]"];
	const bubble = hosts.map((h) => `${h}::after`);
	const arrow = hosts.map((h) => `${h}::before`);
	const withMod = (mod) => hosts.map((h) => `${h}${mod}`);
	const bubbleMod = (mod) => withMod(mod).map((h) => `${h}::after`);
	const arrowMod = (mod) => withMod(mod).map((h) => `${h}::before`);
	const show = (pseudos) =>
		pseudos.flatMap((p) => [`${p}:is(:hover, :focus-visible)::after`, `${p}:is(:hover, :focus-visible)::before`]);
	const arrowSize = vars.tooltip.arrow.or("0.35rem");
	const gap = vars.tooltip.gap.or("0.5rem");
	const outlineEdge = `${vars.border.width.or("1px")} solid ${vars.accent}`;
	const outlineArrow = (placement = "") =>
		hosts.map((h) => `${h}${placement}.outline::before`);
	const outlineShow = (placement = "") =>
		hosts.map((h) => `${h}${placement}.outline:is(:hover, :focus-visible)::before`);
	const showTransform = {
		top: "translate(-50%, 0)",
		bottom: "translate(-50%, 0)",
		left: "translate(0, -50%)",
		right: "translate(0, -50%)",
	};
	return css.group(
		css.rule(hosts, {
			position: "relative",
			__accent: vars.color.surface_text,
		}),
		// Bubble: top placement by default.
		css.rule(bubble, {
			content: "attr(data-tooltip)",
			position: "absolute",
			z_index: "10",
			bottom: `calc(100% + ${gap} + ${arrowSize})`,
			left: "50%",
			width: "max-content",
			max_width: vars.tooltip.max_width.or("min(20rem, 80vw)"),
			padding: vars.tooltip.padding.or("0.35rem 0.5rem"),
			border_radius: vars.tooltip.radius.or(vars.border.radius[1]),
			background_color: vars.accent,
			// Label hook. Unset, ink sticks where contrast-color() is
			// unsupported and the painted layer wins where it is.
			color: contrastPaint(
				vars.tooltip.color.or(vars.color.ink),
				vars.tooltip.color.or(`contrast-color(${vars.accent})`),
			),
			font_size: vars.tooltip.font_size.or("0.8em"),
			line_height: "1.25",
			text_align: "center",
			white_space: "normal",
			opacity: "0",
			pointer_events: "none",
			transform: "translate(-50%, 0.2rem)",
			transition: "opacity 120ms ease, transform 120ms ease",
		}),
		// Arrow: border triangle pointing down (bubble sits above the host).
		css.rule(arrow, {
			content: '""',
			position: "absolute",
			z_index: "10",
			bottom: `calc(100% + ${gap})`,
			left: "50%",
			width: "0",
			height: "0",
			border_left: `${arrowSize} solid transparent`,
			border_right: `${arrowSize} solid transparent`,
			border_top: `${arrowSize} solid ${vars.accent}`,
			opacity: "0",
			pointer_events: "none",
			transform: "translate(-50%, 0.2rem)",
			transition: "opacity 120ms ease, transform 120ms ease",
		}),
		css.rule(show(hosts), {
			opacity: "1",
			transform: showTransform.top,
		}),
		// Bottom: bubble below the host, triangle pointing up.
		css.rule(bubbleMod(".bottom"), {
			bottom: "auto",
			top: `calc(100% + ${gap} + ${arrowSize})`,
			transform: "translate(-50%, -0.2rem)",
		}),
		css.rule(arrowMod(".bottom"), {
			bottom: "auto",
			top: `calc(100% + ${gap})`,
			border_top: "0 solid transparent",
			border_bottom: `${arrowSize} solid ${vars.accent}`,
			transform: "translate(-50%, -0.2rem)",
		}),
		css.rule(show(withMod(".bottom")), {
			transform: showTransform.bottom,
		}),
		// Left: bubble before the host, triangle pointing right.
		css.rule(bubbleMod(".left"), {
			bottom: "auto",
			left: "auto",
			right: `calc(100% + ${gap} + ${arrowSize})`,
			top: "50%",
			transform: "translate(0.2rem, -50%)",
		}),
		css.rule(arrowMod(".left"), {
			bottom: "auto",
			left: "auto",
			right: `calc(100% + ${gap})`,
			top: "50%",
			border_top: `${arrowSize} solid transparent`,
			border_bottom: `${arrowSize} solid transparent`,
			border_left: `${arrowSize} solid ${vars.accent}`,
			border_right: "0 solid transparent",
			transform: "translate(0.2rem, -50%)",
		}),
		css.rule(show(withMod(".left")), {
			transform: showTransform.left,
		}),
		// Right: bubble after the host, triangle pointing left.
		css.rule(bubbleMod(".right"), {
			bottom: "auto",
			left: `calc(100% + ${gap} + ${arrowSize})`,
			top: "50%",
			transform: "translate(-0.2rem, -50%)",
		}),
		css.rule(arrowMod(".right"), {
			bottom: "auto",
			left: `calc(100% + ${gap})`,
			top: "50%",
			border_top: `${arrowSize} solid transparent`,
			border_bottom: `${arrowSize} solid transparent`,
			border_right: `${arrowSize} solid ${vars.accent}`,
			border_left: "0 solid transparent",
			transform: "translate(-0.2rem, -50%)",
		}),
		css.rule(show(withMod(".right")), {
			transform: showTransform.right,
		}),
		// Sizes set the bubble font; padding and the arrow are em-driven
		// through the tokens so they scale along.
		css.rule(bubbleMod(".small"), {
			font_size: vars.tooltip.font_size.small.or("0.7em"),
		}),
		css.rule(bubbleMod(".large"), {
			font_size: vars.tooltip.font_size.large.or("0.95em"),
		}),
		css.rule(bubbleMod(".compact"), {
			padding: vars.tooltip.padding.compact.or("0.2rem 0.4rem"),
		}),
		// .squared matches the shared radius utility; .square is kept for
		// bubbles but collides with the layout shape helper on text hosts.
		css.rule(bubbleMod(".square"), {
			border_radius: "0",
		}),
		css.rule(bubbleMod(".squared"), {
			border_radius: "0",
		}),
		// Outline: opaque surface bubble with an accent edge. The arrow
		// cannot stay a border triangle (a triangle has no hollow outline),
		// so it becomes a square rotated 45 degrees, centered on the bubble
		// edge and painted above it: the two outward borders continue the
		// bubble edge while the bubble hides the inner half. Outward border
		// pairs per placement: top -> right+bottom, bottom -> top+left,
		// left -> top+right, right -> bottom+left. The edge reads
		// `--accent`, so semantic colors recolor it with no extra rules.
		css.rule(bubbleMod(".outline"), {
			background_color: vars.color.surface,
			color: vars.color.surface_text,
			border_width: vars.border.width.or("1px"),
			border_style: "solid",
			border_color: vars.accent,
		}),
		css.rule(outlineArrow(), {
			width: arrowSize,
			height: arrowSize,
			background_color: vars.color.surface,
			border_top: "0 solid transparent",
			border_right: outlineEdge,
			border_bottom: outlineEdge,
			border_left: "0 solid transparent",
			left: "50%",
			bottom: `calc(100% + ${gap} + ${arrowSize} / 2)`,
			z_index: "11",
			transform: "translate(-50%, 0.2rem) rotate(45deg)",
		}),
		css.rule(outlineShow(), {
			transform: "translate(-50%, 0) rotate(45deg)",
		}),
		css.rule(outlineArrow(".bottom"), {
			bottom: "auto",
			top: `calc(100% + ${gap} + ${arrowSize} / 2)`,
			border_top: outlineEdge,
			border_right: "0 solid transparent",
			border_bottom: "0 solid transparent",
			border_left: outlineEdge,
			z_index: "11",
			transform: "translate(-50%, -0.2rem) rotate(45deg)",
		}),
		css.rule(outlineShow(".bottom"), {
			transform: "translate(-50%, 0) rotate(45deg)",
		}),
		css.rule(outlineArrow(".left"), {
			bottom: "auto",
			left: "auto",
			right: `calc(100% + ${gap} + ${arrowSize} / 2)`,
			top: "50%",
			border_top: outlineEdge,
			border_right: outlineEdge,
			border_bottom: "0 solid transparent",
			border_left: "0 solid transparent",
			z_index: "11",
			transform: "translate(0.2rem, -50%) rotate(45deg)",
		}),
		css.rule(outlineShow(".left"), {
			transform: "translate(0, -50%) rotate(45deg)",
		}),
		css.rule(outlineArrow(".right"), {
			bottom: "auto",
			left: `calc(100% + ${gap} + ${arrowSize} / 2)`,
			top: "50%",
			border_top: "0 solid transparent",
			border_right: "0 solid transparent",
			border_bottom: outlineEdge,
			border_left: outlineEdge,
			z_index: "11",
			transform: "translate(-0.2rem, -50%) rotate(45deg)",
		}),
		css.rule(outlineShow(".right"), {
			transform: "translate(0, -50%) rotate(45deg)",
		}),
		// Color variants: the accent fills bubble and arrow together.
		...colors.semantic.map((color) =>
			css.rule(withMod(`.${color}`), {
				__accent: vars.color[color],
			}),
		),
		...rest,
	);
}

function buttongroup(...rest) {
	return css.group(
		css.rule(".buttons", {
			display: "inline-flex",
			gap: "1px",
			padding: "0",
			margin: "0",
			list_style: "none",
		}),
		css.rule(".buttons > *", { display: "flex" }),
		css.rule(".buttons > * > :not(:first-child)", { margin_left: "0" }),
		// Icon buttons take the row height of their text siblings (any size
		// step) and stay square, instead of their own shorter 2em box.
		css.rule(".buttons > * > .icon", {
			align_self: "stretch",
			height: "auto",
			width: "auto",
			min_height: "2em",
		}),
		css.rule(".buttons > *:not(:first-child) > *", {
			margin_left: "0",
			border_top_left_radius: "0",
			border_bottom_left_radius: "0",
		}),
		css.rule(".buttons > *:not(:last-child) > *", {
			border_top_right_radius: "0",
			border_bottom_right_radius: "0",
		}),
		css.rule(".buttons.outline", { gap: "0" }),
		css.rule(".buttons.outline > * > *", {
			border_left_width: "0",
		}),
		css.rule(".buttons.outline > *:first-child > *", {
			border_left_width: vars.control.border.width.or("1px"),
		}),
		...rest,
	);
}

function divider() {
	return css.group(
		css.rule(".divider", {
			position: "relative",
			display: "flex",
			flex: "0 0 auto",
			align_self: "stretch",
			align_items: "center",
			justify_content: "center",
			width: vars.divider.width.or("1px"),
			background_color: bd,
			cursor: "col-resize",
			touch_action: "none",
		}),
		// A wider pseudo-element makes the 1px separator practical to drag.
		css.rule(".divider::after", {
			content: '""',
			position: "absolute",
			top: "0",
			bottom: "0",
			left: "50%",
			width: vars.divider.hit.width.or("0.5rem"),
			transform: "translateX(-50%)",
		}),
		css.rule(".divider > .handle", {
			position: "relative",
			z_index: "1",
			// The divider is a 1px flex container: without this the handle
			// shrinks to the divider's width instead of keeping its own size.
			flex: "none",
			width: vars.divider.handle.width.or("5px"),
			height: vars.divider.handle.height.or("1.5rem"),
			border_radius: vars.divider.handle.radius.or("999px"),
			background_color: bd,
		}),
		css.rule(".divider:focus-visible", {
			outline: `${vars.control.outline.width.or("2px")} solid var(--focus-ring-color)`,
			outline_offset: "2px",
		}),
		css.rule([".divider.horizontal", ".divider[aria-orientation=horizontal]"], {
			align_self: "auto",
			width: "auto",
			height: vars.divider.width.or("1px"),
			cursor: "row-resize",
		}),
		css.rule(
			[".divider.horizontal::after", ".divider[aria-orientation=horizontal]::after"],
			{
				top: "50%",
				bottom: "auto",
				left: "0",
				right: "0",
				width: "auto",
				height: vars.divider.hit.width.or("0.5rem"),
				transform: "translateY(-50%)",
			},
		),
		css.rule(
			[
				".divider.horizontal > .handle",
				".divider[aria-orientation=horizontal] > .handle",
			],
			{
				width: vars.divider.handle.height.or("1.5rem"),
				height: vars.divider.handle.width.or("5px"),
			},
		),
	);
}

function toast(...rest) {
	return css.group(
		// Compact by default: a 0.875em body sized to its content (the em
		// padding, gap and radius all scale with the font size, so the
		// shared .small / .large text sizes resize the whole toast).
		css.rule(".toast", {
			display: "grid",
			gap: "0.25em",
			width: "fit-content",
			max_width: "100%",
			min_width: "14em",
			box_sizing: "border-box",
			font_size: "0.875em",
			line_height: "1.35",
			padding: vars.toast.padding.or("0.625em 0.875em"),
			border: `1px solid ${bd}`,
			border_radius: vars.toast.radius.or("0.5em"),
			background_color: vars.color.surface,
			color: vars.color.surface_text,
			box_shadow: "0 0.5em 1.5em rgb(41 37 34 / 0.12)",
		}),
		css.rule(".toast > strong", { font_weight: "600" }),
		css.rule(".toast > :not(strong, button, .button)", {
			color: `color-mix(in oklch, ${vars.color.surface_text}, ${vars.color.surface} 30%)`,
		}),
		// Actions keep their natural size at the end of the row instead of
		// stretching across the grid cell.
		css.rule([".toast > button", ".toast > .button", ".toast > a.button"], {
			justify_self: "end",
			margin_top: "0.25em",
		}),
		// An outlined action inside a toast takes the soft decorative edge, not
		// the full-strength control edge, which is heavy on a small surface.
		css.rule([".toast > button.outline", ".toast > .button.outline"], {
			border_color: bd,
		}),
		css.rule(".toasts", {
			position: "fixed",
			z_index: "10",
			top: "1em",
			right: "1em",
			display: "grid",
			gap: "0.5em",
		}),
		...rest,
	);
}

function status(...rest) {
	return css.nesting(
		[".status"],
		{},
		css.rule("&", {
			// Box
			display: "inline-flex",
			padding: vars.status.padding.or("2px"),
			font_size: "inherit",
			gap: "0.25em",
			// Border
			border_width: vars.status.border.size.or("0px"),
			border_radius: vars.status.border.radius.or("1em"),
			__accent: vars.status.color.base.or(vars.color.neutral),
			border_color: colors.mixed(
				vars.accent,
				vars.status.color.tint.or(vars.color.paper),
				0.5,
				1.0,
			),
			background_color: colors.mixed(
				vars.color.neutral,
				vars.color.paper,
				0.5,
				0.3,
			),
			color: contrastPaint(vars.color.ink, `contrast-color(${vars.accent})`),
		}),
		// Color variants
		...colors.semantic.map((color) =>
			css.rule(css.mods(["&", "& > *"], color), {
				__accent: vars.color[color],
			}),
		),
		css.rule("& > *", {
			display: "inline-block",
			border_radius: vars.status.border.radius.or("1em"),
			width: "2em",
			height: "0.25em",
			background_color: colors.mixed(
				vars.accent,
				vars.status.color.tint.or(vars.color.paper),
				1.0,
				1.0,
			),
		}),
		css.rule("&.outline > *", {
			background_color: "transparent",
			border_width: vars.status.border.size.or("1px"),
			border_color: colors.mixed(
				vars.accent,
				vars.status.color.tint.or(vars.color.paper),
				1.0,
				1.0,
			),
		}),
		...rest,
	);
}

// Vertical timeline: a list whose items sit on a rail, each marked by a dot.
// Order is the author's choice (newest first for activity logs). A semantic
// color on an item colors its dot; `--timeline-*` tune the geometry.
function timeline(...rest) {
	const indent = vars.timeline.indent.or("1.75em");
	const dot = vars.timeline.dot.size.or("0.625em");
	const top = vars.timeline.dot.top.or("0.35em");
	const railGap = vars.timeline.rail.gap.or("0.375em");
	return css.nesting(
		[".timeline"],
		{},
		css.rule("&", {
			list_style: "none",
			margin: "0",
			padding: "0",
		}),
		css.rule("& > *", {
			position: "relative",
			padding_left: indent,
			padding_bottom: vars.timeline.gap.or("1.75em"),
			__accent: vars.timeline.color.or(vars.color.neutral),
		}),
		css.rule("& > *:last-child", {
			padding_bottom: "0",
		}),
		// Dot, centred on the rail.
		css.rule("& > *::before", {
			content: '""',
			position: "absolute",
			left: "0.125em",
			top,
			width: dot,
			height: dot,
			border_radius: "50%",
			background_color: vars.accent,
		}),
		// Rail, from below this dot to above the next one, with the same gap
		// at both ends: the next dot sits `top` into its item, so the rail
		// reaches past this item's bottom by that offset, less the gap.
		// --timeline-rail-gap 0 draws a continuous path (steppers).
		css.rule("& > *:not(:last-child)::after", {
			content: '""',
			position: "absolute",
			left: `calc(0.125em + ${dot} / 2 - 0.5px)`,
			top: `calc(${top} + ${dot} + ${railGap})`,
			bottom: `calc(${railGap} - ${top})`,
			width: "1px",
			background_color: bd,
		}),
		// Stepper: a timeline that marks its current item aria-current="step".
		// Only the current step is marked: the items before it are done, the
		// ones after it upcoming. Steps are a tight, connected path with
		// 1em markers centred on the first line.
		css.rule("&:has(> [aria-current=step])", {
			__timeline_gap: "0.875em",
			__timeline_indent: "1.625em",
			__timeline_dot_size: "1em",
			__timeline_dot_top: `calc((1lh - ${dot}) / 2)`,
			__timeline_rail_gap: "0em",
		}),
		css.rule(["& > :has(~ [aria-current=step])", "& > [aria-current=step]"], {
			__accent: vars.timeline.active.or(vars.color.primary),
		}),
		// Done: an accent disc with the check cut out (a mask, so the surface
		// shows through and any accent or mode keeps the mark legible), and
		// the travelled rail in the accent.
		css.rule("& > :has(~ [aria-current=step])::before", {
			mask: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cmask id='m'%3E%3Crect width='16' height='16' fill='white'/%3E%3Cpath d='M4.75 8.25l2.25 2.25 4.25-4.5' fill='none' stroke='black' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/mask%3E%3Ccircle cx='8' cy='8' r='8' fill='white' mask='url(%23m)'/%3E%3C/svg%3E") center / 100% no-repeat`,
		}),
		css.rule("& > :has(~ [aria-current=step])::after", {
			background_color: vars.accent,
		}),
		// Current: an accent ring around a centre dot.
		css.rule("& > [aria-current=step]::before", {
			background: `radial-gradient(circle, ${vars.accent} 0 28%, transparent 32%)`,
			box_shadow: `inset 0 0 0 1.5px ${vars.accent}`,
		}),
		// Upcoming: a hollow ring on the surface.
		css.rule("& > [aria-current=step] ~ *::before", {
			background: vars.color.surface,
			box_shadow: `inset 0 0 0 1.5px ${bd}`,
		}),
		// Semantic items come last so one step can still be recolored
		// (li.danger for a section that needs attention).
		...colors.semantic.map((color) =>
			css.rule(`& > .${color}`, { __accent: vars.color[color] }),
		),
		...rest,
	);
}

// Corner radii for an anchored popover, in tl/tr/br/bl order; `true` squares
// that corner.
const popoverCorners = (...square) =>
	square.map((flat) => (flat ? "0px" : String(vars.popover.radius.or("0.375em")))).join(" ");

function popover(...rest) {
	// Any popover opens next to the control that invoked it (its implicit
	// anchor), not at the viewport origin the margin reset would leave it at.
	// Zero specificity, so a popover placed by hand still wins.
	return css.nesting(
		[".popover", ":where([popover]:not(dialog))"],
		{},
		css.rule("&", {
			position: "fixed",
			position_anchor: vars.popover.anchor.or("auto"),
			position_area: vars.popover.area.or("block-end span-inline-end"),
			position_try_fallbacks: vars.popover.fallbacks.or(
				"flip-block, flip-inline, flip-block flip-inline",
			),
		}),
		// Only show when used as a native popover that is open (or non-popover .popover)
		css.rule("&:popover-open, &:not([popover])", {
			display: "block",
		}),
		...rest,
	);
}
function card(...rest) {
	return css.nesting(
		[".card", ".panel"],
		{},
		css.rule("&", {
			padding: vars.card.padding.or("1em"),
			// Cards are raised: one step off the page with a resting shadow.
			// Re-pointing --color-surface lets content recipes (muted text,
			// fields, selected tabs) resolve against the card, not the page.
			__color_surface: vars.color.raised,
			box_shadow: vars.card.shadow.or("none"),
			__accent: vars.card.color.base.or(vars.color.neutral),
			__background_color_base: vars.accent,
			__background_color_tint: vars.card.color.tint.or(vars.color.surface),
			__background_color_blend: vars.card.color.blend.or(0.1),
			__background_color_opacity: vars.card.color.alpha.or(1.0),
			__background_color: colormix(
				vars.background.color.base,
				vars.background.color.tint,
				vars.background.color.blend,
				vars.background.color.opacity,
			),
			// Container family ships softer edges (spec-003); the theme restores
			// via --container-border-softness, the global dial still reaches in.
			__border_softness_cap: vars.border.container_softness.or(0.75),
			// Border
			border_width: vars.card.border.width.or("1px"),
			border_radius: vars.card.border.radius.or("0.5em"),
			border_color: bd,
			// Background
			background_color: vars.background.color,
		}),
		// Color variants: identity tints the surface and edge from the accent.
		// The border fades the semantic color with alpha (blend 1 collapses to
		// the pure color, opacity carries the softness) — mixing it toward the
		// surface pole in oklch would swing hues through the shortest arc
		// (green→teal, red→magenta) against the blue-ish ink pole in dark mode.
		...colors.semantic.map((color) =>
			css.rule(css.mods("&", color), {
				__accent: vars.color[color],
				__border_color_base: vars.color[color],
				__border_color_blend: 1.0,
				__border_color_opacity: 0.65,
			}),
		),
		...rest,
	);
}

function breadcrumbs() {
	return css.group(
		css.rule(".breadcrumbs", {
			display: "inline-flex",
			flex_wrap: "wrap",
		}),
		css.rule(".breadcrumbs > li", {
			display: "fleX",
			align_items: "center",
		}),
		css.rule(".breadcrumbs > li + ::before", {
			content: '""',
			opacity: 0.4,
			border_top: "1px solid",
			border_right: "1px solid",
			width: ".375rem",
			height: ".375rem",
			margin_left: ".5rem",
			margin_right: ".75rem",
			display: "block",
			rotate: "45deg",
		}),
	);
}

function section() {
	const border = bd;
	const background = (blend) =>
		colormix(
			vars.background.color.base,
			vars.background.color.tint,
			blend,
			vars.background.color.opacity,
		);
	const radius = vars.section.border.radius.or(vars.border.radius[1]);
	return css.group(
		css.rule("details.section", {
			border: `1px solid ${border}`,
			border_radius: `${radius}`,
			margin_bottom: vars.section.margin.or(vars.margin[2]),
		}),

		css.rule("details.section > summary", {
			display: "flex",
			align_items: "center",
			gap: vars.section.summary.gap.or(vars.gap[1]),
			cursor: "pointer",
			user_select: "none",
			padding: vars.section.summary.padding.or(`${vars.pad[2]}`),
			background_color: background(0.7),
			border_radius: `${radius} ${radius} 0 0`,
			font_weight: "inherit",
			transition: "background-color 0.2s ease",
		}),

		// Hover raises elevation instead of tinting the header
		// (AL shadow-sm -> shadow-md).
		css.rule("details.section:where(:hover)", {
			box_shadow: `calc(${vars.shadow.x} * 2) calc(${vars.shadow.y} * 2) calc(${vars.shadow.spread} * 2) ${vars.shadow.color}`,
		}),

		// Marker: border-drawn chevron pointing down, rotating to up when
		// open (AL rotates its svg chevron 180deg over 300ms). Glyph box
		// 0.75em with ~0.12em stroke ≈ the AL 12px/2px chevron inside a
		// 24px icon slot.
		css.rule("details.section > summary:after", {
			content: '""',
			display: "inline-block",
			margin_left: "auto",
			width: vars.section.marker.size.or("0.75em"),
			height: vars.section.marker.size.or("0.75em"),
			border_right: `${vars.section.marker.stroke.or("max(2px, 0.12em)")} solid currentColor`,
			border_bottom: `${vars.section.marker.stroke.or("max(2px, 0.12em)")} solid currentColor`,
			transform: "rotate(45deg)",
			transform_origin: motionOrigin,
			transition: `transform ${vars.motion.duration.base} ${vars.motion.easing.out}`,
		}),

		css.rule("details.section[open] > summary:after", {
			transform: "rotate(225deg)",
		}),
		// Closed item is a full rounded card. Open body keeps the bottom radius
		// so the fill does not square the corners off.
		css.rule("details.section:not([open]) > summary", {
			border_radius: `${radius}`,
		}),
		// A summary icon replaces the border caret and turns the short way.
		css.rule("details.section:has(> summary :is(ui-icon, svg)) > summary:after", {
			display: "none",
		}),
		css.rule("details.section > summary :is(ui-icon, svg)", {
			margin_left: "auto",
			flex_shrink: "0",
			transition: `rotate ${vars.motion.duration.base} ${vars.motion.easing.out}`,
		}),
		css.rule("details.section[open] > summary :is(ui-icon, svg)", {
			rotate: "-180deg",
		}),

		css.rule("details.section > *:not(summary)", {
			padding: vars.section.body.padding.or(`${vars.pad[2]}`),
			border_bottom_left_radius: `${radius}`,
			border_bottom_right_radius: `${radius}`,
			// Body reads as the same surface as the header (AL: white panel
			// on a white item). Both compose through the shared background
			// channels, so setting --background-color-* on the details (or
			// an ancestor, custom props inherit through shadow boundaries)
			// retints header and body together; a .bg-* class on a wrapper
			// element around the composite works the same way.
			background_color: background(0.7),
		}),
	);
}

function panels() {
	return css.group(
		css.rule(".panels", {
			width: "100%",
			position: "relative",
			overflow: "clip",
			__panels_current: "0",
			__panels_count: "2",
		}),

		css.rule(".panels > .horizontal", {
			position: "relative",
			display: "grid",
			grid_template_columns: `repeat(${vars.panels.count}, 1fr)`,
			align_items: "stretch",
			left: `calc(-100% * ${vars.panels.current})`,
			width: `calc(100% * ${vars.panels.count})`,
			min_width: "100%",
			height: "100%",
			transition: `left ${vars.motion.duration.base} ${vars.motion.easing.soft}`,
		}),

		css.rule(".panels > .horizontal > *", {
			height: "100%",
			max_height: "100%",
			min_height: "100%",
			overflow: "auto",
			border: "0px solid transparent",
			box_sizing: "border-box",
		}),

		css.rule(".panels > .vertical", {
			position: "relative",
			display: "grid",
			grid_template_rows: `repeat(${vars.panels.count}, 1fr)`,
			top: `calc(-100% * ${vars.panels.current})`,
			height: `calc(100% * ${vars.panels.count})`,
			min_height: "100%",
			width: "100%",
			transition: `top ${vars.motion.duration.base} ${vars.motion.easing.soft}`,
		}),

		css.rule(".panels > .vertical > *", {
			height: "100%",
			max_height: "100%",
			min_height: "100%",
			overflow: "auto",
			border: "0px solid transparent",
			box_sizing: "border-box",
		}),

		css.rule('.panels[data-panels="2"]', {
			__panels_count: "2",
		}),

		css.rule('.panels[data-panels="3"]', {
			__panels_count: "3",
		}),

		css.rule('.panels[data-panels="4"]', {
			__panels_count: "4",
		}),

		css.rule('.panels[data-panels="5"]', {
			__panels_count: "5",
		}),

		css.rule('.panels[data-panels="6"]', {
			__panels_count: "6",
		}),

		css.rule('.panels[data-panel="0"]', {
			__panels_current: "0",
		}),

		css.rule('.panels[data-panel="1"]', {
			__panels_current: "1",
		}),

		css.rule('.panels[data-panel="2"]', {
			__panels_current: "2",
		}),

		css.rule('.panels[data-panel="3"]', {
			__panels_current: "3",
		}),

		css.rule('.panels[data-panel="4"]', {
			__panels_current: "4",
		}),

		css.rule('.panels[data-panel="5"]', {
			__panels_current: "5",
		}),
	);
}

function tree() {
	return css.group(
		css.rule("details.tree", {
			__tree_indent: "1em",
		}),
		// Rows are unruled by default; .lined on a tree rules the rows below it
		// (and sibling lined roots) with a light hairline, --tree-border-opacity.
		css.rule(["details.tree.lined details.tree", "details.tree.lined ~ details.tree.lined"], {
			border_top: `1px solid ${colormix(
				vars.border.color.base,
				vars.border.color.tint,
				vars.border.color.blend,
				softopacity(vars.tree.border.opacity.or(0.12)),
			)}`,
		}),
		css.rule("details.tree summary", {
			cursor: "pointer",
			user_select: "none",
			padding: `${vars.pad[1]}`,
			padding_left: `calc(${vars.tree.depth} * ${vars.tree.indent})`,
		}),

		css.rule("details.tree>summary:before", {
			display: "inline-flex",
			align_items: "center",
			justify_content: "center",
			aspect_ratio: 1,
			width: "1em",
			content: "'·'",
		}),

		css.rule("details.tree>summary[data-icon]:before", {
			content: "attr(data-icon)",
		}),

		css.rule("details.tree:has(details)>summary:before", {
			content: "'▸'",
		}),

		css.rule("details.tree[open]:has(details)>summary:before", {
			transform: "rotate(90deg)",
		}),

		css.rule("details.tree details", {
			__tree_depth: 1,
		}),
		css.rule("details.tree details details", {
			__tree_depth: 2,
		}),

		css.rule("details.tree details details details", {
			__tree_depth: 3,
		}),

		css.rule("details.tree details details details details", {
			__tree_depth: 4,
		}),

		css.rule("details.tree details details details details details", {
			__tree_depth: 5,
		}),
	);
}

function alert() {
	return css.group(
		// A leading title or icon sits clear of the message that follows it.
		css.rule(".alert > strong:first-child", {
			font_weight: "600",
			margin_inline_end: "0.125em",
		}),
		css.rule([".alert > svg", ".alert > iconify-icon"], {
			display: "inline-block",
			vertical_align: "-0.125em",
			margin_inline_end: "0.5em",
		}),
		// Regular alerts carry a background: a faint wash of the semantic color
		// (neutral for a plain alert) on a transparent 1px edge, so the box is
		// the same size as the outlined .ghost/.outline variant.
		// A theme with its own pairs of wash and text sets them with
		// --alert-bg / --alert-text, as pills take --pill-bg / --pill-text.
		css.rule(".alert", {
			display: "block",
			font_size: "0.875em",
			padding: vars.alert.padding,
			border_width: "1px",
			border_style: "solid",
			border_radius: vars.alert.border.radius,
			border_color: "transparent",
			background_color: vars.alert.bg.or(`color-mix(in oklch, ${vars.color.neutral}, transparent 85%)`),
			color: vars.alert.text.or(vars.color.surface_text),
		}),
		// Mix toward the text pole in srgb so the label keeps the semantic hue
		// but clears AA on the pale tint (raw success/warning on a light tint
		// is ~2:1).
		...[
			["success", vars.color.success],
			["warning", vars.color.warning],
			["danger", vars.color.danger],
			["error", vars.color.error],
			["info", vars.color.info],
		].map(([name, color]) =>
			css.rule(`.alert.${name}`, {
				background_color: vars.alert.bg.or(`color-mix(in oklch, ${color}, transparent 88%)`),
				color: vars.alert.text.or(`color-mix(in srgb, ${color}, ${vars.color.surface_text} 60%)`),
			}),
		),
		// .ghost / .outline: no fill, a visible edge (semantic when colored).
		...[
			["success", vars.color.success],
			["warning", vars.color.warning],
			["danger", vars.color.danger],
			["error", vars.color.error],
			["info", vars.color.info],
		].map(([name, color]) =>
			css.rule([`.alert.ghost.${name}`, `.alert.outline.${name}`], {
				__accent: color,
				background_color: "transparent",
				border_color: `${color}`,
				color: `color-mix(in srgb, ${color}, ${vars.color.surface_text} 60%)`,
			}),
		),
		css.rule([".alert.ghost", ".alert.outline"], {
			__accent: vars.color.neutral,
			background_color: "transparent",
			border_color: bd,
			color: vars.color.surface_text,
		}),
		css.rule(
			":where(.alert.outline) :where(input, textarea, select, .input, .textarea, .select):not(.colored)",
			{
			color: "inherit",
			},
		),
	);
}

function avatar() {
	return css.group(
		css.rule([".avatar", "figure[data-avatar]"], {
			display: "inline-grid",
			place_items: "center",
			aspect_ratio: 1,
			width: vars.avatar.size,
			height: vars.avatar.size,
			margin: "0",
			overflow: "clip",
			border_radius: "50%",
			background_color: `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} 82%)`,
			color: `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface_text} 52%)`,
			font_weight: "600",
		}),
		// Initials are marked up as <abbr title>; drop the UA dotted underline.
		css.rule([".avatar abbr", "figure[data-avatar] abbr"], {
			text_decoration: "none",
		}),
		css.rule([".avatar img", "figure[data-avatar] img"], {
			width: "100%",
			height: "100%",
			object_fit: "cover",
		}),
		css.rule([".avatar.small", "figure[data-avatar].small"], {
			width: vars.avatar.small,
			height: vars.avatar.small,
		}),
		css.rule([".avatar.large", "figure[data-avatar].large"], {
			width: vars.avatar.large,
			height: vars.avatar.large,
		}),
		// A group size applies to every avatar in it; an avatar's own size still wins.
		css.rule(":where(.avatars.small) > :is(.avatar, figure[data-avatar])", {
			width: vars.avatar.small,
			height: vars.avatar.small,
		}),
		css.rule(":where(.avatars.large) > :is(.avatar, figure[data-avatar])", {
			width: vars.avatar.large,
			height: vars.avatar.large,
		}),
		css.rule(".avatars", { display: "flex", padding_left: "0.35rem" }),
		css.rule(".avatars > :is(.avatar, figure[data-avatar])", {
			margin_left: "-0.35rem",
			border: `2px solid ${vars.color.surface}`,
		}),
	);
}

function attachment() {
	const muted = `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} 82%)`;
	const description = `color-mix(in oklch, ${vars.color.surface_text}, ${vars.color.surface} 40%)`;
	return css.group(
		css.rule(".attachment", {
			position: "relative",
			display: "flex",
			flex_wrap: "wrap",
			align_items: "center",
			gap: "0.75em",
			width: "fit-content",
			max_width: "100%",
			min_width: "0",
			padding: "0.625em",
			// Soft surface: a faint neutral fill with a transparent edge, so the
			// tile reads as a card without a drawn outline. Idle (drop zone)
			// and error are the only states that draw an edge.
			border: "1px solid transparent",
			border_radius: "0.75em",
			background_color: muted,
			color: vars.color.surface_text,
			font_size: "0.875em",
		}),
		css.rule(".attachment:has(> a, > button)", { cursor: "pointer" }),
		css.rule(".attachment:has(> a, > button):hover", {
			background_color: `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} 70%)`,
		}),
		// Edge on demand: hover (clickable tiles), selection, or always with
		// .outline. The edge is a hairline, so the tile does not change size.
		css.rule(".attachment:has(> a, > button, > .trigger):hover", {
			border_color: bd,
		}),
		css.rule(
			[".attachment.outline", ".attachment[aria-selected=true]", ".attachment[data-state=selected]"],
			{ border_color: bd },
		),
		css.rule([".attachment[aria-selected=true]", ".attachment[data-state=selected]"], {
			border_color: vars.color.primary,
		}),
		css.rule(".attachment:focus-within", {
			outline: `${vars.control.outline.width.or("2px")} solid var(--focus-ring-color)`,
			outline_offset: "2px",
		}),
		// Media
		css.rule(".attachment .media", {
			display: "flex",
			flex: "none",
			align_items: "center",
			justify_content: "center",
			width: "2.75em",
			aspect_ratio: "1",
			overflow: "clip",
			border_radius: "0.5em",
			background_color: vars.color.surface,
			color: description,
		}),
		css.rule(".attachment .media > img", {
			width: "100%",
			height: "100%",
			object_fit: "cover",
		}),
		// Content
		css.rule(".attachment .content", {
			flex: "1 1 auto",
			min_width: "0",
			line_height: "1.25",
		}),
		css.rule(".attachment .title", {
			display: "block",
			overflow: "hidden",
			text_overflow: "ellipsis",
			white_space: "nowrap",
			font_weight: "600",
		}),
		css.rule(".attachment .description", {
			display: "block",
			overflow: "hidden",
			text_overflow: "ellipsis",
			white_space: "nowrap",
			font_size: "0.75em",
			color: description,
		}),
		// Actions
		css.rule(".attachment .actions", {
			position: "relative",
			z_index: "2",
			display: "flex",
			flex: "none",
			align_items: "center",
			gap: "0.25rem",
		}),
		css.rule(".attachment .action", {
			display: "inline-flex",
			align_items: "center",
			justify_content: "center",
			width: "1.75em",
			height: "1.75em",
			padding: "0",
			border: "0",
			border_radius: "0.5em",
			background: "transparent",
			color: "inherit",
			cursor: "pointer",
		}),
		css.rule(".attachment .action:hover", {
			background_color: `color-mix(in oklch, ${vars.color.neutral}, transparent 70%)`,
		}),
		// Optional whole-attachment trigger.
		css.rule(".attachment .trigger", {
			position: "absolute",
			inset: "0",
			z_index: "1",
			border: "0",
			background: "transparent",
			cursor: "pointer",
		}),
		// States
		css.rule(".attachment[data-state=idle]", {
			border_style: "dashed",
			border_color: bd,
			background_color: "transparent",
		}),
		// Error: tinted danger surface with a danger edge, not an inverted
		// block; matches the alert's semantic language.
		css.rule(".attachment[data-state=error]", {
			background_color: `color-mix(in oklch, ${vars.color.danger}, transparent 90%)`,
			color: vars.color.surface_text,
		}),
		css.rule([".attachment[data-state=error]", ".attachment[data-state=error]:hover"], {
			border_color: vars.color.danger,
		}),
		css.rule(".attachment[data-state=error] .media", {
			background_color: vars.color.surface,
			color: menuDanger,
		}),
		css.rule(".attachment[data-state=error] .description", {
			color: menuDanger,
		}),
		css.rule(
			[
				".attachment[data-state=uploading] .title",
				".attachment[data-state=processing] .title",
			],
			{ animation: "attachment-pulse 1.4s ease-in-out infinite" },
		),
		keyframes("attachment-pulse", {
			"0%, 100%": { opacity: 1 },
			"50%": { opacity: "0.62" },
		}),
		// Sizes reuse the shared text size classes (.small, .smaller).
		css.rule(".attachment.small", { gap: "0.5em", padding: "0.5em", font_size: "0.8125em" }),
		css.rule(".attachment.small .media", { width: "2.25em" }),
		css.rule(".attachment.smaller", { gap: "0.4em", padding: "0.375em", font_size: "0.75em" }),
		css.rule(".attachment.smaller .media", { width: "2em" }),
		// Vertical
		css.rule(".attachment.vertical", {
			flex_direction: "column",
			align_items: "stretch",
			width: "7em",
		}),
		css.rule(".attachment.vertical .media", { width: "100%" }),
		css.rule(".attachment.vertical .content", { padding: "0 0.25em" }),
		css.rule(".attachment.vertical .actions", {
			position: "absolute",
			top: "0.75em",
			right: "0.75em",
		}),
	);
}

// Item: a neutral row for one thing in a list (a person, a property, a
// file): a leading `.media` tile or `.avatar`, a label that fills, then
// details, status pills and one action. Rows stand apart in a `stack`, or
// join into one bordered list in `.items`. A link row (`a.item`) opens the
// thing. `.choice` is an item with a form control, and shares this geometry.
const rowWash = `color-mix(in srgb, ${vars.color.surface_text} 4%, transparent)`;
const row = ":is(.item, .choice)";
function item() {
	const inner = `calc(${vars.radius.large} - ${vars.border.width})`;
	return css.group(
		css.rule(row, {
			display: "flex",
			align_items: "center",
			gap: "0.75em",
			min_width: "0",
			padding: "0.5em 0.75em",
			border: `${vars.border.width} solid ${bd}`,
			border_radius: vars.radius,
			transition: "background-color 120ms ease, border-color 120ms ease",
		}),
		// A trailing action overlaps the row's padding rather than growing it,
		// so rows with and without an action keep one height.
		css.rule(`${row} > button`, { margin_block: "-0.4em" }),
		css.rule("a.item", { color: "inherit", text_decoration: "none", cursor: "pointer" }),
		css.rule("a.item:hover", { background_color: rowWash }),
		// The current row (the record shown beside its list) keeps a wash a
		// step deeper than hover's, or a theme's selection (`--selected-bg`);
		// its words keep their colours.
		css.rule(':is(a.item, tr)[aria-current]:not([aria-current="false"])', {
			background_color: vars.selected.bg.or(`color-mix(in srgb, ${vars.color.surface_text} 8%, transparent)`),
		}),
		css.rule("a.item:focus-visible", {
			outline: `${vars.control.outline.width.or("2px")} solid var(--focus-ring-color)`,
			outline_offset: "1px",
		}),
		// Roomy rows for guided, one-question-per-screen flows (the pill and
		// action `.expanded` vocabulary: more padding, same text size). The
		// row's subject is the content, so the label steps up to medium weight.
		css.rule(`${row}.expanded`, {
			padding: "0.75em 1em",
			border_radius: vars.radius.large,
			font_weight: vars.font.weight.medium.or("500"),
		}),
		// Secondary lines (a description under the label) stay regular.
		css.rule(`${row}.expanded small`, {
			font_weight: vars.font.weight.normal.or("400"),
		}),
		// Media: an icon tile that leads the row, neutral at rest.
		css.rule(`${row} > .media`, {
			display: "inline-flex",
			flex: "none",
			align_items: "center",
			justify_content: "center",
			width: "2.25em",
			height: "2.25em",
			border_radius: vars.radius,
			color: `color-mix(in srgb, ${vars.color.surface_text}, ${vars.color.surface} 30%)`,
			background_color: `color-mix(in srgb, ${vars.color.surface_text} 6%, transparent)`,
			transition: "background-color 120ms ease, color 120ms ease",
		}),
		// A leading tile or avatar (a person) insets the row evenly on its top,
		// left and bottom.
		css.rule(`${row}:has(> :is(.media, .avatar):first-child)`, {
			padding_block: "0.5em",
			padding_left: "0.5em",
		}),
		// Items: rows joined into one bordered list with hairlines between
		// them, for dense collections. Edges follow the visible rows, so a
		// filtered list ([hidden] rows) never doubles a line or loses a corner.
		css.rule(".items", {
			display: "flex",
			flex_direction: "column",
			margin: "0",
			padding: "0",
			border: `${vars.border.width} solid ${bd}`,
			border_radius: vars.radius.large,
		}),
		css.rule(`.items > ${row}`, { border_width: "0", border_radius: "0" }),
		css.rule(`.items > ${row}:not(:nth-last-child(1 of :not([hidden])))`, {
			border_bottom_width: vars.border.width,
		}),
		css.rule(`.items > ${row}:nth-child(1 of :not([hidden]))`, {
			border_top_left_radius: inner,
			border_top_right_radius: inner,
		}),
		css.rule(`.items > ${row}:nth-last-child(1 of :not([hidden]))`, {
			border_bottom_left_radius: inner,
			border_bottom_right_radius: inner,
		}),
	);
}

// Choice: an item around a native radio or checkbox, an option row. The row
// takes the checked control's accent (--control-checked, which a semantic
// class re-points for the row and its input together), so a set of rows
// reads as one answer. A `.blank` text input in a row makes an "other" option.
function choice() {
	const accent = vars.control.checked;
	const field = vars.color.raised;
	// The control's box leads the row; its inset from the left matches its
	// inset from the top and bottom: the row's padding, plus half of what the
	// line is taller than the box.
	const inset = (block) => `calc(${block} + (1lh - ${vars.checkbox.size.or("1.125em")}) / 2)`;
	return css.group(
		// A row with a control is a field: it takes a field's surface, so it
		// stands out from a tinted section as text inputs do, and its hover and
		// checked tints mix over that surface.
		css.rule(".choice:has(input)", { cursor: "pointer", background_color: field }),
		css.rule(".choice:has(input):hover", { background_color: `color-mix(in srgb, ${vars.color.surface_text} 4%, ${field})` }),
		css.rule(".choice:has(:checked)", {
			border_color: accent,
			background_color: `color-mix(in srgb, ${accent} 7%, ${field})`,
		}),
		css.rule(".choice:has(> input:is([type=checkbox], [type=radio]):first-child)", { padding_left: inset("0.5em") }),
		css.rule(".choice.expanded:has(> input:is([type=checkbox], [type=radio]):first-child)", { padding_left: inset("0.75em") }),
		// Joined rows keep neutral hairlines; the tint marks the checked one.
		css.rule(".items > .choice:has(:checked)", { border_color: bd }),
		css.rule(".choice:has(:focus-visible)", {
			outline: `${vars.control.outline.width.or("2px")} solid var(--focus-ring-color)`,
			outline_offset: "1px",
		}),
		// Only the row's own control dims it (a disabled button does not).
		css.rule([".choice:has(> input:disabled)", ".choice.disabled"], {
			opacity: vars.control.disabled.opacity.or("0.5"),
			cursor: "default",
			pointer_events: "none",
		}),
		// The media tile takes the accent with the row, so a grid of options
		// stays quiet until one is chosen.
		css.rule(".choice:has(:checked) > .media", {
			// Pulled toward the text pole in srgb (the pill recipe): keeps the
			// hue and holds non-text contrast on the tinted tile in both modes.
			color: `color-mix(in srgb, ${accent}, ${vars.color.surface_text} 35%)`,
			background_color: `color-mix(in srgb, ${accent} 14%, transparent)`,
		}),
		...colors.semantic.map((color) => css.rule(`.choice.${color}`, { __control_checked: vars.color[color] })),
	);
}

// Data tables: `table.compact` for dense collections (through the table
// padding tokens, so flush outer columns hold), sortable headers (a `button`
// in a `th` that carries aria-sort), a narrow selection column, and selected
// rows tinted like a checked choice.
function datatable() {
	const accent = vars.control.checked;
	return css.group(
		css.rule("table.compact", {
			__text_table_padding_vertical: "0.375em",
			__text_table_padding_horizontal: "0.5em",
		}),
		css.rule("thead th > button", {
			display: "inline-flex",
			align_items: "center",
			gap: "0.25em",
			height: "auto",
			min_height: "0",
			margin: "0",
			padding: "0",
			border: "0",
			border_radius: "0",
			background: "none",
			box_shadow: "none",
			font: "inherit",
			color: "inherit",
			cursor: "pointer",
		}),
		css.rule("thead th > button:hover", { color: vars.color.surface_text }),
		css.rule("thead th > button:focus-visible", {
			outline: `${vars.control.outline.width.or("2px")} solid var(--focus-ring-color)`,
			outline_offset: "2px",
		}),
		// Sort indicator: muted both-ways arrow until the column is sorted.
		css.rule("thead th[aria-sort] > button::after", { content: '"\\2195"', opacity: "0.45" }),
		css.rule("thead th[aria-sort=ascending] > button::after", { content: '"\\2191"', opacity: "1" }),
		css.rule("thead th[aria-sort=descending] > button::after", { content: '"\\2193"', opacity: "1" }),
		css.rule("thead th:is([aria-sort=ascending], [aria-sort=descending])", { color: vars.color.surface_text }),
		css.rule(":is(th, td):has(> input[type=checkbox]:only-child)", { width: "1px" }),
		css.rule("tbody tr:has(> td > input[type=checkbox]:checked)", {
			background_color: `color-mix(in srgb, ${accent} 7%, transparent)`,
		}),
	);
}

// Well: a recessed, muted area inside a card or the page (a document
// preview, a summary of figures, an inline editor). A translucent wash of
// the text color over whatever surface it sits on, so it follows the mode
// and the card it is in; fields inside stay raised.
function well() {
	return css.rule(".well", {
		border_radius: vars.radius.large,
		background_color: `color-mix(in srgb, ${vars.color.surface_text} 6%, transparent)`,
	});
}

function native() {
	return css.group(
		// The reset strips outlines from summary, which left every disclosure
		// without a keyboard cue. The ring is inset so a panel edge or a joined
		// accordion group cannot clip it.
		css.rule("summary:focus-visible", {
			outline: `${vars.control.outline.width.or("2px")} solid var(--focus-ring-color)`,
			outline_offset: `calc(-1 * ${vars.control.outline.width.or("2px")})`,
		}),
		css.rule("details.accordion", {
			border: `1px solid ${bd}`,
			border_radius: "0",
			background_color: vars.color.surface,
			color: vars.color.surface_text,
		}),
		css.rule("details.accordion:first-of-type", {
			border_top_left_radius: vars.border.radius[2],
			border_top_right_radius: vars.border.radius[2],
		}),
		css.rule("details.accordion:last-of-type", {
			border_bottom_left_radius: vars.border.radius[2],
			border_bottom_right_radius: vars.border.radius[2],
		}),
		css.rule("details.accordion + details.accordion", {
			margin_top: "-1px",
		}),
		css.rule("details.accordion summary", {
			display: "flex",
			align_items: "center",
			justify_content: "space-between",
			gap: vars.gap,
			padding: "0.8em 1em",
			cursor: "pointer",
			font_weight: "600",
		}),
		// Marker is a glyph in a fixed square box, centered on both axes so the
		// box and the glyph share one center: the rotation pivot is the icon's
		// visual center regardless of glyph metrics, and `--motion-origin`
		// (or an `.origin-*` class) can move that pivot without the box
		// jumping (per-axis fallback keeps the unset axis at `center`).
		css.rule("details.accordion > summary::after", {
			content: "'›'",
			box_sizing: "border-box",
			display: "inline-flex",
			align_items: "center",
			justify_content: "center",
			flex_shrink: "0",
			width: vars.accordion.marker.size.or("1em"),
			height: vars.accordion.marker.size.or("1em"),
			font_size: vars.accordion.marker.font_size.or("1.25em"),
			line_height: "1",
			transform_origin: motionOrigin,
			transition: `transform ${vars.motion.duration.base} ${vars.motion.easing.out}`,
		}),
		css.rule("details.accordion[open] > summary::after", {
			transform: "rotate(90deg)",
		}),
		css.rule("details.accordion > :not(summary)", { padding: "0 1em 1em" }),
		css.rule("dialog", {
			width: `min(${vars.dialog.width}, calc(100vw - 2rem))`,
			max_height: "85vh",
			padding: "0",
			border: `1px solid ${bd}`,
			border_radius: "0.5em",
			background_color: vars.color.surface,
			color: vars.color.surface_text,
			box_shadow: "0 20px 48px rgb(9 9 11 / 0.18)",
		}),
		// Layout utilities live in a later layer; keep closed dialogs hidden nonetheless.
		css.rule("dialog:not([open]):not(:popover-open)", { display: "none !important" }),
		// The reset zeroes margins, which pins modal dialogs to the top-left;
		// auto margins re-center them inside the fixed inset-0 box.
		css.rule("dialog:modal", { margin: "auto" }),
		css.rule("dialog > *", {
			padding: vars.dialog.padding.or("1em 1.25em"),
		}),
		css.rule("dialog > footer, dialog > [class*=footer]", {
			padding_top: "0",
		}),
		css.rule("dialog::backdrop", { background_color: "rgb(9 9 11 / 0.42)" }),
		css.rule("dialog > :is(header, footer)", {
			display: "flex",
			align_items: "center",
			gap: vars.gap[2],
		}),
		css.rule("dialog > footer", {
			justify_content: "flex-end",
			margin_top: "0.5em",
		}),
		// Never paint closed popovers — author display must not override the UA hide.
		css.rule("[popover]:not(:popover-open)", {
			display: "none !important",
		}),
		css.rule("[popover]:popover-open", {
			padding: "0.25em",
			border: `1px solid ${bd}`,
			border_radius: "0.375em",
			background_color: vars.color.surface,
			color: vars.color.surface_text,
			box_shadow: popoverShadow,
		}),
		css.rule("[popover]::backdrop", { background_color: "transparent" }),
		// Anchored dropdowns are at least as wide as the trigger and square the
		// surface corner that meets it. Keep the trigger's own radii unchanged:
		// its sibling cannot query which placement the popover actually used.
		// The popover is the anchored container; its surface, edge and shadow
		// are drawn by ::before so the corner radii can follow the placement
		// actually used (an @container anchored() query only restyles
		// descendants and pseudo-elements, never the container itself).
		css.rule(".popover:popover-open", {
			min_inline_size: "anchor-size(inline)",
			container_type: "anchored",
			// The 1px-outset ::before would otherwise add scrollbars.
			overflow: "visible",
			background_color: "transparent",
			border_color: "transparent",
			border_radius: "0px",
			box_shadow: "none",
		}),
		css.rule(".popover.card:popover-open", {
			__popover_radius: vars.card.border.radius.or("0.5em"),
		}),
		css.rule(".popover:popover-open::before", {
			content: '""',
			position: "absolute",
			inset: "-1px",
			z_index: "-1",
			pointer_events: "none",
			border: `1px solid ${bd}`,
			background_color: vars.color.surface,
			box_shadow: popoverShadow,
			// Default placement: below the trigger, left edges aligned.
			border_radius: popoverCorners(true, false, false, false),
		}),
		css.rule(".popover.card:popover-open::before", {
			background_color: vars.background.color,
		}),
		// The square corner is the one touching the trigger.
		...[
			["flip-block", popoverCorners(false, false, false, true)],
			["flip-inline", popoverCorners(false, true, false, false)],
			["flip-block flip-inline", popoverCorners(false, false, true, false)],
		].map(([fallback, radius]) =>
			css.container(
				`anchored(fallback: ${fallback})`,
				css.rule(".popover:popover-open::before", { border_radius: radius }),
			),
		),
		// Menus: one surface wherever it appears. An open popover menu (or a menu
		// inside an open popover) and a static `.menu` in the page flow (a command
		// palette, a block menu preview) share every rule below; a bare <menu>
		// stays untouched. `menuItem` covers actions and listbox options.
		css.rule(menu, {
			display: "flex",
			flex_direction: "column",
			margin: "0",
			padding: "0.25em",
			list_style: "none",
		}),
		// Menus set type at the control size, like the buttons that open them;
		// the shared .small / .smaller / .large text sizes (a later layer)
		// resize the whole menu, since rows, padding and gaps are all em-based.
		css.rule(":where(menu[popover], [popover] menu, [popover] .menu, .menu)", {
			font_size: vars.menu.font.size.or(vars.control.font.size),
			line_height: vars.font.controls.line.or("1.25em"),
		}),
		css.rule(menuItem, {
			display: "flex",
			align_items: "center",
			gap: "0.5em",
			width: "100%",
			// A height-capped menu scrolls rather than squashing its rows.
			flex_shrink: "0",
			// Rows size from their padding, not the standalone control height, so
			// an option with a second line grows to fit it.
			height: "auto",
			min_height: "0",
			padding: vars.menu.item.padding.or("0.375em 0.625em"),
			line_height: "inherit",
			border_radius: "0.25em",
			color: `color-mix(in oklch, ${vars.color.surface_text}, ${vars.color.surface} 30%)`,
			background: "transparent",
			border: "0",
			font: "inherit",
			text_align: "left",
			justify_content: "flex-start",
			cursor: "pointer",
		}),
		css.rule([`${menuItem}.compact`, `:is(${menuRoots}).compact ${items}`], {
			padding: vars.menu.item.padding.compact.or("0.25em 0.5em"),
		}),
		// Rich options: a leading `.media` icon tile, a `.fill` label whose
		// `small` child is a muted second line, then a trailing kbd shortcut.
		css.rule(`${menuItem} > .media`, {
			display: "inline-flex",
			flex: "none",
			align_items: "center",
			justify_content: "center",
			width: "2em",
			height: "2em",
			border_radius: vars.radius,
			color: `color-mix(in srgb, ${vars.color.surface_text}, ${vars.color.surface} 30%)`,
			background_color: `color-mix(in srgb, ${vars.color.surface_text} 6%, transparent)`,
		}),
		// The label stays inline content (marks such as a bold match keep flowing);
		// only the description drops to its own line.
		css.rule(`${menuItem} > .fill`, { min_width: "0" }),
		css.rule(`${menuItem} > .fill > small`, {
			display: "block",
			font_size: "0.85em",
			color: mutedText,
		}),
		// Shortcut hints fit inside the row's line box, so rows with and without
		// a kbd keep one height. They read as quiet trailing text, as in native
		// menus, rather than as key caps.
		css.rule(`${menuItem} kbd`, {
			min_width: "0",
			padding: "0",
			border: "0",
			background: "none",
			font_family: "inherit",
			font_size: "0.85em",
			line_height: "1",
			color: mutedText,
		}),
		// Section labels (a span or heading leading a group, or the menu itself)
		// line up with the item text column instead of hugging the menu edge.
		css.rule(`:is(${menuRoots}, :is(${menuRoots}) :is(menu, [role=group])) > ${labels}`, {
			display: "block",
			margin: "0",
			padding: vars.menu.item.padding.or("0.375em 0.625em"),
			padding_bottom: "0.125em",
			flex_shrink: "0",
		}),
		// Hover, the keyboard-active option (aria-selected under
		// aria-activedescendant, or .active) and focus share one highlight.
		css.rule(
			[":hover", "[aria-selected=true]", ".active", ":focus-visible"].map((state) => `${menuItem}${state}`),
			{
				background_color: `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} 90%)`,
				color: vars.color.surface_text,
			},
		),
		// The current item (the conversation open, the model chosen) keeps the
		// highlight, or takes a theme's selection (`--selected-bg`,
		// `--selected-text`), whether or not it is hovered.
		css.rule(`${menuItem}[aria-current]:not([aria-current="false"])`, {
			background_color: vars.selected.bg.or(`color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} 90%)`),
			color: vars.selected.text.or(vars.color.surface_text),
		}),
		css.rule(`${menuItem}:is(.danger, [data-variant=danger])`, {
			color: menuDanger,
		}),
		css.rule(
			[":hover", "[aria-selected=true]", ".active", ":focus-visible"].map(
				(state) => `${menuItem}:is(.danger, [data-variant=danger])${state}`,
			),
			{
				background_color: `color-mix(in oklch, ${vars.color.danger}, transparent 90%)`,
				color: menuDanger,
			},
		),
		css.rule(`:is(${menuRoots}) hr`, {
			flex_shrink: "0",
			border: "0",
			border_top: `1px solid ${bd}`,
			margin: "0.25em 0",
		}),
		// Checkable menu items reserve a leading slot and show a check when
		// aria-checked="true", so toggles and choices need no extra markup.
		css.rule(`:is(${menuRoots}) :is([role=menuitemcheckbox], [role=menuitemradio])`, {
			padding_left: "2em",
			position: "relative",
		}),
		css.rule(`:is(${menuRoots}) :is([role=menuitemcheckbox], [role=menuitemradio])[aria-checked=true]::before`, {
			content: '"✓"',
			position: "absolute",
			left: "0.625em",
		}),
		css.rule("[popover].card:popover-open", {
			padding: vars.card.padding.or("1em"),
		}),
		// Copy and actions breathe: header text sits well clear of the buttons.
		css.rule("[popover].card > footer", { margin_top: "1em" }),
		css.rule("iconify-icon", {
			display: "inline-block",
			vertical_align: "-0.125em",
			line_height: "1",
		}),
		// Tag input: the container is the field (edge, fill, focus halo, 2.25em
		// row height, same as .input); the typing area inside is chromeless so
		// there is exactly one outline, drawn by the container.
		css.rule(".tags", {
			display: "flex",
			flex_wrap: "wrap",
			align_items: "center",
			gap: "0.375em",
			box_sizing: "border-box",
			// Control type size, so the em-based row height matches .input.
			font_size: vars.field.font.size.or(vars.control.font.size),
			min_height: vars.control.height.or("2.25em"),
			padding: "0.25em 0.5em",
			border: `1px solid ${tagEdge(vars.control.border.opacity.or(0.75))}`,
			border_radius: vars.field.border.radius.or("0.25em"),
			background_color: vars.color.raised,
			box_shadow: vars.field.shadow.or(vars.control.shadow, "none"),
			color: vars.color.surface_text,
			cursor: "text",
			transition: "border-color 120ms ease, outline-color 120ms ease",
		}),
		// Compact: the compact field row, so a tag field lines up with
		// .input.compact fields in a dense panel.
		css.rule(".tags.compact", {
			min_height: vars.control.height.compact.or("2em"),
			padding: "0.125em 0.375em",
		}),
		css.rule(".tags:hover", { border_color: tagEdge(0.95) }),
		// Suggestions: a sibling .popover opens flush under the field. Anchor
		// it with --popover-anchor (the field needs a matching anchor-name),
		// and square the field's bottom corners while it is open.
		css.rule(".tags:has(+ .popover:popover-open)", {
			border_end_start_radius: "0px",
			border_end_end_radius: "0px",
		}),
		// The field's focus ring hooks, so a tag input rings as a field does.
		css.rule(".tags:focus-within", {
			border_color: tagEdge(1),
			outline: `${vars.field.focus.ring.width.or("3px")} solid ${vars.field.focus.ring.color.or(tagEdge(0.3))}`,
			outline_offset: vars.field.focus.ring.offset.or("0px"),
		}),
		css.rule(".tags input", {
			flex: "1 1 6em",
			min_width: "6em",
			height: "auto",
			min_height: "0",
			margin: "0",
			padding: "0.125em 0.25em",
			border: "0",
			border_radius: "0",
			background: "transparent",
			box_shadow: "none",
			font: "inherit",
			line_height: "1.25",
			color: "inherit",
		}),
		// The container owns focus; kill every field-chrome state on the input.
		css.rule(
			[".tags input:hover", ".tags input:focus", ".tags input:focus-visible", ".tags input:active"],
			{
				border: "0",
				outline: "none",
				outline_width: "0px",
				background: "transparent",
				box_shadow: "none",
			},
		),
		css.rule(".tags input::placeholder", {
			color: `color-mix(in oklch, ${vars.color.surface_text}, ${vars.color.surface} 45%)`,
		}),
		// Chips: a solid neutral wash with full-strength text (>= 7:1), a
		// slightly heavier weight, and a round remove target.
		css.rule(".tag", {
			display: "inline-flex",
			align_items: "center",
			gap: "0.125em",
			font_size: "0.875em",
			font_weight: "500",
			line_height: "1.25",
			padding: "0.125em 0.25em 0.125em 0.625em",
			border_radius: "999px",
			// A theme with a darker neutral sets a lighter wash, so muted words on it keep their contrast.
			background_color: vars.tag.bg.or(`color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} 70%)`),
			color: vars.color.surface_text,
			white_space: "nowrap",
			cursor: "default",
		}),
		...colors.semantic
			.filter((name) => !["paper", "ink", "neutral"].includes(name))
			.map((name) =>
				css.rule(`.tag.${name}`, {
					background_color: `color-mix(in oklch, ${vars.color[name]}, ${vars.color.surface} 82%)`,
					// Same AA recipe as alerts: the hue pulled toward the text pole.
					color: `color-mix(in srgb, ${vars.color[name]}, ${vars.color.surface_text} 60%)`,
				}),
			),
		// A chip with nothing to remove pads both sides alike, and a leading
		// icon sits about 4px from its label, as a pill's does.
		css.rule(".tag:not(:has(> button))", { padding_inline_end: "0.625em" }),
		css.rule(".tag > :is(svg, ui-icon, iconify-icon):first-child", { margin_inline_end: "0.25em" }),
		css.rule(".tag button", {
			display: "inline-flex",
			align_items: "center",
			justify_content: "center",
			flex: "none",
			aspect_ratio: "1",
			width: "1.5em",
			height: "1.5em",
			min_height: "0",
			padding: "0",
			border: "0",
			background: "transparent",
			font: "inherit",
			line_height: "0",
			color: "inherit",
			opacity: "0.6",
			cursor: "pointer",
			border_radius: "50%",
			outline: "none",
			box_shadow: "none",
			transition: "background-color 120ms ease, opacity 120ms ease",
		}),
		css.rule([".tag button:hover", ".tag button.hover"], {
			opacity: "1",
			background_color: "color-mix(in oklch, currentColor 16%, transparent)",
		}),
		css.rule([".tag button:active", ".tag button.active"], {
			background_color: "color-mix(in oklch, currentColor 26%, transparent)",
		}),
		css.rule(".tag button:focus-visible", {
			opacity: "1",
			outline: `2px solid currentColor`,
			outline_offset: "1px",
		}),
	);
}

// Property grid: the data-driven counterpart of the visual inspector, after
// the property windows of Visual Basic, Delphi and Visual Studio. One ruled
// row per property: a name cell beside a chromeless native editor that fills
// the value cell. Categories are `details` directly in `.props` (the summary
// is the band); rows sit in a category or directly in `.props`. A row is a
// `label` when its editor only takes focus (text, number, select, date) and
// a `div` when a click would act (checkbox, color, button), so clicking a
// name never changes a value. A `details` inside a category is an
// expandable property: its summary is a row (name, value preview) and its
// rows indent. The row carries hover and selection (`:focus-within` or
// `.selected`); `--props-split` sets the name column. Living in the
// components layer, these rules outrank every field state rule.
function props() {
	const rows = [
		".props > :is(label, div)",
		".props details > :is(label, div)",
		".props details details > summary",
	];
	const cell = (n, filter = "") => rows.map((row) => `${row} > :nth-child(${n})${filter}`);
	const editors = ":is(input:not([type=checkbox], [type=radio], [type=range], [type=color]), select, textarea, .input)";
	const editor = cell(2, editors);
	const height = vars.control.height.compact.or("2em");
	const gutter = vars.props.gutter.or("1.5em");
	const line = `1px solid ${bd}`;
	const wash = (amount) => `color-mix(in srgb, ${vars.color.surface_text} ${amount}%, transparent)`;
	const ring = vars.control.outline.width.or("2px");
	// Border-drawn chevron in a 1em slot: points right, turns down when open.
	// Border-box, so the stroke stays inside the slot and names line up.
	const chevron = {
		content: '""',
		box_sizing: "border-box",
		flex: "none",
		width: "0.375em",
		height: "0.375em",
		margin_inline: "0.3125em",
		border_right: "max(1.5px, 0.12em) solid currentColor",
		border_bottom: "max(1.5px, 0.12em) solid currentColor",
		rotate: "-45deg",
		opacity: "0.6",
		transition: `rotate ${vars.motion.duration.fast} ${vars.motion.easing.standard}`,
	};
	return css.group(
		// One type size for names and values: the editors inherit it.
		css.rule(".props", {
			font_size: vars.control.font.size.or("0.875em"),
			line_height: vars.control.font.line.or("1.25em"),
			color: vars.color.surface_text,
		}),
		css.rule(".props > details > summary", {
			display: "flex",
			align_items: "center",
			gap: "0.25em",
			min_height: height,
			padding_inline: "0.25em 0.5em",
			border_top: line,
			background_color: wash(5),
			font_weight: vars.font.weight.bold.or("600"),
			cursor: "pointer",
			user_select: "none",
		}),
		css.rule(".props > details > summary:hover", { background_color: wash(8) }),
		css.rule(".props > details > summary::before", chevron),
		css.rule(rows, {
			display: "grid",
			grid_template_columns: `${vars.props.split.or("40%")} minmax(0, 1fr)`,
			min_height: height,
			border_top: line,
		}),
		css.rule(
			[
				".props > :first-child",
				".props > details:first-child > summary",
				// Bands hidden (a flat, sorted view) hand the edge to the first row.
				".props > details:first-child > summary[hidden] + *",
			],
			{ border_top_width: "0px" },
		),
		// The row rules set a display, which would defeat `hidden` (filters).
		css.rule(".props [hidden]", { display: "none" }),
		css.rule(".props details details > summary", { cursor: "pointer" }),
		css.rule(rows.map((row) => `${row}:hover`), { background_color: wash(4) }),
		// Selection paints the name cell, like the classic grids.
		css.rule(
			rows.flatMap((row) => [`${row}:focus-within > :first-child`, `${row}.selected > :first-child`]),
			{ background_color: `color-mix(in srgb, ${vars.control.checked} 16%, transparent)` },
		),
		// Name cell: names line up after a gutter that holds the expanders.
		css.rule(cell(1), {
			display: "block",
			align_content: "center",
			min_width: "0px",
			padding_inline: `${gutter} 0.5em`,
			border_inline_end: line,
			overflow: "hidden",
			white_space: "nowrap",
			text_overflow: "ellipsis",
		}),
		css.rule(".props details details > :is(label, div) > :first-child", {
			padding_inline_start: `calc(${gutter} + ${vars.props.indent.or("1em")})`,
		}),
		css.rule(".props details details > summary > :first-child", {
			padding_inline_start: "0.25em",
		}),
		css.rule(".props details details > summary > :first-child::before", {
			...chevron,
			display: "inline-block",
			margin_inline: "0.3125em 0.5625em",
			vertical_align: "0.1em",
		}),
		css.rule(
			[".props > details[open] > summary::before", ".props details details[open] > summary > :first-child::before"],
			{ rotate: "45deg" },
		),
		// Editors fill their cell, chromeless: the row draws the rules.
		css.rule(editor, {
			width: "100%",
			height: "auto",
			min_height: "0px",
			margin: "0px",
			padding_block: "0px",
			padding_inline: "0.5em",
			border_width: "0px",
			border_radius: "0px",
			background_color: "transparent",
			box_shadow: "none",
			outline_width: "0px",
			font: "inherit",
			color: "inherit",
		}),
		css.rule(
			editor.flatMap((rule) => [`${rule}:focus-visible`, `${rule}:has(:focus-visible)`]),
			{ outline: `${ring} solid var(--focus-ring-color)`, outline_offset: `calc(-1 * ${ring})` },
		),
		css.rule(cell(2, `${editors}[aria-invalid="true"]`), {
			box_shadow: `inset 0 0 0 1px ${vars.field.error.border.or(vars.color.error)}`,
		}),
		// Read-only values and expandable-property previews are quiet text.
		css.rule(cell(2, ":is(span, output):not(.input)"), {
			display: "block",
			align_content: "center",
			min_width: "0px",
			padding_inline: "0.5em",
			overflow: "hidden",
			white_space: "nowrap",
			text_overflow: "ellipsis",
			color: mutedText,
		}),
		// Scoped like the editor rule above, which it must outrank.
		css.rule(cell(2, `${editors}[readonly]`), { color: mutedText }),
		css.rule(cell(2, ":is([type=checkbox], [type=radio])"), {
			justify_self: "start",
			align_self: "center",
			margin_inline: "0.5em",
		}),
		// Values are typed in: no native steppers.
		css.rule(".props input[type=number]", { appearance: "textfield" }),
		css.rule(
			[".props input[type=number]::-webkit-inner-spin-button", ".props input[type=number]::-webkit-outer-spin-button"],
			{ appearance: "none", margin: "0px" },
		),
		// A select's picker floats as a complete popup under its cell.
		css.supports(
			"(appearance: base-select)",
			css.rule(".props select::picker(select)", {
				margin_block: "0.25em",
				border_top_width: vars.control.border.width.or("1px"),
				border_radius: vars.field.border.radius.or(vars.control.border.radius, "0.25em"),
			}),
			css.rule(".props select::picker-icon", { width: "0.875em", height: "0.875em" }),
		),
	);
}

function meter() {
	// Composed with the other components, including standalone module output.
	// WebKit and Gecko use different pseudo-elements, so emit per-engine rules
	// rather than combining prefixes; a selector list with an alien prefix is
	// dropped by the other engine. Use the `background` shorthand with
	// !important because browser UA rules render the value via `background` and
	// `background-color` alone doesn't override the visual meter/progress bar.
	const webkitTrack = [
		"progress::-webkit-progress-bar",
		"meter::-webkit-meter-bar",
	];
	const webkitValue = [
		"progress::-webkit-progress-value",
		"meter::-webkit-meter-optimum-value",
		"meter::-webkit-meter-suboptimum-value",
		"meter::-webkit-meter-even-less-good-value",
	];
	const mozValue = ["progress::-moz-progress-bar", "meter::-moz-meter-bar"];
	const bg = (color) => ({ background: `${color} !important` });
	const meterColor = vars.meter.color.or(vars.color.neutral);

	return css.group(
		css.rule(["progress", "meter"], {
			display: "block",
			width: "100%",
			height: vars.progress.height,
			appearance: "none",
			padding: "0",
			border: "0",
			border_radius: "999px",
			overflow: "clip",
			// The element paints the track (a faint neutral over the surface) so
			// the full length reads; the engine bars stay transparent and the
			// value sits on top.
			background: vars.progress.track.or(`color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} 70%)`),
		}),
		css.rule(webkitTrack, {
			background: "transparent",
			height: "100%",
			border: "0",
			box_shadow: "none",
		}),
		css.rule("meter::-webkit-meter-inner-element", {
			display: "flex",
			align_items: "stretch",
			height: "100%",
		}),
		// UA meter values carry a highlight gradient and an inset shadow that
		// leave a thin lit strip; fill the track height flat instead.
		css.rule(webkitValue, {
			...bg(meterColor),
			height: "100%",
			align_self: "stretch",
			box_sizing: "border-box",
			border_radius: "999px",
			box_shadow: "none",
		}),
		// The value keeps the track's pill ends in every engine: a square end
		// reads as a cut, and the empty track as a separate stub.
		css.rule(mozValue, { ...bg(meterColor), border_radius: "999px" }),
		...colors.semantic.map((name) =>
			css.rule(
				[
					`progress.${name}`,
					`meter.${name}`,
				],
				{ __meter_color: vars.color[name] },
			),
		),
	);
}

// Edge color of a tag input at a given alpha: ink over the surface, the same
// recipe the field edge uses (alpha only, never mixed toward paper).
const tagEdge = (alpha) =>
	`color-mix(in oklch, ${vars.color.surface_text}, transparent calc(100% - 100% * ${alpha}))`;

// Composer: a message box that rings as one field, as a tag input does. The
// container owns the edge, fill and focus halo; its text area is chromeless,
// starts on one line (`rows="1"`) and grows with what is typed, up to
// --composer-max-height. Its `footer` is the toolbar: chips or attachments
// and actions, then the send action, which as its last item sits at the end.
// Layout and padding are defaults that utilities override: its parts stack
// in a one-column grid, which sets no flex direction, so `.composer.row` is a
// one-line composer around a text area or input and a send action.
function composer() {
	return css.group(
		css.rule(".composer", {
			display: "grid",
			grid_template_columns: "minmax(0, 1fr)",
			gap: "0.5em",
			box_sizing: "border-box",
			font_size: vars.field.font.size.or(vars.control.font.size),
			padding: "0.625em 0.75em 0.5em",
			border: `1px solid ${tagEdge(vars.control.border.opacity.or(0.75))}`,
			border_radius: vars.field.border.radius.or("0.25em"),
			background_color: vars.color.raised,
			box_shadow: vars.field.shadow.or(vars.control.shadow, "none"),
			color: vars.color.surface_text,
			transition: "border-color 120ms ease, outline-color 120ms ease",
		}),
		css.rule(".composer:hover", { border_color: tagEdge(0.95) }),
		css.rule(".composer:focus-within", {
			border_color: tagEdge(1),
			outline: `${vars.field.focus.ring.width.or("3px")} solid ${vars.field.focus.ring.color.or(tagEdge(0.3))}`,
			outline_offset: vars.field.focus.ring.offset.or("0px"),
		}),
		// The container owns every field state, so its text has none.
		css.rule(".composer :is(textarea, input:not([type=checkbox], [type=radio], [type=file], [type=range]))", {
			display: "block",
			flex: "1 1 auto",
			width: "100%",
			min_width: "0",
			height: "auto",
			min_height: "0",
			margin: "0",
			padding: "0",
			border: "0",
			border_radius: "0",
			outline: "none",
			outline_width: "0px",
			background: "transparent",
			box_shadow: "none",
			font: "inherit",
			line_height: "1.4",
			color: "inherit",
		}),
		css.rule(".composer textarea", {
			max_height: vars.composer.max_height.or("10em"),
			resize: "none",
			field_sizing: "content",
		}),
		css.rule(".composer :is(textarea, input)::placeholder", {
			color: `color-mix(in oklch, ${vars.color.surface_text}, ${vars.color.surface} 45%)`,
		}),
		css.rule(".composer > footer", {
			display: "flex",
			flex_wrap: "wrap",
			align_items: "center",
			gap: "0.375em",
			min_width: "0",
		}),
		// A ghost icon action that starts the toolbar lines its icon up with
		// the text above: its square is wider than a 1.25em icon by this much.
		css.rule(".composer > footer > .ghost.icon:first-child", {
			margin_inline_start: `calc((1.25em - ${vars.control.height.compact.or("2em")}) / 2)`,
		}),
		css.rule(".composer > footer > :last-child", { margin_inline_start: "auto" }),
	);
}

function feedback() {
	return css.group(
		css.rule(".skeleton", {
			display: "block",
			position: "relative",
			overflow: "clip",
			border_radius: vars.border.radius[1],
			// Rest state: the neutral grey resolves over the surface beneath
			// (mode-paired, never the light pole — a paper mix pins the bars
			// near-white in dark mode). Tint, crest, angle, and period are
			// tokenized so themes can deepen or silence the wave.
			background_color: `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} calc(100% - 100% * ${vars.skeleton.tint}))`,
		}),
		// The wave is a narrow 45° glint sliding across, mirroring the
		// .shimmer utility: transform-based (compositor-only) and seam-free.
		// The crest is pinched between transparent stops so it reads as a
		// chiseled highlight, not a full-width block drifting by.
		css.rule(".skeleton::after", {
			content: '""',
			position: "absolute",
			inset: 0,
			transform: "translateX(-100%)",
			background: `linear-gradient(${vars.skeleton.angle}, transparent 35%, color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} calc(100% - 100% * ${vars.skeleton.tint_peak})) 50%, transparent 65%)`,
			animation: `skeleton-shimmer ${vars.skeleton.duration} linear infinite`,
		}),
		keyframes("skeleton-shimmer", {
			from: { transform: "translateX(-100%)" },
			to: { transform: "translateX(100%)" },
		}),
		css.rule(".skeleton.line", { width: "100%", height: "1rem" }),
		css.rule(".row > .skeleton.line", { flex: "1", min_width: "0" }),
		css.rule(".skeleton.box", { width: "4rem", height: "4rem" }),
		// Squares and small placeholders pulse between rest and crest instead
		// of sweeping: a 45° glint crossing a tiny box reads as a scratch and
		// spends most of the cycle off-screen.
		css.rule(".skeleton.box", {
			animation: `skeleton-pulse ${vars.skeleton.duration} ease-in-out infinite`,
		}),
		css.rule(".skeleton.box::after", {
			content: "none",
		}),
		keyframes("skeleton-pulse", {
			"0%, 100%": {
				background_color: `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} calc(100% - 100% * ${vars.skeleton.tint}))`,
			},
			"50%": {
				background_color: `color-mix(in oklch, ${vars.color.neutral}, ${vars.color.surface} calc(100% - 100% * ${vars.skeleton.tint_peak}))`,
			},
		}),
		css.rule("[aria-busy=true].loading", {
			position: "relative",
			pointer_events: "none",
		}),
		css.rule("[aria-busy=true].loading::after", {
			content: '""',
			position: "absolute",
			inset: "50% auto auto 50%",
			width: "1.5rem",
			height: "1.5rem",
			border: `2px solid ${vars.color.primary}`,
			border_top_color: "transparent",
			border_radius: "50%",
			transform: "translate(-50%, -50%)",
			animation: "loading-spinner 720ms linear infinite",
		}),
		keyframes("loading-spinner", {
			from: { transform: "translate(-50%, -50%) rotate(0deg)" },
			to: { transform: "translate(-50%, -50%) rotate(360deg)" },
		}),
	);
}

function pagination() {
	const edge = vars.control.border.width.or("1px");
	// Row height: line box, block padding and both edges. Cells are at least
	// this wide, so page numbers (up to two digits) are squares.
	const size = `calc(1lh + 1em + 2 * ${edge})`;
	return css.group(
		css.rule(".pagination", {
			display: "inline-flex",
			padding: "0",
			margin: "0",
			list_style: "none",
			__accent: vars.color.neutral,
		}),
		css.rule(".pagination > *", { display: "flex" }),
		css.rule(".pagination > * > :is(a, .button)", {
			__control_color_base: vars.accent,
			display: "inline-flex",
			align_items: "center",
			justify_content: "center",
			// An icon and its label sit side by side, both centered on the row.
			// Prefer an icon to ←/→ characters: their height is up to the font.
			gap: "0.375em",
			// Tight sides keep two-digit pages square; the end cells (previous
			// and next labels, by convention) get roomier sides below.
			padding: "0.5em",
			min_width: size,
			border_width: edge,
			border_style: "solid",
			border_color: bd,
			background_color: "transparent",
			color: vars.color.surface_text,
			border_radius: "0",
		}),
		css.rule(".pagination > *:not(:first-child) > :is(a, .button)", {
			border_left_width: "0",
			// The shared edge belongs to the previous cell.
			min_width: `calc(${size} - ${edge})`,
		}),
		...colors.semantic.map((name) =>
			css.rule(
				[`.pagination.${name}`, `.pagination > * > :is(a, .button).${name}`],
				{
					__accent: vars.color[name],
				},
			),
		),
		css.rule(".pagination > *:first-child > :is(a, .button)", {
			padding_inline: "0.75em",
			border_top_left_radius: vars.selector.border.radius.or("0.25em"),
			border_bottom_left_radius: vars.selector.border.radius.or("0.25em"),
		}),
		css.rule(".pagination > *:last-child > :is(a, .button)", {
			padding_inline: "0.75em",
			border_top_right_radius: vars.selector.border.radius.or("0.25em"),
			border_bottom_right_radius: vars.selector.border.radius.or("0.25em"),
		}),
		css.rule(
			".pagination > * > :is(a, .button)[aria-current=page], .pagination > * > :is(a, .button).active",
			{
				__control_background_base: vars.accent,
				__control_background_tint: vars.color.paper,
				__control_background_blend: 1.0,
				__control_background_opacity: 1.0,
				color: contrastPaint(vars.color.ink, `contrast-color(${vars.accent})`),
				background_color: vars.accent,
			},
		),
	);
}

export { meter };

export default css.named({
	pill: pill(),
	status: status(),
	tooltip: tooltip(),
	card: card(),
	breadcrumbs: breadcrumbs(),
	section: section(),
	panels: panels(),
	tree: tree(),
	timeline: timeline(),
	popover: popover(),
	alert: alert(),
	avatar: avatar(),
	attachment: attachment(),
	item: item(),
	choice: choice(),
	well: well(),
	datatable: datatable(),
	native: native(),
	props: props(),
	meter: meter(),
	composer: composer(),
	feedback: feedback(),
	pagination: pagination(),
	buttongroup: buttongroup(),
	divider: divider(),
	toast: toast(),
});
// EOF
