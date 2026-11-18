import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

test("focus-show reveals on keyboard focus and explicit focus state", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div class="focused" id="host"><button>Focus</button><span class="focus-show">Actions</span></div>`);
	const actions = page.locator(".focus-show");
	await expect(actions).toBeHidden();
	await page.keyboard.press("Tab");
	await expect(actions).toBeVisible();
	await page.locator("button").blur();
	await expect(actions).toBeHidden();
	await page.locator("#host").evaluate((el) => el.classList.add("focus"));
	await expect(actions).toBeVisible();
});

test("hover-undim honors the nohover gate", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div class="hovered"><span class="hover-undim">Dimmed</span></div>`);
	// An author-layer base opacity lets the behavior rule override it.
	await page.addStyleTag({ content: "@layer reset { .hover-undim { opacity: 0.3; } }" });
	await page.locator(".hovered").hover();
	await expect(page.locator(".hover-undim")).toHaveCSS("opacity", "1");
	await page.locator("html").evaluate((el) => el.classList.add("nohover"));
	await expect(page.locator(".hover-undim")).toHaveCSS("opacity", "0.3");
});

test("div accordion body collapses and reopens", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div class="accordion"><summary>Toggle</summary><div id="body"><p>Content</p><p>More content</p></div></div>`);
	const body = page.locator("#body");
	await expect(body).toHaveCSS("height", "0px");
	await page.locator(".accordion").evaluate((el) => el.classList.add("is-open"));
	await expect.poll(async () => (await body.boundingBox()).height).toBeGreaterThan(20);
	await page.locator(".accordion").evaluate((el) => el.classList.remove("is-open"));
	await expect(body).toHaveCSS("height", "0px");
});

test("attachment actions remain clickable above the whole-card trigger", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div class="attachment"><div class="content"><span class="title">File</span></div>
		<div class="actions"><button class="action" onclick="this.dataset.clicked='yes'">×</button></div>
		<button class="trigger" aria-label="Open file" onclick="this.dataset.clicked='yes'"></button></div>`);
	await page.locator(".action").click();
	await expect(page.locator(".action")).toHaveAttribute("data-clicked", "yes");
	await expect(page.locator(".trigger")).not.toHaveAttribute("data-clicked");
	const title = await page.locator(".title").boundingBox();
	await page.mouse.click(title.x + title.width / 2, title.y + title.height / 2);
	await expect(page.locator(".trigger")).toHaveAttribute("data-clicked", "yes");
});

test("horizontal dividers have a full-width draggable hit area", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<div class="divider horizontal" style="width: 240px; margin-top: 20px" onclick="this.dataset.clicked='yes'"></div>`);
	const divider = page.locator(".divider");
	expect(await divider.evaluate((el) => getComputedStyle(el, "::after").width)).toBe("240px");
	const box = await divider.boundingBox();
	await page.mouse.click(box.x + 200, box.y - 2);
	await expect(divider).toHaveAttribute("data-clicked", "yes");
});

test("tag removal buttons retain a visible keyboard focus indicator", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><span class="tag">Label<button aria-label="Remove">×</button></span>`);
	await page.keyboard.press("Tab");
	await expect(page.locator("button")).toBeFocused();
	await expect(page.locator("button")).toHaveCSS("outline-style", "solid");
	await expect(page.locator("button")).toHaveCSS("outline-width", "2px");
});

test("reduced motion stops caret, attachment and loading animations", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<span class="caret-blink">|</span>
		<div class="attachment" data-state="uploading"><span class="title">Uploading</span></div>
		<div class="attachment" data-state="processing"><span class="title">Processing</span></div>
		<div class="loading" aria-busy="true">Loading</div>`);
	const states = () => page.evaluate(() => [
		getComputedStyle(document.querySelector(".caret-blink")),
		...Array.from(document.querySelectorAll(".title"), (el) => getComputedStyle(el)),
		getComputedStyle(document.querySelector(".loading"), "::after"),
	].map((style) => ({ duration: style.animationDuration, count: style.animationIterationCount })));
	expect((await states()).every((style) => style.count === "infinite")).toBe(true);
	await page.emulateMedia({ reducedMotion: "reduce" });
	expect(await states()).toEqual(Array(4).fill({ duration: "0.001s", count: "1" }));
});

test("nested sections keep their own caret and icon state", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<details class="section" open id="outer"><summary>Outer</summary><div>
		<details class="section" id="inner"><summary>Inner</summary><p>Body</p></details>
		<details class="section" id="icon"><summary>Icon<svg width="16" height="16"></svg></summary><p>Body</p></details>
		<details id="plain"><summary>Plain</summary><p>Body</p></details>
		</div></details>`);
	const marker = (id) => page.locator(`#${id} > summary`).evaluate((el) => {
		const style = getComputedStyle(el, "::after");
		return { display: style.display, transform: style.transform, content: style.content };
	});
	expect((await marker("outer")).display).not.toBe("none");
	expect((await marker("inner")).transform).toContain("0.707107, 0.707107");
	expect((await marker("plain")).content).toBe("none");
	await expect(page.locator("#icon svg")).toHaveCSS("rotate", "none");
	await page.locator("#inner > summary").click();
	await expect.poll(async () => (await marker("inner")).transform).toContain("-0.707107, -0.707107");
	await page.locator("#icon > summary").click();
	await expect(page.locator("#icon svg")).toHaveCSS("rotate", "-180deg");
});

test("tree icon content reads the attribute on its owning summary", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>
		<details class="tree"><summary data-icon="★">Leaf</summary><p>Body</p></details>`);
	expect(await page.locator("summary").evaluate((el) => getComputedStyle(el, "::before").content)).toBe('"★"');
});

test("card popovers preserve native visibility and card padding", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><div class="card" popover id="card">Card</div>`);
	await expect(page.locator("#card")).toBeHidden();
	await page.locator("#card").evaluate((el) => el.showPopover());
	await expect(page.locator("#card")).toBeVisible();
	await expect(page.locator("#card")).toHaveCSS("padding", "20px");
	await page.locator("#card").evaluate((el) => el.hidePopover());
	await expect(page.locator("#card")).toBeHidden();
});
