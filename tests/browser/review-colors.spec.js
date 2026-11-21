import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { installContrast } from "./support/contrast.js";

const stylesheet = await readFile(new URL("../../dist/ui.css", import.meta.url), "utf8");

async function render(page, body, overrides = "") {
	await page.setContent(`<style>${stylesheet}</style><style>* { transition: none !important } ${overrides}</style>${body}`);
}

test("nested mode focus rings and neutral outline text retain contrast", async ({ page }) => {
	await render(page, `<div class="light"><button id="light" class="outline neutral focus">Light</button>
		<div class="dark"><button id="dark" class="outline neutral focus">Dark</button>
			<div class="light"><button id="restored" class="outline neutral focus">Restored</button></div>
		</div></div>`);
	await installContrast(page);
	const scores = await page.$$eval("button", (buttons) => buttons.map((button) => {
		const { rgba, over, ratio, effectiveBg, score } = window.__contrast;
		const style = getComputedStyle(button);
		const background = effectiveBg(button.parentElement);
		return {
			text: score(button),
			ring: ratio(over(rgba(style.outlineColor), background), background),
			base: style.getPropertyValue("--control-outline-base").trim(),
		};
	}));
	for (const score of scores) {
		expect(score.text).toBeGreaterThanOrEqual(4.5);
		expect(score.ring).toBeGreaterThanOrEqual(2.95);
	}
	// The ring rides the mode-paired link color: blue in light, the
	// solver-lifted blue in dark.
	expect(scores[0].base).toBe("#2563eb");
	expect(scores[1].base).toContain("color-mix(in oklch, #2563eb, #f8fafc");
	expect(scores[2]).toEqual(scores[0]);
});

for (const rootMode of ["", "light", "dark"]) {
	test(`html ${rootMode || "default"} and nested opposite modes restore customized semantics without cycles`, async ({ page }) => {
		await render(page, `<div class="light" id="light"></div><div class="dark" id="dark">
		<div class="light" id="restored"><div class="dark"><div class="light" id="again"></div></div></div>
	</div>`, ":root { --color-primary-light: #a12345; --color-secondary-light: #129abc; --color-success-light: #147a42 }");
		await page.evaluate((mode) => { document.documentElement.className = mode; }, rootMode);
		const values = await page.$$eval("#light, #dark, #restored, #again", (elements) => elements.map((element) => {
			const style = getComputedStyle(element);
			return Object.fromEntries(["primary", "accent", "secondary", "tertiary", "success", "info", "warning", "error", "danger"].map(
				(name) => [name, style.getPropertyValue(`--color-${name}`).trim()],
			));
		}));
		expect(values[0].primary).toBe("#a12345");
		expect(values[0].accent).toBe("#a12345");
		expect(values[0].secondary).toBe("#129abc");
		expect(values[0].success).toBe("#147a42");
		for (const value of values) expect(value.danger).toBe(value.error);
		for (const value of Object.values(values[0])) expect(value).not.toBe("");
		expect(values[1].primary).not.toBe(values[0].primary);
		expect(values[2]).toEqual(values[0]);
		expect(values[3]).toEqual(values[0]);
		const rootValues = await page.locator("html").evaluate((element) => {
			const style = getComputedStyle(element);
			return Object.fromEntries(["primary", "accent", "secondary", "tertiary", "success", "info", "warning", "error", "danger"].map(
				(name) => [name, style.getPropertyValue(`--color-${name}`).trim()],
			));
		});
		expect(rootValues).toEqual(values[rootMode === "dark" ? 1 : 0]);
	});
}

test("border and outline resets clear all control overrides but child utilities win", async ({ page }) => {
	await render(page, `<button id="reference" class="focus">Reference</button>
		<div class="bd-red bd-to-blue bd-2b bd-3o ol-red ol-to-blue ol-2b ol-3o reset-bd reset-ol">
			<button id="reset" class="focus">Reset</button>
			<button id="custom" class="focus bd-green bdb bdo ol-green olb olo">Custom</button>
		</div><button id="custom-reference" class="focus bd-green bdb bdo ol-green olb olo">Reference</button>`,
		`:root { --control-border-base: #345678; --control-border-tint: #abcdef; --control-border-blend: .6;
			--control-border-opacity: .7; --control-outline-base: #456789; --control-outline-tint: #fedcba;
			--control-outline-blend: .4; --control-outline-opacity: .9 }`);
	const values = await page.$$eval("button", (elements) => elements.map((element) => {
		const style = getComputedStyle(element);
		return [style.borderTopColor, style.outlineColor];
	}));
	expect(values[1]).toEqual(values[0]);
	expect(values[2]).toEqual(values[3]);
	expect(values[2]).not.toEqual(values[0]);
});

test("switch states declare their intended blend instead of inheriting the off blend", async ({ page }) => {
	await render(page, `<input type="checkbox" role="switch" id="switch" class="primary">
		<input type="checkbox" role="switch" id="outline" class="outline primary">
		<i id="track" style="background: var(--toggle-track)"></i><i id="track-hover" style="background: var(--toggle-track-hover)"></i>`);
	const state = (id) => page.locator(id).evaluate((element) => {
		const style = getComputedStyle(element);
		return [style.getPropertyValue("--control-background-blend").trim(), style.backgroundColor];
	});
	const paint = (id) => page.locator(id).evaluate((element) => getComputedStyle(element).backgroundColor);
	// Off and hover paint the solved track tokens, never the checked channel:
	// a semantic class only colors the on state.
	const off = await state("#switch");
	expect(off[1]).toBe(await paint("#track"));
	await page.locator("#switch").hover();
	const hover = await state("#switch");
	expect(hover[1]).toBe(await paint("#track-hover"));
	expect(hover[1]).not.toBe(off[1]);
	await page.locator("#switch").check();
	expect((await state("#switch"))[0]).toBe("0.82");
	await page.mouse.move(600, 600);
	const checked = await state("#switch");
	expect(checked[0]).toBe("1");
	expect(checked[1]).not.toBe(off[1]);
	await page.locator("#outline").check();
	expect((await state("#outline"))[0]).toBe("0.82");
	await page.mouse.move(600, 600);
	expect((await state("#outline"))[0]).toBe("1");
});

test("directional borders honor the border style token", async ({ page }) => {
	await render(page, `<div class="bd-t" id="edge">Edge</div>`, ":root { --border-style: dotted }");
	await expect(page.locator("#edge")).toHaveCSS("border-top-style", "dotted");
	await expect(page.locator("#edge")).toHaveCSS("border-top-width", "1px");
});

test("selector radios and checkboxes remain keyboard operable with visible label focus", async ({ page }) => {
	await render(page, `<div class="dark"><div class="selector">
		<input type="radio" name="choice" id="one" checked><label for="one">One</label>
		<input type="radio" name="choice" id="two"><label for="two">Two</label>
	</div><div class="selector">
		<input type="checkbox" id="check"><label for="check">Check</label>
	</div></div>`);
	await page.keyboard.press("Tab");
	await expect(page.locator("#one")).toBeFocused();
	await expect(page.locator('label[for="one"]')).toHaveCSS("outline-style", "solid");
	await expect(page.locator('label[for="one"]')).toHaveCSS("outline-width", "2px");
	await page.keyboard.press("ArrowRight");
	await expect(page.locator("#two")).toBeFocused();
	await expect(page.locator("#two")).toBeChecked();
	await expect(page.locator('label[for="two"]')).toHaveCSS("outline-width", "2px");
	await page.keyboard.press("Tab");
	await expect(page.locator("#check")).toBeFocused();
	await expect(page.locator('label[for="check"]')).toHaveCSS("outline-width", "2px");
	await page.keyboard.press("Space");
	await expect(page.locator("#check")).toBeChecked();
});

test("switch tracks clear the non-text floor against the surface and the knob in both modes", async ({ page }) => {
	const set = (mode, state) => `<div class="${mode}" style="padding: 8px">
		<input type="checkbox" role="switch" class="${state}" data-case="${mode}/page/${state}">
		<input type="checkbox" role="switch" class="primary ${state}" data-case="${mode}/semantic/${state}">
		<div class="card"><input type="checkbox" role="switch" class="${state}" data-case="${mode}/card/${state}"></div>
	</div>`;
	await render(page, ["light", "dark"].flatMap((mode) => ["rest", "hover"].map((state) => set(mode, state))).join(""));
	await installContrast(page);
	const cases = await page.$$eval("input[role=switch]", (inputs) => inputs.map((input) => {
		const { rgba, over, ratio, effectiveBg } = window.__contrast;
		const surface = effectiveBg(input.parentElement);
		const track = over(rgba(getComputedStyle(input).backgroundColor), surface);
		const knob = over(rgba(getComputedStyle(input, "::before").backgroundColor), track);
		return { name: input.dataset.case, track: getComputedStyle(input).backgroundColor, edge: ratio(track, surface), knob: ratio(knob, track) };
	}));
	for (const { name, edge, knob } of cases) {
		expect(edge, `${name} track vs surface`).toBeGreaterThanOrEqual(3);
		expect(knob, `${name} knob vs track`).toBeGreaterThanOrEqual(3);
	}
	// A semantic class only colors the on state.
	const track = (name) => cases.find((c) => c.name === name).track;
	expect(track("light/semantic/rest")).toBe(track("light/page/rest"));
	expect(track("dark/semantic/rest")).toBe(track("dark/page/rest"));
});

test("selected segments are a raised step above the track in both modes", async ({ page }) => {
	await render(page, ["light", "dark"].map((mode) => `<div class="${mode}" style="padding: 8px">
		<div class="selector toggle" data-mode="${mode}"><button aria-pressed="true">On</button><button aria-pressed="false">Off</button></div>
		<div class="card"><div class="selector toggle" data-mode="${mode}"><button aria-pressed="true">On</button><button aria-pressed="false">Off</button></div></div>
	</div>`).join(""));
	await installContrast(page);
	const groups = await page.$$eval(".selector.toggle", (elements) => elements.map((group) => {
		const { rgba, over, ratio, lum, effectiveBg } = window.__contrast;
		const track = over(rgba(getComputedStyle(group).backgroundColor), effectiveBg(group.parentElement));
		const [on, off] = group.children;
		const fill = over(rgba(getComputedStyle(on).backgroundColor), track);
		return { mode: group.dataset.mode, fill: lum(fill), track: lum(track), label: ratio(rgba(getComputedStyle(on).color), fill), idle: ratio(rgba(getComputedStyle(off).color), track) };
	}));
	for (const group of groups) {
		expect(group.fill).toBeGreaterThan(group.track);
		expect(group.label).toBeGreaterThanOrEqual(4.5);
		expect(group.idle).toBeGreaterThanOrEqual(4.5);
	}
	// Dark mode lifts the raised surface instead of painting a paper-white pill.
	for (const group of groups.filter((g) => g.mode === "dark")) expect(group.fill).toBeLessThan(0.3);
	for (const group of groups.filter((g) => g.mode === "light")) expect(group.fill).toBeGreaterThan(0.9);
});

test("current ghost items keep a readable label with or without an accent", async ({ page }) => {
	await render(page, ["light", "dark"].map((mode) => `<nav class="${mode} stack" style="padding: 8px">
		${["", "primary", "secondary", "success", "danger", "warning"].map((name) =>
			`<a class="button ghost ${name}" href="#" aria-current="page" data-case="${mode}/${name || "plain"}">Item</a>`).join("")}
	</nav>`).join(""));
	await installContrast(page);
	const cases = await page.$$eval("a", (links) => links.map((link) => {
		const style = getComputedStyle(link);
		return { name: link.dataset.case, label: window.__contrast.score(link), color: style.color, text: getComputedStyle(link.parentElement).color };
	}));
	for (const { name, label } of cases) expect(label, name).toBeGreaterThanOrEqual(4.5);
	// A plain current item keeps the mode text on its neutral wash.
	for (const mode of ["light", "dark"]) {
		const plain = cases.find((c) => c.name === `${mode}/plain`);
		expect(plain.color).toBe(plain.text);
	}
});
