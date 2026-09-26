import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const stylesheet = await readFile(
	new URL("../../dist/ui.css", import.meta.url),
	"utf8",
);
const table = `<table><thead><tr><th>Syntax</th><th>Description</th></tr></thead>
	<tbody><tr><td>build</td><td>Build the project</td></tr></tbody></table>`;

test("Markdown tables need only a prose container or table.t", async ({
	page,
}) => {
	await page.setContent(`<style>${stylesheet}</style><article class="t">${table}</article>
		${table.replace("<table>", '<table class="t">')}`);
	for (const selector of ["article table", "table.t"]) {
		const styles = await page.locator(selector).evaluate((element) => {
			const cell = getComputedStyle(element.querySelector("td"));
			const header = getComputedStyle(element.querySelector("th"));
			return {
				collapse: getComputedStyle(element).borderCollapse,
				padding: parseFloat(cell.paddingLeft),
				border: cell.borderBottomStyle,
				align: cell.textAlign,
				weight: header.fontWeight,
				background: header.backgroundColor,
			};
		});
		expect(styles.collapse).toBe("collapse");
		expect(styles.padding).toBeGreaterThan(0);
		expect(styles.border).toBe("solid");
		expect(styles.align).toBe("start");
		expect(Number(styles.weight)).toBeGreaterThanOrEqual(600);
		expect(styles.background).not.toBe("rgba(0, 0, 0, 0)");
	}
});

test("table tokens and spacing utilities override prose defaults", async ({
	page,
}) => {
	await page.setContent(`<style>${stylesheet}</style><article class="t"
		style="--text-table-padding-horizontal: 23px; --text-table-header-weight: 700">
		${table.replace("<td>build", '<td class="p-0">build')}</article>`);
	await expect(page.locator("td").first()).toHaveCSS("padding", "0px");
	await expect(page.locator("td").last()).toHaveCSS("padding-left", "23px");
	await expect(page.locator("th").first()).toHaveCSS("font-weight", "700");
});

test("bare links have a keyboard focus ring without a mouse-focus ring", async ({
	page,
}) => {
	await page.setContent(
		`<style>${stylesheet}</style><a href="#target">Link</a>`,
	);
	await page.keyboard.press("Tab");
	await expect(page.locator("a")).toBeFocused();
	await expect(page.locator("a")).toHaveCSS("outline-style", "solid");
	await expect(page.locator("a")).toHaveCSS("outline-width", "2px");
	await page.locator("a").blur();
	await page.locator("a").click();
	await expect(page.locator("a")).toHaveCSS("outline-width", "0px");
});

test("mode containers and focus rings work inside a shadow root", async ({
	page,
}) => {
	await page.setContent(`<style>${stylesheet}</style><div id="host"></div>`);
	await page.evaluate(
		({ stylesheet, table }) => {
			const root = document
				.querySelector("#host")
				.attachShadow({ mode: "open" });
			root.innerHTML = `<style>${stylesheet}</style><section class="dark t">
			<div class="bg-def tx-def" id="dark">Dark</div><a href="#dark">Dark link</a>${table}
			<div class="light"><div class="bg-def tx-def" id="light">Light</div>
				<a href="#light">Light link</a>${table}</div></section>`;
		},
		{ stylesheet, table },
	);
	await expect(page.locator("#dark")).toHaveCSS(
		"background-color",
		"rgb(30, 41, 59)",
	);
	await expect(page.locator("#dark")).toHaveCSS("color", "rgb(248, 250, 252)");
	await expect(page.locator("#light")).toHaveCSS(
		"background-color",
		"rgb(248, 250, 252)",
	);
	await expect(page.locator("#light")).toHaveCSS("color", "rgb(30, 41, 59)");
	await page.keyboard.press("Tab");
	const darkLink = page.locator('a[href="#dark"]');
	await expect(darkLink).toHaveCSS("outline-width", "2px");
	const darkRing = await darkLink.evaluate(
		(element) => getComputedStyle(element).outlineColor,
	);
	await page.keyboard.press("Tab");
	const lightLink = page.locator('a[href="#light"]');
	await expect(lightLink).toHaveCSS("outline-width", "2px");
	const lightRing = await lightLink.evaluate(
		(element) => getComputedStyle(element).outlineColor,
	);
	expect(darkRing).not.toBe(lightRing);
	const headers = await page
		.locator("th")
		.evaluateAll((elements) =>
			elements.map((element) => getComputedStyle(element).backgroundColor),
		);
	expect(headers[0]).not.toBe(headers[2]);
});
