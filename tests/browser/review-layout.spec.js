import { expect, test } from "@playwright/test";
import css from "../../src/js/uicss.js";
import all from "../../src/css/all.js";

const stylesheet = [...css(all())].join("\n");

test("prose paragraphs retain spacing between other elements", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><article class="t">
		<h2>Heading</h2><p id="paragraph">Paragraph</p><ul><li>Item</li></ul>
	</article>`);
	const margins = await page.locator("#paragraph").evaluate((element) => {
		const style = getComputedStyle(element);
		return [parseFloat(style.marginTop), parseFloat(style.marginBottom)];
	});
	expect(margins[0]).toBeGreaterThan(0);
	expect(margins[1]).toBeGreaterThan(0);
});

test("standalone and prose links keep the link color", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><main style="--color-link: rgb(12, 34, 56); color: red">
		<a class="t" href="#">Standalone</a><a class="link" href="#">Explicit</a>
		<div class="t"><a href="#">Prose</a></div></main>`);
	for (const link of await page.locator("a").all()) {
		await expect(link).toHaveCSS("color", "rgb(12, 34, 56)");
	}
});

test("nested ordered and unordered lists keep their own markers", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><article class="t">
		<ol><li id="ordered">Ordered<ul><li id="unordered">Unordered</li></ul></li></ol>
		<ul><li>Unordered<ol><li id="nested-ordered">Ordered</li></ol></li></ul>
		</article><ol class="t"><li id="direct">Direct</li></ol>`);
	await expect(page.locator("#unordered")).toHaveCSS("list-style-type", "disc");
	for (const id of ["ordered", "nested-ordered", "direct"]) {
		await expect(page.locator(`#${id}`)).toHaveCSS("list-style-type", "decimal");
	}
});

test("ellipsis and nowrap aliases prevent text wrapping", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>${["ellipsis", "nowrap", "nobreak"]
		.map((name) => `<div class="${name}" style="width: 50px">Long text that should not wrap</div>`).join("")}`);
	for (const name of ["ellipsis", "nowrap", "nobreak"]) {
		await expect(page.locator(`.${name}`)).toHaveCSS("white-space", "nowrap");
	}
	await expect(page.locator(".ellipsis")).toHaveCSS("text-overflow", "ellipsis");
	await expect(page.locator(".ellipsis")).toHaveCSS("overflow", "hidden");
});

test("nowrap overrides wrap on rows and stacks", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><div class="row wrap nowrap"></div>
		<div class="stack wrap nowrap"></div><div class="row wrap" id="wrapped"></div>`);
	await expect(page.locator(".row.nowrap")).toHaveCSS("flex-wrap", "nowrap");
	await expect(page.locator(".stack.nowrap")).toHaveCSS("flex-wrap", "nowrap");
	await expect(page.locator("#wrapped")).toHaveCSS("flex-wrap", "wrap");
});

test("overflow scrollbar colors are valid and thinner retains its pseudo-element fallback", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style>${["overflow", "overflow-x", "overflow-y", "overflow sb-thinner"]
		.map((name) => `<div class="${name}" style="--color-text: rgb(12, 34, 56)"></div>`).join("")}`);
	for (const selector of [".overflow:not(.sb-thinner)", ".overflow-x", ".overflow-y"]) {
		await expect(page.locator(selector)).toHaveCSS("scrollbar-color", "rgb(12, 34, 56) rgba(0, 0, 0, 0)");
	}
	await expect(page.locator(".sb-thinner")).toHaveCSS("scrollbar-color", "auto");
});

test("meter and progress geometry yields to layout utilities", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><div style="width: 240px">
		<progress class="w-50p h-2em" value="0.5"></progress>
		<meter class="w-50p h-2em" value="0.5"></meter></div>`);
	for (const selector of ["progress", "meter"]) {
		await expect(page.locator(selector)).toHaveCSS("width", "120px");
		await expect(page.locator(selector)).toHaveCSS("height", "32px");
		await expect(page.locator(selector)).toHaveCSS("appearance", "none");
	}
});

test("grouped width aliases and row/grid dividers remain equivalent", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><main style="--limit-page: 321px; --border-color: red">
		${["fit-page", "limit-page", "w-page"].map((name) => `<div class="${name}"></div>`).join("")}
		<div class="row lined"><span>First</span><span>Last</span></div>
		<div class="grid lined"><span>First</span><span>Last</span></div></main>`);
	for (const name of ["fit-page", "limit-page", "w-page"]) {
		await expect(page.locator(`.${name}`)).toHaveCSS("max-width", "321px");
	}
	for (const name of ["row", "grid"]) {
		await expect(page.locator(`.${name} > :first-child`)).toHaveCSS("border-right-style", "solid");
		await expect(page.locator(`.${name} > :last-child`)).toHaveCSS("border-right-width", "0px");
	}
});

test("layout containers own their gap instead of inheriting an ancestor's", async ({ page }) => {
	await page.setContent(`<style>${stylesheet}</style><div class="stack g-6">
		<div class="row g-3" id="outer">
			<div class="stack" id="bare"><span>Title</span><span>Subtitle</span></div>
			<div class="stack g-1" id="own"><span>Title</span><span>Subtitle</span></div>
			<div class="grid col-2" id="grid"><span>A</span><span>B</span></div>
			<div class="row" id="inline" style="--gap: 6px"><span>A</span><span>B</span></div>
			<span class="pill dot" id="pill"><span>Live</span></span>
		</div>
		<div class="stack" id="top"><span>Title</span><span>Subtitle</span></div>
	</div>`);
	// Space actually rendered between a container's first two children.
	const space = (id) => page.locator(`#${id}`).evaluate((element) => {
		const [a, b] = [...element.children].map((child) => child.getBoundingClientRect());
		return getComputedStyle(element).flexDirection === "column" ? b.top - a.bottom : b.left - a.right;
	});
	expect(await space("outer")).toBe(12);
	// A bare container nested in a g-3 row matches a bare top-level one: no gap.
	expect(await space("bare")).toBe(0);
	expect(await space("top")).toBe(0);
	expect(await space("own")).toBe(4);
	expect(await space("grid")).toBe(0);
	expect(await space("inline")).toBe(6);
	// Pills space their dot or icon on their own scale, not the row's.
	await expect(page.locator("#pill")).toHaveCSS("column-gap", "4px");
	const dot = await page.locator("#pill > span").evaluate((element) => getComputedStyle(element, "::before").marginRight);
	expect(dot).toBe("4px");
});
