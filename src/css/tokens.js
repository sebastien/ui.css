import makeSolver, { luminance } from "../js/contrast.js";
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
const BLUE = "#2563eb";
const GRAY = "#d5d5d5";

const solver = makeSolver();
const TARGETS = {
	decorative: 2.06, // legacy structural border opacity 0.35
	// Field and control edges sit on the WCAG 1.4.11 non-text floor: visible
	// boundaries without the heavy outline the legacy 6.34 edge produced.
	interactive: 3.0,
	strong: 7.5, // emphasized control edge (hover/checked/on-state)
	focus: 3.0, // WCAG 1.4.11 floor for focus rings
	outline: 1.68, // legacy outline: 30/70 pre-blend @ 0.8
	link: 4.5, // WCAG AA text, both modes
	semanticDark: 3.0, // WCAG 1.4.11 non-text floor for dark accents
	muted: 4.6, // secondary text: AA with a rounding margin
	subtle: 3.1, // tertiary text and large labels: AA-large / non-text
};
// Raised surfaces (cards, fields, popovers) sit one step off the page: white
// over paper in light mode, ink lifted 5% toward paper in dark mode.
const RAISED_DARK_WEIGHT = 0.05;
const RAISED_DARK = solver.mix(INK, PAPER, RAISED_DARK_WEIGHT);
// Worst case of both modes, so one recipe serves light and dark.
const worst = (...values) => Math.max(...values.map((v, i) => solved(v, `mode ${i}`)));
const leastOf = (...values) => Math.min(...values.map((v, i) => solved(v, `mode ${i}`)));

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
// Fields sit on the raised surface, so the dark side solves against it.
const controlBorderOpacity = worst(
	solver.mixFor(INK, PAPER, TARGETS.interactive),
	solver.mixFor(PAPER, RAISED_DARK, TARGETS.interactive),
);
// Secondary/tertiary text: oklch weight of the text pole toward the surface,
// the quieter of both modes so one recipe clears the target everywhere.
const mutedWeight = leastOf(
	solver.recedeFor(INK, PAPER, TARGETS.muted, PAPER),
	solver.recedeFor(PAPER, RAISED_DARK, TARGETS.muted, RAISED_DARK),
);
const subtleWeight = leastOf(
	solver.recedeFor(INK, PAPER, TARGETS.subtle, PAPER),
	solver.recedeFor(PAPER, RAISED_DARK, TARGETS.subtle, RAISED_DARK),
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
// Switch off-track: one opaque ink→paper mix for both modes. The paper knob
// and the light page cap how light it may be, the dark raised surface how
// dark; the track sits mid-window so both clear the non-text floor with
// margin, and hover deepens it to the window's dark edge (still on the floor).
const toggleTrackMin = solved(
	solver.liftFor(INK, RAISED_DARK, TARGETS.interactive, PAPER),
	"the dark switch track target",
);
const toggleTrackMax = solved(
	solver.recedeFor(INK, PAPER, TARGETS.interactive, PAPER),
	"the light switch track target",
);
if (toggleTrackMin > toggleTrackMax) {
	throw new Error("contrast solver could not fit a switch track that reads in both modes");
}
const toggleTrackWeight = (toggleTrackMin + toggleTrackMax) / 2;
// Focus ring: the mode-paired link color (blue) at the alpha that clears the
// focus floor on the page and on raised surfaces.
const focusRingOpacity = worst(
	solver.mixFor(BLUE, PAPER, TARGETS.focus),
	solver.mixFor(solver.mix(BLUE, PAPER, linkDarkWeight), RAISED_DARK, TARGETS.focus),
);
// The neutral chip surface (bare pills, default buttons), mode-paired.
const CHIP_LIGHT = "#e2e8f0";
const CHIP_DARK = "#334155";
// Micro labels: the alpha of the current color that keeps secondary text in
// micro controls at the muted target on the page, raised surfaces and quiet
// chips, in both modes. Solid and tinted fills leave no room to dim at AA
// (white on red-600 is 4.8:1), so micro bars on them keep the full color.
const microMutedAlpha = worst(
	solver.mixFor(INK, PAPER, TARGETS.muted),
	solver.mixFor(INK, "#ffffff", TARGETS.muted),
	solver.mixFor(INK, CHIP_LIGHT, TARGETS.muted),
	solver.mixFor(PAPER, INK, TARGETS.muted),
	solver.mixFor(PAPER, RAISED_DARK, TARGETS.muted),
	solver.mixFor(PAPER, CHIP_DARK, TARGETS.muted),
);

// ----------------------------------------------------------------------------
//
// SEMANTIC ROLES
//
// ----------------------------------------------------------------------------
// Light-mode sources: a modern, distinct hue per role, each dark enough that
// its solid fill takes a white label (amber is the exception, by design,
// with a dark label). Every role is
// three tokens per mode, all derived from its *_light source so a theme
// override of the source propagates:
//
// - fill (`--color-{role}`): buttons, checked controls, solid pills. Dark
//   mode lifts it toward paper to the 3:1 non-text floor (never below the
//   source: roles already above the floor keep their light value).
// - text (`--color-{role}-text`): the role as foreground on the page (outline
//   and ghost buttons, .tx-*, active tabs). Solved to AA (4.6:1) by shading
//   toward the text pole in srgb, which keeps the hue.
const ROLES = {
	primary: BLUE, // blue-600
	secondary: "#7c3aed", // violet-600
	// 700 shades: solid fills take white labels (≥ 5:1) instead of black.
	tertiary: "#0f766e", // teal-700
	success: "#15803d", // green-700
	info: "#0369a1", // sky-700
	warning: "#f59e0b", // amber-500 (takes a dark label)
	error: "#dc2626", // red-600 (takes a white label)
};
const TEXT_TARGET = 4.6;
const srgbMix = (from, toward, weight) =>
	weight > 0 ? `color-mix(in srgb, ${from}, ${toward} ${pct(weight)})` : `${from}`;
// Runtime guard for themed roles: caps the WCAG luminance so the text holds
// TEXT_TARGET on the page whatever color a theme assigns. Scaling linear rgb
// keeps the chromaticity (hue), and colors that already pass (every default)
// are untouched.
const TEXT_MAX_Y = Math.floor(((luminance(PAPER) + 0.05) / TEXT_TARGET - 0.05) * 1e4) / 1e4;
const capText = (color) => {
	const k = `min(1, ${TEXT_MAX_Y} / max(0.0001, 0.2126 * r + 0.7152 * g + 0.0722 * b))`;
	return `color(from ${color} srgb-linear calc(r * ${k}) calc(g * ${k}) calc(b * ${k}))`;
};

function roleTokens(role, source) {
	const light = vars.color[`${role}_light`];
	const dark = vars.color[`${role}_dark`];
	const liftWeight = solved(
		solver.liftFor(source, INK, TARGETS.semanticDark, PAPER),
		`the dark ${role} fill`,
	);
	const darkHex = solver.mix(source, PAPER, liftWeight);
	const textLight = solved(solver.shadeFor(source, PAPER, TEXT_TARGET, INK), `the ${role} text`);
	const textDark = solved(
		solver.shadeFor(darkHex, RAISED_DARK, TEXT_TARGET, PAPER),
		`the dark ${role} text`,
	);
	return {
		[`${role}_light`]: source,
		[`${role}_dark`]: lifted(light, liftWeight),
		[role]: light,
		// Shades the effective role color (not the *_light source) so a theme
		// that overrides `--color-{role}` gets text in its own hue.
		[`${role}_text_light`]: capText(srgbMix(vars.color[role], vars.color.ink, textLight)),
		[`${role}_text_dark`]: srgbMix(dark, vars.color.paper, textDark),
		[`${role}_text`]: vars.color[`${role}_text_light`],
	};
}
// Mode-paired role names consumed by the mode rules in colors.js.
export const ROLE_NAMES = Object.keys(ROLES);

// ----------------------------------------------------------------------------
//
// DIALS AND DERIVED TOKENS
//
// ----------------------------------------------------------------------------
// The dials (--density, --radius) feed tokens that :root resolves once.
// Custom properties substitute where they are declared, so a dial changed on a
// subtree (a .ui-* variant on a section) must re-declare everything derived
// from it: `derivedTokens()` is that list, shared by :root and the variants.
const DENSITY_SCALING = {
	pad: vars.density,
	margin: vars.density,
	gap: vars.density,
};
const RADIUS_RUNGS = {
	radius_small: `calc(${vars.radius} * 0.67)`,
	radius_large: `calc(${vars.radius} + 0.25rem)`,
};
// Spacing on the 4px grid: steps 1–6 are 4px apart (N × 4px), then 32, 40,
// 48, 64. The density dial scales them all.
const SPACING = {
	pad: scale(rpem, vars.scaling.pad, [4, 8, 12, 16, 20, 24, 32, 40]),
	margin: scale(rpem, vars.scaling.margin, [4, 8, 12, 16, 20, 24, 32, 40]),
	gap: scale(pem, vars.scaling.gap, [4, 8, 12, 16, 20, 24, 32, 40, 48, 64]),
};
// Component radii that read the shape dial (declared inline below as well;
// tests/variants.test.js asserts the two stay identical).
const SHAPE = {
	control: { border: { radius: vars.radius } },
	field: { border: { radius: vars.radius } },
	action: { border: { radius: vars.radius } },
	selector: { border: { radius: vars.radius } },
	tooltip: { radius: vars.radius.small },
	micro: { radius: `calc(${vars.radius} / 2)` },
	checkbox: { border: { radius: vars.radius.small } },
	card: { border: { radius: vars.radius.large } },
	alert: { border: { radius: vars.radius.large } },
	dialog: { border: { radius: vars.radius.large } },
};
// The spacing scales alone, for a subtree that sets its own `--scaling-*`
// (`.ui-spacing`): re-declaring the dials or the radii there would undo a
// theme's own values for them at :root.
export const spacingTokens = () => ({ ...SPACING });
export const derivedTokens = () => ({
	scaling: DENSITY_SCALING,
	...RADIUS_RUNGS,
	...SPACING,
	...SHAPE,
});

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
			// Controls run one step below body text (14px on a 16px page),
			// the density modern app UIs settle on; em keeps it contextual.
			controls: {
				family: `${vars.font.sans}`,
				size: "0.875em",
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
		// Density dial: multiplies the spacing scales. 1.0 keeps every
		// p-*, m-*, g-* step on the 4px grid.
		density: 1.0,
		scaling: { size: 1.0, ...DENSITY_SCALING },
		// Shape dial: one base radius; the rungs derive from it so a theme
		// (or a .ui-* variant) reshapes everything with one value.
		radius: "0.375rem",
		...RADIUS_RUNGS,
		// Elevation scale: soft, vertical shadows. Black at low alpha reads in
		// both modes. .sh-N and the component shadow hooks resolve here.
		elevation: [
			"none",
			"0 1px 2px 0 rgb(0 0 0 / 0.05)",
			"0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)",
			"0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
			"0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.08)",
			"0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.08)",
		],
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
			// Semantic roles (see ROLES): fill and text, each mode-paired.
			// Themes override *_light / *_dark independently.
			...Object.assign({}, ...Object.entries(ROLES).map(([role, hex]) => roleTokens(role, hex))),
			danger: vars.color.error,
			danger_text: vars.color.error_text,
			accent_light: vars.color.primary_light,
			accent: vars.color.primary,
			accent_dark: vars.color.primary_dark,
			accent_text: vars.color.primary_text,
			// Link text pairs with the mode: blue in light, solver-lifted blue
			// in dark for AA contrast against the ink page.
			link_light: vars.color.blue,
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
			// One step above the page (cards, fields, popovers). Mode-paired;
			// the mode rules in colors.js swap the role.
			raised_light: vars.color.white,
			raised_dark: `color-mix(in oklch, ${vars.color.ink}, ${vars.color.paper} ${pct(RAISED_DARK_WEIGHT)})`,
			raised: vars.color.raised_light,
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
				neutral_light: CHIP_LIGHT,
				neutral_dark: CHIP_DARK,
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
			// Solved oklch weights of the text pole toward the surface for
			// secondary (.tx-muted, ≥4.5:1) and tertiary (.tx-subtle, ≥3:1)
			// text in both modes. Override --color-text-muted/-subtle to pin.
			muted_mix: pct(mutedWeight),
			subtle_mix: pct(subtleWeight),
			line: {
				height: "1.5em",
			},
			table: {
				padding: { horizontal: "0.75em", vertical: "0.625em" },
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
				// currentColor resolves where the chip is used, so it follows dark mode
				// (a fixed --color-ink stays dark and vanishes on dark surfaces).
				background: "color-mix(in oklch, currentColor, transparent 92%)",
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
		...SPACING,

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
			// Bare h1–h6 (outside .t): an app-UI title scale. Prose keeps the
			// larger .t scale above.
			weight: 600,
			leading: 1.25,
			tracking: "-0.011em",
			scale: {
				h1: "1.75em",
				h2: "1.25em",
				h3: "1.0625em",
				h4: "1em",
				h5: "0.875em",
				h6: "0.8125em",
			},
		},
		control: {
			font: {
				family: `${vars.font.controls.family}`,
				size: `${vars.font.controls.size}`,
				line: `${vars.font.controls.line}`,
				weight: `${vars.font.controls.weight}`,
			},
			gap: "0.5em",
			// Heights are driven by min-height so borderless buttons, bordered
			// outline buttons and bordered fields land on the same row height:
			// 36px (compact 32px) at the 14px control size.
			height: "calc(36em / 14)",
			height_compact: "calc(32em / 14)",
			padding: "0.5em 1.125em",
			padding_compact: "0.375em 0.75em",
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
				radius: vars.radius,
				base: vars.color.surface_text,
				tint: vars.color.tint,
				blend: 1.0,
				// Solved: the edge meets the interactive target over the page
				// (light) and the raised surface (dark).
				opacity: controlBorderOpacity,
			},
			// Resting lift for fields and outline actions.
			shadow: vars.elevation[1],
			// Fill of checked checkboxes, radios and switches. Semantic
			// variants re-point it; .neutral restores the quiet grey look.
			checked: vars.color.accent,
			outline: {
				width: "2px",
				// The control outline IS the focus-ring delivery channel
				// (spec-003): the mode-paired link color, solved to the focus
				// floor so default rings clear 3:1 in both modes. Semantic rings
				// stay available through .ol-* overrides.
				base: vars.color.link,
				tint: vars.color.tint,
				blend: 1.0,
				opacity: focusRingOpacity,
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
			padding: "0.4375em 0.875em",
			padding_compact: "0.3125em 0.625em",
			padding_tight: "0.15em 0.25em",
			border: {
				radius: vars.radius,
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
			// 12px label on a 20px chip at the default body size, floored at
			// 11px so a pill inside .small / .smaller text stays legible.
			font_size: "max(0.75em, 0.6875rem)",
			line_height: "calc(16em / 12)",
			padding: "calc(2em / 12) calc(8em / 12)",
			padding_compact: "0em calc(6em / 12)",
			padding_expanded: "calc(4em / 12) calc(10em / 12)",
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
			radius: vars.radius.small,
			max_width: "min(20rem, 80vw)",
			arrow: "0.35rem",
			gap: "0.5rem",
		},
		// The smallest control tier (micro.js): 10px type on a 16px row,
		// never below 10px. Micro controls paint with washes of the current
		// color, so they read on any surface.
		micro: {
			font_size: "max(0.625em, 0.625rem)",
			height: "calc(16em / 10)",
			// Inside a control; between the items of a bar (and its inline
			// padding).
			padding: "0em 0.3em",
			gap: "0.4em",
			radius: `calc(${vars.radius} / 2)`,
			// Hover, and on (pressed, open, checked, editing).
			wash: "18%",
			wash_on: "28%",
			// Solved: secondary text (small) as an alpha of the current color.
			muted: pct(microMutedAlpha),
			// Numbers keep a slot this wide, so they change without shifting.
			value_width: "4ch",
			range_width: "6em",
			// Override hook: the ring that keeps a floating bar legible over
			// content of its own color. It defaults to the surface color per
			// element, so it follows cards and nested modes.
			halo: undefined,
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
				radius: vars.radius,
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
				radius: vars.radius,
			},
		},
		card: {
			padding: "1.25em",
			shadow: vars.elevation[1],
			border: {
				width: "1px",
				radius: vars.radius.large,
			},
			color: {
				// No root base or tint token: the recipes fall back to
				// var(--card-color-base, var(--color-neutral)) and
				// var(--card-color-tint, var(--color-surface)), which resolve
				// per element and so follow .light/.dark. Both remain theme
				// override hooks (docs/hooks.md); a root alias would freeze to
				// the light pole at :root, and a card in a nested .dark would
				// hand its controls the light neutral as their accent.
				base: undefined,
				blend: 0,
				alpha: 1.0,
			},
		},
		checkbox: {
			size: "calc(16em / 14)",
			border: {
				radius: vars.radius.small,
				width: "1px",
			},
		},
		radio: {
			size: "calc(16em / 14)",
			dot: {
				size: "0.5em",
			},
		},
		toggle: {
			width: "2.75em",
			height: "1.5em",
			inset: "0.125em",
			// Solved off-track (see toggleTrackWeight): the same grey in both
			// modes, so it composes the fixed poles rather than the mode roles.
			track: `color-mix(in oklch, ${vars.color.ink}, ${vars.color.paper} ${pct(toggleTrackWeight)})`,
			track_hover: `color-mix(in oklch, ${vars.color.ink}, ${vars.color.paper} ${pct(toggleTrackMin)})`,
			// No root radius: the switch falls back to a pill track and the
			// segmented .selector.toggle to the control radius. Set
			// --toggle-border-radius to reshape both.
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
			padding: "0.875em 1em",
			border: { radius: vars.radius.large },
		},
		avatar: {
			size: "2.5rem",
			small: "2rem",
			large: "3.25rem",
		},
		dialog: {
			width: "32rem",
			padding: "1.5em",
			border: { radius: vars.radius.large },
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
