import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { installContrast } from "./support/contrast.js";

// Polished defaults: plain semantic HTML and bare components should look
// finished without opt-in classes. These lock in the baseline contract.

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

async function render(page, body) {
	await page.setContent(`<style>${stylesheet}</style><style>* { transition: none !important }</style>${body}`);
}

const style = (page, selector, props) =>
	page.$eval(
		selector,
		(element, names) => Object.fromEntries(names.map((name) => [name, getComputedStyle(element).getPropertyValue(name)])),
		props,
	);

test("bare headings form a hierarchy without .t", async ({ page }) => {
	await render(page, "<h1>One</h1><h2>Two</h2><h3>Three</h3><h4>Four</h4><p><strong>Bold</strong></p>");
	const sizes = await page.$$eval("h1, h2, h3, h4", (all) => all.map((h) => Number.parseFloat(getComputedStyle(h).fontSize)));
	expect(sizes).toEqual([28, 20, 17, 16]);
	for (const tag of ["h1", "h2", "h3", "strong"]) {
		expect((await style(page, tag, ["font-weight"]))["font-weight"], tag).toBe("600");
	}
	// Layout stays the parent's job: no default heading margins.
	expect((await style(page, "h2", ["margin-top"]))["margin-top"]).toBe("0px");
});

test("bare tables are ruled, flush, and label their header", async ({ page }) => {
	await render(page, `<table><thead><tr><th id="th">Name</th><th>Role</th></tr></thead>
		<tbody><tr><td id="first">A</td><td id="last">B</td></tr><tr><td id="end">C</td><td>D</td></tr></tbody></table>`);
	const th = await style(page, "#th", ["font-weight", "border-bottom-width"]);
	expect(th["font-weight"]).toBe("500");
	expect(th["border-bottom-width"]).toBe("1px");
	expect((await style(page, "#first", ["padding-left"]))["padding-left"]).toBe("0px");
	expect((await style(page, "#last", ["padding-right"]))["padding-right"]).toBe("0px");
	expect((await style(page, "#end", ["border-bottom-width"]))["border-bottom-width"]).toBe("0px");
});

test("muted and subtle text clear their contrast floors on page and card, both modes", async ({ page }) => {
	const block = `<p class="tx-muted">muted</p><p class="tx-subtle">subtle</p>
		<article class="card"><p class="tx-muted">muted</p><p class="tx-subtle">subtle</p></article>`;
	await render(page, `<div class="light">${block}</div><div class="dark">${block}</div>`);
	await installContrast(page);
	const scores = await page.$$eval(".tx-muted, .tx-subtle", (all) =>
		all.map((el) => ({ muted: el.classList.contains("tx-muted"), score: window.__contrast.score(el) })),
	);
	expect(scores).toHaveLength(8);
	for (const { muted, score } of scores) {
		expect(score).toBeGreaterThanOrEqual(muted ? 4.5 : 3.0);
	}
});

test("spacing utilities sit on the 4px grid", async ({ page }) => {
	await render(page, [1, 2, 3, 4, 5, 6].map((i) => `<div class="p-${i} g-${i} row" id="s${i}"></div>`).join(""));
	for (const i of [1, 2, 3, 4, 5, 6]) {
		const s = await style(page, `#s${i}`, ["padding-top", "column-gap"]);
		expect(s["padding-top"]).toBe(`${4 * i}px`);
		expect(s["column-gap"]).toBe(`${4 * i}px`);
	}
});

test("checked choice controls fill with the accent; .neutral keeps them quiet", async ({ page }) => {
	await render(
		page,
		`<input id="check" type="checkbox" checked><input id="radio" type="radio" checked>
		<input id="switch" type="checkbox" role="switch" checked>
		<input id="quiet" class="neutral" type="checkbox" checked>`,
	);
	await installContrast(page);
	// Canvas-normalized so oklch and rgb serializations compare equal.
	const fills = await page.evaluate(() => {
		const probe = document.createElement("i");
		probe.style.color = "var(--color-accent)";
		document.body.append(probe);
		const { rgba } = window.__contrast;
		const fill = (id) => rgba(getComputedStyle(document.getElementById(id)).backgroundColor).join();
		return { accent: rgba(getComputedStyle(probe).color).join(), check: fill("check"), radio: fill("radio"), switch: fill("switch"), quiet: fill("quiet") };
	});
	for (const id of ["check", "radio", "switch"]) {
		expect(fills[id], id).toBe(fills.accent);
	}
	expect(fills.quiet).not.toBe(fills.accent);
});

test("fields are raised wells with a 3:1 edge in both modes", async ({ page }) => {
	await render(page, `<div class="light"><input id="l"></div><div class="dark"><input id="d"></div>`);
	await installContrast(page);
	const result = await page.$$eval("input", (all) =>
		all.map((el) => {
			const { rgba, over, ratio } = window.__contrast;
			const s = getComputedStyle(el);
			const fill = rgba(s.backgroundColor);
			return { edge: ratio(over(rgba(s.borderTopColor), fill), fill), shadow: s.boxShadow };
		}),
	);
	for (const { edge, shadow } of result) {
		expect(edge).toBeGreaterThanOrEqual(2.95);
		expect(shadow).not.toBe("none");
	}
	expect((await style(page, "#l", ["background-color"]))["background-color"]).toBe("rgb(255, 255, 255)");
});

test("cards are raised above the page with a resting shadow", async ({ page }) => {
	await render(page, `<article id="card" class="card">Card</article>`);
	await installContrast(page);
	const fill = await page.$eval("#card", (el) => window.__contrast.rgba(getComputedStyle(el).backgroundColor).join());
	expect(fill).toBe("255,255,255,1");
	const card = await style(page, "#card", ["box-shadow", "border-radius"]);
	expect(card["box-shadow"]).not.toBe("none");
	expect(card["border-radius"]).toBe("10px");
});

test("closed custom selects keep the picker hidden; textareas keep three lines", async ({ page }) => {
	await render(page, `<select id="select"><option>One</option><option>Two</option></select><textarea id="area" rows="3"></textarea>`);
	const picker = await page.$eval("#select", (el) => getComputedStyle(el, "::picker(select)").display);
	expect(picker).toBe("none");
	const height = await page.$eval("#area", (el) => el.getBoundingClientRect().height);
	expect(height).toBeGreaterThan(60);
});

test("bare tabs are the underline strip; .boxed opts into the bordered strip", async ({ page }) => {
	await render(
		page,
		`<div id="plain" class="tabs"><button class="tab" aria-selected="true">A</button></div>
		<div id="boxed" class="tabs boxed"><button class="tab" aria-selected="true">A</button></div>`,
	);
	expect((await style(page, "#plain", ["border-top-width"]))["border-top-width"]).toBe("0px");
	expect((await style(page, "#plain", ["border-bottom-width"]))["border-bottom-width"]).toBe("1px");
	expect((await style(page, "#boxed", ["border-top-width"]))["border-top-width"]).toBe("1px");
});

test("semantic pills are tinted, .solid fills", async ({ page }) => {
	await render(page, `<span id="soft" class="pill success">Ok</span><span id="solid" class="pill solid success">Ok</span>`);
	await installContrast(page);
	const [soft, solid] = await page.$$eval(".pill", (all) =>
		all.map((el) => ({ bg: window.__contrast.rgba(getComputedStyle(el).backgroundColor), score: window.__contrast.score(el) })),
	);
	expect(soft.bg[3]).toBeLessThan(0.5);
	expect(solid.bg[3]).toBe(1);
	expect(soft.score).toBeGreaterThanOrEqual(4.5);
});

test("every semantic role reads as AA text wherever it carries a label, both modes", async ({ page }) => {
	const roles = ["primary", "secondary", "tertiary", "success", "info", "warning", "danger"];
	const block = roles
		.map(
			(c) => `<button class="${c}">x</button><button class="outline ${c}">x</button>
			<button class="ghost ${c}">x</button><span class="pill ${c}">x</span><span class="pill solid ${c}">x</span>
			<div class="alert ${c}">x</div><span class="tx tx-${c}">x</span><div class="bg bg-${c}">x</div>
			<div class="tabs ${c}"><a class="tab" aria-selected="true">x</a></div>
			<article class="card"><span class="tx tx-${c}">x</span></article>`,
		)
		.join("");
	await render(page, `<div class="light">${block}</div><div class="dark">${block}</div>`);
	await installContrast(page);
	const failures = await page.$$eval("button, .pill, .alert, .tx, .bg, .tab", (all) =>
		all
			.map((el) => ({ el: el.outerHTML.slice(0, 60), mode: el.closest(".dark") ? "dark" : "light", score: window.__contrast.score(el) }))
			.filter(({ score }) => score < 4.5),
	);
	expect(failures).toEqual([]);
});

test("a checked switch knob contrasts with its track in both modes", async ({ page }) => {
	await render(
		page,
		`<div class="light"><input type="checkbox" role="switch" checked></div>
		<div class="dark"><input type="checkbox" role="switch" checked></div>`,
	);
	await installContrast(page);
	const ratios = await page.$$eval("input", (all) =>
		all.map((el) => {
			const { rgba, ratio } = window.__contrast;
			return ratio(rgba(getComputedStyle(el).backgroundColor), rgba(getComputedStyle(el, "::before").backgroundColor));
		}),
	);
	for (const r of ratios) expect(r).toBeGreaterThanOrEqual(3);
});
