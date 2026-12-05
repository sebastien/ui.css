import {
	vars,
	root,
	named,
	group,
	motionOrigin,
	rule,
	media,
	supports,
} from "../js/uicss.js";

const gated = (condition, ...selectors) =>
	selectors.map((selector) => `${root}${condition} ${selector}`);

export default named({
	// NOTE: We use hovered as hover is reserved as a :hover alias.
	undim: group(
		rule(".hover-undim", {
			transition: `opacity ${vars.motion.duration.normal} ${vars.motion.easing.emphasized}`,
		}),
		rule(
			gated(
				":not(.nohover)",
				".hovered:focus .hover-undim",
				".hovered:focus-within .hover-undim",
				".hovered:hover .hover-undim",
				".hover-undim:hover",
				".hover-undim:focus",
				".hover-undim:focus-within",
			),
			{
				opacity: "1.0",
				transition: `opacity ${vars.motion.duration.normal} ${vars.motion.easing.emphasized}`,
			},
		),
	),
	// A revealed child also shows while its parent holds the focus, so that the
	// keyboard reaches it, and always where nothing hovers (touch screens).
	reveal: group(
		rule(".hovered .hover-reveal", { opacity: "0.0" }),
		rule(
			gated(
				":not(.nohover)",
				".hovered:hover .hover-reveal",
				".hovered:focus-within .hover-reveal",
				".hover-reveal:hover",
				".hover-reveal:focus-within",
			),
			{
				opacity: "1.0",
				transition: `opacity ${vars.motion.duration.normal} ${vars.motion.easing.emphasized}`,
			},
		),
		media("(hover: none)", rule(".hovered .hover-reveal", { opacity: "1.0" })),
	),
	show: group(
		rule(
			[
				".hovered .hover-show",
				".hovered:not(:hover) .hover-show",
				".hovered:hover .hover-hide",
			],
			{
				display: "none",
			},
		),
		rule(
			// TODO: We need to workout how .nohover works
			[
				".hovered:hover .hover-show",
				".hovered.hover .hover-show",
				".hover-show:hover",
				".hover-show.hover",
			],
			{
				display: "revert",
			},
		),
		rule([".focused .focus-show"], {
			display: "none",
		}),
		rule(
			[
				".focused.focus .focus-show",
				".focused:focus-within .focus-show",
				".focus-show:focus",
				".focus-show.focus",
				".focus-show:focus-within",
				".focus-show:hover",
				".focus-show.hover",
			],
			{
				display: "revert",
			},
		),
	),
	whenhover: group(
		rule(".hovered .when-hover", { display: "none" }),
		rule(`.hovered:hover .when-hover`, {
			display: "unset",
		}),
		rule(`.hovered:hover .when-nohover`, {
			display: "none",
		}),
	),
	shift: group(
		rule(".hover-dx", {
			transition: `transform ${vars.motion.duration.fast} ${vars.motion.easing.standard}`,
		}),
		rule(
			gated(":not(.nohover)", ".hover-dx:hover", ".hovered:hover .hover-dx"),
			{
				transform: `translateX(${vars.motion.shift.hover_dx})`,
			},
		),
	),
	summary: group(
		rule("details", {
			__details_open_show_display: "none",
			__details_open_hide_display: "inherit",
			__details_open_rotate: "0deg",
		}),
		rule("details[open]", {
			__details_open_show_display: "inherit",
			__details_open_hide_display: "none",
		}),
		rule(".open-show, .when-open", {
			display: vars.details.open.show.display,
		}),
		rule(".open-hide", { display: vars.details.open.hide.display }),
		// Resolve the rotation on the rotating element itself so that `.r-90`/
		// `.r-180` can be set there (its `--motion-rotation` is not visible to
		// the ancestor `details`). `> summary` keeps nested details correct.
		rule("details[open] > summary .open-rotate", {
			__details_open_rotate: vars.motion.rotation.or("180deg"),
		}),
		rule(".open-rotate", {
			transform: `rotate(${vars.details.open.rotate.or("0deg")})`,
			// Per-axis fallback keeps the unset axis at `center`, so a single
			// `.origin-*` class or `--motion-origin-{x,y}` pair is enough.
			// `@layer behavior` outranks the `layout`-layer `.origin-*`
			// shorthand, so this resolution always wins.
			transform_origin: motionOrigin,
			transition: `transform ${vars.motion.duration.fast} ${vars.motion.easing.standard}`,
		}),
		rule("details::details-content", {
			transition: `height ${vars.motion.duration.slow} ${vars.motion.easing.soft}, content-visibility ${vars.motion.duration.slow} ${vars.motion.easing.soft} allow-discrete`,
			height: "0",
			content_visibility: "hidden",
			overflow: "clip",
		}),
		rule("details[open]::details-content", {
			height: "auto",
			content_visibility: "visible",
		}),
		// Without `interpolate-size` (Firefox, Safari) height cannot interpolate
		// to `auto`: the transition would only reserve space while content pops
		// at 50%. Release it so open/close stays clean and instant.
		supports(
			"not (interpolate-size: allow-keywords)",
			rule("details::details-content", { transition: "none" }),
		),
	),
	rotation: group(
		rule(".r-180", { __motion_rotation: "180deg" }),
		rule(".r-90", { __motion_rotation: "90deg" }),
	),
});

// EOF
