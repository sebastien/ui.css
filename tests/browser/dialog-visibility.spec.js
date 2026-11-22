import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

test("layout utilities respect dialog and popover visibility", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<dialog id="dialog" class="stack">Dialog</dialog>
		<dialog id="modal" class="grid">Modal</dialog>
		<dialog id="dialog-popover" class="row" popover>Dialog popover</dialog>
		<div id="popover" class="popover stack" popover>Popover</div>`);

	const dialog = page.locator("#dialog");
	const modal = page.locator("#modal");
	const dialogPopover = page.locator("#dialog-popover");
	const popover = page.locator("#popover");
	for (const element of [dialog, modal, dialogPopover, popover]) await expect(element).toBeHidden();

	await dialog.evaluate((element) => element.show());
	await expect(dialog).toHaveCSS("display", "flex");
	await dialog.evaluate((element) => element.close());
	await expect(dialog).toBeHidden();

	await modal.evaluate((element) => element.showModal());
	await expect(modal).toHaveCSS("display", "grid");
	await modal.evaluate((element) => element.close());
	await expect(modal).toBeHidden();

	for (const element of [dialogPopover, popover]) {
		await element.evaluate((el) => el.showPopover());
		await expect(element).toBeVisible();
		await expect(element).toHaveCSS("display", "flex");
		await element.evaluate((el) => el.hidePopover());
		await expect(element).toBeHidden();
	}
});
