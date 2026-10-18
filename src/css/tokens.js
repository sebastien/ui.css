import makeSolver from "../js/contrast.js";
import { group, tokens, vars } from "../js/uicss.js";
import { colormix } from "./colors.js";

const REM_PIXELS = 16;
function scaled(unit, px, scale = undefined, base = REM_PIXELS) {
	return scale
		? `calc( ${unit} * ${scale} * ${px} / ${base} )`
		: `calc( ${unit} * ${px} / ${base} )`;
}
const pem = (px, scale) => scaled("1em", px, scale);
const rpem = (px, scale) => scaled("1rem", px, scale);
const scale = (fn, scaleVar, steps) => [
	"0em",
	...steps.map((px) => fn(px, scaleVar)),
];

// ----------------------------------------------------------------------------
//
// CONTRAST TARGETS
//
// ----------------------------------------------------------------------------
// Build-time solved contrast values (see src/js/contrast.js). Parity targets
// are the ratios measured from the legacy magic constants, so light-mode
// output is unchanged; bump them consciously. The dark-pair targets are
// policy: 4.5 (WCAG AA text) for links, 3.0 (non-text floor) for accents.
const INK = "#1e293b";
const PAPER = "#f8fafc";
const BLUE = "#0c31bf";
const GRAY = "#d5d5d5";

const solver = makeSolver();
const TARGETS = {
	decorative: 2.06, // legacy structural border opacity 0.35
	interactive: 6.34, // legacy control border opacity 0.75
	strong: 7.5, // emphasized control edge (hover/checked/on-state)
	focus: 3.0, // WCAG 1.4.11 floor for focus rings
	outline: 1.68, // legacy outline: 30/70 pre-blend @ 0.8
	link: 4.5, // WCAG AA text, both modes
	semanticDark: 3.0, // WCAG 1.4.11 non-text floor for dark accents
};

// Formats a solved oklch weight as a color-mix percentage.
const pct = (weight) => `${Math.round(weight * 1000) / 10}%`;
// Recipe toward `toward`; collapses to the plain token when no lift is needed.
const lifted = (from, weight, toward = vars.color.paper) =>
	weight > 0
		? `color-mix(in oklch, ${from}, ${toward} ${pct(weight)})`
		: `${from}`;

// Asserts a solved value exists. A null means the palette makes the target
// unreachable, usually after a theme override of the source colors; failing
// the build beats silently omitting the token or shipping the un-lifted color.
const solved = (value, label) => {
	if (value === null) {
		throw new Error(`contrast solver could not reach ${label}`);
	}
	return value;
};

// Solved channel opacities (replace the legacy constants).
const borderOpacity = solved(
	solver.mixFor(INK, PAPER, TARGETS.decorative),
	"the decorative border target",
);
const controlBorderOpacity = solved(
	solver.mixFor(INK, PAPER, TARGETS.interactive),
	"the interactive control border target",
);
const strongBorderOpacity = solved(
	solver.mixFor(INK, PAPER, TARGETS.strong),
	"the strong control border target",
);
const focusBorderOpacity = solved(
	solver.mixFor(INK, PAPER, TARGETS.focus),
	"the focus ring target",
);
const outlineOpacity = solved(
	solver.mixFor(solver.mix(INK, PAPER, 0.7), PAPER, TARGETS.outline),
	"the outline target",
);
// Solved dark pairs; the mode rules in colors.js swap these in. Recipes
// reference the palette source (never the semantic alias) so the dark rules
// cannot self-reference, and theme overrides of the source propagate.
const neutralDarkWeight = solved(
	solver.recedeFor(GRAY, INK, TARGETS.semanticDark, INK),
	"the dark neutral target",
);
const linkDarkWeight = solved(
	solver.liftFor(BLUE, INK, TARGETS.link, PAPER),
	"the dark link target",
);
const primaryDarkWeight = solved(
	solver.liftFor(BLUE, INK, TARGETS.semanticDark, PAPER),
	"the dark primary target",
);
// Dark pairs for the remaining edge semantics (spec-003): every semantic
// color used in a border/edge gets a solved lift so dark edges clear the
// non-text floor without hand-picked values.
const secondaryDarkWeight = solved(
	solver.liftFor("#23d9d9", INK, TARGETS.semanticDark, PAPER),
	"the dark secondary target",
);
const successDarkWeight = solved(
	solver.liftFor("#22c55e", INK, TARGETS.semanticDark, PAPER),
	"the dark success target",
);
const infoDarkWeight = solved(
	solver.liftFor("#06b6d4", INK, TARGETS.semanticDark, PAPER),
	"the dark info target",
);
const warningDarkWeight = solved(
	solver.liftFor("#f59e0b", INK, TARGETS.semanticDark, PAPER),
	"the dark warning target",
);
const errorDarkWeight = solved(
	solver.liftFor("#ef4444", INK, TARGETS.semanticDark, PAPER),
	"the dark error target",
);

// Module: tokens
// This defines the main parameters for the style. They can be overriden
// at will to theme everything.
export default group(
	tokens({
		font: {
			mono: "ui-monospace, Consolas, monospace",
			sans: "system-ui, sans-serif",
			serif: "serif",
			cursive: "cursive",
			base: 16,
			size: `calc(1rem * ${vars.font.base} / ${REM_PIXELS})`,
			weight: 400,
			line: "1.5em",
			text: {
				family: `${vars.font.sans}`,
			},
			heading: {
				family: `${vars.font.sans}`,
			},
			display: {
				family: `${vars.font.sans}`,
			},
			script: {
				family: `${vars.font.cursive}`,
			},
			code: {
				family: `${vars.font.mono}`,
			},
			controls: {
				family: `${vars.font.sans}`,
				size: `${vars.font.size}`,
				line: "1.25em",
				weight: 500,
			},
			family: `${vars.font.text.family}`,
		},
		block: {
			width: "120px",
		},
		column: {
			width: `${vars.block.width}`,
		},
		scaling: {
			size: 1.0,
			pad: 1.25,
			margin: 1.25,
			gap: 1.25,
		},
	}),
	// ------------------------------------------------------------------------
	//
	// COLORS
	//
	// ------------------------------------------------------------------------
	// Semantic colors - all defined at L=0.5 in OKLCH as neutral baseline
	// Color scales (0-9) are generated at build time in colors.js
	tokens({
		color: {
			// Softer endpoints than pure black/white (still neutral greys)
			ink: INK,
			paper: PAPER,
			white: "#FFFFFF",
			black: "#000000",
			hi: "#FFFF00A0",
			// Full palette. Consumers may override any of these; ui.css ships
			// defaults so `.bg-*` / `.tx-*` utilities resolve without a theme.
			red: "#ef4444",
			orange: "#f97316",
			amber: "#f59e0b",
			yellow: "#eab308",
			lime: "#84cc16",
			green: "#22c55e",
			emerald: "#10b981",
			teal: "#14b8a6",
			cyan: "#06b6d4",
			sky: "#0ea5e9",
			blue: BLUE,
			indigo: "#6366f1",
			violet: "#8b5cf6",
			purple: "#a855f7",
			fuchsia: "#d946ef",
			pink: "#ec4899",
			rose: "#f43f5e",
			// Neutral palette
			slate: "#64748b",
			gray: GRAY,
			zinc: "#71717a",
			stone: "#78716c",
			taupe: "#a8a29e",
			mauve: "#b39ddb",
			mist: "#cbd5e1",
			olive: "#65a30d",
			// Semantics from the prior default scheme
			// Medium neutral: borders, accents, chrome
			// Mode-paired roles: neutral/link flip with .light/.dark via the
			// mode rules in colors.js; themes override the role or the pair.
			neutral_light: vars.color.gray,
			neutral_dark: lifted(vars.color.gray, neutralDarkWeight, vars.color.ink),
			neutral: vars.color.neutral_light,
			// Mode inputs reference palette sources, never the mutable semantic
			// alias. Themes can override *_light / *_dark independently.
			primary_light: vars.color.blue,
			primary: vars.color.primary_light,
			primary_dark: lifted(vars.color.blue, primaryDarkWeight),
			secondary_light: "#23d9d9",
			secondary: vars.color.secondary_light,
			secondary_dark: lifted("#23d9d9", secondaryDarkWeight),
			tertiary_light: vars.color.green,
			tertiary: vars.color.tertiary_light,
			tertiary_dark: lifted(vars.color.green, successDarkWeight),
			success_light: vars.color.green,
			success: vars.color.success_light,
			success_dark: lifted(vars.color.green, successDarkWeight),
			info_light: vars.color.cyan,
			info: vars.color.info_light,
			info_dark: lifted(vars.color.cyan, infoDarkWeight),
			warning_light: vars.color.amber,
			warning: vars.color.warning_light,
			warning_dark: lifted(vars.color.amber, warningDarkWeight),
			error_light: vars.color.red,
			error: vars.color.error_light,
			error_dark: lifted(vars.color.red, errorDarkWeight),
			danger: vars.color.error,
			accent_light: vars.color.primary_light,
			accent: vars.color.primary,
			accent_dark: vars.color.primary_dark,
			// Link text pairs with the mode: primary in light, solver-lifted
			// blue in dark for AA contrast against the ink page.
			link_light: vars.color.primary_light,
			link_dark: lifted(vars.color.blue, linkDarkWeight),
			link: vars.color.link_light,
			// Focus ring color for raw `outline` declarations (control outline
			// chrome tracks --control-outline-* instead).
			focus: vars.color.neutral,
			// Mode-dependent roles. Components consume these rather than fixed endpoints.
			page: vars.color.paper,
			text: vars.color.ink,
			surface: vars.color.page,
			surface_text: vars.color.text,
			// Aliases
			tint: vars.color.paper,
		},
	}),
	tokens({
		// Bare component identity (distinct from the global semantic
		// `--color-accent`). Components override `--accent` locally; paint
		// recipes remain local to each element.
		accent: vars.color.neutral,
	}),

	// ------------------------------------------------------------------------
	//
	// COLOR PROPERTIES
	//
	// ------------------------------------------------------------------------
	// Each color property has: color (base, tint, blend, opacity), level, alpha
	// See spec-colors.md for full documentation
	tokens({
		background: {
			color: {
				base: vars.color.surface,
				tint: vars.color.tint.or(vars.color.surface),
				blend: 1.0,
				opacity: 1.0,
				// Optional extra-light surface per role. `neutral` ships a
				// default; other roles are override hooks (see docs/hooks.md).
				// The neutral surface is mode-paired: light chip in light
				// mode, elevated dark surface in dark mode (default button
				// fill); the mode rules in colors.js swap the role.
				neutral_light: "#e5e7eb",
				neutral_dark: "#334155",
				neutral: vars.background.color.neutral_light,
			},
		},
		text: {
			color: {
				base: vars.color.surface_text,
				tint: vars.color.tint.or(vars.color.surface),
				blend: 1.0,
				opacity: 1.0,
			},
			gap: "0.25em",
			line: {
				height: "1.5em",
			},
			table: {
				padding: { horizontal: vars.pad[5], vertical: vars.pad[4] },
				header: {
					weight: 600,
					background: "initial",
				},
			},
			list: {
				unordered: { indent: "1.5em" },
				ordered: { indent: "2em" },
				item: { gap: "0.5em" },
			},
			blockquote: {
				border: { width: "4px" },
				padding: { horizontal: "1em", vertical: "0.25em" },
				opacity: 0.85,
			},
			code: {
				padding: { horizontal: "1em", vertical: "0.75em" },
				background: `color-mix(in oklch, ${vars.color.ink}, transparent 94%)`,
				radius: "3px",
			},
			dt: {
				margin: { top: "1.5em", bottom: "0.5em" },
				opacity: 0.75,
			},
			dd: {
				margin: { top: "0.5em", bottom: "1.5em" },
			},
			inline: {
				subsup_size: "0.75em",
			},
			// Text sizing scale (separate from text color)
			size: [
				"0.58", // 0: xxs
				"0.69", // 1: xs
				"0.83", // 2: s
				"1.00", // 3: m
				"1.20", // 4: l
				"1.44", // 5: xl
				"1.73", // 6: xxl
				"2.00", // 7: xxxl
				"2.25", // 8
				"2.50", // 9
				"2.75", // 10
			],
			width: `${vars.limit.text}`,
		},
		border: {
			color: {
				base: vars.color.surface_text,
				tint: vars.color.tint,
				blend: 1.0,
				// Solved: ink@α over paper meets the decorative target.
				opacity: borderOpacity,
				// Ladder rungs (spec-003): the emphasized edge and the focus
				// ring share the structural base/tint; only the solved opacity
				// differs, so both stay mode-paired through the same channels.
				strong: { opacity: strongBorderOpacity },
				focus: { opacity: focusBorderOpacity },
			},
			// Softness dial (spec-003): multiplies the hairline opacity, clamped
			// at full opacity. `softness` is the global theme dial;
			// `container_softness` is the shipped softer default for the
			// container family (cards, panels, attachments, list separators),
			// consumed as a per-element cap so the global dial always reaches
			// containers too.
			softness: 1.0,
			container_softness: 0.75,
			width: "1px",
			style: "solid",
			radius: [
				"0px", // 0:xxs
				"2px", // 1:xs
				"4px", // 2:s
				"6px", // 3:m
				"8px", // 4:l
				"12px", // 5:xl
				"16px", // 6:xxl
			],
		},
		outline: {
			color: {
				base: vars.color.surface_text,
				tint: vars.color.tint.or(vars.color.surface),
				blend: 0.3,
				// Solved: 30/70 pre-blend@α over paper meets the outline target.
				opacity: outlineOpacity,
			},
		},
	}),
	// ------------------------------------------------------------------------
	//
	// SPACING & SIZING
	//
	// ------------------------------------------------------------------------
	tokens({
		motion: {
			duration: {
				instant: "80ms",
				fast: "120ms",
				base: "180ms",
				normal: vars.motion.duration.base,
				slow: "260ms",
				slower: "360ms",
			},
			easing: {
				standard: "cubic-bezier(0.2, 0, 0, 1)",
				out: "cubic-bezier(0, 0, 0.2, 1)",
				in: "cubic-bezier(0.4, 0, 1, 1)",
				soft: "cubic-bezier(0.16, 1, 0.3, 1)",
				snap: "cubic-bezier(0.34, 1.56, 0.64, 1)",
				emphasized: "ease-in-out",
			},
			shift: {
				hover_dx: "20%",
			},
			move: {
				xs: "4px",
				sm: "8px",
				md: "16px",
				lg: "24px",
			},
			scale: {
				in: "0.98",
				out: "0.98",
				press: "0.985",
				pop: "1.015",
			},
			lift: {
				y: "-2px",
				shadow: "0 8px 24px rgb(0 0 0 / 0.10)",
				shadow_soft: "0 4px 16px rgb(0 0 0 / 0.08)",
			},
			backdrop: {
				opacity: "0.36",
			},
			highlight: "rgb(255 220 120 / 0.38)",
			shimmer: {
				base: "rgb(0 0 0 / 0.06)",
				sheen: "rgb(255 255 255 / 0.42)",
			},
			animation: {
				duration: vars.motion.duration.base,
				ease: vars.motion.easing.standard,
				delay: "0ms",
				fill: "both",
			},
			stagger: {
				step: "45ms",
			},
		},
		size: scale(
			pem,
			vars.scaling.size,
			[4, 8, 12, 16, 24, 32, 48, 64, 96, 128],
		),
		pad: scale(rpem, vars.scaling.pad, [2, 4, 6, 8, 12, 16, 24, 32]),
		margin: scale(rpem, vars.scaling.margin, [2, 4, 6, 8, 12, 16, 24, 32]),
		gap: scale(pem, vars.scaling.gap, [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]),

		opacity: {
			dim: 0.5,
			dimmer: 0.35,
			dimmest: 0.15,
		},
		shadow: {
			x: "2px",
			y: "2px",
			spread: "1px",
			color: {
				base: vars.color.ink,
				tint: vars.color.paper,
				blend: 0.4,
				opacity: 0.12,
			},
			// Trailing `_` emits the channel root (`--shadow-color`, the computed
			// mix) alongside the nested roles, mirroring `--background-color`.
			color_: colormix(
				vars.shadow.color.base,
				vars.shadow.color.tint,
				vars.shadow.color.blend,
				vars.shadow.color.opacity,
			),
		},
		limit: {
			text: "80ch",
			block: ["360px", "720px", "960px"],
			content: "1080px",
			page: "1080px",
		},
		// The logic here is as follows:
		// - Page baseline (page.base) defines the value for 1rem/100% at the body level
		// - Page unit (page.unit) defines the equivalent of 1px in rems.
		page: {
			base: 16,
		},
		heading: {
			min: `${vars.page.base}`,
			max: 42,
			line: vars.font.line,
			size: [
				"80%", // 0: xxs
				"100%", // 1: xs
				"113%", // 2: s
				"117%", // 3: m
				"129%", // 4: l
				"161%", // 5: xl
				"193%", // 6: xxl
			],
		},
		control: {
			font: {
				family: `${vars.font.controls.family}`,
				size: "1em",
				line: `${vars.font.controls.line}`,
				weight: `${vars.font.controls.weight}`,
			},
			gap: "0.25em",
			// Heights are driven by min-height so borderless buttons, bordered
			// outline buttons and bordered fields land on the same row height.
			height: "2.25em",
			height_compact: "2em",
			padding: "0.5em 0.75em",
			padding_compact: "0.375em 0.5em",
			padding_tight: "0.1em 0.15em",
			margin: "0em",
			color: {
				base: vars.color.neutral,
				tint: vars.color.tint,
				blend: 1.0,
				opacity: 1.0,
			},
			border: {
				width: "1px",
				radius: "0.25em",
				base: vars.color.surface_text,
				tint: vars.color.tint,
				blend: 1.0,
				// Solved: ink@α over paper meets the interactive target.
				opacity: controlBorderOpacity,
			},
			outline: {
				width: "2px",
				// The control outline IS the focus-ring delivery channel
				// (spec-003): pole-based and solved to the focus floor so
				// default rings clear 3:1 in both modes. Semantic rings stay
				// available through .ol-* overrides.
				base: vars.color.surface_text,
				tint: vars.color.tint,
				blend: 1.0,
				opacity: focusBorderOpacity,
			},
			default: {
				outline: { opacity: 0.8 },
			},
			disabled: { opacity: 0.5 },
		},
		field: {
			font: {
				size: `${vars.control.font.size}`,
			},
			// 0.4375em block + 1px border = 0.5em of button padding.
			padding: "0.4375em 0.75em",
			padding_compact: "0.3125em 0.5em",
			padding_tight: "0.15em 0.25em",
			border: {
				radius: "0.25em",
			},
			width: "100%",
			gap: "0.5em",
			icon_size: "1.25em",
			slot_color: undefined,
			input_padding_block: "0.4375em",
			input_padding_block_compact: "0.3125em",
			// Units stretch to the container height; only inline padding applies.
			unit_padding: "0em 0.625em",
			unit_padding_compact: "0em 0.5em",
			unit_background: undefined,
		},
		pill: {
			font_size: "0.75em",
			line_height: "1.15em",
			padding: "0.25em 1em",
			padding_compact: "0.125em 0.5em",
			padding_expanded: "0.5em 1.25em",
			gap: undefined,
			dot_size: "0.65em",
			dot_color: undefined,
			icon_size: "1em",
			bg: undefined,
			text: undefined,
		},
		badge: {
			size: "1.25rem",
		},
		tooltip: {
			font_size: "0.8em",
			font_size_small: "0.7em",
			font_size_large: "0.95em",
			padding: "0.35rem 0.5rem",
			padding_compact: "0.2rem 0.4rem",
			radius: "2px",
			max_width: "min(20rem, 80vw)",
			arrow: "0.35rem",
			gap: "0.5rem",
		},
		tab: {
			padding: "0.5em 0.85em",
			padding_compact: "0.35em 0.5em",
		},
		action: {
			font: {
				size: `${vars.control.font.size}`,
			},
			padding: vars.control.padding,
			border: {
				width: "0px",
				radius: "0.25em",
			},
			outline: {
				width: "2px",
			},
			default: {
				outline: {
					opacity: 0.8,
				},
			},
		},
		selector: {
			border: {
				radius: "0.25em",
			},
		},
		card: {
			padding: "1em",
			border: {
				width: "1px",
				radius: "0.5em",
			},
			color: {
				base: vars.color.neutral,
				// No root tint token: the recipes fall back to
				// var(--card-color-tint, var(--color-surface)), which resolves
				// per element and so follows .light/.dark. --card-color-tint
				// remains a theme override hook (docs/hooks.md); a root alias
				// would freeze to the light pole at :root.
				blend: 0,
				alpha: 1.0,
			},
		},
		checkbox: {
			size: "1.125em",
			border: {
				radius: "0.2em",
				width: "1px",
			},
		},
		radio: {
			size: "1.125em",
			dot: {
				size: "0.5em",
			},
		},
		toggle: {
			width: "2.75em",
			height: "1.5em",
			inset: "0.125em",
			border: { radius: vars.control.border.radius },
			knob: {
				border: { radius: "inherit" },
			},
		},
		range: {
			height: "1.5em",
			track: {
				height: "0.45em",
				radius: "999px",
			},
			thumb: { size: "1em" },
		},
		alert: {
			padding: "0.875em 1.125em",
			border: { radius: "0.25em" },
		},
		avatar: {
			size: "2.5rem",
			small: "2rem",
			large: "3.25rem",
		},
		dialog: {
			width: "32rem",
			padding: "1em 1.25em",
			border: { radius: "8px" },
		},
		progress: { height: "0.5rem" },
		// Skeleton loading bars: neutral grey resolved over the surface
		// beneath (mode-paired). `tint` is the neutral fraction at the rest
		// stops, `tint_peak` at the sweeping crest; the gap between them is
		// the wave amplitude. `duration` drives the sweep.
		skeleton: {
			tint: 0.35,
			tint_peak: 0.55,
			angle: "45deg",
			duration: "1.4s",
		},
	}),
);

// EOF
