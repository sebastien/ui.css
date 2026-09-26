import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

async function render(page, body) {
	await page.setContent(`<style>${stylesheet}</style>${body}`);
}

// Reads the alpha channel of an element's top border color.
async function borderAlpha(page, selector) {
	return page.$eval(
		selector,
		(element) => {
			const value = getComputedStyle(element).borderTopColor;
			const match = value.match(/\/\s*([\d.]+)\s*\)/);
			return match ? Number(match[1]) : 1;
		},
	);
}

test("container family ships softer hairlines than plain borders", async ({ page }) => {
	await render(
		page,
		`<article id="card" class="card">card</article>
		<section id="panel" class="panel">panel</section>
		<div id="attachment" class="attachment">file.pdf</div>
		<span id="plain" class="bd bd-neutral">plain</span>
		<input id="field" class="input">`,
	);
	const card = await borderAlpha(page, "#card");
	const panel = await borderAlpha(page, "#panel");
	const attachment = await borderAlpha(page, "#attachment");
	const solved = 0.35 * 0.75;
	expect(card).toBeCloseTo(solved, 3);
	expect(panel).toBeCloseTo(solved, 3);
	expect(attachment).toBeCloseTo(solved, 3);
	// Plain structural borders and control chrome stay at their solved values.
	expect(await borderAlpha(page, "#plain")).toBeCloseTo(0.35, 3);
	expect(await borderAlpha(page, "#field")).toBeCloseTo(0.749, 3);
});

test("the global dial reaches containers and plain borders alike", async ({ page }) => {
	await render(
		page,
		`<body style="--border-softness: 0.5">
		<article id="card" class="card">card</article>
		<span id="plain" class="bd bd-neutral">plain</span></body>`,
	);
	expect(await borderAlpha(page, "#card")).toBeCloseTo(0.175, 3);
	expect(await borderAlpha(page, "#plain")).toBeCloseTo(0.175, 3);
});

test("the dial clamps at full opacity and cannot exceed the hairline", async ({ page }) => {
	await render(
		page,
		`<body style="--border-softness: 2"><span id="plain" class="bd bd-neutral">plain</span></body>`,
	);
	expect(await borderAlpha(page, "#plain")).toBeCloseTo(0.35, 3);
});

test("element dials and named steps override the container cap when softer", async ({ page }) => {
	await render(
		page,
		`<article id="dialed" class="card" style="--border-softness: 0.3">card</article>
		<span id="soft" class="bd bd-neutral bd-soft">soft</span>
		<span id="softer" class="bd bd-neutral bd-softer">softer</span>`,
	);
	expect(await borderAlpha(page, "#dialed")).toBeCloseTo(0.35 * 0.3, 3);
	expect(await borderAlpha(page, "#soft")).toBeCloseTo(0.35 * 0.7, 3);
	expect(await borderAlpha(page, "#softer")).toBeCloseTo(0.35 * 0.45, 3);
});

test("restoring the container token returns cards to full hairline strength", async ({ page }) => {
	await render(
		page,
		`<body style="--border-container-softness: 1"><article id="card" class="card">card</article></body>`,
	);
	expect(await borderAlpha(page, "#card")).toBeCloseTo(0.35, 3);
});
