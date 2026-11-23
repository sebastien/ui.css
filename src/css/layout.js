import {
	sizes,
	named,
	rule,
	group,
	vars,
	times,
	percentages,
	supports,
} from "../js/uicss.js";

const t = { top: "0px" };
const b = { bottom: "0px" };
const l = { left: "0px" };
const r = { right: "0px" };
const tl = { ...t, ...l };
const tr = { ...t, ...r };
const br = { ...b, ...r };
const bl = { ...b, ...l };

export default named({
	box: group(
		rule(".bbox", { box_sizing: "border-box" }),
		rule(".cbox", { box_sizing: "content-box" }),
	),
	blocks: group(
		rule(".il", { display: "inline" }),
		rule(".ibl", { display: "inline-block" }),
		rule(".bl", { display: "block" }),
		rule(".fl", { display: "flex" }),
		rule(".ifl", { display: "inline-flex" }),
	),
	position: group(
		rule(".cover", {
			position: "absolute",
			top: "0px",
			left: "0px",
			bottom: "0px",
			right: "0px",
		}),
		rule(".sticky", { position: "sticky" }),
		rule(".rel", { position: "relative" }),
		rule(".abs", { position: "absolute" }),
		rule(".fix", { position: "fixed" }),
		rule(".sta", { position: "static" }),
		rule(".to-tl", tl),
		rule(".to-tr", tr),
		rule(".to-br", br),
		rule(".to-bl", bl),
		rule(".to-l", l),
		rule(".to-r", r),
		rule(".to-t", t),
		rule(".to-b", b),
		rule(".to-s", { bottom: "0%" }),
		rule(".to-n", { top: "0%" }),
		rule(".to-e", { right: "0%" }),
		rule(".to-w", { left: "100%" }),
		rule(".to-hc", { left: "50%" }),
		rule(".to-wc", { top: "50%" }),
		rule(".to-c", { top: "50%", left: "50%" }),
		// Center an abs marker on a horizontal line (calendar now-line).
		rule(".shift-y", { transform: "translateY(-50%)" }),
		rule(".rl-90", { transform: "rotate(-90deg)" }),
		rule(".rr-90", { transform: "rotate(90deg)" }),
	),
	// Transform origin utilities. Each class sets `--motion-origin-{x,y}` so
	// motion code can compose per-axis defaults (see `.open-rotate`), and the
	// full `transform-origin` shorthand for direct use on any transformed
	// element. Directional classes move one axis and leave the other centered;
	// corners set both. `--motion-origin` overrides the shorthand only.
	origin: group(
		...[
			["c", "center", "center"],
			["t", "center", "top"],
			["b", "center", "bottom"],
			["l", "left", "center"],
			["r", "right", "center"],
			["tl", "left", "top"],
			["tr", "right", "top"],
			["bl", "left", "bottom"],
			["br", "right", "bottom"],
		].map(([name, x, y]) =>
			rule(`.origin-${name}`, {
				__motion_origin_x: x,
				__motion_origin_y: y,
				transform_origin: vars.motion.origin.or(`${x} ${y}`),
			}),
		),
	),
	gap: group(
		// Layout containers own their gap: without a g-* class they start at
		// zero instead of inheriting --gap from an ancestor (a bare .stack in a
		// .row.g-3 would space its lines 12px apart). Zero specificity, so the
		// element's own g-* class or an inline --gap still wins.
		rule(`:where(${[".row", ".stack", ".grid", ".grid-items", ...times(8, (_) => `.col-${_ + 1}`)].join(", ")})`, {
			__gap: "initial",
		}),
		sizes.map((_, i) =>
			rule(`.g-${i}`, {
				gap: `${vars.gap[i]}`,
				__gap: `${vars.gap[i]}`,
			}),
		),
	),
	expand: group(
		rule(".expand", {
			position: "absolute",
			box_sizing: "border-box",
			...tl,
			...br,
		}),

		rule(".expand-w", {
			position: "absolute",
			box_sizing: "border-box",
			...l,
			...r,
		}),
		rule(".expand-h", {
			position: "absolute",
			box_sizing: "border-box",
			...t,
			...b,
		}),
	),
	container: rule(".container > *", {
		min_width: "100%",
		min_height: "100%",
		box_sizing: "border-box",
	}),
	fit: group(
		rule(".min-fit", {
			min_width: "100%",
			min_height: "100%",
		}),
		rule(".max-fit", {
			max_width: "100%",
			max_height: "100%",
		}),
		rule(".fit", {
			box_sizing: "border-box",
			width: "100%",
			height: "100%",
			min_width: "100%",
			min_height: "100%",
			max_width: "100%",
			max_height: "100%",
		}),
		rule(".fit-w", {
			box_sizing: "border-box",
			width: "100%",
			// min_width: "100%",
			max_width: "100%",
		}),
		rule(".min-fit-w", {
			min_width: "100%",
		}),
		rule(".max-fit-w", {
			max_width: "100%",
		}),
		rule(".fit-h", {
			box_sizing: "border-box",
			height: "100%",
			// min_height: "100%",
			max_height: "100%",
		}),
		rule(".min-fit-h", {
			min_height: "100%",
		}),
		rule(".max-fit-h", {
			max_height: "100%",
		}),
		// FIXME: These are off should be {w,h}-{fit,min,max,page,...}
		rule([".w-min", ".fit-min"], {
			width: "min-content",
		}),
		rule([".w-max", ".fit-max"], {
			width: "max-content",
		}),
		rule(".fit-text", {
			max_width: `${vars.text.width}`,
		}),
		rule(".fit-content", {
			max_width: "fit-content",
		}),
		rule(".fit-screen", {
			box_sizing: "border-box",
			min_height: "100vh",
			height: "100vh",
			max_height: "100vh",
			min_width: "100%",
			width: "100%",
			max_width: "100%",
		}),
	),
	minimum: group(
		rule(".min-w-0", { min_width: "0px" }),
		rule(".min-h-0", { min_height: "0px" }),
	),
	// A slot as wide as its widest option: every child takes the same cell,
	// and the `aria-hidden` ones keep their room without showing, so
	// switching which one shows (Play/Pause, a mode name) never resizes it.
	widest: group(
		rule(".widest", { display: "inline-grid" }),
		rule(".widest > *", { grid_area: "1 / 1" }),
		rule(".widest > [aria-hidden=true]", { visibility: "hidden" }),
	),
	filling: group(
		rule(".fill-screen", {
			box_sizing: "border-box",
			min_width: "100%",
			min_height: "100vh",
		}),
		rule(".fill-w", {
			box_sizing: "border-box",
			min_width: "100%",
		}),
		rule(".fill-h", {
			box_sizing: "border-box",
			min_height: "100%",
		}),
	),
	limit: group(
		...["text", "content", "page"].map((_) =>
			rule(
				[`.limit-${_}`, `.w-${_}`, ...(_ === "page" ? [".fit-page"] : [])],
				{ max_width: `${vars.limit[_]}` },
			),
		),
		...times(3, (i) =>
			rule(`.limit-${i}b`, { max_width: `${vars.limit.block[i]}` }),
		),
	),
	sizing: group(
		named({
			width: group(
				...sizes.map((_, i) => rule(`.w-${i}`, { width: `${vars.size[i]}` })),
				...sizes.map((_, i) => rule(`.h-${i}`, { height: `${vars.size[i]}` })),
				...times(10).map((_) => rule(`.w-${_}em`, { width: `${_}em` })),
				...times(10).map((_) => rule(`.h-${_}em`, { height: `${_}em` })),
				rule(".w-screen", { width: "100vw" }),
				rule(".h-screen", { height: "100vh" }),
				// Runtime size. Set --width / --height (same contract as --range-progress).
				rule(".w", { width: "var(--width)" }),
				rule(".h", { height: "var(--height)" }),
				rule(".ease-w", {
					transition: `width ${vars.motion.duration.base} ${vars.motion.easing.standard}`,
				}),
				rule(".h-0", { height: "0px" }),
				rule(".w-0", { width: "0px" }),
				rule(".no-h", {
					height: "auto",
					min_height: "0px",
					max_height: "unset",
				}),
				rule(".no-w", {
					width: "auto",
					min_width: "0px",
					max_width: "unset",
				}),
			),
			chars: group(
				...times(10, (_) =>
					rule(`.w-${_ + 1}ch`, {
						width: `${Math.round(1.25 * (_ + 1))}ch`,
					}),
				),
			),
			columns: group(
				...times(5, (_) =>
					rule(`.w-${_ + 1}cl`, {
						width: `calc(${vars.column.width}*${_ + 1})`,
					}),
				),
			),

			blocks: group(
				...times(5, (_) =>
					rule(`.w-${_ + 1}bl`, {
						width: `calc(${vars.block.width}*${_ + 1})`,
					}),
				),
				...times(5, (_) =>
					rule(`.wmn-${_ + 1}bl`, {
						min_width: `calc(${vars.block.width}*${_ + 1})`,
					}),
				),
				...times(5, (_) =>
					rule(`.wmx-${_ + 1}bl`, {
						max_width: `calc(${vars.block.width}*${_ + 1})`,
					}),
				),
				...times(5, (_) =>
					rule(`.h-${_ + 1}bl`, {
						height: `calc(${vars.block.width}*${_ + 1})`,
					}),
				),
				...times(5, (_) =>
					rule(`.hmn-${_ + 1}bl`, {
						min_height: `calc(${vars.block.width}*${_ + 1})`,
					}),
				),
				...times(5, (_) =>
					rule(`.hmx-${_ + 1}bl`, {
						max_height: `calc(${vars.block.width}*${_ + 1})`,
					}),
				),
			),
			percentage: group(
				...percentages.map((p) =>
					rule(`.w-${p}p`, {
						width: `${
							p === 33 ? "calc(100%/3)" : p === 66 ? "calc(100%*2/3)" : `${p}%`
						}`,
					}),
				),
				...percentages.map((p) =>
					rule(`.h-${p}p`, {
						height: `${
							p === 33 ? "calc(100%/3)" : p === 66 ? "calc(100%*2/3)" : `${p}%`
						}`,
					}),
				),
			),
			delta: group(
				rule(".d", {
					transform: `translate(${vars.dx.or("0px")},${vars.dy.or("0px")})`,
				}),
				rule(".dp", {
					position: "relative",
					top: vars.dy.or("0px"),
					left: vars.dx.or("0px"),
				}),
				rule(".dm", {
					margin_bottom: vars.dy.or("0px"),
					margin_right: vars.dx.or("0px"),
				}),
				...times(8, (_) => rule(`.dr-${_ + 1}`, { __dx: `${_ + 1}px` })),
				...times(8, (_) => rule(`.dl-${_ + 1}`, { __dx: `-${_ + 1}px` })),
				...times(8, (_) => rule(`.db-${_ + 1}`, { __dy: `${_ + 1}px` })),
				...times(8, (_) => rule(`.dt-${_ + 1}`, { __dy: `-${_ + 1}px` })),
				...times(8, (_) =>
					rule(`.dr-${(_ + 1) * 25}p`, { __dx: `${(_ + 1) * 25}%` }),
				),
				...times(4, (_) =>
					rule(`.dl-${(_ + 1) * 25}p`, { __dx: `-${(_ + 1) * 25}%` }),
				),
				...times(4, (_) =>
					rule(`.db-${(_ + 1) * 25}p`, { __dy: `${(_ + 1) * 25}%` }),
				),
				...times(4, (_) =>
					rule(`.dt-${(_ + 1) * 25}p`, { __dy: `-${(_ + 1) * 25}%` }),
				),
			),
		}),
	),
	shapes: group(
		rule([".square", ".disc", ".circle"], {
			box_sizing: "border-box",
			display: "inline-flex",
			align_items: "center",
			justify_content: "center",
			aspect_ratio: "1/1",
			line_height: "0em",
			min_height: "0",
			min_width: "0",
		}),
		rule([".circle", ".disc"], {
			border_radius: "50%",
		}),
		rule(".r-1_1", { aspect_ratio: "1/1" }),
		rule(".r-4_3", { aspect_ratio: "4/3" }),
		rule(".r-16_9", { aspect_ratio: "16/9" }),
	),
	row: group(
		rule(".row", {
			display: "flex",
			align_items: "center",
			gap: vars.gap,
		}),
		rule(".row.stretch", {
			align_items: "stretch",
		}),
		rule(".row.middle", {
			align_items: "center",
		}),
		rule(".row.end", {
			justify_content: "flex-end",
		}),
		rule(".row.reverse", {
			flex_direction: "row-reverse",
		}),

		rule([".row.lined > *", ".grid.lined > *"], {
			border_right_width: vars.border.width.or("1px"),
			border_right_style: vars.border.style.or("solid"),
			border_right_color: vars.border.color,
			border_collapse: "collapse",
		}),
		rule([".row.lined > *:last-child", ".grid.lined > *:last-child"], {
			border_right_width: "0px",
		}),
	),
	stack: group(
		rule(".stack", {
			display: "flex",
			flex_direction: "column",
			align_items: "unset",
			align_self: "unset",
			justify_content: "unset",
			gap: vars.gap,
		}),
		rule(".stack.reverse", {
			flex_direction: "column-reverse",
		}),
		rule([".stack > .left", ".stack > .start"], {
			align_self: "flex-start",
		}),
		rule([".stack > .right", ".stack > .end"], {
			align_self: "flex-end",
		}),
		rule(".stack.lined > *", {
			border_bottom_width: vars.border.width.or("1px"),
			border_bottom_style: vars.border.style.or("solid"),
			border_bottom_color: vars.border.color,
			border_collapse: "collapse",
		}),
		rule(".stack.lined > *:last-child", {
			border_bottom_width: "0px",
		}),
	),
	flex: group(
		rule(".fill", {
			flex_grow: "1",
		}),
		// Equal columns. .fill only grows, so content width still wins.
		rule(".even", {
			flex: "1 1 0%",
			min_width: "var(--min-width, 0)",
		}),
		rule(".filled > *", {
			flex_grow: "1",
		}),
		rule(".shrink", {
			flex_shrink: "1",
		}),
		rule(".stack.stretch", {
			align_items: "stretch",
		}),
		rule(".stack.stretch.force > *", {
			width: "100%",
			box_sizing: "border-box",
		}),
		rule([".stack > .stretch", ".row > .stretch"], {
			align_self: "stretch",
		}),
		rule([".row.wrap", ".stack.wrap"], {
			flex_wrap: "wrap",
		}),
		rule([".row.nowrap", ".stack.nowrap"], {
			flex_wrap: "nowrap",
		}),
		rule([".row.top", ".stack.top"], {
			align_items: "flex-start",
		}),
		...Object.entries({
			start: "flex-start",
			middle: "center",
			end: "flex-end",
			stretch: "stretch",
			baseline: "baseline",
		}).map(([name, value]) =>
			rule(`.items-${name}`, {
				align_items: value,
			}),
		),
		...Object.entries({
			start: "flex-start",
			middle: "center",
			end: "flex-end",
			between: "space-between",
			around: "space-around",
			evenly: "space-evenly",
		}).map(([name, value]) =>
			rule(`.justify-${name}`, {
				justify_content: value,
			}),
		),
		...times(7, (_) =>
			rule(`.fl-${_}`, {
				flex: `${_}`,
			}),
		),
		group(
			rule(".centered", {
				display: "flex",
				justify_content: "center",
				align_items: "center",
			}),
		),
	),
	grid: group(
		rule(".grid", {
			display: "grid",
			gap: vars.gap,
		}),
		rule(".grid-items", {
			display: "grid",
			gap: vars.gap,
			grid_template_columns: `repeat(auto-fit, minmax(min(100%, ${vars.item.min.or("16rem")}), 1fr))`,
		}),
		rule(".grid-items > *", {
			max_width: vars.item.max.or("none"),
		}),
		...times(8, (_) =>
			rule(`.span-${_ + 1}`, {
				grid_column: `span ${_ + 1}`,
			}),
		),
		...times(8, (_) =>
			rule(`.col-${_ + 1}`, {
				// minmax(0, 1fr): equal columns that may shrink below their content, so a
				// wide child cannot push the grid past its container.
				grid_template_columns: `repeat(${_ + 1}, minmax(0, 1fr))`,
				display: "grid",
				gap: vars.gap,
			}),
		),
	),
	table: group(
		rule(
			[
				"table.lined thead tr td",
				"table.lined thead tr th",
				"table.lined tbody tr td",
				"table.lined tbody tr th",
			],
			{
				border_bottom_width: vars.border.width,
				border_bottom_style: vars.border.style,
				border_bottom_color: vars.border.color,
			},
		),
		rule(["tr.lined td", "tr.lined th"], {
			border_right_width: vars.border.width,
			border_right_style: vars.border.style,
			border_right_color: vars.border.color,
		}),
		rule(["tr.lined td:last-child", "tr.lined th:last-child"], {
			border_right_width: "0px",
		}),
	),
	overflow: group(
		rule([".overflow", ".overflow-x", ".overflow-y"], {
			scrollbar_color: `${vars.color.text} transparent`,
			scrollbar_width: "thin",
		}),
		rule(".overflow", {
			overflow: "auto",
		}),
		rule(".overflow-y", {
			overflow_y: "auto",
		}),
		rule(".overflow-x", {
			overflow_x: "auto",
		}),
		rule([".nooverflow", ".noflow"], {
			overflow: "clip",
		}),
		rule(".overflow-hidden", { overflow: "hidden" }),
	),
	// Scrollbar appearance utilities, sized after the `overflow` group so they
	// win the cascade tie against its `scrollbar-width/color`.
	scrollbar: group(
		// Thin: the standard `scrollbar-width/color` API, with a rounded-thumb
		// fallback for engines that only know `::-webkit-scrollbar` (each
		// engine drops the other family's declarations at parse time; modern
		// Chromium/Safari also disable the webkit pseudos whenever a standard
		// scrollbar property is non-auto, so both never apply together).
		rule(".sb-thin", {
			scrollbar_width: "thin",
			scrollbar_color: `var(--sb-thumb, ${vars.color.neutral}) transparent`,
		}),
		rule(".sb-thin::-webkit-scrollbar", {
			width: "6px",
			height: "6px",
		}),
		rule(
			[
				".sb-thin::-webkit-scrollbar-track",
				".sb-thin::-webkit-scrollbar-corner",
			],
			{
				background: "transparent",
			},
		),
		rule(".sb-thin::-webkit-scrollbar-thumb", {
			background_color: `var(--sb-thumb, ${vars.color.neutral})`,
			border_radius: "999px",
		}),
		// Thinner: a 3px bar. Setting any standard property to non-auto turns
		// the webkit pseudos off, so reset `scrollbar-width` to `auto`
		// (overriding `.overflow*`'s `thin`) and let the pseudo-element rules
		// draw the bar. Engines without webkit pseudos fall back to a standard
		// thin scrollbar via the @supports rule.
		rule(".sb-thinner", {
			scrollbar_width: "auto",
			scrollbar_color: "auto",
		}),
		rule(".sb-thinner::-webkit-scrollbar", {
			width: "3px",
			height: "3px",
		}),
		rule(
			[
				".sb-thinner::-webkit-scrollbar-track",
				".sb-thinner::-webkit-scrollbar-corner",
			],
			{
				background: "transparent",
			},
		),
		rule(".sb-thinner::-webkit-scrollbar-thumb", {
			background_color: `var(--sb-thumb, ${vars.color.neutral})`,
			border_radius: "999px",
		}),
		supports(
			"not selector(::-webkit-scrollbar)",
			rule(".sb-thinner", {
				scrollbar_width: "thin",
				scrollbar_color: `var(--sb-thumb, ${vars.color.neutral}) transparent`,
			}),
		),
	),
	misc: group(
		rule([".stack.lined", ".row.lined", "table.lined"], {
			gap: "0em",
		}),
	),
});
// EOF
