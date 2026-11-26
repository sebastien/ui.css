import { layers, group, guard } from "../js/uicss.js";
import tokens from "./tokens.js";
import variants from "./variants.js";
import reset from "./reset.js";
import layout from "./layout.js";
import text from "./text.js";
import style from "./style.js";
import colors, { COLORS } from "./colors.js";
import controls from "./controls.js";
import behavior from "./behavior.js";
import animate from "./animate.js";
import components from "./components.js";
import micro from "./micro.js";
import sketch from "./sketch.js";
import classic from "./classic.js";

export default (cols = COLORS, { guard: root } = {}) => {
	// Cascade layers, lowest → highest priority:
	//   tokens/variants/reset → component chrome → micro → sketch/classic → utilities → motion/behavior → theme
	// Variants (.ui-*) only re-set token dials, so they sit right above tokens.
	// The micro tier restyles controls and components, so it sits right after
	// them and outranks their chrome without specificity tricks. The .ui-sketch
	// wireframe and .ui-classic 1-bit themes restyle both, so they sit right
	// after them in turn.
	// Utilities (text/layout/colors/style) sit after controls/components so
	// classes like p-*, m-*, g-*, bg-*, tx-* always override component defaults.
	const res = layers({
		tokens,
		variants,
		reset,
		controls,
		components,
		micro,
		sketch,
		classic,
		text,
		layout,
		colors: colors(cols),
		style,
		animate,
		behavior,
		theme: group(),
	});
	if (!root) {
		return res;
	}
	return guard(res, root);
};
// EOF
