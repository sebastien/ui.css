import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

test("error attachments keep their danger edge when hovered or selected", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div class="attachment" data-state="error" aria-selected="true">
			<span class="content">Upload failed</span><button class="trigger">Retry</button>
		</div>
		<span style="color: var(--color-danger)">Danger</span>`);
	const attachment = page.locator(".attachment");
	const danger = await page.locator("span").last().evaluate((el) => getComputedStyle(el).color);
	await expect(attachment).toHaveCSS("border-top-color", danger);
	await attachment.hover();
	await expect(attachment).toHaveCSS("border-top-color", danger);
});
