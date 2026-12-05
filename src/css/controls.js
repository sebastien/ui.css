import css, { vars, where } from "../js/uicss.js";
import colors, { softopacity, contrastPaint, mutedText, subtleText } from "./colors.js";

const control = {
	color: Object.assign(
		(blend = 1.0, opacity = 1.0, tint = vars.color.paper) => {
			// Full-strength, fully opaque paints collapse to the base var
			// chain: the mix would be a no-op, and a 0%-weight side is
			// degenerate in Chromium (the surviving hue is dropped).
			if (blend === 1 && opacity === 1) {
				return control.color.base();
			}
			return colors.mixed(
				control.color.base(),
				control.color.tint(tint),
				control.color.blend(blend),
				control.color.opacity(opacity),
			);
		},
		{
			base: (fallback = vars.color.neutral) =>
				vars.control.color.base.or(fallback),
			tint: (fallback = vars.color.paper) =>
				vars.control.color.tint.or(fallback),
			blend: (fallback = 1.0) => vars.control.color.blend.or(fallback),
			opacity: (fallback = 1.0) => vars.control.color.opacity.or(fallback),
		},
	),
	background: Object.assign(
		(
			blend = 1.0,
			opacity = 1.0,
			tint = vars.color.paper,
			base = vars.color.neutral,
		) => {
			// Full-strength, fully opaque paints collapse to the base var
			// chain: the mix would be a no-op, and a 0%-weight side is
			// degenerate in Chromium (the surviving hue is dropped).
			if (blend === 1 && opacity === 1) {
				return control.background.base(base);
			}
			return colors.mixed(
				control.background.base(base),
				control.background.tint(tint),
				control.background.blend(blend),
				control.background.opacity(opacity),
			);
		},
		{
			base: (fallback = vars.color.neutral) =>
				vars.control.background.base.or(vars.control.color.base, fallback),
			tint: (fallback = vars.color.paper) =>
				vars.control.background.tint.or(vars.control.color.tint, fallback),
			blend: (fallback = 1.0) => vars.control.background.blend.or(fallback),
			opacity: (fallback = 1.0) => vars.control.background.opacity.or(fallback),
		},
	),
	border: Object.assign(
		(blend = 0.8, opacity = 0.75, tint = vars.color.paper) => {
			// Full-strength, fully opaque paints collapse to the base var
			// chain (degenerate 0%-weight mix in Chromium otherwise).
			if (blend === 1 && opacity === 1) {
				return control.border.base();
			}
			return colors.mixed(
				control.border.base(),
				control.border.tint(tint),
				control.border.blend(blend),
				control.border.opacity(opacity),
			);
		},
		{
			// Generic `.bd-*` overrides win over the interactive tokens, which
			// always have root defaults, so only one fallback step is reachable.
			base: (fallback = vars.color.surface_text) =>
				vars.border.base.or(vars.control.border.base, fallback),
			tint: (fallback = vars.color.tint) =>
				vars.border.tint.or(vars.control.border.tint, fallback),
			blend: (fallback = 1.0) =>
				vars.border.blend.or(vars.control.border.blend, fallback),
			opacity: (fallback = 0.75) =>
				vars.border.opacity.or(vars.control.border.opacity, fallback),
		},
	),
	outline: Object.assign(
		(blend = 0.8, opacity = 0.5, tint = vars.color.paper) => {
			// Full-strength, fully opaque paints collapse to the base var
			// chain (degenerate 0%-weight mix in Chromium otherwise).
			if (blend === 1 && opacity === 1) {
				return control.outline.base();
			}
			return colors.mixed(
				control.outline.base(),
				control.outline.tint(tint),
				control.outline.blend(blend),
				control.outline.opacity(opacity),
			);
		},
		{
			// Generic `.ol-*` overrides win over the interactive tokens, which
			// always have root defaults, so only one fallback step is reachable.
			base: (fallback = vars.color.neutral) =>
				vars.outline.base.or(vars.control.outline.base, fallback),
			tint: (fallback = vars.color.paper) =>
				vars.outline.tint.or(vars.control.outline.tint, fallback),
			blend: (fallback = 0.8) =>
				vars.outline.blend.or(vars.control.outline.blend, fallback),
			opacity: (fallback = 0.5) =>
				vars.outline.opacity.or(vars.control.outline.opacity, fallback),
		},
	),
};

const controlContrast = () => `contrast-color(${control.background()})`;

// Strong rung (spec-003): the control border base at the solved strong
// opacity. Composed directly (not through control.border) so the opacity is
// not shadowed by the declared --control-border-opacity fallback chain.
const borderStrong = () =>
	colors.mixed(
		control.border.base(),
		control.border.tint(),
		1.0,
		vars.border.color.strong.opacity,
	);

// Field edge channels. Precedence: a per-field `--field-border-*` override,
// then the generic `.bd-*` utility override, then the shared control token.
const fieldBorderBase = () =>
	vars.field.border.base.or(vars.border.base, vars.control.border.base);
const fieldBorderTint = () =>
	vars.field.border.tint.or(vars.border.tint, vars.control.border.tint);
const fieldBorderBlend = () =>
	vars.field.border.blend.or(vars.border.blend, vars.control.border.blend);
const fieldBorderOpacity = (fallback = 0.75) =>
	vars.field.border.opacity.or(
		vars.border.opacity,
		vars.control.border.opacity,
		fallback,
	);

// Idle tab labels across presentations. Bare neutral chrome text is only
// ~1.4:1 on paper and ~3:1 on ink; mixing toward the text pole in srgb keeps
// it muted while clearing AA.
const tabLabel = `color-mix(in srgb, ${vars.color.neutral}, ${vars.color.surface_text} 60%)`;

// Selected segment of a `.selector.toggle`: the raised surface lifted toward
// paper. White stays white in light mode; in dark mode the lift raises the
// option a step above its track while the label keeps AA.
const segmentSelected = `color-mix(in oklab, ${vars.color.raised}, ${vars.color.paper} 30%)`;

const baseHosts = [
	"button",
	".button",
	"input[type=submit]",
	"input[type=button]",
	"input[type=reset]",
	"input:where(:not([type=submit],[type=button],[type=reset],[type=image]):not(.button))",
	"textarea",
	"select",
	".input",
	".textarea",
	".select",
	".file",
	".group > :not(input, textarea, select, button, .input, .textarea, .select, .button)",
	"input[type=checkbox]:not(.toggle):not(.selector)",
	".checkbox",
	":not(.selector) input[type=radio]:not(.toggle)",
	".radio",
	"input[type=range]",
	".range",
	":not(.selector) input[type=checkbox].toggle",
	"input[type=checkbox][role=switch]",
	".toggle:not(.selector)",
	":where(.selector)",
];

// Single-line hosts that share the standard control height.
const heightHosts = [
	"button",
	".button",
	"input[type=submit]",
	"input[type=button]",
	"input[type=reset]",
	"input:not([type=submit],[type=button],[type=reset],[type=image],[type=checkbox],[type=radio],[type=range],[type=file],[type=color],[type=hidden])",
	"select:not([multiple], [size], .vertical, .selector)",
	".input",
	".select",
];

const RING_NEUTRALS = new Set(["paper", "ink", "neutral"]);
// Semantic roles with a solved foreground pair (--color-{role}-text).
const TEXT_PAIR = new Set(["primary", "secondary", "tertiary", "success", "info", "warning", "error", "danger", "accent"]);
const semanticClasses = [...TEXT_PAIR].map((name) => `.${name}`).join(", ");
const roleText = (name) => (TEXT_PAIR.has(name) ? vars.color[`${name}_text`] : vars.color[name]);

function colorvariants() {
	return css.nesting(
		where(baseHosts),
		{},
		...colors.semantic.map((color) =>
			css.rule(css.mods("&", color), {
				__control_color_base: vars.color[color],
				__control_border_base: vars.color[color],
				__control_border_opacity: 1.0,
				// Keyboard ring takes the control's hue. Light hues (cyan, amber,
				// green) sit near 2:1 on paper, so the ring base is the hue
				// pulled 40% toward the text pole (same recipe family as alert
				// text): it stays recognizably that hue and clears 3:1 in both
				// modes. Chromatic colors only; paper/ink/neutral keep the
				// solved ink ring.
				...(RING_NEUTRALS.has(color)
					? {}
					: {
							__control_outline_base: `color-mix(in srgb, ${vars.color[color]}, ${vars.color.surface_text} 40%)`,
							// The shared outline opacity is solved for ink; the
							// pulled hue rings at full strength instead.
							__control_outline_opacity: 1.0,
						}),
				__accent: vars.color[color],
				// Checked fills (checkbox, radio, switch) follow the variant.
				__control_checked: vars.color[color],
			}),
		),
		css.rule("&.bw", {
			__control_color_base: vars.color.ink,
			__control_color_tint: vars.color.paper,
			__control_color_blend: 1.0,
			__control_color_opacity: 1.0,
			__control_border_opacity: 1.0,
			__control_outline_opacity: 1.0,
		}),
	);
}

function basechrome() {
	const transition = [
		"opacity",
		"outline-color",
		"border-color",
		"color",
		"background-color",
	]
		.map(
			(_) =>
				`${_} ${vars.motion.duration.normal} ${vars.motion.easing.emphasized}`,
		)
		.join(", ");
	return css.group(
		css.rule(baseHosts, {
			font_family: vars.control.font.family.or(vars.font.controls.family),
			font_size: vars.control.font.size.or("1em"),
			line_height: vars.control.font.line.or(vars.font.controls.line),
			font_weight: vars.control.font.weight.or(vars.font.controls.weight),
			display: "inline-flex",
			align_items: "center",
			__gap: "0.25em",
			gap: vars.control.gap.or(vars.gap),
			box_sizing: "border-box",
			padding: vars.control.padding.or("0.5em 0.75em"),
			margin: vars.control.margin.or("0em"),
			white_space: "nowrap",
			text_overflow: "ellipsis",
			// Paint recipes are local: inherited text recipes must not restyle controls.
			__text_color: "initial",
			// Never fall back to --control-color-base itself: a custom property
			// that names itself, even in a fallback, is a cycle Gecko drops, so
			// Firefox painted every field accent neutral (range fills, tinted
			// fields, checked selector items). --accent is always set (root,
			// mode containers, components); neutral is the bare default.
			__control_color_base: vars.accent.or(vars.color.neutral),
			border_width: vars.control.border.width.or("1px"),
			border_radius: vars.control.border.radius.or("0.25em"),
			border_color: control.border(),
			outline_width: "0px",
			// The control outline channel is the focus rung (pole-based, solved
			// ≥ 3:1); .ol-* utilities keep reaching it through the channel.
			outline_color: control.outline(),
			user_select: "none",
			transition: transition,
		}),
		css.rule(
			baseHosts.map((selector) => `${selector}.compact`),
			{
				padding: vars.control.padding.compact.or("0.375em 0.5em"),
			},
		),
		css.rule(
			baseHosts.map((selector) => `${selector}.tight`),
			{
				padding: vars.control.padding.tight.or("0.1em 0.15em"),
			},
		),
		// One row height: borderless buttons, bordered outline buttons and
		// bordered fields all share the same height (inputs report a taller
		// inner editor than line-height, so padding alone cannot align them).
		// Zero specificity so
		// icon/blank buttons and size variants can opt out.
		css.rule(
			`:where(${heightHosts.map((s) => `${s}:not(.icon, .blank, .compact, .tight)`).join(", ")})`,
			{ height: vars.control.height.or("2.25em") },
		),
		css.rule(
			`:where(${heightHosts.map((s) => `${s}.compact:not(.icon, .blank)`).join(", ")})`,
			{ height: vars.control.height.compact.or("2em") },
		),
		css.rule(
			baseHosts.flatMap((selector) => [
				// :focus-visible, not :focus: a mouse click on a button must not
				// leave a ring behind (text-entry fields match it on click too).
				`${selector}:focus-visible:not(.nofocus)`,
				`${selector}.focus:not(.nofocus)`,
			]),
			{ outline_width: vars.control.outline.width.or("2px") },
		),
		// Keyboard ring on borderless/filled buttons sits off the edge so it
		// reads as a halo rather than a thicker border.
		css.rule(
			[
				"button",
				".button",
				"input[type=submit]",
				"input[type=button]",
				"input[type=reset]",
			].flatMap((s) => [`${s}:focus-visible`, `${s}.focus`]),
			{ outline_offset: vars.control.outline.offset.or("2px") },
		),
	);
}

// Component builders only emit their differences from the shared control chrome.
function base(selector, ...rest) {
	return css.nesting(selector, {}, ...rest);
}

const fieldHosts = [
	".input",
	"input:where(:not([type=submit],[type=button],[type=reset],[type=image]):not(.button))",
	"textarea",
	".textarea",
	"select",
	".select",
	".file",
	".group > :not(input, textarea, select, button, .input, .textarea, .select, .button)",
	".checkbox",
	".radio",
	".range",
	".toggle:not(.selector)",
	":where(.selector)",
];

// Fields whose border a state color paints. A ghost variant must leave these
// alone, so the list is named once here and reused as a guard. A composite
// `.input` is invalid when the control it wraps is.
const invalid = '[aria-invalid="true"], :has(> [aria-invalid="true"])';
const stateClasses = `.success, .complete, .warning, .error, .danger, ${invalid}`;

const outlineFieldHosts = [
	".input",
	"input:where(:not([type=submit],[type=button],[type=reset],[type=image]):not(.button))",
	"textarea",
	".textarea",
	"select",
	".select",
	".file",
	".group > :not(input, textarea, select, button, .input, .textarea, .select, .button)",
];

function fieldchrome() {
	return css.rule(fieldHosts, {
		font_size: vars.field.font.size.or(vars.control.font.size, "1em"),
		font_weight: vars.field.font.weight.or(
			vars.control.font.weight,
			vars.font.controls.weight,
		),
		line_height: vars.field.font.line.or(
			vars.control.font.line,
			vars.font.controls.line,
		),
		padding: vars.field.padding.or("0.5em 0.75em"),
		border_radius: vars.field.border.radius.or(
			vars.control.border.radius,
			"0.25em",
		),
		field_sizing: "content",
		color: vars.color.surface_text,
		// Outline: the focus-ring channel flows from the root token (pole-based
		// focus rung); no accent pin, so default rings clear 3:1 (spec-003).
		border_color: colors.mixed(
			fieldBorderBase(),
			fieldBorderTint(),
			fieldBorderBlend(),
			fieldBorderOpacity(),
		),
		// Fields sit one step above the page (white in light mode) with a
		// resting lift, so they read as wells without a heavy edge.
		__control_background_base: vars.color.raised,
		__control_background_tint: vars.color.raised,
		__control_background_blend: 1.0,
		__control_background_opacity: 1.0,
		background_color: vars.color.raised,
		box_shadow: vars.field.shadow.or(vars.control.shadow, "none"),
	});
}

// Composite field chrome: .input/.textarea used as a container wraps slots
// around a bare control. Composite behavior keys off "has element children"
// (:has(> *)), so bare input.input / textarea.textarea keep the standard
// field chrome untouched. Slots: .leading/.prefix and .trailing/.suffix (dim
// edge slots), .unit (framed, tinted segment), .note (hint), plus bare svg
// icons. The child control is reset to transparent and flexed to fill; the
// container keeps the field chrome (border, radius, padding-inline) from
// fieldbase while dropping its block padding.
function fieldslots() {
	const hosts = [".input", ".textarea"];
	// Composite gate: "holds at least one slot or control child". The :is()
	// list lifts specificity to (0,2,0) so the composite's padding-block
	// reset also wins over size variants (.compact/.tight re-add padding via
	// a (0,2,0) shorthand); order alone would lose that tie.
	const composite = hosts.map(
		(s) =>
			`${s}:has(> :is(input, textarea, svg, .leading, .trailing, .unit, .note, .prefix, .suffix))`,
	);
	const unit = ":is(.unit, .prefix, .suffix)";
	return css.group(
		css.rule(composite, {
			display: "inline-flex",
			flex_direction: "row",
			align_items: "stretch",
			gap: vars.field.gap.or("0.5em"),
			padding_block: "0px",
			color: vars.field.slot.color.or(tabLabel),
			text_wrap: "nowrap",
		}),
		css.rule(
			hosts.map((s) => `${s} > :is(.leading, .trailing, .unit, .note, .prefix, .suffix)`),
			{
				display: "inline-flex",
				align_items: "center",
				flex_shrink: "0",
			},
		),
		css.rule(hosts.map((s) => `${s} > ${unit}`), {
			border_left_width: vars.border.width.or("1px"),
			border_left_style: vars.border.style.or("solid"),
			border_right_width: vars.border.width.or("1px"),
			border_right_style: vars.border.style.or("solid"),
			border_color: "inherit",
			background_color: vars.field.unit.background.or(
				vars.background.color.neutral,
				"transparent",
			),
			padding: vars.field.unit.padding.or("0.7143em 0.5714em"),
		}),
		css.rule(hosts.map((s) => `${s} > :is(button, .button)`), {
			height: "auto",
		}),
		// Icon actions (−/+ steppers, clear, reveal) keep their square and
		// center on the row instead of hanging from the top.
		css.rule(hosts.map((s) => `${s} > :is(button, .button).icon`), {
			align_self: "center",
		}),
		css.rule(hosts.map((s) => `${s} > .note`), {
			font_size: "0.875em",
		}),
		css.rule(hosts.map((s) => `${s}.compact > ${unit}`), {
			padding: vars.field.unit.padding.compact.or("0.6667em 0.5em"),
		}),
		css.rule(hosts.map((s) => `${s} > :is(input, textarea)`), {
			flex: "1 1 0%",
			width: "100%",
			min_width: "0px",
			height: "auto",
			appearance: "none",
			background_color: "transparent",
			border_width: "0px",
			outline_width: "0px",
			// The container carries the resting lift; a second one would line
			// the bottom of the inner control.
			box_shadow: "none",
			font: "inherit",
			color: vars.color.surface_text,
			padding: `${vars.field.input_padding_block} 0px`,
		}),
		css.rule(hosts.map((s) => `${s}.compact > :is(input, textarea)`), {
			padding: `${vars.field.input_padding_block_compact} 0px`,
		}),
		// An inline slider keeps its own height, centered on the row.
		css.rule(hosts.map((s) => `${s} > input[type=range]`), {
			align_self: "center",
		}),
		// Focus is expressed on the composite (border via :focus-within), not
		// as an inner outline: the element-level control focus ring would
		// otherwise paint inside the container.
		css.rule(hosts.map((s) => `${s} > :is(input, textarea):focus`), {
			outline_width: "0px",
		}),
		// A select inside a composite switches a unit or mode: chromeless,
		// content-sized and in the slot color, like a trailing slot. `.unit`
		// frames it as a unit segment instead (the segment rules above win on
		// specificity). The composite clips, so an edge unit keeps the
		// container's rounded corners even while its picker is open.
		css.rule(hosts.map((s) => `${s}:has(> select)`), {
			overflow: "clip",
		}),
		css.rule(hosts.map((s) => `${s} > select`), {
			flex: "none",
			width: "auto",
			min_width: "0px",
			height: "auto",
			margin: "0px",
			padding: "0em 0.125em",
			border_width: "0px",
			border_radius: "0px",
			background_color: "transparent",
			box_shadow: "none",
			font: "inherit",
			color: "inherit",
		}),
		css.rule(hosts.map((s) => `${s} > select:is(:focus, :focus-visible, :open)`), {
			outline_width: "0px",
		}),
		// The field hover and focus rules repaint a select; inside a composite
		// it stays on the container fill (or the unit tint) and only the label
		// strengthens.
		css.rule(
			hosts.flatMap((s) => [
				`${s} > select:not(.tinted):is(:hover, .hover)`,
				`${s} > select:not(.nofocus):is(:focus, :focus-within)`,
			]),
			{
				background_color: "transparent",
				color: vars.color.surface_text,
			},
		),
		css.rule(
			hosts.flatMap((s) => [
				`${s} > select.unit:not(.tinted):is(:hover, .hover)`,
				`${s} > select.unit:not(.nofocus):is(:focus, :focus-within)`,
			]),
			{
				background_color: vars.field.unit.background.or(vars.background.color.neutral, "transparent"),
			},
		),
		css.rule(".textarea > textarea", {
			padding: vars.field.input_padding_block,
		}),
		css.rule(hosts.map((s) => `${s} svg`), {
			width: vars.field.icon_size,
			height: vars.field.icon_size,
			flex_shrink: "0",
			align_self: "center",
		}),
		// State icon tint. Unset hooks fall back to currentColor.
		...[
			[".success, .complete", vars.field.success.border],
			[".warning", vars.field.warning.border],
			[".error, .danger", vars.field.error.border],
		].map(([extra, hook]) =>
			css.rule(hosts.map((s) => `${s}:is(${extra}) :is(svg, ui-icon)`), {
				color: hook.or("currentColor"),
			}),
		),
		css.rule(hosts.map((s) => `${s}.no-border`), {
			border_style: "none",
		}),
		css.rule(hosts.map((s) => `${s}.no-border > ${unit}`), {
			border_style: "none",
		}),
		// Edge-flush units: a unit-like segment sitting at a horizontal edge
		// takes over that edge's padding — the container drops it so the
		// tinted unit background reaches the border with no white gap.
		// Floating slots (.leading/.trailing/.note) stay inset.
		css.rule(hosts.map((s) => `${s}:has(> ${unit}:first-child)`), {
			padding_inline_start: "0px",
		}),
		css.rule(hosts.map((s) => `${s}:has(> ${unit}:last-child)`), {
			padding_inline_end: "0px",
		}),
		// A flush unit rounds its outer corners to the container's radius
		// (inherit picks up whatever the container resolves, per corner) and
		// drops its outer side border: doubling the container's own border
		// reads as a seam. The inner side border keeps its separator role.
		css.rule(
			hosts.map((s) => `${s}:has(> ${unit}:first-child) > ${unit}:first-child`),
			{
				border_start_start_radius: "inherit",
				border_end_start_radius: "inherit",
				border_inline_start_width: "0px",
			},
		),
		css.rule(
			hosts.map((s) => `${s}:has(> ${unit}:last-child) > ${unit}:last-child`),
			{
				border_start_end_radius: "inherit",
				border_end_end_radius: "inherit",
				border_inline_end_width: "0px",
			},
		),
		// A disabled field control disables the composite. A disabled sibling
		// action (a Reply button inside the box) must not: only the control
		// counts. It dims like a plain disabled field (and like `.input.disabled`);
		// paint hooks are optional and fall back to the field's own fill.
		css.rule(hosts.map((s) => `${s}:has(> :is(input, textarea, select):disabled)`), {
			opacity: vars.field.disabled.opacity.or(vars.control.disabled.opacity, 0.5),
			pointer_events: "none",
			background_color: vars.control.disabled.background.or(
				control.background(1.0, 0.8, vars.color.surface, vars.color.surface),
			),
			color: vars.control.disabled.color.or(vars.color.surface_text),
			border_color: vars.control.disabled.border.or(
				colors.mixed(
					fieldBorderBase(),
					fieldBorderTint(),
					fieldBorderBlend(),
					fieldBorderOpacity(),
				),
			),
		}),
		css.rule(
			hosts.map(
				(s) =>
					`${s}:has(> :is(input, textarea, select):disabled) > :is(input, textarea)`,
			),
			{
				opacity: "1",
				color: "inherit",
			},
		),
	);
}

function fieldstates() {
	return css.group(
		// The base rule carries the expanded padding so the collapsed icon
		// control and the expanded field share one content box: only `width`
		// changes between states. A fixed collapsed height fought the auto
		// content height, and animating `height` turned the difference into a
		// visible layout shift.
		css.rule("input.expandable, .input.expandable", {
			width: "2.5em",
			height: "auto",
			// Row height from the shared token: the padding alone is tuned
			// for the icon, not the row.
			min_height: vars.control.height.or("2.25em"),
			max_width: "100%",
			box_sizing: "border-box",
			padding: "0.4375em 0.75em 0.4375em 2.25em",
			background_image:
				"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m16 16 4 4'/%3E%3C/svg%3E\")",
			background_repeat: "no-repeat",
			background_position: "center",
			background_size: "1.1em",
			transition: "width 180ms ease",
		}),
		css.rule(
			[
				"input.expandable:focus",
				"input.expandable:not(:placeholder-shown)",
				".input.expandable:focus",
				".input.expandable:not(:placeholder-shown)",
			],
			{
				width: "100%",
				background_position: "0.65em center",
			},
		),
		css.rule(
			[
				"input.expandable.compact",
				".input.expandable.compact",
			],
			{
				padding: "0.3125em 0.5em 0.3125em 2.25em",
			},
		),
		css.rule(
			[
				"input.expandable:placeholder-shown:not(:focus)::placeholder",
				".input.expandable:placeholder-shown:not(:focus)::placeholder",
			],
			{
				opacity: 0,
			},
		),
		css.rule(
			fieldHosts.map((s) => `${s}.compact`),
			{
				padding: vars.field.padding.compact.or(
					vars.control.padding.compact,
					"0.3125em 0.5em",
				),
				font_size: vars.field.font.size.compact.or(
					vars.field.font.size,
					vars.control.font.size,
					"1em",
				),
				line_height: vars.field.font.line.compact.or(
					vars.field.font.line,
					vars.control.font.line,
					vars.font.controls.line,
				),
			},
		),
		css.rule(
			fieldHosts.map((s) => `${s}.tight`),
			{
				padding: vars.field.padding.tight.or("0.15em 0.25em"),
			},
		),
		css.rule(
			fieldHosts.map((s) => `${s}.tinted`),
			{
				__control_background_base: vars.control.color.base,
				__control_background_tint: vars.control.color.base,
				__control_background_blend: 1.0,
				__control_background_opacity: 0.15,
				background_color: control.background(1.0, 0.15),
			},
		),
		css.rule(
			outlineFieldHosts.map((s) => `${s}.outline`),
			{
				__control_background_opacity: 0,
				__control_border_opacity: 1.0,
				background_color: "transparent",
				// Full field/utility chain so color, tint, blend and opacity all
				// respond to --field-border-* and `.bd-*` modifiers.
				border_color: colors.mixed(
					fieldBorderBase(),
					fieldBorderTint(),
					fieldBorderBlend(),
					fieldBorderOpacity(1.0),
				),
			},
		),
		css.rule(
			fieldHosts.map((s) => `${s}.colored`),
			{
				color: control.color(1.0, 1.0, vars.color.ink),
				__control_border_opacity: 1.0,
				border_color: colors.mixed(
					fieldBorderBase(),
					fieldBorderTint(),
					fieldBorderBlend(),
					fieldBorderOpacity(1.0),
				),
			},
		),
		css.rule(
			fieldHosts.map((s) => `${s} > input, ${s} > textarea`),
			{
				flex: "1",
			},
		),
		css.rule(
			fieldHosts.map((s) => `${s}.bw`),
			{
				__control_background_base: vars.color.paper,
				outline_style: "groove",
			},
		),
		css.rule(
			fieldHosts.map((s) => `${s}.white`),
			{
				__control_background_base: vars.color.white,
				__control_background_blend: 1.0,
				__control_background_opacity: 1.0,
			},
		),
		// .selector is a track around focusable options; the options carry the
		// focus cue, so the track itself must not repaint on :focus-within.
		css.rule(
			fieldHosts.filter((s) => s !== ":where(.selector)").flatMap((s) => [
				`${s}:not(.nofocus):not(.tinted):is(:focus, :focus-within)`,
				`${s}:not(.nofocus):not(.tinted).focus`,
			]),
			{
				__control_background_opacity: 1.0,
				__control_border_opacity: 1.0,
				border_color: vars.field.focus.border.or(
					colors.mixed(
						fieldBorderBase(),
						fieldBorderTint(),
						fieldBorderBlend(),
						fieldBorderOpacity(1.0),
					),
				),
				background_color: vars.field.focus.background.or(
					control.background(1.0, 1.0, vars.color.surface, vars.color.surface),
				),
			},
		),
		// Text fields focus in two layers: the border above goes to full
		// strength (that edge carries the WCAG 3:1 cue), and the ring is only a
		// soft halo of the same hue. Pure base + alpha (blend 1) never mixes
		// toward paper, so the halo stays saturated instead of pastel.
		css.rule(
			[
				...outlineFieldHosts.flatMap((s) => [
					`${s}:focus-visible:not(.nofocus)`,
					`${s}.focus:not(.nofocus)`,
				]),
				...[".input", ".textarea"].flatMap((s) => [
					`${s}:has(> :is(input, textarea, select):focus-visible):not(.nofocus)`,
					`${s}:has(> select:open):not(.nofocus)`,
				]),
				// Native select popups can move focus to an option.
				"select:open:not(.nofocus)",
			],
			{
				outline_width: vars.field.focus.ring.width.or("3px"),
				// A theme can set the ring apart from the field, as on actions.
				outline_offset: vars.field.focus.ring.offset.or("0px"),
				outline_color: vars.field.focus.ring.color.or(
					colors.mixed(fieldBorderBase(), fieldBorderTint(), 1.0, vars.field.focus.ring.opacity.or(0.3)),
				),
			},
		),
		css.rule(
			fieldHosts.flatMap((s) => [
				`${s}:not(.tinted):hover`,
				`${s}:not(.tinted).hover`,
			]),
			{
				__control_background_opacity: 1.0,
				__control_border_opacity: 0.95,
				border_color: vars.field.hover.border.or(
					colors.mixed(
						fieldBorderBase(),
						fieldBorderTint(),
						fieldBorderBlend(),
						fieldBorderOpacity(0.95),
					),
				),
				background_color: vars.field.hover.background.or(
					control.background(1.0, 1.0, vars.color.surface, vars.color.surface),
				),
			},
		),
		css.rule(
			fieldHosts.flatMap((s) => [
				`${s}.tinted:not(.nofocus):focus`,
				`${s}.tinted:not(.nofocus).focus`,
			]),
			{
				__control_border_opacity: 1.0,
			},
		),
		css.rule(
			fieldHosts.flatMap((s) => [`${s}.tinted:hover`, `${s}.tinted.hover`]),
			{
				__control_border_opacity: 0.95,
			},
		),
		css.rule(
			fieldHosts.flatMap((s) => [`${s}:active`, `${s}.active`]),
			{
				__control_border_opacity: 1.0,
			},
		),
		css.rule(
			fieldHosts.flatMap((s) => [`${s}:disabled`, `${s}.disabled`]),
			{
				opacity: vars.control.disabled.opacity.or(0.5),
				pointer_events: "none",
				cursor: "not-allowed",
			},
		),
		// Text fields only. Checkbox and radio stay on the shared opacity.
		// --field-disabled-opacity opts into a solid fill without dimming
		// choice controls. Paint hooks fall back to the field's own chrome.
		css.rule(
			outlineFieldHosts.flatMap((s) => [`${s}:disabled`, `${s}.disabled`]),
			{
				opacity: vars.field.disabled.opacity.or(
					vars.control.disabled.opacity,
					0.5,
				),
				background_color: vars.control.disabled.background.or(
					control.background(1.0, 0.8, vars.color.surface, vars.color.surface),
				),
				color: vars.control.disabled.color.or(vars.color.surface_text),
				border_color: vars.control.disabled.border.or(
					colors.mixed(
						fieldBorderBase(),
						fieldBorderTint(),
						fieldBorderBlend(),
						fieldBorderOpacity(),
					),
				),
			},
		),
		// State borders and focus outlines win over hover/focus. Native ARIA
		// validation uses the same error chrome as the explicit class.
		// Unset hooks fall back to the semantic color so a state is always visible.
		...[
			[".success, .complete", vars.field.success.border, vars.color.success],
			[".warning", vars.field.warning.border, vars.color.warning],
			[`.error, .danger, ${invalid}`, vars.field.error.border, vars.color.error],
		].map(([extra, hook, semantic]) =>
			css.rule(
				outlineFieldHosts.flatMap((s) => [
					`${s}:is(${extra})`,
					`${s}:is(${extra}):not(:disabled, .disabled):is(:hover, .hover, :focus, .focus, :focus-within)`,
				]),
				{
					// Edge at full strength, ring as a soft halo of the same hue.
					outline_color: hook.or(
						`color-mix(in srgb, ${semantic} 35%, transparent)`,
					),
					border_color: hook.or(semantic),
				},
			),
		),
		css.nesting(
			fieldHosts.map((s) => `${s}.ghost`),
			{
				border_color: "transparent",
				outline_width: "0px",
				__control_background_blend: 0.1,
				__control_background_opacity: 0,
			},
			// Ghost stays borderless. The generic field hover and focus rules outrank a
			// bare `.ghost` selector and would paint a border inside it. `:not(.tinted)`
			// mirrors their own guard, and the state classes keep their own borders.
			css.rule(
				[
					`&:not(.tinted):not(:is(${stateClasses})):is(:hover, .hover, :focus, .focus, :focus-within, :active, .active)`,
				],
				{
					border_color: "transparent",
				},
			),
			css.rule(
				[
					`&:not(.nofocus):focus`,
					`&:not(.nofocus).focus`,
					`&:active`,
					`&.active`,
				],
				{
					__control_background_opacity: 0.5,
				},
			),
		),
		...["white", ...colors.semantic].map((color) =>
			css.rule(
				fieldHosts.map((s) => `${s}.ghost.${color}`),
				{
					__control_background_base: vars.background.color[color].or(
						vars.color[color],
					),
					__control_background_blend: 1.0,
					__control_background_opacity: 1.0,
					background_color: control.background(1.0, 1.0),
				},
			),
		),
		css.rule(
			fieldHosts.flatMap((s) => [`${s}.blank`]),
			{
				background: "none !important",
				background_color: "transparent !important",
				border_width: "0px",
				border_color: "transparent !important",
				outline_width: "0px",
				outline_color: "transparent !important",
				padding: "unset",
				// Chrome-less: drop the resting lift too (focus rings set box-shadow directly).
				__field_shadow: "none",
			},
		),
		css.rule(
			fieldHosts.flatMap((s) => [`${s}.icon`]),
			{
				aspect_ratio: "1/1",
				box_sizing: "border-box",
				justify_content: "center",
				align_items: "center",
				padding: "0.15em",
				height: "2em",
				__control_background_blend: 0.1,
				__control_background_opacity: 0.1,
			},
		),
	);
}

function field(selector, ...rest) {
	return base(selector, ...rest);
}
// Base style for all action controls (button-like)
function selectable(...rest) {
	return css.nesting(
		".selectable",
		{
			// Cursor
			cursor: "pointer",
			__control_color_opacity: 0.0,
			__control_background_opacity: 0.0,
			__control_background_base: vars.background.color.neutral.or(
				vars.color.neutral,
			),
			// Default styling, background is pure primary color
			background_color: control.background(
				0.75,
				0.0,
				vars.color.tint,
				vars.selectable.bg.or(
					vars.background.color.neutral,
					vars.color.neutral,
				),
			),
		},
		// Color variants
		...colors.semantic.map((color) =>
			css.rule(css.mods("&", color), {
				__control_color_base: vars.color[color],
				__control_background_base: vars.background.color[color].or(
					vars.color[color],
				),
			}),
		),
		// Hover stays neutral even when the selectable has a semantic color.
		css.rule(css.mods("&", "hover"), {
			__control_color_opacity: 0.5,
			__control_background_base: vars.background.color.neutral.or(
				vars.color.neutral,
			),
			__control_background_opacity: 0.5,
		}),
		// Active/pressed: a step darker than hover.
		css.rule(css.mods("&", "active"), {
			__control_color_opacity: 0.75,
			__control_background_opacity: 0.75,
		}),
		// Selected: same neutral wash as hover, slightly darker so it reads as sticky.
		css.rule(["&.selected"], {
			__control_color_opacity: 0.6,
			__control_background_base: vars.background.color.neutral.or(
				vars.color.neutral,
			),
			__control_background_opacity: 0.6,
		}),
		// Disabled variant
		css.rule(css.mods("&", "disabled"), {
			background_color: "transparent",
			cursor: "default",
		}),
		...rest,
	);
}

// Base style for all action controls (button-like)
function action(selector, ...rest) {
	return base(
		selector,
		css.rule("&", {
			padding: vars.action.padding.or(vars.control.padding, "0.5em 0.75em"),
		}),
		// Native buttons center their label like the UA default, so a
		// stretched (full-width) button stays centered. .button hosts (links
		// used as nav items) keep start alignment.
		css.rule("&:is(button, input)", { justify_content: "center" }),
		css.rule("&", {
			font_size: vars.action.font.size.or(vars.control.font.size, "1em"),
			font_weight: vars.action.font.weight.or(
				vars.control.font.weight,
				vars.font.controls.weight,
			),
			// Cursor
			cursor: "pointer",
			// Default fill uses the light neutral surface (not medium neutral,
			// which is reserved for borders/chrome). --control-background-base
			// is element-scoped: never set it on ancestors.
			__control_color_opacity: 1.0,
			__control_background_base: vars.background.color.neutral.or(
				vars.color.neutral,
			),
			__control_background_blend: 1.0,
			__control_background_opacity: 1.0,
			// Default styling, solid fill from background-base
			background_color: control.background(1.0, 1.0, vars.color.ink),
			// Prefer --action-color, then --text-color, otherwise contrast
			// against the accent fill.
			color: contrastPaint(
				vars.action.color.or(vars.text.color, vars.color.ink),
				vars.action.color.or(vars.text.color, controlContrast()),
			),
			// Border
			border_width: vars.action.border.width.or(
				vars.control.border.width,
				"0px",
			),
			border_radius: vars.action.border.radius.or(
				vars.control.border.radius,
				"0.25em",
			),
		}),
		css.rule("&.compact", {
			padding: vars.control.padding.compact.or("0.375em 0.5em"),
			font_weight: vars.action.font.weight.compact.or(
				vars.action.font.weight,
				vars.control.font.weight,
				vars.font.controls.weight,
			),
		}),
		css.rule("&.tight", {
			padding: vars.control.padding.tight.or("0.1em 0.15em"),
			font_size: vars.action.font.size.tight.or("0.75em"),
			font_weight: vars.action.font.weight.tight.or(
				vars.action.font.weight,
				vars.control.font.weight,
				vars.font.controls.weight,
			),
		}),
		// Expanded density: the large step above the default padding.
		css.rule("&.expanded", {
			padding: vars.action.padding.expanded.or("0.5em 1.5em"),
			font_size: vars.action.font.size.expanded.or("1em"),
			font_weight: vars.action.font.weight.expanded.or(
				vars.action.font.weight,
				vars.control.font.weight,
				vars.font.controls.weight,
			),
		}),
		// Semantic fills: prefer --background-color-{semantic} when defined
		// (neutral → light surface), else the solid semantic color.
		...colors.semantic.map((color) =>
			css.rule(css.mods("&", color), {
				__control_background_base: vars.background.color[color].or(
					vars.color[color],
				),
			}),
		),
		css.rule(css.mods("&", "default"), {
			outline_width: vars.action.outline.width.or(
				vars.control.outline.width,
				"2px",
			),
			outline_color: control.outline(
				0.9,
				vars.action.default.outline.opacity.or(
					vars.control.default.outline.opacity,
					0.8,
				),
				vars.color.ink,
			),
		}),
		// Hover state, typically a blend to paper. The state rule owns the
		// tint/blend channels: the base rule pins --control-background-blend,
		// so the state values must be declared (not just used as var()
		// fallbacks) to take effect. Brand hooks: --action-hover-tint and
		// --action-hover-blend.
		css.rule(css.mods("&", "hover"), {
			__control_background_tint: vars.action.hover.tint.or(
				vars.control.color.tint,
				vars.color.paper,
			),
			__control_background_blend: vars.action.hover.blend.or(0.9),
			// Absolute color wins over the blend when a theme sets it.
			background_color: vars.action.hover.background.or(
				control.background(0.9, 1.0),
			),
		}),
		// Active state, typically a blend to ink. Brand hooks:
		// --action-active-tint and --action-active-blend.
		css.rule(css.mods("&", "active"), {
			__control_background_tint: vars.action.active.tint.or(
				vars.control.color.tint,
				vars.color.ink,
			),
			__control_background_blend: vars.action.active.blend.or(0.9),
			background_color: vars.action.active.background.or(
				control.background(0.9, 1.0, vars.color.ink),
			),
		}),
		// Disabled. Paint hooks are optional; unset, the fallback restates the
		// button fill. --action-disabled-opacity opts into a solid (opacity 1)
		// recipe without changing --control-disabled-opacity, which choice
		// controls and ghost buttons still read.
		css.rule(css.mods("&", "disabled"), {
			opacity: vars.action.disabled.opacity.or(
				vars.control.disabled.opacity,
				0.5,
			),
			background_color: vars.control.disabled.background.or(
				control.background(1.0, 1.0, vars.color.ink),
			),
			color: contrastPaint(
				vars.control.disabled.color.or(
					vars.action.color,
					vars.text.color,
					vars.color.ink,
				),
				vars.control.disabled.color.or(
					vars.action.color,
					vars.text.color,
					controlContrast(),
				),
			),
			border_color: vars.control.disabled.border.or(control.border()),
			outline_color: vars.control.disabled.border.or(control.outline()),
			outline_width: vars.control.disabled.outline.width.or("0px"),
			outline_style: "solid",
			pointer_events: "none",
			cursor: "not-allowed",
		}),
		// Outline variant: mode text + matching border by default (surface_text
		// flips with .light/.dark). Use .neutral / .primary / … for an explicit
		// color. Press wash uses the solid accent (medium neutral / …).
		css.nesting(
			css.mods("&", "outline"),
			{
				__control_color_base: vars.color.surface_text,
				__control_default_outline_opacity: 0.4,
				__control_border_width: vars.border.width.or("2px"),
				// Prefer --text-color from .tx utilities over the accent
				color: vars.text.color.or(vars.control.text.or(control.color(1.0, 1.0, vars.color.surface_text))),
				border_width: vars.control.border.width,
				// Same solved edge as fields; semantic variants pin the
				// border opacity to 1 for a full-color edge.
				border_color: control.border(),
				box_shadow: vars.action.shadow.or(vars.control.shadow, "none"),
				// Wash from solid accent at opacity (not light surface token)
				__control_background_base: vars.control.color.base,
				__control_background_tint: vars.control.color.base,
				__control_background_blend: 1.0,
				__control_background_opacity: 0,
				background_color: control.background(1.0, 0),
			},
			css.rule("&:hover, &.hover", {
				__control_background_opacity: 0.12,
				background_color: control.background(1.0, 0.12),
			}),
			css.rule("&:active, &.active", {
				__control_background_opacity: 0.22,
				background_color: control.background(1.0, 0.22),
			}),
			// A toggle pressed on (`aria-pressed="true"`) stays pressed, or
			// takes a theme's selection (`--selected-bg`, `--selected-text`).
			css.rule('&[aria-pressed="true"]', {
				__control_background_opacity: 0.22,
				background_color: vars.selected.bg.or(control.background(1.0, 0.22)),
				color: vars.selected.text.or(
					vars.text.color.or(vars.control.text.or(control.color(1.0, 1.0, vars.color.surface_text))),
				),
			}),
		),
		// Ghost variant: mode text by default, no chrome until hover.
		css.nesting(
			css.mods("&", "ghost"),
			{
				__control_color_base: vars.color.surface_text,
				__control_default_outline_opacity: 0.2,
				__control_border_opacity: 0,
				__control_background_opacity: 0,
				// Transparent fill: text is the accent (not contrast-color of
				// the accent, which yields white and disappears on light surfaces).
				color: vars.text.color.or(vars.control.text.or(control.color(1.0, 1.0, vars.color.surface_text))),
				background_color: control.background(1.0, 0),
			},
			css.rule("&:hover, &.hover", {
				__control_background_opacity: 0.6,
			}),
			css.rule("&:active, &.active", {
				__control_background_opacity: 0.85,
			}),
			// Navigation lists: the current page keeps a solid wash.
			// Painted from the base directly: a runtime 0%-transparent mix
			// drops the hue in Chromium (near-greys turn pink).
			css.rule('&[aria-current]:not([aria-current="false"])', {
				background_color: control.background.base(),
			}),
			// A theme's selection (`--selected-bg`, `--selected-text`) paints a
			// plain current item in its place; a semantic one keeps its accent.
			css.rule(`&:not(${semanticClasses})[aria-current]:not([aria-current="false"])`, {
				background_color: vars.selected.bg.or(control.background.base()),
				color: vars.selected.text.or(
					vars.text.color.or(vars.control.text.or(control.color(1.0, 1.0, vars.color.surface_text))),
				),
			}),
			// A semantic current item fills with its accent (a macOS-style
			// sidebar), so its label leaves the accent text (--control-text,
			// which would vanish on the fill) for the filled-button label. A
			// plain ghost keeps the mode text on its neutral wash.
			css.rule(
				`&:is(${semanticClasses})[aria-current]:not([aria-current="false"])`,
				{
					color: contrastPaint(
						vars.text.color.or(vars.color.ink),
						vars.text.color.or(controlContrast()),
					),
				},
			),
			// Ghost stays on the opacity path. The solid disabled paints must
			// not fill an icon button.
			css.rule("&:is(:disabled, .disabled)", {
				opacity: vars.control.disabled.opacity.or(0.5),
				background_color: "transparent",
				outline_width: "0px",
				color: vars.text.color.or(
					control.color(1.0, 1.0, vars.color.surface_text),
				),
			}),
		),
		// On/off buttons are ghost-like until selected, then use the regular fill.
		// `aria-pressed="true"` is the selected state too, so an accessible
		// toggle needs no mirrored class.
		css.nesting(
			css.mods("&", "onoff"),
			{
				__control_color_base: vars.color.surface_text,
				__control_border_opacity: 0,
				__control_background_opacity: 0,
				color: vars.text.color.or(vars.control.text.or(control.color(1.0, 1.0, vars.color.surface_text))),
				background_color: control.background(1.0, 0),
			},
			css.rule("&:hover, &.hover", {
				__control_background_opacity: 0.25,
			}),
			css.rule("&:active, &.active", {
				__control_background_opacity: 0.35,
			}),
			css.rule('&.on, &.selected, &[aria-pressed="true"]', {
				__control_background_base: vars.control.color.base,
				__control_background_tint: vars.control.color.base,
				__control_background_blend: 1.0,
				__control_border_base: vars.control.color.base,
				__control_border_opacity: 0.8,
				__control_background_opacity: 1.0,
				background_color: control.background(1.0, 1.0, vars.color.ink),
				color: contrastPaint(
					vars.text.color.or(vars.color.ink),
					vars.text.color.or(controlContrast()),
				),
			}),
		),
		// Explicit color variants win over outline/ghost ink defaults.
		// .neutral is first-class (filled → light surface; outline/ghost → medium chrome).
		// Roles with a solved foreground pair publish it as --control-text,
		// the label of the transparent presentations (outline, ghost, onoff).
		...colors.semantic.map((color) =>
			css.rule(css.mods("&", color), {
				__control_color_base: vars.color[color],
				...(TEXT_PAIR.has(color) ? { __control_text: vars.color[`${color}_text`] } : {}),
			}),
		),
		css.rule(css.mods("&", "neutral"), {
			__control_color_base: vars.color.neutral,
			__control_background_base: vars.background.color.neutral.or(
				vars.color.neutral,
			),
		}),
		// Outline neutral: medium neutral is too light for chrome in light
		// mode, so the edge blends toward the mode-paired text pole — ink in
		// light, paper in dark — never a literal pole (spec-003 rule 3).
		css.rule("&.outline.neutral", {
			__control_color_base: vars.color.neutral,
			__control_color_tint: vars.color.surface_text,
			__control_color_blend: 0.3,
			__control_border_base: vars.color.neutral,
			__control_border_tint: vars.color.surface_text,
			__control_border_blend: 0.3,
			__control_background_base: vars.color.neutral,
			__control_background_tint: vars.color.neutral,
			__control_background_blend: 1.0,
			color: vars.text.color.or(control.color(0.3, 1.0, vars.color.surface_text)),
			border_color: control.border(0.3, 1.0),
		}),
		css.rule("&.ghost.neutral", {
			__control_background_base: vars.color.neutral,
			__control_background_tint: vars.color.neutral,
			__control_background_blend: 1.0,
		}),
		// Blank variant
		css.rule(css.mods("&", "blank"), {
			background_color: "transparent !important",
			border_color: "transparent !important",
			outline_color: "transparent !important",
			padding: "unset",
			color: "inherit",
			font_size: "inherit",
		}),

		// Icon variant
		css.rule(css.mods("&", "icon"), {
			aspect_ratio: "1/1",
			box_sizing: "border-box",
			justify_content: "center",
			align_items: "center",
			padding: "0.25em",
			width: "2em",
			height: "2em",
		}),
		...rest,
	);
}

function checkbox() {
	// Checked background: the accent softened toward the page surface, with a
	// check mark contrasting against the actual blended background.
	// Checked fill is the solid checked channel (accent by default, the
	// semantic color on variants); the mark contrasts against it.
	const checkedBg = vars.control.checked;
	const checkedContrast = `contrast-color(${checkedBg})`;
	return field(
		["input[type=checkbox]:not(.toggle):not(.selector):not([role=switch])", ".checkbox"],
		css.rule("&", {
			appearance: "none",
			padding: "0em",
			margin: "0em",
			aspect_ratio: "1",
			width: vars.checkbox.size.or("1.125em"),
			line_height: "0",
			place_items: "center",
			display: "inline-grid",
			vertical_align: "middle",
			flex_shrink: "0",
			cursor: "pointer",
			// Idle edge is the solved chrome rung; no pole blend (spec-003).
			border_color: control.border(),
			border_radius: vars.checkbox.border.radius.or("0.2em"),
			border_width: vars.checkbox.border.width.or("1px"),
			color: control.color(0.0, 1.0, vars.color.ink),
		}),
		// Checkbox content is rendered with a pseudo element, which is scaled up when checked or indeterminate.
		css.rule("&::before", {
			content: '""',
			box_sizing: "border-box",
			width: "0.32em",
			height: "0.62em",
			border_style: "solid",
			border_width: "0 0.14em 0.14em 0",
			transform: "rotate(45deg) scale(0)",
			transform_origin: "center",
		}),
		css.rule(css.mods("&", "checked"), {
			// Checked fill tracks the accent, blended toward the page surface.
			// Hooks pin an absolute fill, edge, and mark when a theme needs
			// stops the blend cannot reach. Unset, the blend remains.
			__control_background_base: checkedBg,
			background_color: vars.checkbox.checked.background.or(checkedBg),
			border_color: vars.checkbox.checked.border.or(checkedBg),
			color: contrastPaint(
				vars.checkbox.mark.or(vars.color.ink),
				vars.checkbox.mark.or(checkedContrast),
			),
		}),
		css.rule("&:checked::before, &.checked::before", {
			transform: "translate(-0.02em, -0.06em) rotate(45deg) scale(1)",
		}),
		css.rule("&:indeterminate, &.indeterminate", {
			__control_background_base: checkedBg,
			background_color: vars.checkbox.indeterminate.background.or(checkedBg),
			border_color: vars.checkbox.indeterminate.border.or(checkedBg),
			color: contrastPaint(
				vars.checkbox.indeterminate.mark.or(vars.checkbox.mark, vars.color.ink),
				vars.checkbox.indeterminate.mark.or(vars.checkbox.mark, checkedContrast),
			),
		}),
		css.rule("&:indeterminate::before, &.indeterminate::before", {
			width: "0.6em",
			height: "0.14em",
			border_width: "0",
			background_color: "currentColor",
			transform: "scale(1)",
		}),
		css.rule("&:disabled, &.disabled", {
			cursor: "not-allowed",
		}),
		css.rule("&.round", {
			border_radius: "50%",
		}),
		css.rule("&.compact", {
			padding: "0em",
			width: vars.checkbox.size.small.or("1em"),
			min_width: vars.checkbox.size.small.or("1em"),
		}),
		css.rule("&.small", {
			width: "1em",
			min_width: "1em",
		}),
		css.rule("&.smaller", {
			width: "0.875em",
			min_width: "0.875em",
		}),
	);
}

function radio() {
	return field(
		[":not(.selector) input[type=radio]:not(.toggle)", ".radio"],
		css.rule("&", {
			appearance: "none",
			padding: "0em",
			margin: "0em",
			aspect_ratio: "1",
			width: vars.radio.size.or("1.125em"),
			height: "auto",
			min_width: vars.radio.size.or("1.125em"),
			min_height: "0",
			line_height: "0",
			place_items: "center",
			display: "inline-grid",
			vertical_align: "middle",
			flex_shrink: "0",
			border_radius: "50%",
			overflow: "clip",
			cursor: "pointer",
		}),
		css.rule("&::before", {
			content: '""',
			aspect_ratio: "1",
			width: vars.radio.dot.size.or("0.45em"),
			height: "auto",
			border_radius: "50%",
			justify_self: "center",
			align_self: "center",
			background_color: "currentColor",
			transform: "scale(0)",
			transform_origin: "center",
			color: control.color(0.3, 0.9, vars.color.ink),
		}),
		css.rule("&:checked, &.checked", {
			// Checked fill is the solid checked channel, like the checkbox.
			__control_background_base: vars.control.checked,
			background_color: vars.control.checked,
			border_color: vars.control.checked,
			color: contrastPaint(vars.color.ink, `contrast-color(${vars.control.checked})`),
		}),
		css.rule("&:checked::before, &.checked::before", {
			color: contrastPaint(vars.color.ink, `contrast-color(${vars.control.checked})`),
			// Rest state carries no transform: a scale(1) layer snaps to
			// integer device pixels, so at fractional layout offsets (dpr 1)
			// the dot shifts up to half a pixel against the anti-aliased
			// circle. none still transitions from scale(0).
			transform: "none",
		}),
		css.rule("&:disabled, &.disabled", {
			cursor: "not-allowed",
		}),
		css.rule("&.compact", {
			padding: "0em",
		}),
		css.rule("&.small", {
			width: "1em",
			min_width: "1em",
		}),
		css.rule("&.smaller", {
			width: "0.875em",
			min_width: "0.875em",
		}),
	);
}

function toggle() {
	// Inset between track padding-edge and knob; shared by off/on positions.
	const inset = vars.toggle.inset.or("0.125em");
	const height = vars.toggle.height.or("1.5em");
	const width = vars.toggle.width.or("2.75em");
	const edge = vars.control.border.width.or("1px");
	// The knob fills the padding box less the inset on each side. It is laid
	// out with plain lengths (no percentage transforms), so it never lands on
	// a half pixel that snaps when the slide starts or ends.
	const knob = (h) => `calc(${h} - 2 * ${edge} - 2 * ${inset})`;
	return field(
		[
			":not(.selector) input[type=checkbox].toggle",
			"input[type=checkbox][role=switch]",
			".toggle:not(.selector)",
		],
		css.rule("&", {
			// Box — pin size so field-sizing/min-content cannot shrink the track
			cursor: "pointer",
			position: "relative",
			display: "inline-flex",
			flex_shrink: "0",
			vertical_align: "middle",
			appearance: "none",
			field_sizing: "fixed",
			padding: "0em",
			margin: "0em",
			width: width,
			min_width: width,
			height: height,
			min_height: height,
			__toggle_knob_size: knob(height),
			// The channels feed the checked fill; pin them so field chrome
			// cannot wash it.
			__control_background_base: vars.control.color.base.or(vars.color.neutral),
			__control_background_tint: vars.color.surface,
			__control_background_opacity: 1.0,
			// Off track: the solved switch grey (tokens.js), opaque and the same
			// in both modes, so it keeps 3:1 against the surface and the paper
			// knob on the page, on cards, light or dark.
			background_color: vars.toggle.track,
			// Border
			// Pill track by default (.squared / --toggle-border-radius reshape).
			border_radius: vars.toggle.border.radius.or("999px"),
			border_width: edge,
			border_color: "transparent",
			// Outline
			outline_color: control.outline(0.8, 0.6),
			// Transition
			transition: "background-color 140ms ease, outline-color 140ms ease",
		}),
		css.rule("&::before", {
			// Content
			content: '""',
			// Box — a square inset from the padding box; only `left` moves.
			display: "block",
			position: "absolute",
			box_sizing: "border-box",
			top: inset,
			left: inset,
			width: vars.toggle.knob.size,
			height: vars.toggle.knob.size,
			// Border — radius matches the track (squared vs pill)
			border_style: "solid",
			border_radius: vars.toggle.knob.border.radius.or("inherit"),
			border_width: "0px",
			border_color: "transparent",
			// Knob is solid paper so it reads on the gray off-track
			__control_background_base: vars.color.paper,
			__control_background_tint: vars.color.paper,
			__control_background_blend: 0,
			background_color: vars.color.paper,
			box_shadow: "none",
			transition:
				"left 140ms ease, border-color 140ms ease, box-shadow 140ms ease, border-radius 140ms ease",
		}),
		css.rule("&.shadow::before", {
			box_shadow: "0 1px 2px oklch(0% 0 0 / 0.16)",
		}),

		css.rule("&:checked, &.checked", {
			// Checked track is the solid checked channel.
			__control_background_base: vars.control.checked,
			__control_background_blend: control.color.blend(0.9),
			background_color: control.background(control.color.blend(0.9), 1.0),
		}),
		css.rule("&:checked::before, &.checked::before", {
			left: `calc(100% - ${inset} - ${vars.toggle.knob.size})`,
			// The knob contrasts with its own checked track (white on the
			// usual mid-tone fills, black on a light track such as amber or
			// a themed near-paper primary).
			background_color: contrastPaint(
				vars.toggle.knob.checked.or(vars.color.paper),
				vars.toggle.knob.checked.or(`contrast-color(${vars.control.checked})`),
			),
		}),
		// Outline switches are transparent while off and use their semantic
		// color as a solid track when on. Bare .outline defaults to neutral.
		css.rule("&.outline", {
			__control_background_base: vars.control.color.base.or(vars.color.neutral),
			__control_background_opacity: 0,
			background_color: "transparent",
			border_width: vars.control.border.width.or("1px"),
			border_color: control.border(),
		}),
		css.rule("&.outline::before", {
			border_width: vars.toggle.knob.border.width.or(
				vars.control.border.width,
				"1px",
			),
			border_color: control.border(),
		}),
		css.rule("&.outline:checked::before, &.outline.checked::before", {
			border_color: borderStrong(),
		}),
		css.rule("&.outline:checked, &.outline.checked", {
			__control_background_blend: 1.0,
			__control_background_opacity: 1.0,
			background_color: control.background(1.0, 1.0),
			border_color: control.border(0.85, 1.0),
		}),
		css.rule("&.outline:hover, &.outline.hover", {
			background_color: "transparent",
		}),
		css.rule("&.outline:checked:hover, &.outline.checked.hover", {
			__control_background_blend: 0.82,
			background_color: control.background(0.82, 1.0),
		}),
		// Apple-like pill track + floating circular knob
		css.rule("&.rounded", {
			__toggle_border_radius: "999px",
			__border_radius: "999px",
			border_radius: "999px",
		}),
		css.rule("&.rounded::before", {
			box_shadow: "none",
		}),
		css.rule("&.rounded.shadow::before", {
			box_shadow:
				"0 1px 3px oklch(0% 0 0 / 0.22), 0 0 0 0.5px oklch(0% 0 0 / 0.06)",
		}),
		css.rule("&:hover, &.hover", {
			background_color: vars.toggle.track_hover,
		}),
		css.rule("&:checked:hover, &.checked.hover", {
			__control_background_blend: 0.82,
			background_color: control.background(0.82, 1.0, vars.color.ink),
		}),
		css.rule(
			"&:focus:not(.nofocus), &:focus-within:not(.nofocus), &.focus:not(.notfocus)",
			{
				outline_width: vars.control.outline.width.or("2px"),
			},
		),
		css.rule("&:disabled, &.disabled", {
			cursor: "not-allowed",
		}),
		css.rule("&.compact", {
			padding: "0em",
		}),
		css.rule("&.smaller", {
			width: vars.toggle.width.smaller.or("2.25em"),
			min_width: vars.toggle.width.smaller.or("2.25em"),
			height: vars.toggle.height.smaller.or("1.25em"),
			min_height: vars.toggle.height.smaller.or("1.25em"),
			__toggle_knob_size: knob(vars.toggle.height.smaller.or("1.25em")),
		}),
		css.rule("&.smallest", {
			width: vars.toggle.width.smallest.or("1.75em"),
			min_width: vars.toggle.width.smallest.or("1.75em"),
			height: vars.toggle.height.smallest.or("1em"),
			min_height: vars.toggle.height.smallest.or("1em"),
			__toggle_knob_size: knob(vars.toggle.height.smallest.or("1em")),
		}),
	);
}

function range() {
	// Track edge: a translucent ink hairline, so the same ring reads on the
	// empty track and over the progress fill. The thumb's ring carries the
	// 3:1 indicator (WCAG 1.4.11); a 3:1 track edge read as a dark outline.
	// --range-track-border-opacity raises it back where a strong edge is wanted.
	const edge = `inset 0 0 0 ${vars.control.border.width.or("1px")} ${colors.mixed(
		vars.color.surface_text,
		vars.color.surface,
		1.0,
		vars.range.track.border_opacity.or(0.22),
	)}`;
	return field(
		["input[type=range]", ".range"],
		css.rule("&", {
			appearance: "none",
			padding: "0em",
			margin: "0em",
			border_width: "0px",
			background: "transparent",
			// The field chrome's resting lift would shade the invisible box.
			box_shadow: "none",
			height: vars.range.height.or("1.5em"),
			min_height: vars.range.height.or("1.5em"),
			cursor: "pointer",
		}),
		css.rule("&.tinted", {
			background_color: "transparent !important",
		}),
		css.rule("&.small", {
			height: "1.25em",
			min_height: "1.25em",
		}),
		css.rule("&.smaller", {
			height: "1em",
			min_height: "1em",
		}),
		css.rule("&::-webkit-slider-runnable-track", {
			box_sizing: "border-box",
			height: vars.range.track.height.or("0.45em"),
			border_radius: vars.range.track.radius.or("999px"),
			border: "0",
			// Track stays neutral; only progress and thumb carry the accent.
			// NOTE: no --control-* pins here, the thumb inherits from the track.
			// The edge paints over the .tinted gradient, so it rings the
			// progress fill too.
			box_shadow: edge,
			background_color: colors.mixed(
				vars.color.neutral,
				vars.color.page.or(vars.color.paper),
				0.2,
				0.95,
			),
		}),
		css.rule("&::-webkit-slider-thumb", {
			appearance: "none",
			box_sizing: "border-box",
			margin_top: `calc(( ${vars.range.track.height.or("0.45em")} - ${vars.range.thumb.size.or("1em")} ) / 2)`,
			width: vars.range.thumb.size.or("1em"),
			height: vars.range.thumb.size.or("1em"),
			border_radius: "50%",
			border: "0",
			__control_background_base: vars.color.paper,
			__control_background_tint: vars.color.paper,
			__control_background_blend: 0,
			__control_background_opacity: 1.0,
			background_color: vars.color.paper,
			box_shadow: `0 0 0 ${vars.range.thumb.border.width.or("2px")} ${control.border()}`,
		}),
		css.rule("&::-moz-range-track", {
			box_sizing: "border-box",
			height: vars.range.track.height.or("0.45em"),
			border_radius: vars.range.track.radius.or("999px"),
			border: "0",
			// Track stays neutral; only progress and thumb carry the accent.
			box_shadow: edge,
			background_color: colors.mixed(
				vars.color.neutral,
				vars.color.page.or(vars.color.paper),
				0.2,
				0.95,
			),
		}),
		// Gecko paints the fill as its own box over the track, hiding the
		// track's edge: ring it the same, so the filled and empty parts share
		// one border (WebKit's .tinted gradient already sits under the edge).
		css.rule("&::-moz-range-progress", {
			height: vars.range.track.height.or("0.45em"),
			border_radius: vars.range.track.radius.or("999px"),
			box_shadow: edge,
			background_color: control.color(1.0, 1.0, vars.color.ink),
		}),
		css.rule("&.tinted::-webkit-slider-runnable-track", {
			background: `linear-gradient(to right, ${control.color(1.0, 1.0, vars.color.ink)} 0 ${vars.range.progress.or("50%")}, ${colors.mixed(
				vars.color.neutral,
				vars.color.page.or(vars.color.paper),
				0.2,
				0.95,
			)} ${vars.range.progress.or("50%")} 100%)`,
		}),
		css.rule("&.tinted::-moz-range-progress", {
			background_color: control.color(1.0, 1.0, vars.color.ink),
		}),
		css.rule("&::-moz-range-thumb", {
			box_sizing: "border-box",
			width: vars.range.thumb.size.or("1em"),
			height: vars.range.thumb.size.or("1em"),
			border_radius: "50%",
			border: "0",
			__control_background_base: vars.color.paper,
			__control_background_tint: vars.color.paper,
			__control_background_blend: 0,
			__control_background_opacity: 1.0,
			background_color: vars.color.paper,
			box_shadow: `0 0 0 ${vars.range.thumb.border.width.or("2px")} ${control.border()}`,
		}),
		css.rule(
			"&:hover::-webkit-slider-runnable-track, &.hover::-webkit-slider-runnable-track",
			{
				border_color: colors.mixed(
					vars.color.neutral,
					vars.color.surface,
					0.8,
					1.0,
				),
			},
		),
		css.rule(
			"&:focus::-webkit-slider-runnable-track, &:focus-within::-webkit-slider-runnable-track, &.focus::-webkit-slider-runnable-track",
			{
				border_color: colors.mixed(
					vars.color.neutral,
					vars.color.surface,
					0.85,
					1.0,
				),
			},
		),
		// Same selector as the base focus ring so this suppression wins the cascade
		css.rule(css.mods("&:not(.nofocus)", "focus"), {
			outline_width: "0px",
		}),
		css.rule(
			"&:focus::-webkit-slider-thumb, &:focus-within::-webkit-slider-thumb, &.focus::-webkit-slider-thumb",
			{
				box_shadow: `0 0 0 ${vars.control.border.width.or("1px")} ${control.border()}, 0 0 0 calc(${vars.control.border.width.or("1px")} + ${vars.control.outline.width.or("2px")}) var(--focus-ring-color)`,
			},
		),
		css.rule(
			"&:focus::-moz-range-thumb, &:focus-within::-moz-range-thumb, &.focus::-moz-range-thumb",
			{
				box_shadow: `0 0 0 ${vars.control.border.width.or("1px")} ${control.border()}, 0 0 0 calc(${vars.control.border.width.or("1px")} + ${vars.control.outline.width.or("2px")}) var(--focus-ring-color)`,
			},
		),
		css.rule("&:active::-webkit-slider-thumb, &.active::-webkit-slider-thumb", {
			transform: "scale(0.95)",
		}),
		css.rule("&:disabled, &.disabled", {
			cursor: "not-allowed",
		}),
		css.rule("&.compact", {
			padding: "0em",
		}),
	);
}
function select() {
	return field(
		["select", ".select"],
		css.rule("&:not([multiple]):not(.vertical)", {
			appearance: "none",
			cursor: "pointer",
		}),
		// Multi-selects remain native listboxes so their keyboard and assistive
		// technology behavior is preserved. .vertical makes that intent explicit.
		css.rule("&[multiple], &.vertical", {
			appearance: "auto",
			cursor: "pointer",
			display: "inline-flex",
			width: "100%",
			align_items: "stretch",
			padding: "0em",
			border_width: "0px",
			text_align: "left",
			background_color: "transparent",
			scrollbar_width: "none",
		}),
		css.rule("&[multiple]::-webkit-scrollbar, &.vertical::-webkit-scrollbar", {
			display: "none",
		}),
		css.rule(
			"&[multiple]:focus, &[multiple]:focus-within, &.vertical:focus, &.vertical:focus-within",
			{
				outline: "none !important",
			},
		),
		css.nesting("&[multiple] > option, &.vertical > option", {
			display: "block",
			width: "100%",
			box_sizing: "border-box",
			font_family: "inherit",
			font_size: "inherit",
			line_height: "inherit",
			font_weight: "inherit",
			padding: "0.5em 1em",
			color: vars.color.surface_text,
			text_align: "left",
			outline: "none !important",
			box_shadow: "none !important",
			border_radius: "0em",
			// Pin border to the shared structural color (not the semantic accent),
			// composed locally so the softness dial and the container cap
			// resolve at the option element (spec-003).
			__control_border_base: vars.border.color.base,
			__border_softness_cap: vars.border.container_softness.or(0.75),
			__control_background_opacity: 0,
			border_width: vars.control.border.width.or("1px"),
			border_top_width: "0px",
			border_color: colors.mixed(
				vars.border.color.base,
				vars.border.color.tint,
				1.0,
				softopacity(vars.border.color.opacity),
			),
			background_color: control.background(1.0, 0.0, vars.color.surface),
		}),
		css.rule("&.compact > option", {
			padding: "0.35em 0.5em",
		}),
		css.rule(
			"&[multiple] > option:first-child, &.vertical > option:first-child",
			{
				border_top_width: vars.control.border.width.or("1px"),
				border_top_left_radius: vars.selector.border.radius.or("0.25em"),
				border_top_right_radius: vars.selector.border.radius.or("0.25em"),
			},
		),
		css.rule(
			"&[multiple] > option:last-child, &.vertical > option:last-child",
			{
				border_bottom_left_radius: vars.selector.border.radius.or("0.25em"),
				border_bottom_right_radius: vars.selector.border.radius.or("0.25em"),
			},
		),
		css.rule("&.selector[multiple] > option, &.selector.vertical > option", {
			// Selector listboxes use row separators, not a second outer border.
			border_left_width: "0px",
			border_right_width: "0px",
		}),
		css.rule(
			"&.selector[multiple] > option:first-child, &.selector.vertical > option:first-child",
			{
				border_top_width: "0px",
			},
		),
		css.rule(
			"&.selector[multiple] > option:last-child, &.selector.vertical > option:last-child",
			{
				border_bottom_width: "0px",
			},
		),
		css.rule(
			[
				"&[multiple] > option:not(:checked):hover",
				"&.vertical > option:not(:checked):hover",
			],
			{
				__control_background_opacity: 0.45,
			},
		),
		css.nesting("&[multiple] > option:checked, &.vertical > option:checked", {
			// Solid accent fill — full opacity, no paper blend or hover wash.
			// Border stays ink (structural); only the fill uses the accent.
			__control_background_base: vars.control.color.base,
			__control_background_tint: vars.control.color.base,
			__control_background_blend: 1.0,
			__control_background_opacity: 1.0,
			color: contrastPaint(vars.color.ink, controlContrast()),
			background_color: control.background(1.0, 1.0),
			outline: "none !important",
			box_shadow: "none !important",
		}),
		css.rule("&.selector:disabled, &.selector.disabled", {
			// Disabled selectors dim their content channels, not their border.
			opacity: 1,
			__control_color_opacity: 0.5,
			__control_background_opacity: 0,
			color: `color-mix(in oklch, ${vars.color.surface_text}, transparent 50%)`,
			background_color: control.background(1.0, 0.0),
		}),
		css.rule(
			"&.selector:disabled > option:checked, &.selector.disabled > option:checked",
			{
				__control_background_opacity: 0.15,
				color: contrastPaint(
					`color-mix(in oklch, ${vars.color.ink}, transparent 50%)`,
					`color-mix(in oklch, ${controlContrast()}, transparent 50%)`,
				),
				background_color: control.background(1.0, 0.15),
			},
		),
		...colors.semantic.map((color) =>
			css.rule(
				css.mods(["&[multiple] > option", "&.vertical > option"], color),
				{
					__control_color_base: vars.color[color],
				},
			),
		),
		css.rule("&[multiple].colored > option, &.vertical.colored > option", {
			color: control.color(1.0, 1.0, vars.color.ink),
			__control_border_base: vars.control.color.base,
			border_color: control.border(0.9, 1.0, vars.color.paper),
		}),
		css.rule("&[multiple].tinted > option, &.vertical.tinted > option", {
			__control_background_base: vars.control.color.base,
			__control_background_tint: vars.control.color.base,
			__control_background_blend: 1.0,
			__control_background_opacity: 0.15,
			background_color: control.background(1.0, 0.15),
		}),
		css.rule("&[multiple] > option:checked, &.vertical > option:checked", {
			color: contrastPaint(vars.color.ink, controlContrast()),
		}),
		css.rule("&:disabled, &.disabled", {
			cursor: "not-allowed",
		}),
		css.rule("&.compact[multiple], &.vertical.compact", {
			padding: "0em",
		}),
	);
}

function selector() {
	// Selectors are like a `div` with `input + label`.
	// Surface/tint come from field() (raised surface, .tinted = accent wash).
	return css.group(
		// Structural reset lives outside the nested field wrapper so shared
		// field padding cannot win through nesting specificity.
		css.rule(".selector", {
			display: "inline-flex",
			width: "fit-content",
			align_items: "center",
			padding: "0em",
			border: "0",
			border_width: "0px",
			background: "transparent",
			box_shadow: "none",
			text_align: "center",
			gap: "0em",
			__control_gap: "0em",
			__gap: "0em",
		}),
		field(
			// Keep shared field styling lower specificity than selector-specific rules.
			":where(.selector)",
			css.nesting("& > input[type]", {
				position: "absolute",
				width: "1px",
				height: "1px",
				min_width: "0px",
				min_height: "0px",
				padding: "0px",
				margin: "-1px",
				border_width: "0px",
				overflow: "hidden",
				clip_path: "inset(50%)",
				white_space: "nowrap",
			}),
			css.rule("& > input:focus-visible + label", {
				outline: `${vars.control.outline.width.or("2px")} solid ${control.outline()}`,
				outline_offset: "2px",
			}),
			// Labels: mode text + neutral borders by default. Only the checked
			// option takes the accent fill. .colored also accents label bd/tx.
			css.nesting("& > label", {
				border_radius: "0em",
				padding: "0.5em 1em",
				justify_content: "center",
				cursor: "pointer",
				color: vars.color.surface_text,
				// Pin border to the shared structural color (not the semantic accent)
				__control_border_base: vars.border.color.base,
				// Same raised fill as fields (solid: a runtime 0%-transparent
				// mix would drop the hue in Chromium).
				__control_background_opacity: 1.0,
				border_width: vars.control.border.width.or("1px"),
				border_left_width: "0px",
				border_color: vars.border.color,
				background_color: control.background(
					1.0,
					1.0,
					vars.color.surface,
					vars.color.surface,
				),
			}),
			css.rule("&.white > label", {
				__control_background_base: vars.color.white,
				__control_background_blend: 1.0,
				__control_background_opacity: 1.0,
			}),
			css.rule("&.colored > label", {
				color: control.color(1.0, 1.0, vars.color.surface_text),
				// Separators stay structural even when the label is accented.
				border_color: vars.border.color,
			}),
			// Hover wash only on unselected labels (selected stays solid)
			css.rule(
				[
					"& > input:not(:checked) + label:hover",
					"& > input:not(:checked) + label.hover",
				],
				{
					__control_background_opacity: 0.45,
				},
			),
			css.rule("&:active, &.active", {
				__control_background_opacity: 0.2,
				background_color: control.background(0.9, 0.2, vars.color.surface),
			}),
			css.rule("& > label:last-child", {
				border_top_right_radius: vars.selector.border.radius.or("0.25em"),
				border_bottom_right_radius: vars.selector.border.radius.or("0.25em"),
			}),
			css.rule("& > input:first-child + label", {
				border_left_width: vars.control.border.width.or("1px"),
				border_top_left_radius: vars.selector.border.radius.or("0.25em"),
				border_bottom_left_radius: vars.selector.border.radius.or("0.25em"),
			}),
			css.rule("&.horizontal", {
				flex_direction: "row",
			}),
			css.rule("&.vertical", {
				flex_direction: "column",
				align_items: "stretch",
			}),
			css.rule("&.vertical > label", {
				width: "100%",
				border_left_width: vars.control.border.width.or("1px"),
				border_top_width: "0px",
			}),
			css.rule("&.vertical > input:first-child + label", {
				border_top_width: vars.control.border.width.or("1px"),
				border_top_right_radius: vars.selector.border.radius.or("0.25em"),
				border_bottom_left_radius: "0em",
			}),
			css.rule("&.vertical > label:last-child", {
				border_top_right_radius: "0em",
				border_bottom_left_radius: vars.selector.border.radius.or("0.25em"),
			}),
			css.nesting("& > input:checked + label", {
				// Solid accent fill — full opacity, no paper blend, no hover wash.
				// Border stays ink (structural); only the fill uses the accent.
				__control_background_base: vars.control.color.base,
				__control_background_tint: vars.control.color.base,
				__control_background_blend: 1.0,
				__control_background_opacity: 1.0,
				color: contrastPaint(vars.color.ink, controlContrast()),
				background_color: control.background(1.0, 1.0),
			}),
			// Item colors are scoped to the rendered label. Checked and tinted
			// declarations above consume the local accent through CSS variables.
			...colors.semantic.map((color) =>
				css.rule(css.mods("& > label", color), {
					__control_color_base: vars.color[color],
				}),
			),
			css.rule("&.tinted > label", {
				__control_background_base: vars.control.color.base,
				__control_background_tint: vars.control.color.base,
				__control_background_blend: 1.0,
				__control_background_opacity: 0.15,
				background_color: control.background(1.0, 0.15),
			}),
			css.rule("&.tinted", {
				padding: "0em",
				background: "transparent",
			}),
			css.rule("& > label:active, & > label.active", {
				__control_background_opacity: 0.2,
				background_color: control.background(0.9, 0.2, vars.color.surface),
			}),
			// Disabled items: dim the label and ignore pointer events. Either
			// the hidden input carries `disabled` or the label carries .disabled.
			css.rule("& > input:disabled + label, & > label.disabled", {
				opacity: vars.control.disabled.opacity.or(0.5),
				pointer_events: "none",
				cursor: "not-allowed",
			}),
			css.rule("&.disabled > label", {
				opacity: vars.control.disabled.opacity.or(0.5),
				pointer_events: "none",
				cursor: "not-allowed",
			}),
			css.rule("&.compact", {
				padding: "0em",
			}),
			css.rule("&.compact > label", {
				padding: "0.35em 0.5em",
			}),
			css.rule("&.stretch", {
				width: "100%",
			}),
			css.rule("&.stretch:not(.vertical) > label", {
				flex: "1",
			}),
		),
		// Segmented button group: a light neutral track the labels sit on, no
		// visible border; .outline / .shadow / .rounded apply.
		// The track takes the field row height and the buttons stretch into
		// it, so a toggle lines up with the fields beside it.
		css.rule(".selector.toggle", {
			display: "inline-flex",
			align_items: "stretch",
			height: vars.control.height.or("2.25em"),
			width: "fit-content",
			padding: "0.25em",
			gap: "0.125em",
			border_style: "solid",
			border_width: vars.control.border.width.or("1px"),
			border_color: "transparent",
			border_radius: vars.toggle.border.radius.or(
				vars.control.border.radius,
				"0.25em",
			),
			__control_background_base: vars.control.color.base.or(vars.color.neutral),
			__control_background_tint: vars.color.surface,
			__control_background_blend: 0.45,
			__control_background_opacity: 1.0,
			background_color: control.background(0.45, 1.0),
			__control_gap: "0.125em",
			__gap: "0.125em",
		}),
		// The track's tight --control-gap spaces the segments; inside a segment
		// a label and its icon or count keep the button gap.
		css.rule(".selector.toggle > *", { __control_gap: "0.375em" }),
		css.rule(".selector.toggle.compact", {
			padding: "1px",
			height: vars.control.height.compact.or("2em"),
		}),
		// Fills its container (a panel row, a grid cell) with equal buttons.
		css.rule(".selector.toggle.stretch", {
			width: "100%",
		}),
		css.rule(".selector.toggle.stretch > button", {
			flex: "1 1 0%",
			min_width: "0px",
		}),
		css.rule(".selector.toggle.smaller", {
			font_size: vars.toggle.font.size.smaller.or("0.875em"),
		}),
		css.rule(".selector.toggle.smallest", {
			font_size: vars.toggle.font.size.smallest.or("0.75em"),
		}),
		css.rule(".selector.toggle.smaller > button", {
			padding: "0.25em 0.625em",
		}),
		css.rule(".selector.toggle.smallest > button", {
			padding: "0.2em 0.5em",
		}),
		css.rule(".selector.toggle.rounded", {
			border_radius: "999px",
		}),
		css.rule(".selector.toggle.outline", {
			__control_background_opacity: 0,
			background_color: "transparent",
			__control_border_base: vars.border.color.base,
			border_color: control.border(1.0, 1.0),
		}),
		css.rule(".selector.toggle > button", {
			appearance: "none",
			// Stretched to the track, not the standalone button row height.
			height: "auto",
			justify_content: "center",
			padding: "0.3em 0.75em",
			border: "0",
			border_width: vars.control.border.width.or("1px"),
			border_style: "solid",
			border_color: "transparent",
			border_radius: vars.toggle.border.radius.or(
				vars.control.border.radius,
				"0.25em",
			),
			background_color: "transparent",
			color: vars.color.surface_text,
			box_shadow: "none",
			transition:
				"background-color 140ms ease, color 140ms ease, box-shadow 140ms ease, border-color 140ms ease",
		}),
		css.rule(".selector.toggle.rounded > button", {
			border_radius: "999px",
		}),
		// Icon-only options stay square: the stretched height sets the width.
		css.rule(".selector.toggle > button.icon", {
			width: "auto",
			aspect_ratio: "1 / 1",
			padding: "0px",
		}),
		// Keyboard focus lands on the option itself, hugging the pill.
		css.rule(".selector.toggle > button:focus-visible, .selector.toggle > button.focus", {
			outline_offset: "0px",
		}),
		css.rule(".selector.toggle > button:hover, .selector.toggle > button.hover", {
			background_color: control.background(0.55, 0.35),
		}),
		css.rule(
			".selector.toggle.disabled > button, .selector.toggle > button:disabled, .selector.toggle > button.disabled",
			{
				opacity: vars.control.disabled.opacity.or(0.5),
				pointer_events: "none",
				cursor: "not-allowed",
			},
		),
		// The selected option is a raised surface: white in light mode, and in
		// dark mode lifted toward paper so it reads a step above the track
		// instead of as a paper-white pill. Mode roles, so .dark follows.
		css.rule(
			".selector.toggle > button[aria-pressed=true], .selector.toggle > button.selected",
			{
				__control_background_base: segmentSelected,
				__control_background_tint: segmentSelected,
				__control_background_blend: 0,
				__control_background_opacity: 1.0,
				background_color: vars.selected.bg.or(segmentSelected),
				color: vars.selected.text.or(vars.color.surface_text),
				box_shadow: "none",
			},
		),
		css.rule(
			".selector.toggle.shadow > button[aria-pressed=true], .selector.toggle.shadow > button.selected",
			{
				box_shadow: "0 1px 2px oklch(0% 0 0 / 0.16)",
			},
		),
		css.rule(
			".selector.toggle.rounded.shadow > button[aria-pressed=true], .selector.toggle.rounded.shadow > button.selected",
			{
				box_shadow:
					"0 1px 3px oklch(0% 0 0 / 0.22), 0 0 0 0.5px oklch(0% 0 0 / 0.06)",
			},
		),
		css.rule(
			".selector.toggle.outline > button[aria-pressed=true], .selector.toggle.outline > button.selected",
			{
				border_color: control.border(),
			},
		),
		css.rule(".selector.squared > input, .selector.squared > label", {
			border_radius: "0em",
		}),
	);
}

function tabBackground() {
	return {
		__background_color: colors.mixed(
			vars.background.color.base,
			vars.background.color.tint,
			vars.background.color.blend,
			vars.background.color.opacity,
		),
		background_color: vars.background.color,
	};
}

function tab() {
	const tabBorder = colors.mixed(
		vars.border.color.base,
		vars.border.color.tint,
		vars.border.color.blend,
		vars.border.color.opacity,
	);
	return css.group(
		// Presentations: bare .tabs is the underline strip (alias .outline),
		// .tabs.boxed the classic bordered strip, .tabs.group the filled
		// segmented track, .tabs.bar the joined bordered bar.
		css.rule(".tabs", {
			font_size: vars.tab.font.size.or(vars.control.font.size),
			display: "inline-flex",
			position: "relative",
			bottom: "-1px",
			z_index: 1,
			max_width: "100%",
			overflow: "hidden",
			border: `1px solid ${tabBorder}`,
			border_bottom: "0",
			border_radius: "0.375rem 0.375rem 0 0",
			background_color: "transparent",
			gap: "0",
		}),
		css.rule(".tabs.boxed .tab", {
			border_bottom: `1px solid ${tabBorder}`,
			border_left: `1px solid ${tabBorder}`,
			border_radius: "0",
			color: tabLabel,
			background_color: "transparent",
		}),
		css.rule(".tabs.wrap", {
			flex_wrap: "wrap",
		}),
		css.rule(".tabs.boxed .tab:first-child", {
			border_left: "0",
		}),
		css.rule(".tabs.group", {
			display: "inline-flex",
			flex_wrap: "wrap",
			max_width: "100%",
			gap: "0.15rem",
			padding: "0.35rem",
			border_radius: "0.375rem",
			border: "0",
			__background_color_base: vars.color.neutral,
			__background_color_tint: vars.color.paper,
			__background_color_blend: 1.0,
			__background_color_opacity: 0.2,
			...tabBackground(),
		}),
		css.rule(".tabs .tab", {
			cursor: "pointer",
			border: "0",
			border_radius: "0.25rem",
			// Density flows through the inheritable --tab-padding channel, set
			// by each presentation on its container. Tabs read it once, so a
			// presentation never re-declares padding on the tab itself.
			padding: vars.tab.padding.or("0.5em 0.85em"),
			font: "inherit",
			color: vars.color.surface_text,
			box_shadow: "none",
			outline: "0",
			appearance: "none",
			__background_color_base: vars.accent.or(vars.color.surface),
			__background_color_tint: vars.color.paper,
			__background_color_blend: 1.0,
			__background_color_opacity: 0,
			...tabBackground(),
		}),
		// Presentation padding: container-owned channel, no descendant override.
		css.rule(".tabs.boxed", {
			__tab_padding: "0.5em 1em",
		}),
		css.rule(".tabs.bar", {
			__tab_padding: "0.5em 1em",
		}),
		// Selected tabs paint the background directly so the generic action
		// button `.active` style cannot override the channel-derived fill.
		css.rule(".tabs .tab[aria-selected=true], .tabs .tab.active", {
			background_color: vars.background.color,
		}),
		// Compact: the action base's nested `&.compact` resolves up to
		// (0,2,1) via native nesting specificity (the max of button/.button/
		// input[...]). Both `.tabs.compact .tab` and `.tabs .tab.compact`
		// are (0,3,0), so they win; emitted after the action group, so the
		// per-tab form is not shadowed. Presentation padding stays a
		// channel, so no per-presentation selector list is needed.
		css.rule(".tabs.group.compact", {
			padding: "0.2rem",
		}),
		css.rule([".tabs.compact .tab", ".tabs .tab.compact"], {
			padding: vars.tab.padding.compact.or("0.35em 0.5em"),
		}),
		css.rule(".tabs.compacted", {
			display: "flex",
			width: "100%",
		}),
		css.rule(".tabs.compacted .tab", {
			width: "min-content",
			flex: "0 0 min-content",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed)", {
			display: "flex",
			width: "100%",
			overflow: "visible",
			padding: "0",
			bottom: "0",
			border: "0",
			border_radius: "0",
			// Hairline geometry: the rule, the active ::after indicator, and
			// the negative overlap all read --border-width, so pin the channel
			// here; page border recipes (e.g. a .bd-2 panel) must not thicken
			// the strip or the indicator.
			__border_width: "1px",
			border_bottom: `${vars.border.width} solid ${tabBorder}`,
			background_color: "transparent",
			gap: "0",
			// Tabs sit on the rule: a strip stretched taller than its tabs
			// (a grid row, a toolbar) keeps the indicator on the line.
			align_items: "flex-end",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).top", {
			align_items: "flex-start",
			border_bottom: "0",
			border_top: `${vars.border.width} solid ${tabBorder}`,
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).bottom", {
			border_top: "0",
			border_bottom: `${vars.border.width} solid ${tabBorder}`,
		}),
		css.rule(".tabs.vertical", {
			flex_direction: "column",
			align_items: "stretch",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical", {
			width: "max-content",
			max_width: "100%",
			border_bottom: "0",
			border_right: `${vars.border.width} solid ${tabBorder}`,
		}),
		css.rule(".tabs:not(.group, .bar, .boxed) .tab", {
			position: "relative",
			top: "0",
			border: "0",
			border_radius: "0",
			color: tabLabel,
			white_space: "nowrap",
		}),
		...colors.semantic.map((name) =>
			css.rule(`.tabs .tab.${name}`, {
				__accent: vars.color[name],
				__control_color_base: vars.color[name],
				__background_color_base: vars.color[name],
			}),
		),
		css.rule(".tabs.group .tab:hover", {
			__background_color_base: vars.color.paper,
			__background_color_opacity: 0.4,
		}),
		// A theme's selection (`--selected-bg`) fills the selected tab; its
		// label stays the contrast of that fill.
		css.rule(".tabs.group .tab[aria-selected=true], .tabs.group .tab.active", {
			__background_color_base: vars.selected.bg.or(vars.accent.or(vars.color.surface)),
			__background_color_opacity: 1.0,
			color: contrastPaint(
				vars.color.ink,
				`contrast-color(${vars.background.color})`,
			),
			box_shadow: `${vars.shadow.x} ${vars.shadow.y} ${vars.shadow.spread} ${vars.shadow.color}`,
		}),
		css.rule(".tabs.boxed .tab:hover", {
			__background_color_base: vars.color.neutral,
			__background_color_opacity: 0.35,
		}),
		css.rule(".tabs.boxed .tab[aria-selected=true], .tabs.boxed .tab.active", {
			__background_color_base: vars.color.surface,
			__background_color_opacity: 1.0,
			border_bottom_color: vars.color.surface,
			// Solid surface paint, declared here rather than relying on the
			// generic selected-tab paint (`background-color:
			// var(--background-color)`): the regular-tab rule below sets
			// `background-color: transparent` at (0,5,0), which outranks the
			// generic (0,3,0) paint and left selected tabs unfilled — invisible
			// against a dark page. This rule re-wins at (0,6,0).
			background_color: vars.color.surface,
			color: vars.color.surface_text,
			box_shadow: "none",
		}),
		...colors.semantic.flatMap((name) => [
			css.rule(`.tabs.boxed.${name} .tab:not([aria-selected=true]):not(.active), .tabs:not(.group, .bar, .boxed).${name} .tab:not([aria-selected=true]):not(.active)`, {
				color: vars.color.surface_text,
			}),
			css.rule(`.tabs.boxed.${name} .tab[aria-selected=true], .tabs.boxed.${name} .tab.active, .tabs:not(.group, .bar, .boxed).${name} .tab[aria-selected=true], .tabs:not(.group, .bar, .boxed).${name} .tab.active`, {
				color: roleText(name),
			}),
		]),
		css.rule(".tabs:not(.group, .bar, .boxed) .tab[aria-selected=true], .tabs:not(.group, .bar, .boxed) .tab.active", {
			color: vars.color.surface_text,
			background_color: "transparent",
			box_shadow: "none",
			z_index: 1,
			margin_bottom: `calc(-1 * ${vars.border.width})`,
		}),
		css.rule(".tabs:not(.group, .bar, .boxed) .tab::after", {
			content: '""',
			position: "absolute",
			bottom: "0",
			left: "0",
			right: "0",
			height: vars.tab.indicator.or("2px"),
			background_color: "currentColor",
			visibility: "hidden",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed) .tab[aria-selected=true]::after, .tabs:not(.group, .bar, .boxed) .tab.active::after", {
			visibility: "visible",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical .tab", {
			top: "0",
			text_align: "start",
			justify_content: "flex-start",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical .tab[aria-selected=true], .tabs:not(.group, .bar, .boxed).vertical .tab.active", {
			margin_bottom: "0",
			margin_right: `calc(-1 * ${vars.border.width})`,
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical .tab::after", {
			top: "0",
			right: "0",
			bottom: "0",
			left: "auto",
			width: vars.tab.indicator.or("2px"),
			height: "auto",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).top .tab[aria-selected=true], .tabs:not(.group, .bar, .boxed).top .tab.active", {
			margin_bottom: "0",
			margin_top: `calc(-1 * ${vars.border.width})`,
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).top .tab::after", {
			top: "0",
			bottom: "auto",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical.left", {
			border_right: "0",
			border_left: `${vars.border.width} solid ${tabBorder}`,
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical.left .tab[aria-selected=true], .tabs:not(.group, .bar, .boxed).vertical.left .tab.active", {
			margin_right: "0",
			margin_left: `calc(-1 * ${vars.border.width})`,
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical.left .tab::after", {
			right: "auto",
			left: "0",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed).vertical.right", {
			border_left: "0",
			border_right: `${vars.border.width} solid ${tabBorder}`,
		}),
		...colors.semantic.map((name) =>
			css.rule(`.tabs:not(.group, .bar, .boxed) .tab.${name}[aria-selected=true], .tabs:not(.group, .bar, .boxed) .tab.${name}.active`, {
				color: roleText(name),
			}),
		),
		css.rule(".tabs:not(.group, .bar, .boxed) .tab:hover", {
			background_color: "transparent",
		}),
		css.rule(".tabs:not(.group, .bar, .boxed) .tab:not([aria-selected=true]):not(.active):hover", {
			color: vars.color.text,
		}),
		// Bar presentation: a joined, bordered horizontal bar (Apple-style).
		// The selected tab is a solid accent/semantic fill with contrast text,
		// matching a checked .selector label. Horizontal only; use
		// .tabs.vertical (the underline default) for a border-side bar.
		css.rule(".tabs.bar", {
			display: "inline-flex",
			width: "fit-content",
			max_width: "100%",
			overflow: "hidden",
			position: "relative",
			bottom: "0",
			border: `1px solid ${tabBorder}`,
			border_radius: "0.375rem",
			background_color: "transparent",
			gap: "0",
		}),
		css.rule(".tabs.bar .tab", {
			border: "0",
			border_left: `1px solid ${tabBorder}`,
			border_radius: "0",
			color: tabLabel,
			white_space: "nowrap",
		}),
		css.rule(".tabs.bar .tab:first-child", {
			border_left: "0",
		}),
		css.rule(".tabs.bar .tab:not([aria-selected=true]):not(.active):hover", {
			__background_color_base: vars.color.neutral,
			__background_color_opacity: 0.35,
		}),
		css.rule(".tabs.bar .tab[aria-selected=true], .tabs.bar .tab.active", {
			__background_color_base: vars.accent.or(vars.color.surface),
			__background_color_opacity: 1.0,
			color: contrastPaint(
				vars.color.ink,
				`contrast-color(${vars.background.color})`,
			),
			z_index: 1,
		}),
		...colors.semantic.map((name) =>
			css.rule(`.tabs.bar.${name}`, {
				__accent: vars.color[name],
			}),
		),
		css.rule(".tabs .tab:focus-visible, .tabs .tab.focus", {
			outline: `2px solid ${vars.color.focus.or(vars.color.neutral)}`,
			outline_offset: "-2px",
		}),
		css.rule(".tabs .tab:disabled, .tabs .tab.disabled", {
			opacity: vars.control.disabled.opacity.or(0.5),
			pointer_events: "none",
			cursor: "not-allowed",
		}),
		css.rule(".tabs.group .tab.ghost", {
			__background_color_opacity: 0,
			border: "0",
		}),
		css.rule(".tabs.group .tab.ghost:hover", {
			__background_color_base: vars.color.paper,
			__background_color_opacity: 0.4,
		}),
		css.rule(".tabs.group .tab.ghost[aria-selected=true], .tabs.group .tab.ghost.active", {
			__background_color_base: vars.accent.or(vars.color.surface),
			__background_color_opacity: 1.0,
		}),
	);
}

function fileinput() {
	const transition = [
		"background-color",
		"border-color",
		"color",
	]
		.map(
			(_) =>
				`${_} ${vars.motion.duration.normal} ${vars.motion.easing.emphasized}`,
		)
		.join(", ");
	return css.nesting(
		["input[type=file]", ".file"],
		{},
		// The field is the group; ::file-selector-button is its action part and
		// the filename text is the non-button part. `--file-background` keeps the
		// button fill independent of the field's own background channel.
		css.rule("&", {
			padding: "0 0.75em 0 0",
			gap: "0",
			align_items: "stretch",
			overflow: "clip",
			cursor: "pointer",
			__file_background: vars.background.color.neutral.or(vars.color.neutral),
		}),
		// Density classes set field padding; the group keeps a flush button.
		css.rule(["&.compact", "&.tight"], {
			padding: "0 0.75em 0 0",
		}),
		// Row heights from the shared tokens; the button fills them.
		css.rule("&:not(.compact, .tight)", {
			height: vars.control.height.or("2.25em"),
		}),
		css.rule("&.compact", {
			height: vars.control.height.compact.or("2em"),
		}),
		css.rule("&::file-selector-button", {
			font: "inherit",
			appearance: "none",
			// Full field height, flush with the edges (the field clips its
			// corners). Engines lay the button out inside the input, out of
			// reach of the host's flex stretch, so it takes the row height
			// itself; a .tight field has no fixed height and keeps the content
			// height.
			box_sizing: "border-box",
			height: "100%",
			margin: "0",
			margin_inline_end: "0.75em",
			// Field padding: the 1px field border is already part of the 2.25em
			// row, so action padding here would make the control 2px too tall.
			padding: vars.field.padding.or("0.4375em 0.75em"),
			border: "0",
			border_inline_end: `1px solid ${control.border()}`,
			border_radius: "0",
			background_color: vars.file.background,
			color: contrastPaint(
				vars.color.ink,
				`contrast-color(${vars.file.background})`,
			),
			cursor: "pointer",
			transition: transition,
		}),
		css.rule("&:hover::file-selector-button", {
			background_color: `color-mix(in oklch, ${vars.file.background}, ${vars.color.surface} 12%)`,
		}),
		css.rule("&:active::file-selector-button", {
			background_color: `color-mix(in oklch, ${vars.file.background}, ${vars.color.ink} 12%)`,
		}),
		css.rule("&.compact::file-selector-button", {
			padding: vars.field.padding.compact.or("0.3125em 0.5em"),
		}),
		css.rule("&.tight::file-selector-button", {
			padding: vars.control.padding.tight.or("0.1em 0.15em"),
		}),
		// Semantic colors retint the action part only.
		...colors.semantic.map((color) =>
			css.rule(`&.${color}`, {
				__file_background: vars.background.color[color].or(vars.color[color]),
			}),
		),
		css.rule(["&:disabled", "&.disabled"], {
			opacity: vars.control.disabled.opacity.or(0.5),
			pointer_events: "none",
		}),
	);
}

// Color input: a square swatch at the field row height (`.compact`: the
// compact row). The field chrome (edge, fill, focus) frames the native swatch,
// inset by the padding. Inside a composite `.input` it shrinks to an
// icon-sized chip beside the value. WebKit and Gecko name the swatch
// differently, and a selector list with an alien pseudo-element is dropped,
// so each engine gets its own rule.
function colorinput() {
	const swatch = {
		border: "none",
		border_radius: vars.radius.small,
		// A faint edge in the text color keeps a white (or black) swatch visible.
		box_shadow: "inset 0 0 0 1px color-mix(in srgb, currentColor 15%, transparent)",
	};
	return css.group(
		css.rule("input[type=color]", {
			flex: "none",
			width: vars.control.height.or("2.25em"),
			height: vars.control.height.or("2.25em"),
			padding: "0.25em",
			cursor: "pointer",
		}),
		css.rule("input[type=color].compact", {
			width: vars.control.height.compact.or("2em"),
			height: vars.control.height.compact.or("2em"),
			padding: "0.1875em",
		}),
		css.rule("input[type=color]::-webkit-color-swatch-wrapper", { padding: "0px" }),
		css.rule("input[type=color]::-webkit-color-swatch", swatch),
		css.rule("input[type=color]::-moz-color-swatch", swatch),
		// Declared after the composite slot rules, which it must outrank. The
		// input clips its swatch, so it takes the swatch radius: the field
		// radius would round a chip this small into a disc.
		css.rule(".input > input[type=color]", {
			flex: "none",
			width: vars.field.icon_size,
			height: vars.field.icon_size,
			padding: "0px",
			align_self: "center",
			border_radius: vars.radius.small,
			box_shadow: "none",
		}),
	);
}

// Number fields inside a composite `.input`, or marked `.nospin`, drop the
// native steppers: dense panels type values in, and the arrow keys still step.
function numberinput() {
	const hosts = [".input > input[type=number]", "input[type=number].nospin"];
	return css.group(
		css.rule(hosts, { appearance: "textfield" }),
		css.rule(
			hosts.flatMap((s) => [`${s}::-webkit-inner-spin-button`, `${s}::-webkit-outer-spin-button`]),
			{ appearance: "none", margin: "0px" },
		),
	);
}

// Progress field: in `.input.progress` the range covers the whole field and
// fills it up to the value, like a progress bar (the slider fields of 3D and
// motion tools). A click anywhere sets the value, a drag scrubs it, and the
// arrow keys step it; the slots sit above the fill and let pointer events
// through. The fill is the thumb's shadow (WebKit) or the native progress
// (Gecko), so the bar needs no script; the value text is application-owned.
function progressfield() {
	const fill = vars.field.progress.fill.or(
		`color-mix(in srgb, ${vars.control.checked} 20%, transparent)`,
	);
	const range = ".input.progress > input[type=range]";
	const track = { height: "100%", border_radius: "0px", box_shadow: "none", background: "transparent" };
	// A hairline handle at the value edge.
	const thumb = {
		width: "2px",
		border_radius: "0px",
		background_color: vars.control.checked,
	};
	return css.group(
		css.rule(".input.progress", {
			position: "relative",
			isolation: "isolate",
			overflow: "clip",
			justify_content: "space-between",
		}),
		css.rule(".input.progress > :not(input)", {
			position: "relative",
			z_index: "1",
			pointer_events: "none",
		}),
		css.rule(range, {
			position: "absolute",
			inset: "0px",
			z_index: "0",
			width: "100%",
			height: "100%",
			min_height: "0px",
			margin: "0px",
			padding: "0px",
			border_radius: "inherit",
			// Clips the thumb shadow (the fill) to the field.
			overflow: "hidden",
			cursor: "ew-resize",
		}),
		css.rule(`${range}::-webkit-slider-runnable-track`, track),
		css.rule(`${range}::-webkit-slider-thumb`, {
			...thumb,
			// Taller than any row; the range clips it to the field height.
			height: "100vmax",
			margin_top: "0px",
			box_shadow: `-100vmax 0 0 100vmax ${fill}`,
		}),
		css.rule(`${range}:dir(rtl)::-webkit-slider-thumb`, {
			box_shadow: `100vmax 0 0 100vmax ${fill}`,
		}),
		// The pressed-thumb scale would shrink the fill with it.
		css.rule(`${range}:active::-webkit-slider-thumb`, {
			transform: "none",
		}),
		css.rule(`${range}::-moz-range-track`, track),
		css.rule(`${range}::-moz-range-progress`, {
			height: "100%",
			border_radius: "0px",
			background_color: fill,
		}),
		css.rule(`${range}::-moz-range-thumb`, {
			...thumb,
			height: "100%",
			box_shadow: "none",
		}),
	);
}

// Customizable select (progressive enhancement). The popup is anchored under
// the control, so it squares its top corners and, while open, the control
// squares its bottom corners: field and list read as one continuous shape.
// Browsers without appearance: base-select keep the native popup.
function selectpicker() {
	const radius = vars.field.border.radius.or(vars.control.border.radius, "0.25em");
	const border = colors.mixed(
		fieldBorderBase(),
		fieldBorderTint(),
		fieldBorderBlend(),
		fieldBorderOpacity(),
	);
	// Specificity must beat the select() rule that sets appearance: none.
	const single = "select:not([multiple]):not(.vertical):not(.selector):not([size])";
	return css.supports(
		"(appearance: base-select)",
		css.rule([single, `${single}::picker(select)`], { appearance: "base-select" }),
		css.rule(`${single}:open`, {
			border_bottom_left_radius: "0px",
			border_bottom_right_radius: "0px",
		}),
		// A muted chevron instead of the UA's solid triangle.
		css.rule(`${single}::picker-icon`, {
			content: '""',
			width: "1em",
			height: "1em",
			background_color: "currentColor",
			opacity: 0.6,
			mask: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\") center / contain no-repeat",
			transition: `rotate ${vars.motion.duration.normal} ${vars.motion.easing.emphasized}`,
		}),
		css.rule(`${single}:open::picker-icon`, { rotate: "180deg" }),
		// Inside a composite `.input` the select is a slot: a smaller chevron,
		// and a complete popup (not joined to a bordered control) offset below.
		css.rule(`.input > ${single}::picker-icon`, {
			width: "0.875em",
			height: "0.875em",
		}),
		css.rule(`.input > ${single}::picker(select)`, {
			margin_block: "0.25em",
			border_top_width: vars.control.border.width.or("1px"),
			border_radius: radius,
		}),
		// The picker is a popover: only lay it out while open, or `display`
		// would override the UA's closed `display: none` and leave it showing.
		css.rule(`${single}:open::picker(select)`, {
			// The reset makes input-like elements inline-flex rows; the list stacks.
			display: "flex",
			flex_direction: "column",
		}),
		css.rule(`${single}::picker(select)`, {
			align_items: "stretch",
			box_sizing: "border-box",
			min_inline_size: "anchor-size(width)",
			margin: "0px",
			padding: "0px",
			border_width: vars.control.border.width.or("1px"),
			border_style: "solid",
			border_color: border,
			border_top_width: "0px",
			border_radius: `0 0 ${radius} ${radius}`,
			background_color: vars.color.surface,
			color: vars.color.surface_text,
			overflow: "auto",
		}),
		css.rule(`${single} option`, {
			display: "flex",
			align_items: "center",
			width: "auto",
			padding: vars.field.padding.or("0.4375em 0.75em"),
			gap: "0.5em",
		}),
		css.rule(`${single} option:hover`, {
			background_color: `color-mix(in srgb, ${vars.color.surface}, ${vars.color.surface_text} 8%)`,
		}),
		css.rule(`${single} option:checked`, {
			background_color: `color-mix(in srgb, ${vars.color.surface}, ${vars.color.surface_text} 14%)`,
		}),
	);
}

export default css.named({
	base: basechrome(),
	selectpicker: selectpicker(),
	fieldbase: fieldchrome(),
	fieldstates: fieldstates(),
	fieldslots: fieldslots(),
	colorvariants: colorvariants(),
	fileinput: fileinput(),
	colorinput: colorinput(),
	numberinput: numberinput(),
	progressfield: progressfield(),
	actions: action([
		"button",
		".button",
		"input[type=submit]",
		"input[type=button]",
		"input[type=reset]",
	]),
	fields: css.group(
		field([
			".input",
			// :where() keeps element-level specificity so per-component rules win
			"input:where(:not([type=submit],[type=button],[type=reset],[type=image]):not(.button))",
			"textarea",
			".textarea",
			"select",
			".select",
			".group > :not(input, textarea, select, button, .input, .textarea, .select, .button)",
		]),
		// Fields fill their container by default (override with --field-width).
		// Sibling rule: nesting under the field hosts would turn these into
		// descendant selectors. Excludes the .group > :not(...) catch-all,
		// which must not stretch arbitrary children, and self-sizing controls
		// (checkbox, radio, range, file, color swatch, button-like inputs).
		css.rule(
			[
				".input",
				"input:where(:not([type=submit],[type=button],[type=reset],[type=image],[type=checkbox],[type=radio],[type=range],[type=file],[type=color]):not(.button))",
				"textarea",
				".textarea",
				"select",
				".select",
				".file",
			],
			{ width: vars.field.width },
		),
		// field-sizing: content ignores `rows`, which collapsed textareas to a
		// single line. Keep a three-line floor that still grows with content.
		css.rule('textarea:not([rows="1"])', {
			min_height: vars.textarea.min_height.or("calc(3lh + 1em)"),
		}),
		// Multi-line text has no fixed row height to center in, so the field
		// block padding (tuned for the 36px row) left the first line hugging
		// the top. Block padding plus the line's half-leading now matches the
		// inline padding, so the text sits evenly inset on all sides. It wraps,
		// as the browser's own text areas do: the controls' single-line
		// `nowrap` ran every line past the edge.
		css.rule("textarea", {
			padding: vars.textarea.padding.or("0.75em 0.875em"),
			white_space: "pre-wrap",
		}),
		// Placeholder: the solved tertiary text (≥3:1) at full opacity, so the
		// UA fade cannot push it below the floor. Both hooks stay themeable.
		css.rule("::placeholder", {
			color: vars.field.placeholder.color.or(subtleText),
			opacity: vars.field.placeholder.opacity.or(1),
		}),
	),
	checkbox: checkbox(),
	radio: radio(),
	range: range(),
	toggle: toggle(),
	select: select(),
	selector: selector(),
	selectable: selectable(),
	tab: tab(),
	form: css.group(
		css.rule([".field", "[data-field]"], {
			display: "flex",
			flex_direction: "column",
			gap: vars.field.label.gap.or("0.5rem"),
		}),
		// The leading label matches the control type size and weight.
		css.rule(
			[
				".field > :is(span, label, legend, strong):first-child",
				"[data-field] > :is(span, label, legend, strong):first-child",
			],
			{
				font_size: vars.field.label.size.or(vars.control.font.size),
				font_weight: vars.field.label.weight.or(vars.font.weight.medium, "500"),
				line_height: vars.control.font.line.or("1.25em"),
			},
		),
		css.rule([".hint", "[data-hint]"], {
			font_size: "0.875em",
			// Solved secondary text (AA in both modes).
			color: mutedText,
		}),
		// Error text mixes the semantic red toward the text pole in srgb: the
		// raw red is only ~3.6:1 on paper and ~3.9:1 on ink.
		css.rule([".error", "[data-field][aria-invalid=true] .error"], {
			font_size: "0.875em",
			color: `color-mix(in srgb, ${vars.color.error}, ${vars.color.surface_text} 60%)`,
		}),
		css.rule(".field:has(:is(input, textarea, select)[aria-invalid=true])", {
			color: `color-mix(in srgb, ${vars.color.error}, ${vars.color.surface_text} 60%)`,
		}),
		css.rule(".group", {
			display: "flex",
			align_items: "stretch",
		}),
		css.rule(".group > :not(:first-child)", {
			border_top_left_radius: "0",
			border_bottom_left_radius: "0",
			margin_left: "-1px",
		}),
		css.rule(".group > :not(:last-child)", {
			border_top_right_radius: "0",
			border_bottom_right_radius: "0",
		}),
	),
});
// EOF
