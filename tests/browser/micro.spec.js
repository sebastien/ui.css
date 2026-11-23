import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

// Micro controls on the page (a scope), a standalone micro control, a regular
// control for comparison, and a solid bar holding a value, a separator and a
// menu.
const PAGE = `
	<div id="scope" class="micro row g-1">
		<button id="btn" type="button">Fit</button>
		<button id="pressed" type="button" aria-pressed="true">On</button>
		<button id="forced" class="focus" type="button">Ring</button>
		<button id="tip" type="button" data-tooltip="Hint">i</button>
		<label><small id="small">X</small><input id="num" type="number" value="240" aria-label="X position"></label>
		<output id="out">12</output>
		<select id="sel" aria-label="Mode"><option>One</option><option>Two</option></select>
		<input id="range" type="range" value="50" aria-label="Opacity">
		<input id="check" type="checkbox" aria-label="Snap">
	</div>
	<button id="alone" class="micro" type="button">Alone</button>
	<button id="regular" type="button">Regular</button>
	<span id="widest" class="widest"><span id="shown">Go</span><span id="spare" aria-hidden="true">Pause playback</span></span>
	<div style="padding: 40px">
		<div id="bar" class="pill solid primary micro">
			<small id="bar-small">W</small>
			<input id="bar-num" class="scrub" type="number" value="240" aria-label="Width">
			<hr id="bar-sep">
			<button id="bar-btn" type="button" popovertarget="bar-menu">Mode</button>
			<menu id="bar-menu" popover>
				<button id="bar-item" type="button" role="menuitemradio" aria-checked="true">One</button>
				<button type="button" role="menuitemradio" aria-checked="false">Two</button>
			</menu>
		</div>
	</div>`;

const TRANSPARENT = /rgba\(0, 0, 0, 0\)|\/ 0\)$/;
// The alpha of a computed color: rgba(), or color(srgb … / a).
const alpha = (color) => Number(color.match(/(?:,|\/)\s*([\d.]+)\)$/)?.[1] ?? 1);

test.beforeEach(async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>${PAGE}`);
	await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
});

test("micro controls take 10px type on a 16px row, on themselves or in a scope", async ({ page }) => {
	const read = await page.evaluate(() => {
		const box = (id) => document.getElementById(id).getBoundingClientRect();
		const style = (id) => getComputedStyle(document.getElementById(id));
		return {
			btn: { height: box("btn").height, font: style("btn").fontSize },
			alone: { height: box("alone").height, font: style("alone").fontSize },
			regular: box("regular").height,
			num: box("num").height,
			range: box("range").height,
			small: style("small").fontSize,
			check: box("check").width,
		};
	});
	expect(read.btn.height).toBeCloseTo(16, 0);
	expect(read.btn.font).toBe("10px");
	expect(read.alone.height).toBeCloseTo(16, 0);
	expect(read.alone.font).toBe("10px");
	expect(read.num).toBeCloseTo(16, 0);
	expect(read.range).toBeCloseTo(16, 0);
	// `small` keeps the tier's size instead of shrinking again.
	expect(read.small).toBe("10px");
	// Em-sized toggles follow the tier.
	expect(read.check).toBeLessThan(14);
	// The tier never leaks onto regular controls.
	expect(read.regular).toBeGreaterThan(30);
});

test("micro controls carry no chrome and wash the current color for their states", async ({ page }) => {
	await page.hover("#btn");
	const read = await page.evaluate(() => {
		const style = (id) => getComputedStyle(document.getElementById(id));
		return {
			scope: style("scope").color,
			btn: { color: style("btn").color, border: style("btn").borderTopWidth, shadow: style("btn").boxShadow, background: style("btn").backgroundColor },
			pressed: style("pressed").backgroundColor,
			sel: { border: style("sel").borderTopWidth, background: style("sel").backgroundColor },
			small: style("small").color,
			ring: { width: style("forced").outlineWidth, style: style("forced").outlineStyle, offset: style("forced").outlineOffset },
		};
	});
	expect(read.btn.color).toBe(read.scope);
	expect(read.btn.border).toBe("0px");
	expect(read.btn.shadow).toBe("none");
	// Hovered: an 18% wash.
	expect(alpha(read.btn.background)).toBeCloseTo(0.18, 2);
	// Pressed: the stronger 28% wash.
	expect(alpha(read.pressed)).toBeCloseTo(0.28, 2);
	expect(read.sel.border).toBe("0px");
	expect(read.sel.background).toMatch(TRANSPARENT);
	// Secondary text at the solved muted alpha.
	expect(alpha(read.small)).toBeGreaterThan(0.6);
	expect(alpha(read.small)).toBeLessThan(0.75);
	// A 1px ring inside the edge.
	expect(read.ring).toEqual({ width: "1px", style: "solid", offset: "-1px" });
});

test("numbers keep a tabular, end-aligned slot without steppers", async ({ page }) => {
	const read = await page.evaluate(() => {
		const num = document.getElementById("num");
		const style = getComputedStyle(num);
		return {
			appearance: style.appearance,
			numeric: style.fontVariantNumeric,
			align: style.textAlign,
			weight: style.fontWeight,
			width: num.getBoundingClientRect().width,
			out: getComputedStyle(document.getElementById("out")).fontVariantNumeric,
		};
	});
	expect(read.appearance).toBe("textfield");
	expect(read.numeric).toBe("tabular-nums");
	expect(["end", "right"]).toContain(read.align);
	expect(read.weight).toBe("600");
	// Four digits and the padding, at least.
	expect(read.width).toBeGreaterThan(24);
	expect(read.out).toBe("tabular-nums");
});

test("tooltips inside the tier stay readable", async ({ page }) => {
	const size = await page.evaluate(() => getComputedStyle(document.getElementById("tip"), "::after").fontSize);
	expect(size).toBe("12px");
});

test("a widest slot is as wide as its widest option", async ({ page }) => {
	const read = await page.evaluate(() => {
		const width = (id) => document.getElementById(id).getBoundingClientRect().width;
		return {
			slot: width("widest"),
			spare: width("spare"),
			visibility: getComputedStyle(document.getElementById("spare")).visibility,
		};
	});
	expect(read.slot).toBeCloseTo(read.spare, 0);
	expect(read.visibility).toBe("hidden");
});

test("a solid bar holds controls in its label color, at full strength", async ({ page }) => {
	const read = await page.evaluate(() => {
		const box = (id) => document.getElementById(id).getBoundingClientRect();
		const style = (id) => getComputedStyle(document.getElementById(id));
		return {
			height: box("bar").height,
			radius: style("bar").borderTopLeftRadius,
			color: style("bar").color,
			btn: style("bar-btn").color,
			small: style("bar-small").color,
			sep: { width: box("bar-sep").width, height: box("bar-sep").height },
			cursor: style("bar-num").cursor,
			touch: style("bar-num").touchAction,
		};
	});
	expect(read.height).toBeCloseTo(16, 0);
	expect(read.radius).toBe("3px");
	expect(read.btn).toBe(read.color);
	// No room to dim on a solid fill.
	expect(alpha(read.small)).toBe(1);
	// An upright hairline between the items.
	expect(read.sep.width).toBeCloseTo(1, 0);
	expect(read.sep.height).toBeCloseTo(10, 0);
	expect(read.cursor).toBe("ew-resize");
	expect(read.touch).toBe("pan-y");
	await page.focus("#bar-num");
	expect(await page.evaluate(() => getComputedStyle(document.getElementById("bar-num")).cursor)).toBe("text");
});

test("a menu dropped from a bar takes its colors and micro rows", async ({ page }) => {
	await page.click("#bar-btn");
	const read = await page.evaluate(() => {
		const style = (id, pseudo) => getComputedStyle(document.getElementById(id), pseudo);
		return {
			bar: style("bar").backgroundColor,
			menu: { background: style("bar-menu").backgroundColor, color: style("bar-menu").color, font: style("bar-menu").fontSize },
			color: style("bar").color,
			item: { padding: style("bar-item").paddingLeft, background: style("bar-item").backgroundColor, weight: style("bar-item").fontWeight },
			check: style("bar-item", "::before").content,
			trigger: style("bar-btn").backgroundColor,
		};
	});
	expect(read.menu.background).toBe(read.bar);
	expect(read.menu.color).toBe(read.color);
	expect(read.menu.font).toBe("10px");
	// Checked rows: the on wash and weight, no check slot.
	expect(read.item.padding).toBe("4px");
	expect(alpha(read.item.background)).toBeCloseTo(0.28, 2);
	expect(read.item.weight).toBe("600");
	expect(read.check).toBe("none");
	// The trigger stays on while its menu is open.
	expect(alpha(read.trigger)).toBeCloseTo(0.28, 2);
});
