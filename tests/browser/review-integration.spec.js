import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import all from "../../src/css/all.js";
import css, { guard, rule } from "../../src/js/uicss.js";

test("guarded styles keep layout and mode changes inside their host", async ({
	page,
}) => {
	const stylesheet = [...css(all(undefined, { guard: ".embedded" }))].join(
		"\n",
	);
	await page.setContent(`<style>${stylesheet}</style>
		<div id="outside" class="dark row">Outside</div>
		<div class="embedded">
			<div id="nested" class="dark row">Nested mode</div>
		</div>
		<div id="host" class="embedded dark"><div id="inside" class="row">Host mode</div></div>`);

	const styles = await page.evaluate(() =>
		Object.fromEntries(
			["outside", "nested", "host", "inside"].map((id) => {
				const style = getComputedStyle(document.getElementById(id));
				return [id, { display: style.display, scheme: style.colorScheme }];
			}),
		),
	);
	expect(styles.outside).toEqual({ display: "block", scheme: "normal" });
	expect(styles.nested).toEqual({ display: "flex", scheme: "dark" });
	expect(styles.host.scheme).toBe("dark");
	expect(styles.inside).toEqual({ display: "flex", scheme: "dark" });
});

test("multi-module CLI output applies its layers in the browser", async ({
	page,
}) => {
	const stylesheet = execFileSync(
		"./bin/uicss",
		["./src/css/colors.js", "./src/css/layout.js"],
		{
			cwd: new URL("../../", import.meta.url),
			encoding: "utf8",
			timeout: 10_000,
		},
	);
	await page.setContent(
		`<style>${stylesheet}</style><div id="row" class="row">Content</div>`,
	);
	expect(await page.$eval("#row", (el) => getComputedStyle(el).display)).toBe(
		"flex",
	);
	expect(
		await page.evaluate(() => document.styleSheets[0].cssRules.length),
	).toBeGreaterThan(0);
});

test("guarded functional roots retain pseudo-elements and quoted attributes", async ({ page }) => {
	const stylesheet = [...css(guard([
		rule(":where(:root, .marked)::before", { content: '"guarded"' }),
		rule('[data-mode=":root"]', { color: "rgb(12, 34, 56)" }),
	], ".embedded"))].join("\n");
	await page.setContent(`<style>${stylesheet}</style>
		<div id="outside-marked" class="marked"></div>
		<div id="root" class="embedded">
			<div id="marked" class="marked"></div>
			<span id="literal" data-mode=":root">Literal root text</span>
		</div>`);
	for (const id of ["root", "marked"]) {
		expect(await page.$eval(`#${id}`, (el) => getComputedStyle(el, "::before").content)).toBe('"guarded"');
	}
	expect(await page.$eval("#outside-marked", (el) => getComputedStyle(el, "::before").content)).toBe("none");
	await expect(page.locator("#literal")).toHaveCSS("color", "rgb(12, 34, 56)");
});
