import { group, rule, vars } from "../js/uicss.js";
import { colormix, darkchannels, lightchannels, modechannels, softopacity } from "./colors.js";

// Module: sketch
// A wireframe theme for mockups: `.ui-sketch` on <html> (or any subtree)
// turns the components into hand-drawn wireframes, so a layout can be
// reviewed before the real skin is applied. Remove the class and the skin
// is back, the markup is untouched.
//
// - type: a handwritten stack (load "Balsamiq Sans" for the intended look)
// - lines: hand-drawn outlines, vector paths generated at build time and
//   applied as CSS masks (smooth at any pixel density, colored by the
//   component's own tokens, labels never distorted)
// - color: grayscale semantic roles; primary and links keep one accent blue
//
// The theme has its own layer right below the utilities: it outranks control
// and component chrome without specificity tricks, and utilities (.abs,
// .bd-*, .bg-*) still win.

// ----------------------------------------------------------------------------
//
// TOKENS
//
// ----------------------------------------------------------------------------

export const FONT = '"Balsamiq Sans", "Patrick Hand", "Comic Neue", "Comic Sans MS", "Chalkboard SE", "Comic Sans", cursive';

// Grayscale roles, one gray per role so states stay tellable apart. Light
// fills take a white label (warning takes a dark one, as in the default
// palette); dark fills clear the 3:1 non-text floor on ink, and every text
// gray clears AA (4.6:1) on its page.
export const ROLES = {
	secondary: { light: "#4b5563", dark: "#9ca3af", text_light: "#4b5563", text_dark: "#9ca3af" },
	tertiary: { light: "#374151", dark: "#d1d5db", text_light: "#374151", text_dark: "#d1d5db" },
	success: { light: "#52525b", dark: "#a1a1aa", text_light: "#52525b", text_dark: "#a1a1aa" },
	info: { light: "#71717a", dark: "#b4b4bc", text_light: "#52525b", text_dark: "#b4b4bc" },
	warning: { light: "#a1a1aa", dark: "#d4d4d8", text_light: "#52525b", text_dark: "#d4d4d8" },
	error: { light: "#18181b", dark: "#f4f4f5", text_light: "#18181b", text_dark: "#f4f4f5" },
};

// Hard marker shadow for floating surfaces (menus, popovers): an offset ink
// stroke, no blur. Outlined surfaces stay flat, as on paper.
const INK = `color-mix(in srgb, ${vars.color.surface_text} 85%, transparent)`;
const MARKER = `2px 3px 0 ${INK}`;

const roleTokens = () =>
	Object.fromEntries(
		Object.entries(ROLES).flatMap(([role, c]) => [
			[`__color_${role}_light`, c.light],
			[`__color_${role}_dark`, c.dark],
			[`__color_${role}_text_light`, c.text_light],
			[`__color_${role}_text_dark`, c.text_dark],
		]),
	);

export const TOKENS = {
	// Type: one hand for text, headings and controls; code stays mono.
	__font_text_family: FONT,
	__font_heading_family: FONT,
	__font_display_family: FONT,
	__font_controls_family: FONT,
	// Aliases resolved at :root: re-declared so a subtree takes the hand too.
	__font_family: FONT,
	__control_font_family: FONT,
	// Handwritten faces ship regular and bold only: no faux 600.
	__heading_weight: 700,
	__heading_tracking: "0em",
	// Lines: ink edges at full strength.
	__border_width: "1.5px",
	__border_color_opacity: 0.8,
	__border_softness: 1,
	__border_container_softness: 1,
	__control_border_width: "2px",
	__control_border_opacity: 0.9,
	__action_border_width: "2px",
	__card_border_width: "2px",
	__checkbox_border_width: "2px",
	// No soft shadows: flat paper, floating surfaces get a marker offset.
	__control_shadow: "none",
	__card_shadow: "none",
	__elevation_1: "none",
	__elevation_2: MARKER,
	__elevation_3: MARKER,
	__elevation_4: MARKER,
	__elevation_5: MARKER,
	__shadow_color_opacity: 0.85,
	__shadow_spread: "0px",
	// Composites resolved at :root from the channels above, re-declared so
	// the new opacities reach a subtree (on <html> they resolve the same).
	__shadow_color: colormix(vars.shadow.color.base, vars.shadow.color.tint, vars.shadow.color.blend, vars.shadow.color.opacity),
	__border_color: colormix(
		vars.border.color.base,
		vars.border.color.tint,
		vars.border.color.blend,
		softopacity(vars.border.color.opacity),
	),
	...roleTokens(),
};

// ----------------------------------------------------------------------------
//
// HAND-DRAWN OUTLINES
//
// ----------------------------------------------------------------------------
// An outline is a nine-slice of mask images: four edges stretched along the
// box and four fixed corners. Each edge is a ribbon of constant thickness
// whose centre line drifts inward from the box edge along a smooth curve (a
// few sine terms, zero at both ends), so stretching it along the edge never
// thins the line and the edges meet the corner arcs exactly. Lengths are px.
//
// - RADIUS: corner radius (and corner tile size) every sketched box takes
// - BAND: edge tile depth; the line never leaves it
// - STROKE: line thickness
// - REST: inset of the line where edges meet corners
// - DRIFT: how far the line wanders from REST (both ways)

export const OUTLINE = { RADIUS: 8, BAND: 6, STROKE: 2, REST: 1, DRIFT: 1, POINTS: 25, SEEDS: [3, 7, 11, 19] };
const { RADIUS, BAND, STROKE, REST, DRIFT, POINTS, SEEDS } = OUTLINE;
// The line must stay inside the box and always cover the straight edge of
// the host's fill, which ends at the border (STROKE px in).
if (REST - DRIFT < 0 || REST + DRIFT > STROKE || REST + DRIFT + STROKE > BAND) {
	throw new Error("sketch: the outline line would leave its band or uncover the fill edge");
}

// Deterministic PRNG (mulberry32): the stylesheet is identical on each build.
const random = (seed) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Inset of the line along an edge (t in 0..1): REST at both ends, a long bow
// plus two smaller waves, scaled to stay within REST ± DRIFT.
const curve = (rand) => {
	const amp = [0.6, 0.45, 0.25].map((a) => a * (rand() * 2 - 1));
	const dev = (t) => amp.reduce((sum, a, i) => sum + a * Math.sin(Math.PI * (i + 1) * t), 0);
	const ts = Array.from({ length: POINTS }, (_, i) => i / (POINTS - 1));
	const peak = Math.max(...ts.map((t) => Math.abs(dev(t))), 1e-6);
	const k = Math.min(1, DRIFT / peak);
	return ts.map((t) => [t * 100, REST + k * dev(t)]);
};

const num = (n) => `${Math.round(n * 100) / 100}`;
const pts = (list) => list.map(([a, b]) => `${num(a)} ${num(b)}`).join(" ");

// Mask images are SVG data URLs. Only the characters a CSS url() and the
// data URL grammar need are escaped, which keeps the stylesheet small.
const svgUrl = (body, w, h, extra = "") =>
	`url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' ${extra}>${body}</svg>`.replace(
		/[<>#%]/g,
		encodeURIComponent,
	)}")`;
const stretched = "preserveAspectRatio='none'";

// One edge, drawn for the top side (x along the edge, y = inset), then
// mapped to the other sides. `ring` is the line; `shape` is everything from
// the line inward (the silhouette, for elements that are masked whole).
const edge = (line, side, kind) => {
	const flip = side === "bottom" || side === "right";
	const vertical = side === "left" || side === "right";
	const y = (v) => (flip ? BAND - v : v);
	const outer = line.map(([x, v]) => [x, y(v)]);
	const inner = line.map(([x, v]) => [x, y(v + STROKE)]).reverse();
	const fill = [
		[100, y(BAND)],
		[0, y(BAND)],
	];
	const poly = kind === "ring" ? [...outer, ...inner] : [...outer, ...fill];
	const points = vertical ? poly.map(([a, b]) => [b, a]) : poly;
	const [w, h] = vertical ? [BAND, 100] : [100, BAND];
	return svgUrl(`<polygon points='${pts(points)}'/>`, w, h, stretched);
};

// Corner arcs, concentric with the box corner, meeting the edges at REST.
const OUTER = RADIUS - REST;
const INNER_R = OUTER - STROKE;
const CORNERS = {
	tl: "",
	tr: `matrix(-1 0 0 1 ${RADIUS} 0)`,
	bl: `matrix(1 0 0 -1 0 ${RADIUS})`,
	br: `matrix(-1 0 0 -1 ${RADIUS} ${RADIUS})`,
};
const corner = (name, kind) => {
	const R = RADIUS;
	const path =
		kind === "ring"
			? `M${num(R - OUTER)} ${R}A${num(OUTER)} ${num(OUTER)} 0 0 1 ${R} ${num(R - OUTER)}L${R} ${num(R - INNER_R)}A${num(INNER_R)} ${num(INNER_R)} 0 0 0 ${num(R - INNER_R)} ${R}Z`
			: `M${num(R - OUTER)} ${R}A${num(OUTER)} ${num(OUTER)} 0 0 1 ${R} ${num(R - OUTER)}L${R} ${R}Z`;
	const g = CORNERS[name] ? `<g transform='${CORNERS[name]}'><path d='${path}'/></g>` : `<path d='${path}'/>`;
	return svgUrl(g, R, R);
};

// Layer geometry, shared by every seed: edges first, then corners; the
// silhouette adds a solid centre that overlaps the edge tiles.
const SPAN = `calc(100% - ${2 * RADIUS}px)`;
const LAYERS = {
	position: [`${RADIUS}px 0`, `${RADIUS}px 100%`, `0 ${RADIUS}px`, `100% ${RADIUS}px`, "0 0", "100% 0", "0 100%", "100% 100%"],
	size: [
		`${SPAN} ${BAND}px`,
		`${SPAN} ${BAND}px`,
		`${BAND}px ${SPAN}`,
		`${BAND}px ${SPAN}`,
		...Array(4).fill(`${RADIUS}px ${RADIUS}px`),
	],
};
const CENTER = { image: "linear-gradient(#000 0 0)", position: "50% 50%", size: `calc(100% - ${2 * (BAND - 1)}px) calc(100% - ${2 * (BAND - 1)}px)` };

// The mask images for one seed: `ring` (the line) and `shape` (silhouette).
export const outline = (seed) => {
	const rand = random(seed);
	const lines = ["top", "bottom", "left", "right"].map((side) => [side, curve(rand)]);
	const images = (kind) => [
		...lines.map(([side, line]) => edge(line, side, kind)),
		...Object.keys(CORNERS).map((name) => corner(name, kind)),
	];
	return { ring: images("ring").join(", "), shape: [...images("shape"), CENTER.image].join(", ") };
};

const MASK = {
	repeat: "no-repeat",
	ring: { position: LAYERS.position.join(", "), size: LAYERS.size.join(", ") },
	shape: {
		position: [...LAYERS.position, CENTER.position].join(", "),
		size: [...LAYERS.size, CENTER.size].join(", "),
	},
};

// ----------------------------------------------------------------------------
//
// SELECTORS
//
// ----------------------------------------------------------------------------

// Boxes that draw their outline on a ::before and keep their content crisp.
// The host keeps its computed border color but paints no border (a
// transparent border-image), and its fill stops at the padding box. The
// ::before covers the border box, inherits that border color (and the fill,
// for solid buttons whose border is transparent), and shows it only through
// the hand-drawn ring, which always covers the straight edge of the fill.
const FRAMES = [
	"button",
	".button",
	// Composite fields only: `input.input` is a native field (below).
	".input:not(input, select, textarea)",
	".placeholder",
	".card:not([popover])",
	".panel",
	".alert",
	".toast",
	".composer",
	".items",
	"details.section",
	"dialog",
	// Tab strips: a group is one outlined track, boxed and bar tabs are
	// outlined one by one (underline tabs keep their indicator, below).
	".tabs.group",
	".tabs .tab",
];
// Native fields cannot host a ::before: they are masked to the hand-drawn
// silhouette instead, over a thicker border, which reads as a marker line.
const FIELDS = ["input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=hidden])", "select", "textarea"];
// Left as they are: chips and toggles too small to read a wobble, the micro
// tier and the property grid (precision chrome, chromeless editors), parts
// of composites (the host is drawn), unselected tabs of a group,
// and elements whose own pseudo-elements are taken (tooltips, underline
// tabs, sort buttons, loading spinners).
const PLAIN = [
	".micro",
	".tooltip",
	"[data-tooltip]",
	".tabs:not(.group, .bar, .boxed) .tab",
	".tabs.group .tab:not([aria-selected=true], .active)",
	".loading",
	"th > button",
	":is(.input, .selector, .micro, .props, menu, [popover]) *",
];
// Borderless controls stay unoutlined, except in a toolbar, where every
// action reads as a button.
const BORDERLESS = [".ghost", ".blank"];

// Zero-specificity lists: every rule below weighs the same, so source order
// decides.
const where = (list, plain = [...PLAIN, ...BORDERLESS]) => `:where(${list.join(", ")}):not(${plain.join(", ")})`;
const sketched = (list) =>
	[`.ui-sketch ${where(list)}`, `.ui-sketch [role=toolbar] ${where(list, PLAIN)}`].join(", ");
const before = (selector) =>
	selector
		.split(", .ui-sketch ")
		.map((s, i) => `${i ? ".ui-sketch " : ""}${s}::before`)
		.join(", ");
const RING = vars.sketch.ring;
const SHAPE = vars.sketch.shape;

const outlines = () =>
	group(
		...SEEDS.map((seed, i) => {
			const { ring, shape } = outline(seed);
			return rule(`.ui-sketch :nth-child(4n + ${i + 1}), .ui-sketch:nth-child(4n + ${i + 1})`, {
				__sketch_ring: ring,
				__sketch_shape: shape,
			});
		}),
		rule(sketched(FRAMES), {
			border_style: "solid",
			border_width: `${STROKE}px`,
			border_image: "linear-gradient(transparent 0 0) 1",
			border_radius: `${RADIUS}px`,
			background_clip: "padding-box",
			box_shadow: "none",
			isolation: "isolate",
			// An overflow: clip host must not cut its own outline.
			overflow_clip_margin: `${STROKE}px`,
		}),
		// Dialogs are already positioned (top layer); utilities (.abs) win.
		rule(sketched(FRAMES.filter((s) => s !== "dialog")), { position: "relative" }),
		rule(before(sketched(FRAMES)), {
			content: '""',
			position: "absolute",
			inset: `-${STROKE}px`,
			z_index: -1,
			// Paint wider than the ring's band, in the host's border color
			// over its fill; the mask cuts the line out of it.
			border: `${BAND}px solid`,
			border_color: "inherit",
			border_radius: `${RADIUS}px`,
			background_color: "inherit",
			background_image: "none",
			pointer_events: "none",
			mask_image: RING,
			mask_position: MASK.ring.position,
			mask_size: MASK.ring.size,
			mask_repeat: MASK.repeat,
		}),
		// Width and radius go through the field's own tokens, so a field that
		// is chromeless by design (border-width: 0) stays chromeless.
		rule(sketched(FIELDS), {
			__control_border_width: `${STROKE + 1}px`,
			__control_border_radius: `${RADIUS}px`,
			__field_border_radius: `${RADIUS}px`,
			box_shadow: "none",
			mask_image: SHAPE,
			mask_position: MASK.shape.position,
			mask_size: MASK.shape.size,
			mask_repeat: MASK.repeat,
		}),
		// Toolbar actions and quiet tab chrome (whose borders are transparent
		// or absent) take the ink line.
		rule(
			[
				`.ui-sketch [role=toolbar] :where(${BORDERLESS.join(", ")}, .onoff, select)`,
				".ui-sketch .tabs:is(.group, .bar, .boxed)",
				".ui-sketch .tabs:is(.bar, .boxed) .tab",
				".ui-sketch .tabs.group .tab",
			],
			{ border_color: vars.border.color },
		),
		// Bar and boxed strips: no track of their own, each tab is a box and
		// neighbours overlap by a line, which reads as a hand-drawn join.
		rule(".ui-sketch .tabs:is(.bar, .boxed)", {
			border_style: "none",
			border_radius: "0",
			background_color: "transparent",
			overflow: "visible",
		}),
		rule(".ui-sketch .tabs:is(.bar, .boxed):not(.vertical) .tab + .tab", { margin_left: `-${STROKE}px` }),
		rule(".ui-sketch .tabs:is(.bar, .boxed).vertical .tab + .tab", { margin_top: `-${STROKE}px` }),
		// Group: an outlined track on paper, the selected tab outlined in it,
		// with room between tabs for the lines.
		rule(".ui-sketch .tabs.group", { background_color: "transparent", gap: "0.3rem", overflow: "visible" }),
	);

// ----------------------------------------------------------------------------
//
// RULES
//
// ----------------------------------------------------------------------------

export default group(
	rule(".ui-sketch", TOKENS),
	// Inherited text takes the hand on a subtree too (<html> already reads it).
	rule(".ui-sketch", { font_family: vars.font.text.family }),
	// The roles resolve where they are declared: re-resolve the mode
	// channels so a subtree theme (not only <html>) picks up the grays.
	rule(".ui-sketch", modechannels(lightchannels)),
	rule(".ui-sketch:is(.dark, .dark *):not(.light)", modechannels(darkchannels)),
	outlines(),
	// Focus: a dashed pencil ring instead of the solid halo.
	rule(".ui-sketch :focus-visible", { outline_style: "dashed" }),
	// Images and .placeholder: the wireframe crossed box.
	rule([".ui-sketch img", ".ui-sketch .placeholder"], {
		background: [
			`linear-gradient(to top right, transparent calc(50% - 1px), ${vars.color.surface_text} calc(50% - 1px), ${vars.color.surface_text} calc(50% + 1px), transparent calc(50% + 1px))`,
			`linear-gradient(to bottom right, transparent calc(50% - 1px), ${vars.color.surface_text} calc(50% - 1px), ${vars.color.surface_text} calc(50% + 1px), transparent calc(50% + 1px))`,
			vars.color.raised,
		].join(", "),
		// Width and style come from the outline rules (.placeholder) or below
		// (img): a border shorthand would reset the frame's border-image.
		border_color: vars.color.surface_text,
	}),
	// The image content hides behind the cross; alt text stays for a11y.
	rule(".ui-sketch img", { border_style: "solid", border_width: "2px", object_position: "-99999px 0" }),
	rule(".ui-sketch .placeholder", { min_height: "4em" }),
	// Skeletons: a still, hatched block instead of a shimmer.
	rule(".ui-sketch .skeleton", {
		background: `repeating-linear-gradient(-45deg, color-mix(in srgb, ${vars.color.surface_text} 35%, transparent) 0 1.5px, transparent 1.5px 6px)`,
	}),
	rule(".ui-sketch .skeleton::after", { display: "none" }),
);

// EOF
