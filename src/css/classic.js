import { group, keyframes, media, rule, supports, tokens, vars } from "../js/uicss.js";
import { colormix, darkchannels, lightchannels, modechannels, softopacity } from "./colors.js";
import { derivedTokens } from "./tokens.js";
import { VARIANTS } from "./variants.js";

// Module: classic
// A 1-bit desktop theme: `.ui-classic` on <html> (or any subtree) draws the
// components the way the black-and-white desktops of the 1980s did. The
// markup does not change; remove the class and the regular skin is back.
//
// - color: pure ink on paper (paper on ink under .dark); every semantic role
//   is ink, and grays only appear as 1-bit dither patterns
// - type: Chicago for the interface, as a crisp outline face (load
//   "ChicagoFLF" for it), Monaco for code, and the library's own face for
//   text, all at the library's sizes
// - metrics: tighter rows and spacing, as dense as .ui-crisp
// - chrome: square 1px frames with hard 1px shadows, round-rect push
//   buttons that invert while pressed, and a ringed default (.primary) button
// - details: ✕ check boxes, striped title bars across window tops, inverted
//   menu rows, dithered disabled controls, skeletons and scroll tracks, arrow
//   boxes on scroll bars, and a barber pole for indeterminate progress
//
// The theme has its own layer right after the sketch theme: it outranks
// control and component chrome without specificity tricks, and utilities
// (.abs, .bd-*, .bg-*) still win.

// ----------------------------------------------------------------------------
//
// TOKENS
//
// ----------------------------------------------------------------------------

// Chicago sets the interface (controls, labels, menus, tabs, headings, title
// bars) as an outline face, crisp at any size: load "ChicagoFLF" for it
// (docs/classic.md). Without it, the stack ends on the library's own face.
// Text keeps the library's face and sizes; code is in Monaco where it exists.
export const FONTS = {
	system: `"ChicagoFLF", "Chicago", "Charcoal", ${vars.font.sans}`,
	mono: `"Monaco", ${vars.font.mono}`,
};

// Rows and spacing as dense as .ui-crisp.
const CRISP = VARIANTS.crisp;

const INK = "#000000";
const PAPER = "#ffffff";

// Every role is the ink pole in light mode and the paper pole in dark mode,
// as a fill and as text: a 1-bit screen has no other color to give them.
export const ROLES = ["neutral", "link", "primary", "accent", "secondary", "tertiary", "success", "info", "warning", "error"];
const TEXT_ROLES = ["primary", "secondary", "tertiary", "success", "info", "warning", "error"];
// Filled actions prefer these hooks over the role color: push buttons stay
// paper whatever their role, and only pressed or "on" states invert.
const FILL_ROLES = ["primary", "accent", "secondary", "tertiary", "success", "info", "warning", "danger", "error"];

const roleTokens = () => ({
	...Object.fromEntries(ROLES.flatMap((role) => [[`__color_${role}_light`, INK], [`__color_${role}_dark`, PAPER]])),
	...Object.fromEntries(TEXT_ROLES.flatMap((role) => [[`__color_${role}_text_light`, INK], [`__color_${role}_text_dark`, PAPER]])),
});

// Hard offset shadows in the element's own ink: no blur, as on a 1-bit screen.
const hard = (px) => `${px}px ${px}px 0 currentColor`;
const INSTANT = "1ms";

export const TOKENS = {
	// Poles: pure black and white.
	__color_ink: INK,
	__color_paper: PAPER,
	__color_raised_light: PAPER,
	__color_raised_dark: INK,
	__background_color_neutral_light: PAPER,
	__background_color_neutral_dark: INK,
	...roleTokens(),
	// Secondary and tertiary text stay ink (1-bit text has no grays).
	// Placeholders are the one exception, so they never read as values.
	__color_text_muted: "currentColor",
	__color_text_subtle: "currentColor",
	__field_placeholder_color: "color-mix(in srgb, currentColor 55%, transparent)",
	__text_code_background: "transparent",
	// Type: Chicago sets the interface, as in the dialogs of the time; text
	// keeps the library's face.
	__font_heading_family: FONTS.system,
	__font_display_family: FONTS.system,
	__font_controls_family: FONTS.system,
	__font_code_family: FONTS.mono,
	// An alias resolved at :root: re-declared so a subtree takes the face too.
	__control_font_family: FONTS.system,
	__heading_tracking: "0em",
	// Metrics: the library's type sizes (16px text, 14px controls, 16px check
	// boxes) on tighter rows, as dense as .ui-crisp: 32px controls and snug
	// fields, tabs, menus and windows.
	__control_height: CRISP.control.height,
	__control_height_compact: CRISP.control.height_compact,
	__control_padding: "0em 1em",
	__control_padding_compact: "0em 0.75em",
	__action_padding: "0em 1em",
	__field_padding: "0.25em 0.5em",
	__field_padding_compact: "0.125em 0.375em",
	__field_input_padding_block: "0.25em",
	__field_input_padding_block_compact: "0.125em",
	__field_label_gap: "0.375rem",
	__tab_padding: "0.375em 0.875em",
	__tab_padding_compact: "0.25em 0.625em",
	__menu_item_padding: "0.25em 1em",
	__menu_item_padding_compact: "0.125em 0.75em",
	__card_padding: CRISP.card.padding,
	__dialog_padding: "1em",
	__alert_padding: "0.625em 0.875em",
	__toast_padding: "0.5em 0.75em",
	__text_table_padding_vertical: "0.375em",
	__text_table_padding_horizontal: "0.625em",
	__progress_height: "0.75rem",
	// Shape: square everywhere but the round-rect push buttons.
	__radius: "0px",
	__radius_small: "0px",
	__radius_large: "0px",
	__control_border_radius: "0px",
	__field_border_radius: "0px",
	__selector_border_radius: "0px",
	__action_border_radius: "0.5em",
	__checkbox_border_radius: "0px",
	__card_border_radius: "0px",
	__alert_border_radius: "0px",
	__dialog_border_radius: "0px",
	__section_border_radius: "0px",
	__tooltip_radius: "0px",
	__toast_radius: "0px",
	__micro_radius: "0px",
	__toggle_border_radius: "0px",
	__range_track_radius: "0px",
	// Lines: full-strength 1px ink, decorative and interactive alike.
	__border_color_opacity: 1,
	__border_color_strong_opacity: 1,
	__border_color_focus_opacity: 1,
	__border_softness: 1,
	__border_container_softness: 1,
	__control_border_width: "1px",
	__control_border_opacity: 1,
	__action_border_width: "1px",
	__range_track_border_opacity: 1,
	__range_thumb_border_width: "1px",
	// Focus: a solid ink ring; a focused field reads as a double-weight frame.
	__control_outline_opacity: 1,
	__field_focus_ring_opacity: 1,
	__field_focus_ring_width: "1px",
	// Depth: a hard 1px offset shadow, no soft elevation.
	__control_shadow: "none",
	__card_shadow: hard(1),
	__elevation_1: hard(1),
	__elevation_2: hard(1),
	__elevation_3: hard(1),
	__elevation_4: hard(1),
	__elevation_5: hard(1),
	__shadow_x: "1px",
	__shadow_y: "1px",
	__shadow_spread: "0px",
	__shadow_color: "currentColor",
	// Semantic cards keep the paper surface (the edge carries the role).
	__card_color_blend: 0,
	// Motion: the desktop redraws at once. A token 1ms (not 0) still fires
	// transitionend for scripts that wait on it.
	__motion_duration_instant: INSTANT,
	__motion_duration_fast: INSTANT,
	__motion_duration_base: INSTANT,
	__motion_duration_normal: INSTANT,
	__motion_duration_slow: INSTANT,
	__motion_duration_slower: INSTANT,
	__motion_animation_duration: INSTANT,
	// Composites resolved at :root from the channels above, re-declared so
	// a subtree picks up the new opacities (on <html> they resolve the same).
	__border_color: colormix(vars.border.color.base, vars.border.color.tint, vars.border.color.blend, softopacity(vars.border.color.opacity)),
	__border_color_strong: colormix(vars.border.color.base, vars.border.color.tint, 1.0, vars.border.color.strong.opacity),
};

// ----------------------------------------------------------------------------
//
// PATTERNS
//
// ----------------------------------------------------------------------------
// 1-bit grays, after the QuickDraw patterns: drawn on a 2px tile so a 50%
// gray is a checkerboard of single pixels. Colors resolve per element, so
// they follow cards and nested modes.

const INKV = vars.color.surface_text;
const PAPERV = vars.color.surface;
const checker = (a, b = "transparent") => `repeating-conic-gradient(${a} 0 25%, ${b} 0 50%)`;
// A 50% gray (background shorthand), and the same checker as a mask: masking
// a control with it clears every other pixel, the way disabled controls
// were grayed out.
const GRAY = `${checker(INKV, PAPERV)} 0 0 / 2px 2px`;
const GRAY_OUT = { opacity: 1, mask: `${checker("#000")} 0 0 / 2px 2px` };
// Title bar stripes: 1px lines on a 2px pitch, seven lines in a 13px box.
const STRIPES = "repeating-linear-gradient(currentColor 0 1px, transparent 1px 2px)";
// Indeterminate progress: the barber pole, diagonal bands on a 16px tile
// that slides one tile along.
const BARBER = `linear-gradient(-45deg, ${vars.color.surface_text} 25%, ${vars.color.surface} 0 50%, ${vars.color.surface_text} 0 75%, ${vars.color.surface} 0) 0 0 / 16px 16px`;
// The ✕ of a checked box: both diagonals, corner to corner, 1px wide.
const diagonal = (side) =>
	`linear-gradient(to ${side}, transparent calc(50% - 0.5px), currentColor calc(50% - 0.5px) calc(50% + 0.5px), transparent calc(50% + 0.5px))`;
const CROSS = [diagonal("top right"), diagonal("bottom right")].join(", ");
// The solid triangle of a popup menu.
const TRIANGLE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M0 0h10L5 6z'/%3E%3C/svg%3E") center / 0.625em no-repeat`;
// Inverted: ink fill, paper label.
const INVERTED = { background_color: INKV, border_color: INKV, color: PAPERV };

// ----------------------------------------------------------------------------
//
// SELECTORS
//
// ----------------------------------------------------------------------------

const T = ".ui-classic";
const DARK = `${T}:is(.dark, .dark *):not(.light)`;
const scoped = (...list) => list.flat().map((s) => `${T} ${s}`);

const ACTIONS = ["button", ".button", "input[type=submit]", "input[type=button]", "input[type=reset]"];
// Buttons a component draws itself keep their own state model: tabs, menu
// rows, micro controls, tag chips, sort headers, property rows, selector
// segments and pagination cells.
const OWNED = [
	".tab",
	".micro",
	".blank",
	"[role=menuitem]",
	"[role=menuitemcheckbox]",
	"[role=menuitemradio]",
	"[role=option]",
	":is(menu[popover], [popover] menu, .menu, .micro, .tag, .props, .selector, .pagination, th) *",
];
// The default button: .default, or a filled .primary / .accent. Joined
// groups have no room for its ring, or for a popup's shadow.
const JOINED = ":is(.buttons, .group) *";
const DEFAULT = `:is(.default, :is(.primary, .accent):not(.outline, .ghost, .onoff)):not(${JOINED})`;
const push = (state = "") => `${T} :where(${ACTIONS.join(", ")})${state}:not(${OWNED.join(", ")})`;
const RESTING = ":not(:active, .active, .on, .selected, [aria-pressed=true], [aria-current]:not([aria-current=false]))";

const CHECKBOX = ":where(input[type=checkbox]:not(.toggle, .selector, [role=switch]), .checkbox)";
const RADIO = ":where(input[type=radio]:not(.toggle), .radio):not(.selector *)";
const SWITCH = ":where(input[type=checkbox].toggle, input[type=checkbox][role=switch], .toggle):not(.selector, .selector *)";
const RANGE = "input[type=range]:not(.micro, .micro *)";
// Closed popup menus: a native single select, unless it is a chromeless
// part of a composite field, a property row or the micro tier.
const POPUP = `select:not([multiple], [size], .vertical, .selector, .micro, .blank):not(:is(.input, .textarea, .props, .micro) *, ${JOINED})`;
const PICKER = "select:not([multiple]):not(.vertical):not(.selector):not([size])";

const MENU = ":is(menu[popover]:popover-open, [popover]:popover-open menu, .menu)";
const MENU_ITEM = `${MENU} :is(a, button, [role=menuitem], [role=option])`;

// Disabled controls are grayed out by the checker mask instead of opacity.
// Inner controls of a composite field are grayed with their host.
const DISABLED = [
	...ACTIONS,
	"input",
	"select",
	"textarea",
	".input",
	".textarea",
	".select",
	".checkbox",
	".radio",
	".toggle",
	".range",
];

// A heading that opens a window's header becomes its title bar, pulled out
// to the window's edges by the window's padding. A row header (a title
// beside actions) keeps its layout.
const HEADING = ":is(h1, h2, h3, h4, h5, h6)";
const titled = (header) => `${header}:first-child:not(.row) > ${HEADING}:first-child`;
const TITLES = [
	`:is(.card, .panel) > ${titled("header")}`,
	`dialog > ${titled("header")}`,
	`dialog > :first-child > ${titled("header")}`,
];
// The window's padding, registered as a length: it computes on the window,
// so a title set at its own size still pulls out by the window's padding.
const PAD = "--classic-window-padding";
// Dialogs with a title bar are windows; untitled ones are alerts.
const TITLED_DIALOG = `dialog:has(> ${titled("header")}, > :first-child > ${titled("header")})`;

const PROPS_ROWS = [".props > :is(label, div)", ".props details > :is(label, div)", ".props details details > summary"];

// Small print inside labels and other system-face text keeps the text face.
const SMALL_PRINT = ":is(small, .hint, [data-hint]):not(button, .button, input, select, textarea, .input, .select, .textarea)";

const CHIPS = ":is(.pill, .badge, .count)";
const SOLID_CHIPS = `${CHIPS}:is(.solid, .count:is(${FILL_ROLES.map((r) => `.${r}`).join(", ")}))`;

// ----------------------------------------------------------------------------
//
// RULES
//
// ----------------------------------------------------------------------------

const root = () =>
	group(
		// Spacing: the density dial and the scales derived from it, re-declared
		// so a subtree tightens too. The tokens below win where they overlap
		// (the radii).
		Object.assign(tokens({ density: CRISP.density }, derivedTokens()), { selector: T }),
		rule(T, TOKENS),
		// The page roles resolve where they are declared: re-resolve them, and
		// the mode channels, so a subtree theme (not only <html>) picks up the
		// poles.
		rule(T, {
			__color_page: vars.color.paper,
			__color_text: vars.color.ink,
			__color_surface: vars.color.paper,
			__color_surface_text: vars.color.ink,
			__color_raised: vars.color.raised_light,
		}),
		rule(DARK, {
			__color_page: vars.color.ink,
			__color_text: vars.color.paper,
			__color_surface: vars.color.ink,
			__color_surface_text: vars.color.paper,
			__color_raised: vars.color.raised_dark,
		}),
		rule(T, modechannels(lightchannels)),
		rule(DARK, modechannels(darkchannels)),
		// Chicago has one weight: bold titles keep it, never a faux bold.
		rule(T, { color: vars.color.text, background_color: vars.color.page, font_synthesis_weight: "none" }),
		// Labels are dialog text, in the system face; small print stays in
		// the text face inside them.
		rule(scoped(":is(label, legend)"), { font_family: vars.font.controls.family }),
		rule(scoped(SMALL_PRINT), { font_family: vars.font.text.family }),
		rule([`${T} ::selection`, `${T}::selection`], { background_color: INKV, color: PAPERV }),
		rule(scoped(":is(img, video)"), { filter: "grayscale(1)" }),
		// The desktop: a 50% gray region for windows to sit on.
		rule([`${T}.desktop`, `${T} .desktop`], { background: GRAY }),
	);

const actions = () =>
	group(
		// Role fills resolve per button, so they follow cards and nested modes.
		// File inputs read them for their selector button.
		rule(
			scoped(`:where(${ACTIONS.join(", ")}, input[type=file], .file)`),
			Object.fromEntries(FILL_ROLES.map((r) => [`__background_color_${r}`, PAPERV])),
		),
		rule(scoped(":is(input[type=file], .file):active::file-selector-button"), INVERTED),
		// The default button: a 3px ring, 1px clear of the round rect. It
		// replaces the .default outline; the focus ring moves out past it.
		rule(push(DEFAULT), { box_shadow: `0 0 0 1px ${PAPERV}, 0 0 0 4px ${INKV}` }),
		rule(push(`${DEFAULT}:not(:focus-visible, .focus)`), { outline_width: "0px" }),
		rule(push(`${DEFAULT}:is(:focus-visible, .focus)`), { outline_offset: "6px" }),
		// No hover washes: only pressing changes a button.
		rule(push(`:is(.outline, .ghost, .onoff):is(:hover, .hover)${RESTING}`), { background_color: "transparent" }),
		// Pressed, on, and the current page invert.
		rule(
			[
				push(":is(:active, .active):not(:disabled, .disabled)"),
				push(".onoff:is(.on, .selected, [aria-pressed=true])"),
				push(".ghost[aria-current]:not([aria-current=false])"),
			],
			INVERTED,
		),
	);

const fields = () =>
	group(
		// Field labels and legends are dialog text: the system face.
		rule(scoped(["legend", ":is(.field, [data-field]) > :is(span, label, legend, strong):first-child"]), {
			font_family: vars.font.controls.family,
		}),
		// Popup menus: a hard shadow and a solid triangle. The row height
		// holds: customizable selects otherwise keep a 24px minimum.
		rule(scoped("select"), { min_height: "0px" }),
		rule(scoped(POPUP), { box_shadow: hard(1) }),
		supports(
			"(appearance: base-select)",
			rule(scoped(`${PICKER}::picker-icon`), { opacity: 1, mask: TRIANGLE }),
			rule(scoped(`${PICKER}:open::picker-icon`), { rotate: "none" }),
			rule(scoped(`${PICKER}::picker(select)`), { box_shadow: hard(1) }),
			rule(scoped(`${PICKER} option:checked`), { background_color: "transparent" }),
			rule(scoped(`${PICKER} option:is(:hover, :focus-visible)`), { background_color: INKV, color: PAPERV }),
		),
		// Tinted fields and selector items stay paper: a wash would be a gray.
		rule(scoped(":is(input:not([type=range]), select, textarea, .input, .textarea, .select).tinted"), { background_color: PAPERV }),
		rule(scoped(":where(.selector) > input:not(:checked) + label:is(.tinted > *, :hover, .hover)"), { background_color: PAPERV }),
		rule(scoped(":where(.selector) > label:is(:active, .active)"), INVERTED),
		// Selector items sit on the 32px control row.
		rule(scoped(":where(.selector) > label"), { padding: "0.4375em 0.875em" }),
		// Segmented buttons: a framed paper track, the selected option inverted.
		rule(scoped(".selector.toggle"), { background_color: PAPERV, border_color: INKV }),
		rule(scoped(".selector.toggle > button:is(:hover, .hover):not([aria-pressed=true], .selected)"), { background_color: "transparent" }),
		rule(scoped(".selector.toggle > button:is([aria-pressed=true], .selected)"), { ...INVERTED, box_shadow: "none" }),
		// Progress fields: an ink fill, with the value text inverted over it.
		rule(scoped(".input.progress"), { __field_progress_fill: INKV }),
		rule(scoped(".input.progress > :not(input, select, .unit, .prefix, .suffix)"), { color: "#ffffff", mix_blend_mode: "difference" }),
		// Tag fields: one ink frame and ring; chips are outlined.
		rule(scoped(".tags:focus-within"), { outline: `2px solid ${INKV}` }),
		rule(scoped(".tag"), { background_color: PAPERV, color: INKV, box_shadow: `inset 0 0 0 1px ${INKV}` }),
		rule(scoped(".tag button:is(:hover, .hover)"), { background_color: "transparent" }),
		// Disabled: grayed out by the checker mask.
		rule(scoped(`:where(${DISABLED.join(", ")}):is(:disabled, .disabled):not(:is(.input, .textarea) > *)`), GRAY_OUT),
		rule(scoped(":is(.input, .textarea):has(> :is(input, textarea, select):disabled)"), GRAY_OUT),
	);

const choices = () =>
	group(
		// Check boxes: a ✕ corner to corner, on paper.
		rule(scoped(`${CHECKBOX}:is(:checked, .checked, :indeterminate, .indeterminate)`), {
			background_color: PAPERV,
			border_color: INKV,
			color: INKV,
		}),
		rule(scoped(`${CHECKBOX}:is(:checked, .checked):not(:indeterminate, .indeterminate)`), { background_image: CROSS }),
		rule(scoped(`${CHECKBOX}:is(:checked, .checked):not(:indeterminate, .indeterminate)::before`), { visibility: "hidden" }),
		// Radios: an ink dot on paper.
		rule(scoped(`${RADIO}:is(:checked, .checked)`), { background_color: PAPERV, border_color: INKV, color: INKV }),
		rule(scoped(`${RADIO}:is(:checked, .checked)::before`), { color: INKV }),
		// Switches: a framed paper track that fills with ink when on.
		rule(scoped(SWITCH), { background_color: PAPERV, border_color: INKV }),
		rule(scoped(`${SWITCH}::before`), { background_color: PAPERV, border: `1px solid ${INKV}` }),
		rule(scoped(`${SWITCH}:is(:checked, .checked)`), { background_color: INKV }),
		// Sliders: a framed paper track and a square thumb.
		rule(scoped(`${RANGE}::-webkit-slider-runnable-track`), { background_color: PAPERV }),
		rule(scoped(`${RANGE}::-moz-range-track`), { background_color: PAPERV }),
		rule(scoped(`${RANGE}::-webkit-slider-thumb`), { border_radius: "0px" }),
		rule(scoped(`${RANGE}::-moz-range-thumb`), { border_radius: "0px" }),
	);

const tabs = () =>
	group(
		// Tab labels are control text: the system face, square corners.
		rule(scoped(".tabs"), { font_family: vars.font.controls.family }),
		rule(scoped(".tabs .tab"), { border_radius: "0px" }),
		rule(scoped(".tabs .tab:is(:hover, .hover):not([aria-selected=true], .active)"), { __background_color_opacity: 0 }),
		rule(scoped(".tabs:is(.boxed, .bar)"), { border_radius: "0px" }),
		// Group: a framed paper track; bar and group invert the selected tab.
		rule(scoped(".tabs.group"), { __background_color_opacity: 0, border: `1px solid ${INKV}`, border_radius: "0px" }),
		rule(scoped(".tabs:is(.group, .bar) .tab:is([aria-selected=true], .active)"), { color: PAPERV, box_shadow: "none" }),
	);

const windows = () =>
	group(
		// Semantic cards keep the full ink edge.
		rule(scoped(":is(.card, .panel)"), { __border_color_opacity: 1, [PAD]: vars.card.padding.or("1em") }),
		rule(`@property ${PAD}`, { syntax: '"<length>"', inherits: "true", initial_value: "0px" }),
		// Title bars: the title at the control size on a 26px bar across the
		// window's top edge, above a 1px rule, with stripes either side. The
		// size and the pull to the edges are important: titles often carry
		// .m-0 or .h4, and an important declaration here outranks the utility.
		rule(scoped(TITLES), {
			display: "flex",
			align_items: "center",
			gap: "0.5em",
			margin_top: `calc(-1 * var(${PAD})) !important`,
			margin_inline: `calc(-1 * var(${PAD})) !important`,
			padding: "2px",
			border_bottom: `1px solid ${INKV}`,
			font_size: `${vars.control.font.size} !important`,
			line_height: "1.5",
			text_align: "center",
		}),
		rule(scoped(TITLES.flatMap((title) => [`${title}::before`, `${title}::after`])), {
			content: '""',
			flex: "1 1 1em",
			min_width: "1em",
			height: "13px",
			background: STRIPES,
		}),
		// Content under the bar starts clear of it.
		rule(scoped(TITLES.map((title) => `${title} + *`)), { margin_top: "0.5rem" }),
		// Alerts (untitled dialogs) take the double frame: a line, a paper
		// gap, a thick line. A titled dialog is a window: one frame and a
		// shadow. The page is not dimmed behind either.
		rule(scoped("dialog"), {
			[PAD]: vars.dialog.padding.or("1em"),
			border: `1px solid ${INKV}`,
			border_radius: "0px",
			box_shadow: [`inset 0 0 0 1px ${PAPERV}`, `inset 0 0 0 3px ${INKV}`, hard(1)].join(", "),
		}),
		rule(scoped(TITLED_DIALOG), { box_shadow: hard(1) }),
		rule(scoped("dialog::backdrop"), { background_color: "transparent" }),
		// Popovers and menus: square, with a hard shadow. Anchored .popover
		// surfaces draw on their ::before.
		rule(scoped("[popover]:popover-open"), { border_radius: "0px", box_shadow: hard(1) }),
		rule(scoped(".popover:popover-open"), { box_shadow: "none" }),
		rule(scoped(".popover:popover-open::before"), { border_radius: "0px", box_shadow: hard(1) }),
		// Menus set their rows in the system face, as menu bars did, and the
		// highlight runs from frame to frame.
		rule(scoped(MENU), { font_family: vars.font.controls.family, padding: "2px 0px" }),
		rule(scoped(MENU_ITEM), { border_radius: "0px", color: INKV }),
		rule(scoped([":hover", "[aria-selected=true]", ".active", ":focus-visible"].map((s) => `${MENU_ITEM}${s}`)), {
			background_color: INKV,
			color: PAPERV,
		}),
		rule(scoped(`${MENU_ITEM} > .media`), { background_color: "transparent", color: "inherit", box_shadow: "inset 0 0 0 1px currentColor" }),
		rule(scoped(`${MENU} hr`), { border_top_style: "dotted" }),
		// Tooltips are balloon help, in the text face.
		rule(scoped(":is(.tooltip, [data-tooltip])"), { __tooltip_color: PAPERV }),
		rule(scoped(":is(.tooltip, [data-tooltip])::after"), { font_family: vars.font.text.family }),
		rule(scoped(".toast"), { box_shadow: hard(1) }),
		rule(scoped(".toast > :not(strong, button, .button)"), { color: "inherit" }),
	);

const content = () =>
	group(
		// Alerts: a paper box in an ink frame, whatever the role.
		rule(scoped(".alert"), { background_color: PAPERV, border_color: INKV, color: INKV }),
		// Chips: outlined on paper; solid chips and colored counters invert.
		rule(scoped(CHIPS), { background_color: PAPERV, color: INKV, box_shadow: `inset 0 0 0 1px ${INKV}` }),
		rule(scoped(SOLID_CHIPS), { background_color: INKV, color: PAPERV, box_shadow: "none" }),
		// Wells: recessed paper in an ink frame.
		rule(scoped(".well"), { background_color: "transparent", box_shadow: `inset 0 0 0 1px ${INKV}` }),
		// Avatars and media tiles: framed paper.
		rule(scoped(":is(.avatar, figure[data-avatar], :is(.item, .choice) > .media)"), {
			background_color: PAPERV,
			color: INKV,
			box_shadow: `inset 0 0 0 1px ${INKV}`,
		}),
		// Rows: list-tight; no hover wash; a checked choice takes a
		// double-weight frame and inverts its tile; a selected table row
		// inverts, like a list selection.
		rule(scoped(":is(.item, .choice)"), { gap: "0.625em", padding: "0.375em 0.625em" }),
		rule(scoped(":is(.item, .choice):has(> :is(.media, .avatar):first-child)"), { padding: "0.375em 0.625em 0.375em 0.375em" }),
		rule(scoped(["a.item:hover", ".choice:has(input):hover"]), { background_color: "transparent" }),
		rule(scoped(".choice:has(:checked)"), { background_color: "transparent", box_shadow: "inset 0 0 0 1px currentColor" }),
		rule(scoped(".choice:has(:checked) > .media"), { background_color: INKV, color: PAPERV }),
		rule(scoped("tbody tr:has(> td > input[type=checkbox]:checked)"), { background_color: INKV, color: PAPERV }),
		// Property grids: plain paper bands and rows, the selected name inverted.
		rule(scoped([".props > details > summary", ...PROPS_ROWS].flatMap((r) => [r, `${r}:hover`])), { background_color: "transparent" }),
		rule(scoped(PROPS_ROWS.flatMap((r) => [`${r}:focus-within > :first-child`, `${r}.selected > :first-child`])), {
			background_color: INKV,
			color: PAPERV,
		}),
		rule(scoped([".props > details > summary::before", ".props details details > summary > :first-child::before"]), { opacity: 1 }),
		// Accordions are square and list-tight; attachments are framed paper
		// tiles.
		rule(scoped("details.accordion"), { border_radius: "0px" }),
		rule(scoped("details.accordion summary"), { padding: "0.5em 0.75em" }),
		rule(scoped("details.accordion > :not(summary)"), { padding: "0em 0.75em 0.75em" }),
		rule(scoped(".attachment"), { border_color: INKV, border_radius: "0px", background_color: PAPERV }),
		rule(scoped(".attachment :is(.media, .action)"), { border_radius: "0px" }),
		rule(scoped(".attachment .media"), { box_shadow: `inset 0 0 0 1px ${INKV}` }),
		rule(scoped(".attachment .action:is(:hover, .hover)"), INVERTED),
		// Progress and meters: a 1px frame, a paper pixel, then the ink bar,
		// on a 12px row. Without a value, progress is the barber pole.
		rule(scoped(":is(progress, meter)"), {
			box_sizing: "border-box",
			padding: "1px",
			border: `1px solid ${INKV}`,
			border_radius: "0px",
			background: PAPERV,
			box_shadow: "none",
		}),
		rule(scoped("progress:indeterminate"), {
			background: `${BARBER} content-box, ${PAPERV}`,
			animation: "classic-barber 0.8s linear infinite",
		}),
		rule(scoped("progress:indeterminate::-moz-progress-bar"), { opacity: 0 }),
		keyframes("classic-barber", { to: { background_position: "16px 0" } }),
		media("(prefers-reduced-motion: reduce)", rule(scoped("progress:indeterminate"), { animation: "none" })),
		// One rule per engine: a list with an alien pseudo-element is dropped.
		rule(
			scoped([
				"progress::-webkit-progress-value",
				"meter::-webkit-meter-optimum-value",
				"meter::-webkit-meter-suboptimum-value",
				"meter::-webkit-meter-even-less-good-value",
			]),
			{ border_radius: "0px" },
		),
		rule(scoped(["progress::-moz-progress-bar", "meter::-moz-meter-bar"]), { border_radius: "0px" }),
		// Skeletons: a still 50% gray.
		rule(scoped(".skeleton"), { background: GRAY, animation: "none" }),
		rule(scoped(".skeleton::after"), { display: "none" }),
	);

// Scroll bars: a 50% gray track, paper thumbs, and an arrow box at each
// end. Engines without the ::-webkit-scrollbar pseudo-elements get ink on
// paper; the standard properties would switch the pseudo-elements off where
// both exist.
const scrollbar = (part = "") => [`${T}::-webkit-scrollbar${part}`, `${T} ::-webkit-scrollbar${part}`];
const OVERFLOW = ":is(.overflow, .overflow-x, .overflow-y):not(.sb-thin, .sb-thinner)";
// The arrows are filled triangles in the mode's ink: a 90° wedge from the
// apex, clipped to its tile. [first angle, apex, tile]
const ARROWS = {
	"vertical:start:decrement": ["135deg", "50% 0%", "8px 4px"],
	"vertical:end:increment": ["-45deg", "50% 100%", "8px 4px"],
	"horizontal:start:decrement": ["45deg", "0% 50%", "4px 8px"],
	"horizontal:end:increment": ["225deg", "100% 50%", "4px 8px"],
};
const scrollbars = () =>
	group(
		rule(scrollbar(), { width: "16px", height: "16px", background: GRAY }),
		rule(scrollbar("-thumb"), { background_color: PAPERV, border: `1px solid ${INKV}` }),
		rule(scrollbar("-corner"), { background_color: PAPERV }),
		rule(scrollbar("-button"), { display: "none" }),
		...Object.entries(ARROWS).map(([at, [from, apex, tile]]) =>
			rule(scrollbar(`-button:${at}`), {
				display: "block",
				width: "16px",
				height: "16px",
				border: `1px solid ${INKV}`,
				background: `conic-gradient(from ${from} at ${apex}, ${INKV} 0 90deg, transparent 0) center / ${tile} no-repeat, ${PAPERV}`,
			}),
		),
		// The overflow utilities ask for thin modern bars: the classic bar
		// wins there (an important declaration in this layer outranks the
		// utility), unless a .sb-* utility asks for thin bars explicitly.
		supports(
			"selector(::-webkit-scrollbar)",
			rule(scoped(OVERFLOW), { scrollbar_width: "auto !important", scrollbar_color: "auto !important" }),
		),
		supports(
			"not selector(::-webkit-scrollbar)",
			rule(T, { scrollbar_color: `${INKV} ${PAPERV}` }),
			rule(scoped(OVERFLOW), { scrollbar_width: "auto !important", scrollbar_color: `${INKV} ${PAPERV} !important` }),
		),
	);

export default group(root(), actions(), fields(), choices(), tabs(), windows(), content(), scrollbars());

// EOF
