import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

const style = (page, selector, property) =>
	page.locator(selector).evaluate((el, property) => getComputedStyle(el)[property], property);

test("a composite input takes the error border from the control it wraps", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<span id="wrapped" class="input"><span class="leading">@</span><input aria-invalid="true" /></span>
		<span id="explicit" class="input error"><input /></span>
		<span id="valid" class="input"><input /></span>
		<span id="ghost" class="input ghost focus"><input aria-invalid="true" /></span>
		<span id="ghost-error" class="input ghost error focus"><input /></span>`);

	const error = await style(page, "#explicit", "borderTopColor");
	expect(await style(page, "#wrapped", "borderTopColor")).toBe(error);
	expect(await style(page, "#valid", "borderTopColor")).not.toBe(error);
	// A ghost field shows its state edge on interaction, like an explicit `.error`.
	expect(await style(page, "#ghost", "borderTopColor")).toBe(await style(page, "#ghost-error", "borderTopColor"));
	expect(await style(page, "#ghost", "borderTopColor")).toBe(error);
});

test("compact on a popover menu tightens every item", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<menu id="regular" class="popover" popover="manual"><button id="regular-item">Rename</button></menu>
		<menu id="compact" class="popover compact" popover="manual"><button id="compact-item">Rename</button></menu>
		<menu id="one" class="popover" popover="manual"><button id="one-item" class="compact">Rename</button></menu>
		<div id="nested" popover="manual"><menu class="compact"><button id="nested-item">Rename</button></menu></div>`);
	for (const id of ["regular", "compact", "one", "nested"]) await page.locator(`#${id}`).evaluate((el) => el.showPopover());

	const regular = await style(page, "#regular-item", "paddingTop");
	const compact = await style(page, "#compact-item", "paddingTop");
	expect(parseFloat(compact)).toBeLessThan(parseFloat(regular));
	expect(await style(page, "#one-item", "paddingTop")).toBe(compact);
	expect(await style(page, "#nested-item", "paddingTop")).toBe(compact);
});

test("an avatar group size applies to its avatars, which can still override it", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<figure id="small" class="avatar small">S</figure>
		<figure id="large" class="avatar large">L</figure>
		<div class="avatars small"><figure id="in-small" class="avatar">A</figure><figure id="data-small" data-avatar>B</figure></div>
		<div class="avatars large"><figure id="in-large" class="avatar">C</figure><figure id="own" class="avatar small">D</figure></div>`);

	const small = await style(page, "#small", "width");
	const large = await style(page, "#large", "width");
	expect(await style(page, "#in-small", "width")).toBe(small);
	expect(await style(page, "#data-small", "width")).toBe(small);
	expect(await style(page, "#in-large", "width")).toBe(large);
	expect(await style(page, "#own", "width")).toBe(small);
});
