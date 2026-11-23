import css, { vars } from "../js/uicss.js";
import { SEMANTIC } from "./colors.js";

// Module: micro
// The smallest control tier: 10px type on a 16px row, for dense interfaces
// used with a precise pointer (editor and canvas overlays, inspectors,
// timelines, data grids). `.micro` works on a control itself or on any
// container, whose controls then all take the tier; on a container it only
// sets the type. Micro controls carry no chrome of their own: they take the
// color of whatever they sit on and show hover, pressed, open and editing
// states as washes of that color, so the same control reads on the page, in
// a panel or on a solid bar, in both modes. A `.pill.micro` is the bar that
// groups them, `.scrub` marks a number to drag sideways (the gesture is
// script, such as select.js's `scrub()`), and native menus, selects and
// ranges take the tier too.
//
// Living in its own layer right after components, the tier outranks control
// and component chrome without specificity tricks; utilities still win.

// ----------------------------------------------------------------------------
//
// SELECTORS AND PAINT
//
// ----------------------------------------------------------------------------

// Function: tier
// Each of `selectors` inside a `.micro` element, or carrying `.micro`.
const tier = (...selectors) => selectors.flatMap((s) => [`.micro ${s}`, `${s}.micro`]);

// Function: states
// Each of `selectors` with each of `suffixes` appended.
const states = (selectors, ...suffixes) => selectors.flatMap((s) => suffixes.map((x) => `${s}${x}`));

const ACTIONS = ["button", ".button", "input:is([type=button], [type=submit], [type=reset])"];
// Text-like inputs: everything but toggles, ranges, pickers and actions.
const ENTRY =
	"input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=button], [type=submit], [type=reset], [type=image], [type=hidden])";
const RANGE = "input[type=range]";
const SELECT = "select:not([multiple], [size], .vertical)";
const MENUS = ["menu[popover]", ".menu"];
const ITEMS = ":is(a, button, [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], [role=option])";
const CHECKABLE = ":is([role=menuitemradio], [role=menuitemcheckbox])";
// Semantic classes that recolor a micro action's label or tint a bar.
const ROLES = `:is(${SEMANTIC.filter((name) => !["paper", "ink", "neutral"].includes(name))
	.map((name) => `.${name}`)
	.join(", ")})`;

// Washes of the current color: the whole state model of micro controls.
const wash = (amount) => `color-mix(in srgb, currentColor ${amount}, transparent)`;
const HOVER = wash(vars.micro.wash.or("18%"));
const ON = wash(vars.micro.wash_on.or("28%"));
const MUTED = wash(vars.micro.muted.or("67.3%"));
const HEIGHT = vars.micro.height.or("calc(16em / 10)");
const GAP = vars.micro.gap.or("0.4em");
// Bars, menus and pickers round at the tier radius; controls inside them a
// third less, so nested corners stay concentric.
const RADIUS = vars.micro.radius.or("0.1875rem");
const ITEM_RADIUS = `calc(${RADIUS} * 2 / 3)`;
// Menu rows and select options: a tighter lead than trail, for an icon.
const ITEM_PADDING = "0em 0.8em 0em 0.4em";
// A hairline in the current color, inside the edge: it fits the 16px row
// and reads on any fill.
const RING = { outline: "1px solid currentColor", outline_offset: "-1px" };
// What holds an action on: pressed, open, checked, selected, dragged.
const ON_STATES = ["[aria-pressed=true]", "[aria-expanded=true]", "[aria-checked=true]", ".selected", ".active", ":active"];
// Hover never outweighs an on state (this keeps its specificity at theirs).
// `.hover` and `.focus` force the states, as on every ui.css control.
const HOVERED = [":hover:where(:not(:disabled))", ".hover"];
const FOCUSED = [":focus-visible", ".focus"];

// ----------------------------------------------------------------------------
//
// RULES
//
// ----------------------------------------------------------------------------

// The tier sets type on its element; the controls, pills and labels inside
// take it instead of their own sizes.
function type() {
	return css.group(
		css.rule(".micro", {
			font_size: vars.micro.font_size.or("max(0.625em, 0.625rem)"),
			line_height: HEIGHT,
			// Menus set type at the tier; tooltip bubbles stay readable.
			__menu_font_size: "1em",
			__tooltip_font_size: "0.75rem",
		}),
		css.rule(".micro :is(button, .button, input, select, textarea, output, label, small, .pill, .selector)", {
			font_size: "1em",
		}),
		// Secondary text at the solved alpha of the current color.
		css.rule(".micro small", { color: MUTED }),
		css.rule(".micro label", { display: "inline-flex", align_items: "center", gap: "0.3em" }),
	);
}

// Actions and fields without chrome: no border, fill or lift, the color of
// what they sit on, and washes of it for every state.
function chrome() {
	const controls = tier(...ACTIONS, ENTRY, SELECT, "output", RANGE);
	const actions = tier(...ACTIONS);
	const entries = tier(ENTRY);
	return css.group(
		css.rule(controls, {
			height: HEIGHT,
			min_height: "0px",
			margin: "0px",
			padding: vars.micro.padding.or("0em 0.3em"),
			gap: "0.3em",
			border_width: "0px",
			border_radius: ITEM_RADIUS,
			background_color: "transparent",
			box_shadow: "none",
			color: "inherit",
			font_family: "inherit",
			font_weight: "inherit",
			line_height: HEIGHT,
			outline_offset: "-1px",
		}),
		// Semantic actions keep their solved label, like ghost buttons.
		css.rule(states(actions, ROLES), { color: vars.control.text.or("currentColor") }),
		css.rule(states(tier(...ACTIONS, ENTRY, SELECT, RANGE), ...HOVERED), { background_color: HOVER }),
		css.rule(states(actions, ...ON_STATES), { background_color: ON }),
		// An action stays on while the popover it opens is (own rule: a
		// browser without :has() or :popover-open drops only this one).
		css.rule(states(actions, ":has(+ :popover-open)"), { background_color: ON }),
		// A field being edited, or dragged.
		css.rule(states(entries, ":focus", ".focus", ".active"), { background_color: ON }),
		css.rule(states(controls, ...FOCUSED), RING),
	);
}

// Values keep a slot of their own, so they change without moving what
// follows, and grow with longer content where fields can size to it.
function values() {
	const entries = tier(ENTRY);
	const numbers = tier("input[type=number]");
	const width = vars.micro.value_width.or("4ch");
	return css.group(
		css.rule(entries, { box_sizing: "content-box", width: width, min_width: "0px" }),
		css.supports(
			"(field-sizing: content)",
			css.rule(entries, { field_sizing: "content", width: "auto", min_width: width }),
		),
		css.rule(tier("output"), {
			box_sizing: "content-box",
			display: "inline-flex",
			align_items: "center",
			justify_content: "flex-end",
			min_width: width,
		}),
		css.rule([...numbers, ...tier("output")], {
			text_align: "end",
			font_weight: "600",
			font_variant_numeric: "tabular-nums",
		}),
		// Typed, dragged or stepped with the arrow keys: no native steppers.
		css.rule(numbers, { appearance: "textfield" }),
		css.rule(states(numbers, "::-webkit-inner-spin-button", "::-webkit-outer-spin-button"), {
			appearance: "none",
			margin: "0px",
		}),
		css.rule(states(entries, "::placeholder"), { color: MUTED, opacity: 1 }),
		css.rule(states(entries, "::selection"), { background_color: wash("30%") }),
	);
}

// A number to drag sideways. The gesture is script (select.js's `scrub()`
// or any other); vertical swipes still scroll on touch screens.
function scrub() {
	return css.group(
		css.rule(".scrub", { touch_action: "pan-y" }),
		css.rule(".scrub:not(:focus)", { cursor: "ew-resize" }),
	);
}

// The slider: a track filled up to the value with a hairline handle, like
// the progress field, in washes of the current color. Native drag, click and
// arrow keys; the fill is the thumb's shadow (WebKit) or the native progress
// (Gecko), clipped to the control.
function range() {
	const ranges = tier(RANGE);
	const track = { height: "100%", border: "0px", border_radius: "0px", box_shadow: "none", background: "transparent" };
	const thumb = { width: "2px", border: "0px", border_radius: "0px", background_color: "currentColor" };
	return css.group(
		css.rule(ranges, {
			appearance: "none",
			width: vars.micro.range_width.or("6em"),
			padding: "0px",
			overflow: "hidden",
			cursor: "ew-resize",
			background_color: wash("10%"),
		}),
		css.rule(states(ranges, "::-webkit-slider-runnable-track"), track),
		css.rule(states(ranges, "::-webkit-slider-thumb"), {
			...thumb,
			appearance: "none",
			height: HEIGHT,
			margin_top: "0px",
			box_shadow: `-100vmax 0 0 100vmax ${ON}`,
		}),
		css.rule(states(ranges, ":dir(rtl)::-webkit-slider-thumb"), { box_shadow: `100vmax 0 0 100vmax ${ON}` }),
		css.rule(states(ranges, ":active::-webkit-slider-thumb"), { transform: "none" }),
		css.rule(states(ranges, "::-moz-range-track"), track),
		css.rule(states(ranges, "::-moz-range-progress"), {
			height: "100%",
			border_radius: "0px",
			box_shadow: "none",
			background_color: ON,
		}),
		css.rule(states(ranges, "::-moz-range-thumb"), { ...thumb, height: "100%", box_shadow: "none" }),
	);
}

// A single choice from a list: the native select, chromeless, whose picker
// (where `appearance: base-select` is supported) is a complete micro menu.
function select() {
	const selects = tier(SELECT);
	const options = selects.map((s) => `${s} option`);
	return css.group(
		css.rule(selects, { width: "auto", cursor: "pointer" }),
		css.supports(
			"(appearance: base-select)",
			css.rule(states(selects, "::picker-icon"), { width: "0.8em", height: "0.8em" }),
			css.rule(states(selects, ":open"), { background_color: ON }),
			css.rule(states(selects, "::picker(select)"), {
				margin_block: "0.2em",
				padding: "0.2em",
				border_top_width: vars.control.border.width.or("1px"),
				border_radius: RADIUS,
			}),
			css.rule(options, {
				min_height: "0px",
				padding: ITEM_PADDING,
				line_height: HEIGHT,
				border_radius: ITEM_RADIUS,
			}),
			css.rule(states(options, ":hover"), { background_color: HOVER }),
			css.rule(states(options, ":checked"), { background_color: ON, font_weight: "600" }),
		),
	);
}

// Menus at the tier: the popover surface with micro rows. Checked rows take
// the on wash and weight instead of a check slot, which would cost the row
// more than its label at this size.
function menus() {
	const roots = tier(...MENUS);
	const items = roots.map((m) => `${m} ${ITEMS}`);
	return css.group(
		// Anchored `.popover` menus draw their surface on ::before, whose
		// corners read --popover-radius.
		css.rule(roots, { padding: "0.2em", border_radius: RADIUS, __popover_radius: RADIUS }),
		css.rule(items, {
			height: "auto",
			min_height: "0px",
			padding: ITEM_PADDING,
			gap: "0.5em",
			line_height: HEIGHT,
			border_radius: ITEM_RADIUS,
			color: "inherit",
			font_weight: "inherit",
		}),
		css.rule(states(items, ROLES), { color: vars.control.text.or("currentColor") }),
		css.rule(states(items, ":hover", "[aria-selected=true]", ".active", ":focus-visible"), {
			background_color: HOVER,
		}),
		css.rule(states(items, "[aria-checked=true]", ".selected"), { background_color: ON, font_weight: "600" }),
		css.rule(
			roots.map((m) => `${m} ${CHECKABLE}`),
			{ padding_left: "0.4em" },
		),
		css.rule(
			roots.map((m) => `${m} ${CHECKABLE}[aria-checked=true]::before`),
			{ content: "none" },
		),
	);
}

// The segmented choice at the tier: a faint track whose pressed segment
// takes the on wash.
function toggle() {
	const groups = tier(".selector.toggle");
	return css.group(
		css.rule(groups, {
			height: HEIGHT,
			padding: "0px",
			gap: "0px",
			border_width: "0px",
			border_radius: ITEM_RADIUS,
			background_color: wash("10%"),
			box_shadow: "none",
		}),
		css.rule(
			groups.map((g) => `${g} > button`),
			{ height: "100%" },
		),
	);
}

// Separators, links and icons in the current color, at the tier's size.
function content() {
	return css.group(
		// Hairlines: across a menu or panel, upright between a bar's items.
		css.rule(".micro hr", {
			flex: "none",
			align_self: "stretch",
			height: "0px",
			margin: "0.2em 0.1em",
			border: "0px",
			border_top: `1px solid ${wash("25%")}`,
		}),
		css.rule([".pill:is(.micro, .micro *) > hr", ".micro hr[aria-orientation=vertical]"], {
			align_self: "center",
			width: "0px",
			height: "1em",
			margin: "0em 0.1em",
			border_top: "0px",
			border_left: `1px solid ${wash("40%")}`,
		}),
		// Links outside menus read as text until hovered.
		css.rule(".micro a:not(:is(menu, .menu) *)", {
			color: "inherit",
			text_decoration: "none",
			border_radius: ITEM_RADIUS,
		}),
		css.rule(".micro a:not(:is(menu, .menu) *):hover", { text_decoration: "underline" }),
		css.rule(states(tier("a"), ...FOCUSED), RING),
		css.rule(
			[...tier(...ACTIONS).map((s) => `${s} > :is(svg, iconify-icon)`), ".micro label > :is(svg, iconify-icon)"],
			{ width: "1em", height: "1em", flex: "none" },
		),
	);
}

// The bar: a pill at the tier holds micro controls on its surface (quiet,
// tinted, `.solid` or `.outline`, with a readable label in both modes).
function bar() {
	const bars = tier(".pill");
	const surface = vars.micro.surface.or(vars.color.surface);
	return css.group(
		css.rule(bars, {
			// Its fill, resolved here, for the menus and pickers it holds.
			__micro_surface: vars.pill.bg.or(vars.background.color),
			height: HEIGHT,
			padding: `0em ${GAP}`,
			gap: GAP,
			line_height: HEIGHT,
			border_radius: RADIUS,
			vertical_align: "middle",
			font_variant_numeric: "tabular-nums",
		}),
		// The halo keeps a floating bar legible over content of its color.
		css.rule(states(bars, ":not(.outline)"), {
			box_shadow: vars.micro.halo.or(`0 0 0 1px ${vars.color.surface}`),
		}),
		// Solid and tinted fills leave no room to dim text at AA.
		css.rule(states(bars, ".solid", ROLES), { __micro_muted: "100%" }),
		// Menus and pickers inside a bar take its colors (an anchored
		// `.popover` paints its surface on ::before).
		css.rule(
			bars.map((b) => `${b} :is(${MENUS.join(", ")})`),
			{ background_color: surface, color: "inherit", border_color: "transparent" },
		),
		css.rule(
			bars.map((b) => `${b} .popover:popover-open::before`),
			{ background_color: surface, border_color: "transparent" },
		),
		css.supports(
			"(appearance: base-select)",
			css.rule(
				bars.map((b) => `${b} select::picker(select)`),
				{ background_color: surface, border_color: "transparent" },
			),
		),
	);
}

// Coarse pointers get a row they can hit: 24px instead of 16px.
function touch() {
	return css.media("(pointer: coarse)", css.rule(":root", { __micro_height: "calc(24em / 10)" }));
}

export default css.named({
	type: type(),
	chrome: chrome(),
	values: values(),
	scrub: scrub(),
	range: range(),
	select: select(),
	menus: menus(),
	toggle: toggle(),
	content: content(),
	bar: bar(),
	touch: touch(),
});

// EOF
