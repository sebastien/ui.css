import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

const PROPS = ["paddingTop", "paddingLeft", "fontSize", "color", "backgroundColor", "borderTopWidth", "height", "justifyContent"];
const styles = (page, selector, props = PROPS) =>
	page.locator(selector).evaluate((el, props) => {
		const cs = getComputedStyle(el);
		return Object.fromEntries(props.map((p) => [p, cs[p]]));
	}, props);

// The same items, once in an open popover menu and once in a static `.menu`.
const items = (prefix) => `
	<span id="${prefix}-label">Basic blocks</span>
	<button id="${prefix}-item" role="menuitem">Rename</button>
	<button id="${prefix}-selected" role="option" aria-selected="true">Heading 1</button>
	<button id="${prefix}-active" class="active" role="menuitem">Duplicate</button>
	<button id="${prefix}-compact" class="compact" role="option">Quote</button>
	<button id="${prefix}-danger" class="danger" role="menuitem">Delete</button>
	<div id="${prefix}-divopt" role="option">Callout</div>
	<div id="${prefix}-divcompact" class="compact" role="option">Toggle</div>
	<button id="${prefix}-rich" role="option"><span class="media">T</span><span class="fill">Text<small id="${prefix}-desc">Plain paragraph</small></span><kbd>#</kbd></button>`;

test.beforeEach(async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><style>* { transition: none !important }</style>
		<menu id="pop" class="popover" popover="manual">${items("pop")}</menu>
		<div id="nested" popover="manual"><menu>${items("nest")}</menu></div>
		<menu id="static" class="menu">${items("static")}</menu>
		<div id="listbox" class="menu" role="listbox">${items("box")}</div>
		<menu id="bare"><button id="bare-item">Plain</button></menu>`);
	for (const id of ["pop", "nested"]) await page.locator(`#${id}`).evaluate((el) => el.showPopover());
});

test("a static .menu renders its items exactly like an open popover menu", async ({ page }) => {
	for (const part of ["label", "item", "selected", "active", "compact", "danger", "rich", "desc"]) {
		const reference = await styles(page, `#pop-${part}`);
		for (const prefix of ["nest", "static", "box"]) {
			expect(await styles(page, `#${prefix}-${part}`), `${prefix}-${part}`).toEqual(reference);
		}
	}
});

test("selected, active and hovered options share one highlight", async ({ page }) => {
	const rest = (await styles(page, "#static-item")).backgroundColor;
	const selected = (await styles(page, "#static-selected")).backgroundColor;
	expect(selected).not.toBe(rest);
	expect((await styles(page, "#static-active")).backgroundColor).toBe(selected);
	await page.locator("#static-item").hover();
	expect((await styles(page, "#static-item")).backgroundColor).toBe(selected);
});

test("compact tightens options as well as menu items", async ({ page }) => {
	for (const prefix of ["pop", "static"]) {
		const regular = parseFloat((await styles(page, `#${prefix}-divopt`)).paddingTop);
		expect(parseFloat((await styles(page, `#${prefix}-divcompact`)).paddingTop), prefix).toBeLessThan(regular);
	}
});

test("a rich option leads with a media tile and grows to a muted second line", async ({ page }) => {
	const plain = await page.locator("#static-item").boundingBox();
	const rich = await page.locator("#static-rich").boundingBox();
	expect(rich.height).toBeGreaterThan(plain.height * 1.4);

	const tile = await page.locator("#static-rich .media").evaluate((el) => {
		const cs = getComputedStyle(el);
		return { w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height, bg: cs.backgroundColor };
	});
	expect(tile.w).toBeCloseTo(tile.h, 0);
	expect(tile.bg).not.toBe("rgba(0, 0, 0, 0)");

	expect(await styles(page, "#static-desc", ["display"])).toEqual({ display: "block" });
	const [labelColor, descColor] = await page.locator("#static-rich").evaluate((el) => [
		getComputedStyle(el).color,
		getComputedStyle(el.querySelector("small")).color,
	]);
	expect(descColor).not.toBe(labelColor);
});

test("a bare menu element is left alone", async ({ page }) => {
	expect(await styles(page, "#bare-item", ["justifyContent"])).not.toEqual(await styles(page, "#static-item", ["justifyContent"]));
	expect(await styles(page, "#bare", ["display"])).not.toEqual({ display: "flex" });
});

test("options keep their height in a scrolling menu", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div id="scroll" class="menu" role="listbox" style="max-height: 6em; overflow-y: auto">
			${Array.from({ length: 8 }, (_, i) => `<div class="row-${i}" role="option"><span class="fill">Option ${i}<small>Detail</small></span></div>`).join("")}
		</div>`);
	const rows = await page.locator("#scroll [role=option]").evaluateAll((els) => els.map((el) => [el.getBoundingClientRect().height, el.scrollHeight]));
	for (const [height, content] of rows) expect(height).toBeGreaterThanOrEqual(content - 0.5);
});

test("inline marks stay inline in an option label", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div class="menu" role="listbox"><div role="option"><span class="fill"><b id="mark">He</b><span id="rest">ading 1</span><small id="desc">Big section heading</small></span></div></div>`);
	const [mark, rest, desc] = await Promise.all(["#mark", "#rest", "#desc"].map((s) => page.locator(s).boundingBox()));
	expect(Math.abs(mark.y - rest.y)).toBeLessThan(1);
	expect(desc.y).toBeGreaterThan(mark.y + mark.height - 1);
});
