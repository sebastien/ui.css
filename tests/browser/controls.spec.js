import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

test("compact action padding overrides the action default", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<button id="default">Default</button>
		<button id="compact" class="compact">Compact</button>
		<button id="tight" class="tight">Tight</button>`,
	);

	const padding = await page.$$eval("button", (buttons) =>
		buttons.map((button) => getComputedStyle(button).padding),
	);

	// Controls run at 14px (0.875em of the 16px page): default 0.5em 1.125em,
	// compact 0.375em 0.75em. Tight sets its own 0.75em size against the 16px
	// parent, so its 0.1em 0.15em padding resolves against 12px.
	expect(padding).toEqual(["7px 15.75px", "5.25px 10.5px", "1.2px 1.8px"]);
});

test("compact tabs tighten padding across every presentation", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<div id="plain" class="tabs"><button id="plain-default" class="tab">A</button><button id="plain-per-tab" class="tab compact">B</button></div>
		<div id="plain-compact" class="tabs compact"><button id="plain-container" class="tab">A</button></div>
		<div id="bar" class="tabs bar"><button id="bar-default" class="tab">A</button></div>
		<div id="bar-compact" class="tabs bar compact"><button id="bar-container" class="tab">A</button></div>
		<div id="group" class="tabs group"><button id="group-default" class="tab">A</button></div>
		<div id="group-compact" class="tabs group compact"><button id="group-container" class="tab">A</button></div>
		<div id="outline" class="tabs outline"><button id="outline-default" class="tab">A</button></div>
		<div id="outline-compact" class="tabs outline compact"><button id="outline-container" class="tab">A</button></div>`,
	);

	const padding = await page.evaluate(() =>
		Object.fromEntries(
			["plain-default", "plain-per-tab", "plain-container", "bar-default", "bar-container", "group-default", "group-container", "outline-default", "outline-container"].map(
				(id) => [id, getComputedStyle(document.getElementById(id)).padding],
			),
		),
	);
	const groupPadding = await page.$eval("#group-compact", (el) => getComputedStyle(el).padding);

	// Compact padding wins over every presentation default (0.35em 0.5em at
	// the 14px control size tabs now use).
	for (const id of ["plain-per-tab", "plain-container", "bar-container", "group-container", "outline-container"]) {
		expect(padding[id]).toBe("4.9px 7px");
	}
	// Presentation defaults are untouched. Bare .tabs is the underline strip,
	// so it shares the .outline padding.
	expect(padding["plain-default"]).toBe("7px 11.9px");
	expect(padding["bar-default"]).toBe("7px 14px");
	expect(padding["group-default"]).toBe("7px 11.9px");
	expect(padding["outline-default"]).toBe("7px 11.9px");
	// Only the group container (padded fill) tightens; joined strips stay at 0.
	expect(groupPadding).toBe("3.2px");
});

test("selector color variants use the same field surface as inputs", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<input id="input-white" class="input white">
		<input id="input-primary" class="input primary">
		<div id="selector-white" class="selector horizontal white"><input type="radio"><label>White</label></div>
		<div id="selector-primary" class="selector horizontal primary"><input type="radio"><label>Primary</label></div>`,
	);

	const backgrounds = await page.$$eval("#input-white, #input-primary, #selector-white > label, #selector-primary > label", (elements) =>
		elements.map((element) => getComputedStyle(element).backgroundColor),
	);

	expect(backgrounds[2]).toBe(backgrounds[0]);
	expect(backgrounds[3]).toBe(backgrounds[1]);
});

test("selector toggle matches switch chrome with optional shadow", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<div id="group" class="selector toggle">
			<button id="off" type="button" aria-pressed="false">7D</button>
			<button id="on" type="button" aria-pressed="true">1M</button>
		</div>
		<div id="pill" class="selector toggle rounded shadow">
			<button id="pill-on" type="button" aria-pressed="true">1M</button>
		</div>`,
	);

	const values = await page.evaluate(() => {
		const group = getComputedStyle(document.getElementById("group"));
		const off = getComputedStyle(document.getElementById("off"));
		const on = getComputedStyle(document.getElementById("on"));
		const pill = getComputedStyle(document.getElementById("pill"));
		const pillOn = getComputedStyle(document.getElementById("pill-on"));
		return {
			display: group.display,
			radius: group.borderRadius,
			width: group.width,
			offBackground: off.backgroundColor,
			onBackground: on.backgroundColor,
			onShadow: on.boxShadow,
			pillRadius: pill.borderRadius,
			pillOnShadow: pillOn.boxShadow,
		};
	});

	expect(values.display).toBe("inline-flex");
	expect(values.radius).not.toBe("999px");
	expect(values.pillRadius).toBe("999px");
	expect(values.width).not.toBe("44px");
	expect(values.offBackground).toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
	expect(values.onBackground).not.toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
	expect(values.onShadow).toBe("none");
	expect(values.pillOnShadow).not.toBe("none");
});

test("selector multiple listboxes do not add an outer option border", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<select id="select" class="selector multiple" multiple size="3">
			<option>One</option><option selected>Two</option><option>Three</option>
		</select>`,
	);

	const borders = await page.$$eval("#select > option", (options) =>
		options.map((option) => {
			const style = getComputedStyle(option);
			return [style.borderLeftWidth, style.borderRightWidth, style.borderTopWidth, style.borderBottomWidth];
		}),
	);

	expect(borders[0]).toEqual(["0px", "0px", "0px", "1px"]);
	expect(borders[1]).toEqual(["0px", "0px", "0px", "1px"]);
	expect(borders[2]).toEqual(["0px", "0px", "0px", "0px"]);
});

test("disabled selector listboxes dim content without dimming the border", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<select id="select" class="selector" disabled>
			<option>One</option><option selected>Two</option>
		</select>`,
	);

	const values = await page.$eval("#select", (select) => {
		const style = getComputedStyle(select);
		const selected = getComputedStyle(select.options[1]);
		return {
			background: style.backgroundColor,
			color: style.color,
			border: style.borderColor,
			selectedBackground: selected.backgroundColor,
			selectedColor: selected.color,
		};
	});

	expect(values.background).toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
	expect(values.color).toMatch(/rgba\(.+0\.5\)|\/ 0\.5\)$/);
	expect(values.border).not.toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
	expect(values.selectedBackground).toMatch(/rgba\(.+0\.15\)|\/ 0\.15\)$/);
	expect(values.selectedColor).toMatch(/rgba\(.+0\.5\)|\/ 0\.5\)$/);
});

test("expandable fields keep one height across collapse and expand", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<input id="default" class="input expandable" type="search" placeholder="Search" aria-label="Search" />
		<input id="compact" class="input expandable compact small" type="search" placeholder="Search" aria-label="Search" />`,
	);

	const collapsed = await page.evaluate(() =>
		Object.fromEntries(
			["default", "compact"].map((id) => {
				const cs = getComputedStyle(document.getElementById(id));
				return [
					id,
					{
						height: cs.height,
						width: cs.width,
						transitionProperty: cs.transitionProperty,
					},
				];
			}),
		),
	);

	for (const id of ["default", "compact"]) {
		// Only `width` may animate: a height transition turns the collapsed /
		// expanded height mismatch into a visible layout shift.
		expect(collapsed[id].transitionProperty).toBe("width");

		await page.focus(`#${id}`);
		await page.waitForTimeout(250);
		const focused = await page.$eval(`#${id}`, (el) => {
			const cs = getComputedStyle(el);
			return { height: cs.height, width: cs.width };
		});
		expect(focused.height).toBe(collapsed[id].height);
		expect(parseFloat(focused.width)).toBeGreaterThan(parseFloat(collapsed[id].width));

		await page.$eval(`#${id}`, (el) => el.blur());
		await page.waitForTimeout(250);
		const blurred = await page.$eval(
			`#${id}`,
			(el) => getComputedStyle(el).height,
		);
		expect(blurred).toBe(collapsed[id].height);
	}
});

// Ghost has no border at all, so its states must not introduce one. The plain
// hover/focus rules outrank a bare `.ghost` selector; only the state classes,
// which paint a deliberate border, are exempt.
const TRANSPARENT = new Set(["rgba(0, 0, 0, 0)", "oklab(0 0 0 / 0)"]);

// Controls transition their border, so an immediate read after a state change
// still reports the previous colour.
const settle = (page) =>
	page.addStyleTag({
		content: "*, *::before, *::after { transition: none !important; animation: none !important; }",
	});

test("ghost fields stay borderless while plain fields still border", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<input id="ghost" class="ghost" value="ghost">
		<input id="number" class="ghost" type="number" value="1">
		<input id="tinted" class="ghost tinted" value="tinted ghost">
		<input id="plain" value="plain">`,
	);

	const border = async (id) =>
		page.$eval(`#${id}`, (el) => getComputedStyle(el).borderColor);
	const borderless = async (id) => expect(TRANSPARENT.has(await border(id))).toBe(true);

	await borderless("ghost");
	await borderless("number");
	await borderless("tinted");

	for (const id of ["ghost", "number", "tinted"]) {
		await page.hover(`#${id}`);
		await borderless(id);
		await page.focus(`#${id}`);
		await borderless(id);
	}

	// A plain field keeps its border, so the guard is not blanket suppression.
	const plainIdle = await border("plain");
	expect(TRANSPARENT.has(plainIdle)).toBe(false);
	await settle(page);
	await page.hover("#plain");
	expect(await border("plain")).not.toBe(plainIdle);
});

test("state colors still paint a border on a ghost field", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<input id="success" class="ghost success" value="success ghost">
		<input id="warning" class="ghost warning" value="warning ghost">`,
	);

	const border = async (id) =>
		page.$eval(`#${id}`, (el) => getComputedStyle(el).borderColor);

	// Idle, the plain `.ghost` rule still wins over the state rule.
	expect(TRANSPARENT.has(await border("success"))).toBe(true);

	await settle(page);
	for (const id of ["success", "warning"]) {
		await page.focus(`#${id}`);
		expect(TRANSPARENT.has(await border(id))).toBe(false);
	}
});

// Dense (inspector) panels mix fields, swatches, segmented toggles and tag
// fields on one row, so every one of them must land on the field row height.
const boxes = (page, ids) =>
	page.evaluate(
		(list) =>
			Object.fromEntries(
				list.map((id) => {
					const { width, height } = document.getElementById(id).getBoundingClientRect();
					return [id, { width, height }];
				}),
			),
		ids,
	);

test("color inputs are square swatches at the field row height", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<input id="field" value="Field">
		<input id="color" type="color" aria-label="Color">
		<input id="field-compact" class="compact" value="Field">
		<input id="color-compact" class="compact" type="color" aria-label="Color">
		<label class="input"><input id="chip" type="color" aria-label="Fill"><input value="3B82F6" aria-label="Hex"></label>`,
	);

	const box = await boxes(page, ["field", "color", "field-compact", "color-compact", "chip"]);

	// Standalone: a square on the field row, not a field-width bar.
	expect(box.color.width).toBeCloseTo(box.color.height, 1);
	expect(box.color.height).toBeCloseTo(box.field.height, 1);
	expect(box["color-compact"].width).toBeCloseTo(box["color-compact"].height, 1);
	expect(box["color-compact"].height).toBeCloseTo(box["field-compact"].height, 1);
	// In a composite field: an icon-sized chip (1.25em of the 14px field).
	expect(box.chip.width).toBeCloseTo(17.5, 1);
	expect(box.chip.height).toBeCloseTo(17.5, 1);
});

test("number fields in a composite or with .nospin hide the native steppers", async ({ page }) => {
	// The stepper pseudo-elements are not observable through computed style,
	// so compare pixels: without steppers, a hovered number field paints
	// exactly like a text field holding the same value.
	const render = async (html) => {
		await page.setContent(`<style>${stylesheet}</style><div style="padding: 8px">${html}</div>`);
		await settle(page);
		await page.hover("#probe");
		return page.locator("#probe").screenshot();
	};
	const text = await render(`<input id="probe" type="text" value="12" style="width: 8em">`);
	const plain = await render(`<input id="probe" type="number" value="12" style="width: 8em">`);
	const nospin = await render(`<input id="probe" class="nospin" type="number" value="12" style="width: 8em">`);
	const textComposite = await render(
		`<label id="probe" class="input" style="width: 8em"><span class="leading">X</span><input type="text" value="12" aria-label="X"></label>`,
	);
	const numberComposite = await render(
		`<label id="probe" class="input" style="width: 8em"><span class="leading">X</span><input type="number" value="12" aria-label="X"></label>`,
	);

	// Guard: a plain number field still paints its steppers on hover.
	expect(plain.equals(text)).toBe(false);
	expect(nospin.equals(text)).toBe(true);
	expect(numberComposite.equals(textComposite)).toBe(true);
});

test("selector toggles share the field row height", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<div><input id="field" value="Field">
			<div id="toggle" class="selector toggle"><button aria-pressed="true">7D</button><button aria-pressed="false">1M</button></div></div>
		<div><input id="field-compact" class="compact" value="Field">
			<div id="toggle-compact" class="selector toggle compact"><button aria-pressed="true">7D</button><button aria-pressed="false">1M</button></div></div>
		<div class="small"><input id="field-small" class="compact" value="Field">
			<div id="toggle-small" class="selector toggle compact"><button id="icon-small" class="icon" aria-pressed="true" aria-label="Left">L</button><button class="icon" aria-pressed="false" aria-label="Right">R</button></div></div>
		<div class="small ui-crisp"><input id="field-crisp" class="compact" value="Field">
			<div id="toggle-crisp" class="selector toggle compact"><button id="icon-crisp" class="icon" aria-pressed="true" aria-label="Left">L</button><button class="icon" aria-pressed="false" aria-label="Right">R</button></div></div>`,
	);

	const box = await boxes(page, [
		"field", "toggle", "field-compact", "toggle-compact",
		"field-small", "toggle-small", "icon-small", "field-crisp", "toggle-crisp", "icon-crisp",
	]);

	expect(box.toggle.height).toBeCloseTo(box.field.height, 1);
	expect(box["toggle-compact"].height).toBeCloseTo(box["field-compact"].height, 1);
	expect(box["toggle-small"].height).toBeCloseTo(box["field-small"].height, 1);
	expect(box["toggle-crisp"].height).toBeCloseTo(box["field-crisp"].height, 1);
	// Icon-only options stay square inside the stretched track.
	expect(box["icon-small"].width).toBeCloseTo(box["icon-small"].height, 1);
	expect(box["icon-crisp"].width).toBeCloseTo(box["icon-crisp"].height, 1);
});

test("stretched selector toggles fill their container with equal buttons", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<div style="width: 300px">
			<div id="toggle" class="selector toggle stretch"><button>Block</button><button>Inline block</button><button>None</button></div>
		</div>`,
	);

	const { track, buttons } = await page.$eval("#toggle", (toggle) => ({
		track: toggle.getBoundingClientRect().width,
		buttons: [...toggle.children].map((button) => button.getBoundingClientRect().width),
	}));

	expect(track).toBe(300);
	for (const width of buttons) {
		expect(width).toBeCloseTo(buttons[0], 1);
	}
});

test("on/off buttons treat aria-pressed=true as selected", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<button id="pressed" class="onoff" aria-pressed="true">Lock</button>
		<button id="selected" class="onoff selected">Lock</button>
		<button id="released" class="onoff" aria-pressed="false">Lock</button>`,
	);
	await settle(page);

	const paint = await page.evaluate(() =>
		Object.fromEntries(
			["pressed", "selected", "released"].map((id) => {
				const cs = getComputedStyle(document.getElementById(id));
				return [id, { background: cs.backgroundColor, color: cs.color }];
			}),
		),
	);

	expect(paint.pressed).toEqual(paint.selected);
	expect(paint.released.background).toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
});

test("composite fields with a disabled control dim like plain disabled fields", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<input id="plain" value="200" disabled>
		<label id="composite" class="input"><span class="leading">H</span><input value="200" aria-label="Height" disabled></label>
		<span id="classed" class="input disabled"><span class="leading">H</span><input value="200" aria-label="Height"></span>
		<span id="action" class="input"><input value="Draft" aria-label="Reply"><button disabled>Send</button></span>`,
	);

	const opacity = await page.evaluate(() =>
		Object.fromEntries(
			["plain", "composite", "classed", "action"].map((id) => [id, getComputedStyle(document.getElementById(id)).opacity]),
		),
	);

	expect(opacity.plain).toBe("0.5");
	expect(opacity.composite).toBe(opacity.plain);
	expect(opacity.classed).toBe(opacity.plain);
	// Only the field control counts: a disabled sibling action leaves the box live.
	expect(opacity.action).toBe("1");
});

test("a select inside a composite field is a content-sized unit slot", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<div style="width: 240px">
			<span id="plain" class="input compact"><input id="plain-input" type="number" value="16" aria-label="Size"><select id="plain-unit" aria-label="Unit"><option>px</option><option>rem</option></select></span>
			<span id="framed" class="input compact"><input type="number" value="24" aria-label="Padding"><select id="framed-unit" class="unit" aria-label="Unit"><option>px</option><option>em</option></select></span>
			<input id="field" class="compact" value="Field">
		</div>`,
	);
	await settle(page);

	const read = () =>
		page.evaluate(() => {
			const style = (id) => getComputedStyle(document.getElementById(id));
			const box = (id) => document.getElementById(id).getBoundingClientRect();
			return {
				unitWidth: box("plain-unit").width,
				inputWidth: box("plain-input").width,
				plainHeight: box("plain").height,
				fieldHeight: box("field").height,
				unitFont: style("plain-unit").fontSize,
				inputFont: style("plain-input").fontSize,
				unitBackground: style("plain-unit").backgroundColor,
				unitBorder: style("plain-unit").borderTopWidth,
				unitShadow: style("plain-unit").boxShadow,
				framedBackground: style("framed-unit").backgroundColor,
				framedEdge: style("framed-unit").borderLeftWidth,
				ring: style("plain").outlineWidth,
			};
		});

	const rest = await read();
	// Content-sized: the value keeps the room, the field keeps the compact row.
	expect(rest.unitWidth).toBeLessThan(48);
	expect(rest.inputWidth).toBeGreaterThan(rest.unitWidth * 2);
	expect(rest.plainHeight).toBeCloseTo(rest.fieldHeight, 1);
	// Chromeless and on the field's own type size (no second 0.875em step).
	expect(rest.unitFont).toBe(rest.inputFont);
	expect(rest.unitBackground).toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
	expect(rest.unitBorder).toBe("0px");
	expect(rest.unitShadow).toBe("none");
	// .unit frames it as a tinted segment with a separator edge.
	expect(rest.framedBackground).not.toMatch(/rgba\(0, 0, 0, 0\)|\/ 0\)$/);
	expect(rest.framedEdge).toBe("1px");

	// Hover and keyboard focus keep the slot fills; the ring is on the field.
	await page.hover("#framed-unit");
	expect((await read()).framedBackground).toBe(rest.framedBackground);
	await page.focus("#plain-input");
	await page.keyboard.press("Tab");
	const focused = await read();
	expect(focused.unitBackground).toBe(rest.unitBackground);
	expect(focused.ring).toBe("3px");
});

test("progress fields fill to the value and select it on click", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<div style="padding: 8px; width: 240px">
			<label id="field" class="input progress"><input id="range" type="range" min="0" max="100" value="50" aria-label="Opacity"><span id="value" class="trailing">50%</span></label>
		</div>`,
	);
	await settle(page);

	const layout = await page.evaluate(() => {
		const field = document.getElementById("field").getBoundingClientRect();
		const range = document.getElementById("range").getBoundingClientRect();
		return {
			widthGap: field.width - range.width,
			heightGap: field.height - range.height,
			slotEvents: getComputedStyle(document.getElementById("value")).pointerEvents,
		};
	});
	// The range covers the field inside its 1px edge; the slots let clicks through.
	expect(layout.widthGap).toBeCloseTo(2, 1);
	expect(layout.heightGap).toBeCloseTo(2, 1);
	expect(layout.slotEvents).toBe("none");

	// The fill paints up to the value: tinted at 20%, plain field at 70%.
	const png = await page.locator("#field").screenshot();
	const [filled, empty] = await page.evaluate(async (data) => {
		const image = new Image();
		image.src = `data:image/png;base64,${data}`;
		await image.decode();
		const canvas = new OffscreenCanvas(image.width, image.height);
		const context = canvas.getContext("2d");
		context.drawImage(image, 0, 0);
		const at = (x) => [...context.getImageData(Math.round(image.width * x), Math.round(image.height / 2), 1, 1).data];
		return [at(0.2), at(0.7)];
	}, png.toString("base64"));
	expect(filled[2] - filled[0]).toBeGreaterThan(10);
	expect(Math.min(...empty.slice(0, 3))).toBeGreaterThan(240);

	// A click a quarter of the way in selects ~25.
	const box = await page.locator("#field").boundingBox();
	await page.mouse.click(box.x + box.width * 0.25, box.y + box.height / 2);
	const value = Number(await page.locator("#range").inputValue());
	expect(value).toBeGreaterThanOrEqual(22);
	expect(value).toBeLessThanOrEqual(28);
});

test("icon buttons center in composite fields and ranges drop the field lift", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<span id="field" class="input compact small"><input type="number" value="1" aria-label="Weight"><button id="step" class="ghost icon" aria-label="Increase">+</button></span>
		<input id="range" type="range">
		<span class="input"><input id="inner" value="inner" aria-label="Inner"></span>`,
	);

	const values = await page.evaluate(() => {
		const center = (el) => {
			const r = el.getBoundingClientRect();
			return r.top + r.height / 2;
		};
		return {
			offset: center(document.getElementById("step")) - center(document.getElementById("field")),
			range: getComputedStyle(document.getElementById("range")).boxShadow,
			inner: getComputedStyle(document.getElementById("inner")).boxShadow,
		};
	});

	expect(Math.abs(values.offset)).toBeLessThan(0.5);
	expect(values.range).toBe("none");
	expect(values.inner).toBe("none");
});

test("compact tag fields match the compact field row", async ({ page }) => {
	await page.setContent(
		`<style>${stylesheet}</style>
		<div style="width: 240px"><input id="field" class="compact" value="Field">
			<div id="tags" class="tags compact"><span class="tag">card<button aria-label="Remove card">×</button></span><input aria-label="Add class"></div></div>
		<div class="small ui-crisp" style="width: 240px"><input id="field-crisp" class="compact" value="Field">
			<div id="tags-crisp" class="tags compact"><span class="tag">card<button aria-label="Remove card">×</button></span><input aria-label="Add class"></div></div>`,
	);

	const box = await boxes(page, ["field", "tags", "field-crisp", "tags-crisp"]);

	expect(box.tags.height).toBeCloseTo(box.field.height, 1);
	expect(box["tags-crisp"].height).toBeCloseTo(box["field-crisp"].height, 1);
});
