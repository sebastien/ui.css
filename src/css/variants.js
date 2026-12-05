import { group, tokens, vars } from "../js/uicss.js";
import { derivedTokens, spacingTokens } from "./tokens.js";

// Module: variants
// Character presets for when a project wants a different feel from the
// default. Each `.ui-{name}` block only sets dials (shape, density,
// elevation, type) plus the tokens derived from them; it adds no selectors
// beyond its own class and never sets per-mode colors, so every variant
// composes with .light/.dark and with theme color overrides. Put the class on
// <html> to theme a page, or on any element to theme a subtree.
//
// - ui-crisp: tight radii, hairline borders instead of shadows, dense spacing
// - ui-soft: generous radii, borderless cards lifted by shadow, roomy spacing
// - ui-editorial: serif headings, quiet flat surfaces, prose-friendly rhythm

const variant = (name, dials) =>
	// Dials first: the derived tokens on the same element read them.
	Object.assign(tokens(dials, derivedTokens()), { selector: `.ui-${name}` });

export const VARIANTS = {
	crisp: {
		density: 0.875,
		radius: "0.125rem",
		control: {
			shadow: "none",
			height: "calc(32em / 14)",
			height_compact: "calc(28em / 14)",
		},
		card: { shadow: "none", padding: "1em" },
		// Containers keep the full hairline instead of the softer default.
		border: { container_softness: 1.0 },
		heading: { tracking: "0em" },
	},
	soft: {
		density: 1.125,
		radius: "0.75rem",
		control: { shadow: vars.elevation[1] },
		// Cards drop the edge and float on a deeper shadow.
		card: { shadow: vars.elevation[3], padding: "1.5em", border: { width: "0px" } },
		border: { container_softness: 0.5 },
	},
	editorial: {
		radius: "0.25rem",
		font: {
			heading: {
				family: 'ui-serif, "Iowan Old Style", "Palatino Linotype", Georgia, "Times New Roman", serif',
			},
		},
		heading: {
			weight: 600,
			tracking: "-0.005em",
			scale: { h1: "2.25em", h2: "1.5em", h3: "1.25em" },
		},
		text: { gap: "0.75em" },
		control: { shadow: "none" },
		card: { shadow: "none" },
		border: { container_softness: 1.0 },
	},
};

// A subtree that sets its own spacing dials (`--scaling-pad`,
// `--scaling-margin`, `--scaling-gap`) in a rule of its own, rather than as a
// variant, takes `.ui-spacing`: it re-declares the spacing scales there, so
// that they follow those dials. It re-declares nothing else, so that a
// theme's own dials and radii at :root still hold in it; without dials of its
// own, it changes nothing.
const subtreeSpacing = Object.assign(tokens({}, spacingTokens()), { selector: ".ui-spacing" });

export default group(...Object.entries(VARIANTS).map(([name, dials]) => variant(name, dials)), subtreeSpacing);

// EOF
